import type { NextApiRequest, NextApiResponse } from 'next';
import {
  findParticipantByIdentity,
  getGiveawayConfig,
  GIVEAWAY_DEVICE_COOKIE,
  isUsernameAvailable,
  resolveVisitorIdentity,
  setCookieHeader
} from '../../../lib/giveawayService';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  res.setHeader('Cache-Control', 'private, no-store, max-age=0');

  try {
    const identity = resolveVisitorIdentity(req, res, {
      bodyDeviceId: req.query.deviceId,
      bodyBrowserFp: req.query.browserFp,
      issueCookieIfMissing: true
    });

    const { config, schemaReady, usingDevFallback } = await getGiveawayConfig();
    const { participant } = await findParticipantByIdentity(config.round_number, identity);
    const canonicalDeviceId = participant?.device_id || identity.deviceId;

    if (participant?.device_id && participant.device_id !== identity.deviceId) {
      const isProd = process.env.NODE_ENV === 'production';
      const flags = [
        `${GIVEAWAY_DEVICE_COOKIE}=${encodeURIComponent(canonicalDeviceId)}`,
        'Path=/',
        'HttpOnly',
        'SameSite=Lax',
        `Max-Age=${365 * 24 * 60 * 60}`
      ];
      if (isProd) flags.push('Secure');
      setCookieHeader(res, flags.join('; '));
    }

    let checkResult: {
      valid: boolean;
      available: boolean;
      username: string;
      error?: string;
    } | null = null;

    if (typeof req.query.check === 'string' && req.query.check.trim().length > 0) {
      checkResult = await isUsernameAvailable(config.round_number, req.query.check);
    }

    return res.status(200).json({
      success: true,
      claimed: Boolean(participant),
      deviceId: canonicalDeviceId,
      schemaReady,
      usingDevFallback,
      config: {
        roundNumber: config.round_number,
        title: config.title,
        subtitle: config.subtitle,
        prizeText: config.prize_text,
        rulesText: config.rules_text,
        isActive: config.is_active,
        startsAt: config.starts_at,
        endsAt: config.ends_at
      },
      participant: participant
        ? {
            username: participant.username,
            opensCount: Number(participant.opens_count) || 0,
            verifiedReferralsCount: Number(participant.verified_referrals_count) || 0,
            liveConnectedCount: Number(participant.live_connected_count) || 0,
            isBanned: Boolean(participant.is_banned),
            banReason: participant.ban_reason || '',
            createdAt: participant.created_at
          }
        : null,
      checkResult
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: err?.message || 'Failed to inspect visitor identity'
    });
  }
}
