import type { NextApiRequest, NextApiResponse } from 'next';
import { validateRequestOrigin } from '../../../lib/serverAdminAuth';
import {
  checkPublicRateLimit,
  normalizePhoneDigits,
  normalizeUsername,
  recordBotConnectionEvent,
  resolveVisitorIdentity
} from '../../../lib/giveawayService';
import { MAIN_CLUSTER_NODES, resolveAllowedMainNodeUrl } from '../../../lib/mainClusterNodes';
import { MINI_CLUSTER_URLS, resolveAllowedMiniNodeUrl } from '../../../lib/miniClusterNodes';

async function checkNodeLiveStatus(nodeUrl: string, phone: string, timeoutMs = 4500): Promise<boolean> {
  try {
    const res = await fetch(`${nodeUrl}/api/pair/status?number=${encodeURIComponent(phone)}`, {
      signal: AbortSignal.timeout(timeoutMs),
      cache: 'no-store'
    });
    if (!res.ok) return false;
    const data = await res.json().catch(() => null);
    return Boolean(data?.connected || data?.isConnected);
  } catch {
    return false;
  }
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

    const cleanPhone = normalizePhoneDigits(body.phone || body.number);
    const cleanRef = normalizeUsername(body.refCode || body.ref || req.cookies?.sigma_ref);
    const botType: 'main' | 'mini' = body.botType === 'mini' ? 'mini' : 'main';

    if (!cleanPhone || cleanPhone.length < 10 || cleanPhone.length > 15) {
      return res.status(400).json({ success: false, verified: false, reason: 'invalid_phone' });
    }

    if (!cleanRef || cleanRef.length < 3 || cleanRef.length > 24) {
      return res.status(200).json({ success: true, verified: false, reason: 'no_referral_attached' });
    }

    const allowlistResolver = botType === 'mini' ? resolveAllowedMiniNodeUrl : resolveAllowedMainNodeUrl;
    const primaryNode = allowlistResolver(body.nodeUrl || body.clusterNode);

    let confirmedNode: string | null = null;
    if (primaryNode) {
      const ok = await checkNodeLiveStatus(primaryNode, cleanPhone, 5500);
      if (ok) confirmedNode = primaryNode;
    }

    // Fallback check across top active cluster nodes ONLY if primaryNode missed (zero SSRF: strictly allowlisted)
    if (!confirmedNode) {
      const pool = (botType === 'mini' ? MINI_CLUSTER_URLS : MAIN_CLUSTER_NODES)
        .filter((u) => u !== primaryNode)
        .slice(0, 10);
      const probes = await Promise.all(
        pool.map(async (u) => ((await checkNodeLiveStatus(u, cleanPhone, 3800)) ? u : null))
      );
      confirmedNode = probes.find(Boolean) || null;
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
      botType,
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
