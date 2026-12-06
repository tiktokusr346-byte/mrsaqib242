import type { NextApiRequest, NextApiResponse } from 'next';
import { validatePublicPortalOrigin } from '../../../lib/serverAdminAuth';
import {
  checkPublicRateLimit,
  claimGiveawayUsername,
  resolveVisitorIdentity
} from '../../../lib/giveawayService';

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

    if (!checkPublicRateLimit(`claim:${identity.ipHash}`, 8, 60_000)) {
      return res.status(429).json({
        success: false,
        error: 'Too many requests. Please wait a minute before trying again.'
      });
    }

    const result = await claimGiveawayUsername(identity, body.username);
    if (!result.success || !result.participant) {
      return res.status(result.status).json({
        success: false,
        error: result.error || 'Could not claim username.'
      });
    }

    return res.status(result.status).json({
      success: true,
      alreadyClaimed: Boolean(result.alreadyClaimed),
      deviceId: identity.deviceId,
      participant: {
        username: result.participant.username,
        opensCount: Number(result.participant.opens_count) || 0,
        verifiedReferralsCount: Number(result.participant.verified_referrals_count) || 0,
        liveConnectedCount: Number(result.participant.live_connected_count) || 0,
        isBanned: Boolean(result.participant.is_banned),
        banReason: result.participant.ban_reason || '',
        createdAt: result.participant.created_at
      }
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: err?.message || 'Internal server error'
    });
  }
}
