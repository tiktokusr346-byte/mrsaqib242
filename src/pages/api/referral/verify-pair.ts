import type { NextApiRequest, NextApiResponse } from 'next';
import { validatePublicPortalOrigin } from '../../../lib/serverAdminAuth';
import {
  checkPublicRateLimit,
  findRecordedConnectedReferral,
  normalizePhoneDigits,
  normalizeUsername,
  recordBotConnectionEvent,
  resolveVisitorIdentity,
  verifyPairSnapshotToken
} from '../../../lib/giveawayService';
import { MAIN_CLUSTER_NODES, resolveAllowedMainNodeUrl } from '../../../lib/mainClusterNodes';
import { MINI_CLUSTER_URLS, resolveAllowedMiniNodeUrl } from '../../../lib/miniClusterNodes';

function normalizeVerifyPhone(input: unknown): string {
  let cleaned = normalizePhoneDigits(input);
  if (cleaned.startsWith('03') && cleaned.length === 11) {
    cleaned = '92' + cleaned.slice(1);
  } else if (cleaned.startsWith('3') && cleaned.length === 10) {
    cleaned = '92' + cleaned;
  }
  return cleaned;
}

async function checkNodeLiveStatus(nodeUrl: string, phone: string, timeoutMs = 3200): Promise<boolean> {
  try {
    const res = await fetch(`${nodeUrl}/api/pair/status?number=${encodeURIComponent(phone)}`, {
      signal: AbortSignal.timeout(timeoutMs),
      cache: 'no-store'
    });
    if (!res.ok) return false;
    const data = await res.json().catch(() => null);
    return Boolean(data?.connected || data?.isConnected || data?.status === 'connected');
  } catch {
    return false;
  }
}

export const config = {
  maxDuration: 15
};

async function findConnectedNodeInPool(
  nodes: string[],
  phone: string,
  batchSize = 30,
  timeoutMs = 1800
): Promise<string | null> {
  for (let i = 0; i < nodes.length; i += batchSize) {
    const chunk = nodes.slice(i, i + batchSize);
    const matches = await Promise.all(
      chunk.map(async (u) => ((await checkNodeLiveStatus(u, phone, timeoutMs)) ? u : null))
    );
    const hit = matches.find(Boolean);
    if (hit) return hit;
  }
  return null;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  if (!validatePublicPortalOrigin(req)) {
    return res.status(403).json({ success: false, error: 'Forbidden origin.' });
  }

  res.setHeader('Cache-Control', 'private, no-store, max-age=0');

  try {
    const body = req.body || {};
    const identity = resolveVisitorIdentity(req, res, {
      bodyDeviceId: body.deviceId,
      bodyBrowserFp: body.browserFp,
      issueCookieIfMissing: true
    });

    if (!checkPublicRateLimit(`verify_pair:${identity.ipHash}`, 25, 60_000)) {
      return res.status(429).json({
        success: false,
        verified: false,
        reason: 'rate_limited'
      });
    }

    const cleanPhone = normalizeVerifyPhone(body.phone || body.number);
    const cleanRef = normalizeUsername(body.refCode || body.ref || req.cookies?.sigma_ref);
    const requestedBotType: 'main' | 'mini' = body.botType === 'mini' ? 'mini' : 'main';

    if (!cleanPhone || cleanPhone.length < 10 || cleanPhone.length > 15) {
      return res.status(400).json({ success: false, verified: false, reason: 'invalid_phone' });
    }

    if (!cleanRef || cleanRef.length < 3 || cleanRef.length > 24) {
      return res.status(200).json({ success: true, verified: false, reason: 'no_referral_attached' });
    }

    // Fast zero-network check: if Bot webhook already recorded this phone as connected in Supabase, return immediately
    const preRecorded = await findRecordedConnectedReferral(cleanPhone);
    if (preRecorded.verified) {
      return res.status(200).json({
        success: true,
        verified: true,
        reason: 'already_recorded_by_webhook',
        referrer: preRecorded.referrer || cleanRef
      });
    }

    const allowlistResolver = requestedBotType === 'mini' ? resolveAllowedMiniNodeUrl : resolveAllowedMainNodeUrl;
    const primaryNode = allowlistResolver(body.nodeUrl || body.clusterNode);
    const pairSnapshot = verifyPairSnapshotToken(body.pairToken);
    const scanAll = body.scanAll !== false;

    let confirmedNode: string | null = null;
    let detectedBotType: 'main' | 'mini' = requestedBotType;

    if (primaryNode) {
      const ok = await checkNodeLiveStatus(primaryNode, cleanPhone, 4000);
      if (ok) confirmedNode = primaryNode;
    }

    // If pairSnapshot points to a specific node not yet checked, verify live WhatsApp connection directly on that node.
    // Never trust raw /health activeSessions/pairedSessions deltas because Main Bot increments counts before link completes.
    if (
      !confirmedNode &&
      pairSnapshot &&
      pairSnapshot.phone === cleanPhone &&
      pairSnapshot.refCode === cleanRef &&
      pairSnapshot.nodeUrl !== primaryNode
    ) {
      const ok = await checkNodeLiveStatus(pairSnapshot.nodeUrl, cleanPhone, 4000);
      if (ok) {
        confirmedNode = pairSnapshot.nodeUrl;
        detectedBotType = pairSnapshot.botType;
      }
    }

    // Bounded cluster scan: cap at 30 nodes max inside Fluid Compute so serverless CPU stays ultra-low
    if (!confirmedNode && scanAll) {
      const primaryPool = (requestedBotType === 'mini' ? MINI_CLUSTER_URLS : MAIN_CLUSTER_NODES)
        .filter((u) => u !== primaryNode && u !== pairSnapshot?.nodeUrl)
        .slice(0, 30);
      confirmedNode = await findConnectedNodeInPool(primaryPool, cleanPhone, 30, 1800);
    }

    if (!confirmedNode) {
      return res.status(200).json({
        success: true,
        verified: false,
        reason: 'not_connected_on_cluster'
      });
    }

    const recorded = await recordBotConnectionEvent({
      phone: cleanPhone,
      refCode: cleanRef,
      botType: detectedBotType,
      workerNodeId: confirmedNode,
      status: 'connected'
    });

    return res.status(200).json(recorded);
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      verified: false,
      error: err?.message || 'Verification failed'
    });
  }
}
