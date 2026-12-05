import type { NextApiRequest, NextApiResponse } from 'next';
import {
  recordBotConnectionEvent,
  verifyInternalClusterSecret
} from '../../../lib/giveawayService';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  try {
    const body = req.body || {};
    const secret = body.secret || req.headers['x-cluster-secret'];
    if (!verifyInternalClusterSecret(secret)) {
      return res.status(401).json({ success: false, error: 'Unauthorized cluster secret' });
    }

    const result = await recordBotConnectionEvent({
      phone: String(body.phone || ''),
      refCode: body.refCode || body.ref || null,
      botType: body.source || body.botType || 'main',
      workerNodeId: body.workerNodeId || body.nodeId || '',
      status: body.status || 'connected'
    });

    return res.status(200).json(result);
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      verified: false,
      error: err?.message || 'Giveaway verification sync failed'
    });
  }
}
