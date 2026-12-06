import type { NextApiRequest, NextApiResponse } from 'next';
import { validatePublicPortalOrigin } from '../../../lib/serverAdminAuth';
import {
  checkPublicRateLimit,
  recordReferralOpen,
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

    if (!checkPublicRateLimit(`open:${identity.ipHash}`, 30, 60_000)) {
      return res.status(429).json({
        success: false,
        recorded: false,
        reason: 'rate_limited'
      });
    }

    const result = await recordReferralOpen(body.ref || body.username, identity, body.landingPath || '/referral');
    return res.status(200).json({
      success: true,
      ...result
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      recorded: false,
      error: err?.message || 'Failed to record open'
    });
  }
}
