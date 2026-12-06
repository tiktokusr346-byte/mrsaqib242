import type { NextApiRequest, NextApiResponse } from 'next';
import { validatePublicPortalOrigin } from '../../../lib/serverAdminAuth';
import {
  checkPublicRateLimit,
  normalizePhoneDigits,
  normalizeUsername,
  resolveVisitorIdentity,
  signPairSnapshotToken
} from '../../../lib/giveawayService';
import { resolveAllowedMainNodeUrl } from '../../../lib/mainClusterNodes';
import { resolveAllowedMiniNodeUrl } from '../../../lib/miniClusterNodes';

function normalizeStartPhone(input: unknown): string {
  let cleaned = normalizePhoneDigits(input);
  if (cleaned.startsWith('03') && cleaned.length === 11) {
    cleaned = '92' + cleaned.slice(1);
  } else if (cleaned.startsWith('3') && cleaned.length === 10) {
    cleaned = '92' + cleaned;
  }
  return cleaned;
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

    if (!checkPublicRateLimit(`start_pair:${identity.ipHash}`, 30, 60_000)) {
      return res.status(429).json({ success: false, error: 'Too many requests' });
    }

    const cleanPhone = normalizeStartPhone(body.phone || body.number);
    const cleanRef = normalizeUsername(body.refCode || body.ref || req.cookies?.sigma_ref);
    const botType: 'main' | 'mini' = body.botType === 'mini' ? 'mini' : 'main';

    if (!cleanPhone || cleanPhone.length < 10 || cleanPhone.length > 15) {
      return res.status(400).json({ success: false, error: 'Invalid phone' });
    }
    if (!cleanRef || cleanRef.length < 3 || cleanRef.length > 24) {
      return res.status(200).json({ success: true, pairToken: '' });
    }

    const allowlistResolver = botType === 'mini' ? resolveAllowedMiniNodeUrl : resolveAllowedMainNodeUrl;
    const allowedNode = allowlistResolver(body.nodeUrl || body.clusterNode);
    if (!allowedNode) {
      return res.status(200).json({ success: true, pairToken: '' });
    }

    const healthRes = await fetch(`${allowedNode}/health`, {
      signal: AbortSignal.timeout(4500),
      cache: 'no-store'
    }).catch(() => null);

    if (!healthRes || !healthRes.ok) {
      return res.status(200).json({ success: true, pairToken: '' });
    }

    const healthJson = await healthRes.json().catch(() => null);
    if (!healthJson || typeof healthJson !== 'object') {
      return res.status(200).json({ success: true, pairToken: '' });
    }

    const active = typeof healthJson.activeSessions === 'number' ? healthJson.activeSessions : 0;
    const paired = typeof healthJson.pairedSessions === 'number' ? healthJson.pairedSessions : 0;
    const baselineSessions = Math.max(active, paired);

    const pairToken = signPairSnapshotToken({
      phone: cleanPhone,
      refCode: cleanRef,
      botType,
      nodeUrl: allowedNode,
      baselineSessions
    });

    return res.status(200).json({ success: true, pairToken, baselineSessions });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err?.message || 'Snapshot failed' });
  }
}
