import type { NextApiRequest, NextApiResponse } from 'next';
import { validateRequestOrigin } from '../../../lib/serverAdminAuth';
import {
  checkPublicRateLimit,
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
  maxDuration: 30
};

async function findConnectedNodeInPool(
  nodes: string[],
  phone: string,
  batchSize = 80,
  timeoutMs = 2400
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

  if (!validateRequestOrigin(req)) {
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

    // For Main Bot workers that only track activeSessions/pairedSessions on /health (not per-phone status),
    // verify using the server-signed pre-pair baseline snapshot -> live session count strictly increased!
    if (
      !confirmedNode &&
      pairSnapshot &&
      pairSnapshot.phone === cleanPhone &&
      pairSnapshot.refCode === cleanRef
    ) {
      try {
        const hRes = await fetch(`${pairSnapshot.nodeUrl}/health`, {
          signal: AbortSignal.timeout(4000),
          cache: 'no-store'
        });
        if (hRes.ok) {
          const hJson = await hRes.json().catch(() => null);
          const active = typeof hJson?.activeSessions === 'number' ? hJson.activeSessions : 0;
          const paired = typeof hJson?.pairedSessions === 'number' ? hJson.pairedSessions : 0;
          const currentSessions = Math.max(active, paired);
          if (currentSessions > pairSnapshot.baselineSessions) {
            confirmedNode = pairSnapshot.nodeUrl;
            detectedBotType = pairSnapshot.botType;
          }
        }
      } catch {
        // ignore transient health timeout
      }
    }

    // Check ALL remaining nodes in the requested cluster (strictly allowlisted, batched for speed)
    if (!confirmedNode && scanAll) {
      const primaryPool = (requestedBotType === 'mini' ? MINI_CLUSTER_URLS : MAIN_CLUSTER_NODES).filter(
        (u) => u !== primaryNode
      );
      confirmedNode = await findConnectedNodeInPool(primaryPool, cleanPhone, 80, 2400);
    }

    // Cross-cluster fallback: if user paired on Mini while Main was selected (or vice versa)
    if (!confirmedNode && scanAll) {
      const secondaryType: 'main' | 'mini' = requestedBotType === 'mini' ? 'main' : 'mini';
      const secondaryPool = secondaryType === 'mini' ? MINI_CLUSTER_URLS : MAIN_CLUSTER_NODES;
      const secondaryHit = await findConnectedNodeInPool(secondaryPool, cleanPhone, 80, 2400);
      if (secondaryHit) {
        confirmedNode = secondaryHit;
        detectedBotType = secondaryType;
      }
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
