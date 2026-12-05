import type { NextApiRequest, NextApiResponse } from 'next';
import {
  findParticipantByIdentity,
  getGiveawayConfig,
  getLeaderboardSnapshot,
  resolveVisitorIdentity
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
      issueCookieIfMissing: false
    });

    const { config } = await getGiveawayConfig();
    const { participant } = await findParticipantByIdentity(config.round_number, identity);

    const snapshot = await getLeaderboardSnapshot({
      limit: Number(req.query.limit) || 50,
      search: typeof req.query.search === 'string' ? req.query.search : '',
      myParticipantId: participant?.id || null
    });

    return res.status(200).json({
      success: true,
      schemaReady: snapshot.schemaReady,
      usingDevFallback: snapshot.usingDevFallback,
      config: {
        roundNumber: snapshot.config.round_number,
        title: snapshot.config.title,
        subtitle: snapshot.config.subtitle,
        prizeText: snapshot.config.prize_text,
        rulesText: snapshot.config.rules_text,
        isActive: snapshot.config.is_active,
        startsAt: snapshot.config.starts_at,
        endsAt: snapshot.config.ends_at
      },
      summary: snapshot.summary,
      myRank: snapshot.myRank,
      entries: snapshot.entries
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: err?.message || 'Failed to load leaderboard'
    });
  }
}
