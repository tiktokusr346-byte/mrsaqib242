import fs from 'fs';
import path from 'path';
import type { NextApiRequest, NextApiResponse } from 'next';
import {
  assertUnrestrictedAdmin,
  validateRequestOrigin,
  verifyAdminSessionWithDevice
} from '../../../lib/serverAdminAuth';
import {
  getAdminGiveawayOverview,
  setParticipantBanStatus,
  startNextGiveawayRound,
  updateGiveawayConfigAdmin
} from '../../../lib/giveawayService';

function readGiveawayMigrationSql(): string {
  try {
    return fs.readFileSync(path.join(process.cwd(), 'supabase', 'giveaway_referrals.sql'), 'utf8');
  } catch {
    return '';
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET' && !validateRequestOrigin(req)) {
    return res.status(403).json({ success: false, error: 'Forbidden: Request origin invalid.' });
  }

  const auth = await verifyAdminSessionWithDevice(req);
  if (!auth.valid) {
    return res.status(401).json({ success: false, error: 'Unauthorized: Invalid or expired admin session.' });
  }

  try {
    if (req.method === 'GET') {
      const overview = await getAdminGiveawayOverview();
      return res.status(200).json({
        success: true,
        ...overview,
        migrationSql: !overview.schemaReady ? readGiveawayMigrationSql() : undefined
      });
    }

    if (!assertUnrestrictedAdmin(auth, res, req)) return;

    if (req.method === 'POST' || req.method === 'PATCH') {
      const body = req.body || {};
      const action = String(body.action || 'update_config');

      if (action === 'update_config') {
        const result = await updateGiveawayConfigAdmin({
          title: body.title,
          subtitle: body.subtitle,
          prize_text: body.prize_text,
          rules_text: body.rules_text,
          is_active: body.is_active,
          ends_at: body.ends_at
        });
        return res.status(result.success ? 200 : 400).json(result);
      }

      if (action === 'ban' || action === 'unban') {
        const participantId = String(body.participantId || '').trim();
        if (!participantId) {
          return res.status(400).json({ success: false, error: 'participantId is required.' });
        }
        const result = await setParticipantBanStatus(
          participantId,
          action === 'ban',
          body.reason || 'Disqualified by administrator'
        );
        return res.status(result.success ? 200 : 400).json(result);
      }

      if (action === 'next_round') {
        const result = await startNextGiveawayRound(Number(body.daysDuration) || 7);
        return res.status(result.success ? 200 : 400).json(result);
      }

      return res.status(400).json({ success: false, error: 'Unsupported action.' });
    }

    res.setHeader('Allow', 'GET, POST, PATCH');
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: err?.message || 'Internal server error'
    });
  }
}
