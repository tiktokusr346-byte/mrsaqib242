import type { NextApiRequest, NextApiResponse } from 'next';
import { MAIN_CLUSTER_NODES as CLUSTER_NODES } from '../../lib/mainClusterNodes';

function sanitizePhoneNumber(input: string): string {
  let cleaned = (input || '').replace(/[^0-9]/g, '');
  if (cleaned.startsWith('00')) {
    cleaned = cleaned.substring(2);
  }
  // Pakistan standard 03xxxxxxxxx -> 923xxxxxxxxx
  if (cleaned.startsWith('0') && cleaned.length === 11) {
    cleaned = '92' + cleaned.substring(1);
  }
  return cleaned;
}

function sanitizeCode(code?: string): string {
  const clean = (code || 'SAQ1BXMD').toUpperCase().replace(/[^A-Z0-9]/g, '');
  return clean.length === 8 ? clean : 'SAQ1BXMD';
}

function formatCode(code: string): string {
  if (code.includes('-')) return code;
  const match = code.match(/.{1,4}/g);
  return match ? match.join('-') : code;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // CORS & Security Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const rawNumber = (req.query.number || req.body?.number || '').toString();
  const rawCode = (req.query.code || req.body?.code || '').toString();
  const rawRef = (
    req.query.refq ||
    req.query.ref ||
    req.body?.refq ||
    req.body?.ref ||
    req.cookies?.sigma_ref ||
    ''
  )
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '');
  const action = (req.query.action || req.body?.action || 'pair').toString().toLowerCase();
  const preferredNode = (req.query.node || req.body?.node || '').toString().trim();

  const number = sanitizePhoneNumber(rawNumber);

  if (!number || number.length < 10 || number.length > 15) {
    return res.status(400).json({
      success: false,
      error: 'Invalid phone number. Please enter a valid phone number with country code (e.g. +923478936242 or 03478936242).'
    });
  }

  // Dynamic Multi-Node Load Balancer (Randomized Round-Robin distribution)
  const availableNodes = preferredNode && CLUSTER_NODES.includes(preferredNode)
    ? [preferredNode, ...CLUSTER_NODES.filter(n => n !== preferredNode).sort(() => Math.random() - 0.5)]
    : [...CLUSTER_NODES].sort(() => Math.random() - 0.5);

  // Action: STATUS CHECK (bounded to avoid scanning 49 nodes sequentially inside Fluid Compute)
  if (action === 'status') {
    const statusCandidates = preferredNode && CLUSTER_NODES.includes(preferredNode)
      ? [preferredNode]
      : availableNodes.slice(0, 6);
    try {
      const checks = await Promise.all(
        statusCandidates.map(async (node) => {
          try {
            const response = await fetch(`${node}/api/pair/status?number=${number}`, {
              signal: AbortSignal.timeout(2500)
            });
            if (!response.ok) return null;
            const data = await response.json();
            return data?.connected || data?.isConnected ? { ...data, clusterNode: node } : null;
          } catch {
            return null;
          }
        })
      );
      const hit = checks.find(Boolean);
      if (hit) {
        return res.status(200).json(hit);
      }
    } catch {
      // ignore
    }
    return res.status(200).json({ success: true, connected: false, number });
  }

  // Action: PAIR (GENERATE CODE) — cap fallback attempts to 6 nodes inside serverless function
  const customCode = sanitizeCode(rawCode);
  const refQuery = rawRef && rawRef.length >= 3 ? `&refq=${encodeURIComponent(rawRef)}` : '';
  let lastError = 'Unable to reach bot cluster. Please try again in a few moments.';

  for (const node of availableNodes.slice(0, 6)) {
    try {
      const targetUrl = `${node}/api/pair?number=${encodeURIComponent(number)}&code=${encodeURIComponent(customCode)}${refQuery}`;
      const response = await fetch(targetUrl, {
        signal: AbortSignal.timeout(12000)
      });

      if (!response.ok) {
        const text = await response.text();
        try {
          const errJson = JSON.parse(text);
          lastError = errJson.error || errJson.message || `Cluster node returned HTTP ${response.status}`;
        } catch {
          lastError = `Cluster node error: ${text.slice(0, 100)}`;
        }
        continue;
      }

      const data = await response.json();
      if (data && (data.success || data.code)) {
        const rawPairingCode = (data.code || customCode).toString().toUpperCase().replace(/[^A-Z0-9]/g, '');
        const formattedPairingCode = formatCode(rawPairingCode);

        return res.status(200).json({
          success: true,
          code: formattedPairingCode,
          rawCode: rawPairingCode,
          number,
          isConnected: Boolean(data.isConnected),
          message: data.message || 'Pairing code generated successfully!',
          clusterNode: node
        });
      }
    } catch (err: any) {
      lastError = err.message || 'Connection timed out';
    }
  }

  return res.status(502).json({
    success: false,
    error: lastError,
    number
  });
}
