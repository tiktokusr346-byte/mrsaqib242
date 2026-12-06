import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { IncomingMessage, ServerResponse } from 'http';
import type { NextApiRequest, NextApiResponse } from 'next';
import { supabaseAdmin, isSupabaseAdminConfigured } from './supabaseServer';

export const GIVEAWAY_DEVICE_COOKIE = 'saqib_ref_did';
export const GIVEAWAY_BROWSER_COOKIE = 'saqib_ref_bid';
export const DEFAULT_CONFIG_ID = 'active';

const RESERVED_USERNAMES = new Set([
  'admin', 'mradmin', 'superadmin', 'root', 'system', 'support', 'official',
  'saqib', 'mrsaqib', 'saqibbot', 'saqib-bot', 'saqibmd', 'saqib-md', 'sigmamd',
  'api', 'pair', 'bot', 'referral', 'refferal', 'giveaway', 'tools', 'projects',
  'gallery', 'pricing', 'about', 'contact', 'privacy', 'terms', 'sitemap', 'robots',
  'llms', 'null', 'undefined', 'anonymous', 'guest', 'test', 'demo', 'login', 'signup'
]);

const DEFAULT_ROTATED_CLUSTER_SECRET = 'sigma_mesh_2026_7bfcb2d8488b98db67950d902acb5c4337a17c8717fe8d1e';
const LEGACY_LEAKED_CLUSTER_SECRET = 'saqib_cluster_secure_mesh_2026';

export interface GiveawayConfig {
  id: string;
  round_number: number;
  title: string;
  subtitle: string;
  prize_text: string;
  rules_text: string;
  is_active: boolean;
  starts_at: string;
  ends_at: string;
  updated_at: string;
}

export interface GiveawayParticipant {
  id: string;
  round_number: number;
  username: string;
  ip_hash: string;
  device_id: string;
  browser_fp: string;
  user_agent_hash: string;
  opens_count: number;
  verified_referrals_count: number;
  live_connected_count: number;
  is_banned: boolean;
  ban_reason: string;
  last_seen_at: string;
  created_at: string;
}

export interface GiveawayOpenRow {
  id: string;
  round_number: number;
  participant_id: string;
  referrer_username: string;
  visitor_ip_hash: string;
  visitor_device_id: string;
  visitor_browser_fp: string;
  landing_path: string;
  created_at: string;
}

export interface GiveawayConnectionRow {
  id: string;
  round_number: number;
  participant_id: string;
  referrer_username: string;
  phone_hmac: string;
  masked_phone: string;
  bot_type: 'main' | 'mini';
  worker_node_id: string;
  status: 'connected' | 'disconnected' | 'logged_out';
  verified_at: string;
  last_status_at: string;
}

export interface PublicParticipantEntry {
  rank: number;
  username: string;
  opensCount: number;
  verifiedReferralsCount: number;
  liveConnectedCount: number;
  createdAt: string;
  isMe?: boolean;
}

export interface GiveawaySummary {
  totalParticipants: number;
  totalOpens: number;
  totalVerifiedReferrals: number;
  totalLiveConnected: number;
}

export interface VisitorIdentity {
  ipHash: string;
  deviceId: string;
  candidateDeviceIds: string[];
  browserFp: string;
  userAgentHash: string;
  isNewDeviceCookie: boolean;
}

interface DevStoreShape {
  config: GiveawayConfig;
  participants: GiveawayParticipant[];
  opens: GiveawayOpenRow[];
  connections: GiveawayConnectionRow[];
}

const DEV_STORE_PATH = path.join(process.cwd(), '.giveaway-dev-store.json');

function createDefaultConfig(): GiveawayConfig {
  const now = Date.now();
  return {
    id: DEFAULT_CONFIG_ID,
    round_number: 1,
    title: 'Saqib Bot Official Channel Giveaway',
    subtitle: 'Share your Refferal link — visitors open & pair Saqib WhatsApp Bot and you climb the live leaderboard!',
    prize_text: 'Official WhatsApp Channel + VIP Bot Access',
    rules_text: 'Zero signup required. One username per IP & device. Self-opens and duplicate hits are automatically blocked.',
    is_active: true,
    starts_at: new Date(now).toISOString(),
    ends_at: new Date(now + (3 * 24 + 23) * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(now).toISOString()
  };
}

function readDevStore(): DevStoreShape {
  try {
    if (fs.existsSync(DEV_STORE_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(DEV_STORE_PATH, 'utf8'));
      return {
        config: parsed?.config || createDefaultConfig(),
        participants: Array.isArray(parsed?.participants) ? parsed.participants : [],
        opens: Array.isArray(parsed?.opens) ? parsed.opens : [],
        connections: Array.isArray(parsed?.connections) ? parsed.connections : []
      };
    }
  } catch {
    // Fall back to fresh dev store
  }
  return { config: createDefaultConfig(), participants: [], opens: [], connections: [] };
}

function writeDevStore(store: DevStoreShape): void {
  try {
    fs.writeFileSync(DEV_STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
  } catch {
    // Best-effort dev persistence
  }
}

export function isMissingTableError(error: unknown): boolean {
  const msg = String((error as { message?: string; code?: string } | null)?.message || '').toLowerCase();
  const code = String((error as { code?: string } | null)?.code || '');
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    msg.includes('could not find the table') ||
    msg.includes('does not exist')
  );
}

function canUseDevStoreFallback(error?: unknown): boolean {
  if (process.env.NODE_ENV === 'production') return false;
  if (!isSupabaseAdminConfigured()) return true;
  return Boolean(error && isMissingTableError(error));
}

function getHashSecret(): string {
  return (
    process.env.GIVEAWAY_HASH_SECRET ||
    process.env.ADMIN_SESSION_SECRET ||
    process.env.ADMIN_SALT ||
    'mrsaqib_giveaway_identity_secret_2026'
  );
}

export function hashIdentifier(value: string, namespace: string): string {
  return crypto
    .createHmac('sha256', `${getHashSecret()}:${namespace}`)
    .update(String(value || '').trim())
    .digest('hex');
}

export interface PairSnapshotPayload {
  phone: string;
  refCode: string;
  botType: 'main' | 'mini';
  nodeUrl: string;
  baselineSessions: number;
  exp: number;
}

export function signPairSnapshotToken(payload: Omit<PairSnapshotPayload, 'exp'>, ttlMs = 10 * 60 * 1000): string {
  const full: PairSnapshotPayload = {
    ...payload,
    exp: Date.now() + ttlMs
  };
  const encoded = Buffer.from(JSON.stringify(full), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', `${getHashSecret()}:pair_snapshot`)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyPairSnapshotToken(token: unknown): PairSnapshotPayload | null {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const [encoded, sig] = token.split('.', 2);
  if (!encoded || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', `${getHashSecret()}:pair_snapshot`)
    .update(encoded)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as PairSnapshotPayload;
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) return null;
    if (!parsed.phone || !parsed.refCode || !parsed.nodeUrl) return null;
    if (typeof parsed.baselineSessions !== 'number' || !Number.isFinite(parsed.baselineSessions)) return null;
    return parsed;
  } catch {
    return null;
  }
}

type ReqLike = Pick<IncomingMessage, 'headers' | 'socket'>;
type ResLike = Pick<ServerResponse, 'getHeader' | 'setHeader'>;

export function extractClientIp(req: ReqLike): string {
  const xff = req.headers['x-forwarded-for'];
  const raw = Array.isArray(xff)
    ? xff[0]
    : typeof xff === 'string'
      ? xff.split(',')[0]
      : (req.headers['x-real-ip'] as string) || req.socket?.remoteAddress || '127.0.0.1';

  return String(raw || '127.0.0.1').trim().replace(/^::ffff:/i, '');
}

export function sanitizeDeviceId(raw: unknown): string {
  const clean = String(raw || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
  if (/^[a-z0-9_-]{16,64}$/.test(clean)) return clean;
  return '';
}

export function sanitizeBrowserFp(raw: unknown): string {
  const clean = String(raw || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  if (clean.length >= 12) return clean.slice(0, 64);
  return '';
}

export function parseCookieValue(req: ReqLike, cookieName: string): string {
  const header = req.headers.cookie || '';
  if (!header) return '';
  const pairs = header.split(';');
  for (const pair of pairs) {
    const idx = pair.indexOf('=');
    if (idx <= 0) continue;
    const k = pair.slice(0, idx).trim();
    if (k === cookieName) {
      return decodeURIComponent(pair.slice(idx + 1).trim());
    }
  }
  return '';
}

export function setCookieHeader(res: ResLike, cookieStr: string): void {
  const existing = res.getHeader('Set-Cookie');
  if (!existing) {
    res.setHeader('Set-Cookie', cookieStr);
  } else if (Array.isArray(existing)) {
    res.setHeader('Set-Cookie', [...existing, cookieStr]);
  } else {
    res.setHeader('Set-Cookie', [String(existing), cookieStr]);
  }
}

export function resolveVisitorIdentity(
  req: ReqLike,
  res: ResLike,
  opts?: { bodyDeviceId?: unknown; bodyBrowserFp?: unknown; issueCookieIfMissing?: boolean }
): VisitorIdentity {
  const ip = extractClientIp(req);
  const ipHash = hashIdentifier(ip, 'ip');
  const ua = String(req.headers['user-agent'] || '').slice(0, 300);
  const userAgentHash = hashIdentifier(ua, 'ua');

  const cookieDevice = sanitizeDeviceId(parseCookieValue(req, GIVEAWAY_DEVICE_COOKIE));
  const browserCookieDevice = sanitizeDeviceId(parseCookieValue(req, GIVEAWAY_BROWSER_COOKIE));
  const headerDevice = sanitizeDeviceId(req.headers['x-device-id'] || opts?.bodyDeviceId);
  const candidateDeviceIds = Array.from(new Set([headerDevice, cookieDevice, browserCookieDevice].filter(Boolean)));
  let deviceId = headerDevice || cookieDevice || browserCookieDevice;
  let isNewDeviceCookie = false;

  if (!deviceId) {
    deviceId = crypto.randomBytes(16).toString('hex');
    candidateDeviceIds.push(deviceId);
    isNewDeviceCookie = true;
  }

  if ((opts?.issueCookieIfMissing !== false) && (!cookieDevice || cookieDevice !== deviceId)) {
    const isProd = process.env.NODE_ENV === 'production';
    const flags = [
      `${GIVEAWAY_DEVICE_COOKIE}=${encodeURIComponent(deviceId)}`,
      'Path=/',
      'HttpOnly',
      'SameSite=Lax',
      `Max-Age=${365 * 24 * 60 * 60}`
    ];
    if (isProd) flags.push('Secure');
    setCookieHeader(res, flags.join('; '));
  }

  const rawFp = sanitizeBrowserFp(req.headers['x-browser-fp'] || opts?.bodyBrowserFp);
  const browserFp = rawFp ? hashIdentifier(`${rawFp}:${ua}`, 'bfp') : '';

  return {
    ipHash,
    deviceId,
    candidateDeviceIds,
    browserFp,
    userAgentHash,
    isNewDeviceCookie
  };
}

export function normalizeUsername(raw: unknown): string {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9_-]/g, '');
}

export function validateUsername(raw: unknown): { ok: true; username: string } | { ok: false; error: string } {
  const username = normalizeUsername(raw);
  if (!username || username.length < 3 || username.length > 20) {
    return { ok: false, error: 'Username must be 3 to 20 characters (letters, numbers, _ or -).' };
  }
  if (!/^[a-z0-9][a-z0-9_-]{2,19}$/.test(username)) {
    return { ok: false, error: 'Username must start with a letter or number.' };
  }
  if (RESERVED_USERNAMES.has(username)) {
    return { ok: false, error: 'This username is reserved. Please pick another handle.' };
  }
  return { ok: true, username };
}

export function normalizePhoneDigits(raw: unknown): string {
  let clean = String(raw || '').replace(/[^0-9]/g, '');
  if (clean.startsWith('00')) clean = clean.slice(2);
  if (clean.startsWith('03') && clean.length === 11) {
    clean = '92' + clean.slice(1);
  } else if (clean.startsWith('3') && clean.length === 10) {
    clean = '92' + clean;
  }
  return clean;
}

export function maskPhoneNumber(digits: string): string {
  const clean = normalizePhoneDigits(digits);
  if (clean.length < 7) return '+***';
  return `+${clean.slice(0, 4)}****${clean.slice(-3)}`;
}

export function verifyInternalClusterSecret(candidate: unknown): boolean {
  const got = String(candidate || '').trim();
  if (!got) return false;
  const candidates = Array.from(
    new Set(
      [
        process.env.CLUSTER_SECRET,
        process.env.MESH_CLUSTER_SECRET,
        process.env.WORKER_CLUSTER_SECRET,
        DEFAULT_ROTATED_CLUSTER_SECRET,
        ...(process.env.DISABLE_LEGACY_CLUSTER_SECRET === 'true' ? [] : [LEGACY_LEAKED_CLUSTER_SECRET])
      ]
        .map((v) => String(v || '').trim())
        .filter(Boolean)
    )
  );
  const gotHash = crypto.createHash('sha256').update(got, 'utf8').digest();
  let matched = false;
  for (const valid of candidates) {
    const validHash = crypto.createHash('sha256').update(valid, 'utf8').digest();
    if (crypto.timingSafeEqual(gotHash, validHash)) {
      matched = true;
    }
  }
  return matched;
}

// In-memory sliding window limiter for public claim / open abuse protection
const actionRateWindow = new Map<string, number[]>();

export function checkPublicRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const timestamps = (actionRateWindow.get(key) || []).filter((ts) => now - ts < windowMs);
  if (timestamps.length >= maxRequests) {
    actionRateWindow.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  actionRateWindow.set(key, timestamps);
  return true;
}

export async function getGiveawayConfig(): Promise<{
  config: GiveawayConfig;
  schemaReady: boolean;
  usingDevFallback: boolean;
}> {
  if (!isSupabaseAdminConfigured()) {
    const store = readDevStore();
    return { config: store.config, schemaReady: false, usingDevFallback: canUseDevStoreFallback() };
  }

  const { data, error } = await supabaseAdmin
    .from('giveaway_config')
    .select('*')
    .eq('id', DEFAULT_CONFIG_ID)
    .maybeSingle();

  if (error) {
    if (canUseDevStoreFallback(error)) {
      const store = readDevStore();
      return { config: store.config, schemaReady: false, usingDevFallback: true };
    }
    return {
      config: createDefaultConfig(),
      schemaReady: !isMissingTableError(error),
      usingDevFallback: false
    };
  }

  if (!data) {
    const fresh = createDefaultConfig();
    await supabaseAdmin.from('giveaway_config').upsert(fresh, { onConflict: 'id' });
    return { config: fresh, schemaReady: true, usingDevFallback: false };
  }

  return { config: data as GiveawayConfig, schemaReady: true, usingDevFallback: false };
}

export async function findParticipantByIdentity(
  roundNumber: number,
  identity: Pick<VisitorIdentity, 'ipHash' | 'deviceId' | 'browserFp'> & { candidateDeviceIds?: string[] }
): Promise<{ participant: GiveawayParticipant | null; schemaReady: boolean }> {
  const deviceIds = Array.from(
    new Set([...(identity.candidateDeviceIds || []), identity.deviceId].map(sanitizeDeviceId).filter(Boolean))
  );

  if (!isSupabaseAdminConfigured()) {
    const store = readDevStore();
    const byDevice = store.participants.find(
      (p) => p.round_number === roundNumber && deviceIds.includes(p.device_id)
    );
    if (byDevice) return { participant: byDevice, schemaReady: false };

    const byIpAndFp = identity.browserFp
      ? store.participants.find(
          (p) =>
            p.round_number === roundNumber &&
            p.ip_hash === identity.ipHash &&
            p.browser_fp === identity.browserFp
        )
      : undefined;
    if (byIpAndFp) return { participant: byIpAndFp, schemaReady: false };

    const byIp = store.participants.find(
      (p) => p.round_number === roundNumber && p.ip_hash === identity.ipHash
    );
    return { participant: byIp || null, schemaReady: false };
  }

  // Priority 1: Exact Browser / Device ID match so shared CG-NAT mobile IPs never shadow a user's own session
  if (deviceIds.length > 0) {
    const { data: deviceRows, error: deviceErr } = await supabaseAdmin
      .from('giveaway_participants')
      .select('*')
      .eq('round_number', roundNumber)
      .in('device_id', deviceIds)
      .order('created_at', { ascending: true })
      .limit(1);

    if (deviceErr) {
      if (canUseDevStoreFallback(deviceErr)) {
        const store = readDevStore();
        const match = store.participants.find(
          (p) =>
            p.round_number === roundNumber &&
            (deviceIds.includes(p.device_id) ||
              p.ip_hash === identity.ipHash ||
              (Boolean(identity.browserFp) && p.browser_fp === identity.browserFp))
        );
        return { participant: match || null, schemaReady: false };
      }
      return { participant: null, schemaReady: !isMissingTableError(deviceErr) };
    }

    if (Array.isArray(deviceRows) && deviceRows.length > 0) {
      return { participant: deviceRows[0] as GiveawayParticipant, schemaReady: true };
    }
  }

  // Priority 2: Fallback to IP + Browser Fingerprint combo, then IP hash
  if (identity.browserFp) {
    const { data: comboRows } = await supabaseAdmin
      .from('giveaway_participants')
      .select('*')
      .eq('round_number', roundNumber)
      .eq('ip_hash', identity.ipHash)
      .eq('browser_fp', identity.browserFp)
      .order('created_at', { ascending: true })
      .limit(1);

    if (Array.isArray(comboRows) && comboRows.length > 0) {
      return { participant: comboRows[0] as GiveawayParticipant, schemaReady: true };
    }
  }

  if (identity.browserFp) {
    return { participant: null, schemaReady: true };
  }

  const { data, error } = await supabaseAdmin
    .from('giveaway_participants')
    .select('*')
    .eq('round_number', roundNumber)
    .eq('ip_hash', identity.ipHash)
    .order('created_at', { ascending: true })
    .limit(1);

  if (error) {
    return { participant: null, schemaReady: !isMissingTableError(error) };
  }

  const found = Array.isArray(data) && data.length > 0 ? (data[0] as GiveawayParticipant) : null;
  return { participant: found, schemaReady: true };
}

export async function isUsernameAvailable(
  roundNumber: number,
  rawUsername: unknown
): Promise<{ valid: boolean; available: boolean; username: string; error?: string }> {
  const checked = validateUsername(rawUsername);
  if (!checked.ok) {
    return { valid: false, available: false, username: normalizeUsername(rawUsername), error: checked.error };
  }

  if (!isSupabaseAdminConfigured()) {
    const store = readDevStore();
    const taken = store.participants.some(
      (p) => p.round_number === roundNumber && p.username === checked.username
    );
    return { valid: true, available: !taken, username: checked.username };
  }

  const { data, error } = await supabaseAdmin
    .from('giveaway_participants')
    .select('id')
    .eq('round_number', roundNumber)
    .eq('username', checked.username)
    .maybeSingle();

  if (error && canUseDevStoreFallback(error)) {
    const store = readDevStore();
    const taken = store.participants.some(
      (p) => p.round_number === roundNumber && p.username === checked.username
    );
    return { valid: true, available: !taken, username: checked.username };
  }

  return { valid: true, available: !data, username: checked.username };
}

export async function claimGiveawayUsername(
  identity: VisitorIdentity,
  rawUsername: unknown
): Promise<{
  success: boolean;
  status: number;
  alreadyClaimed?: boolean;
  participant?: GiveawayParticipant;
  error?: string;
}> {
  const { config, schemaReady, usingDevFallback } = await getGiveawayConfig();

  if (!config.is_active) {
    return { success: false, status: 403, error: 'Giveaway round is currently paused by the administrator.' };
  }

  if (new Date(config.ends_at).getTime() <= Date.now()) {
    return { success: false, status: 403, error: 'This giveaway round has ended.' };
  }

  // First check if this IP/device/browser already holds a claimed username in this round
  const existingIdentity = await findParticipantByIdentity(config.round_number, identity);
  if (existingIdentity.participant) {
    if (existingIdentity.participant.is_banned) {
      return {
        success: false,
        status: 403,
        error: existingIdentity.participant.ban_reason || 'This device/IP is excluded from the current giveaway.'
      };
    }
    return {
      success: true,
      status: 200,
      alreadyClaimed: true,
      participant: existingIdentity.participant
    };
  }

  const checked = validateUsername(rawUsername);
  if (!checked.ok) {
    return { success: false, status: 400, error: checked.error };
  }

  const nowIso = new Date().toISOString();

  if (!schemaReady && usingDevFallback) {
    const store = readDevStore();
    if (store.participants.some((p) => p.round_number === config.round_number && p.username === checked.username)) {
      return { success: false, status: 409, error: 'Username is already taken. Try another one!' };
    }
    const created: GiveawayParticipant = {
      id: crypto.randomUUID(),
      round_number: config.round_number,
      username: checked.username,
      ip_hash: identity.ipHash,
      device_id: identity.deviceId,
      browser_fp: identity.browserFp,
      user_agent_hash: identity.userAgentHash,
      opens_count: 0,
      verified_referrals_count: 0,
      live_connected_count: 0,
      is_banned: false,
      ban_reason: '',
      last_seen_at: nowIso,
      created_at: nowIso
    };
    store.participants.push(created);
    writeDevStore(store);
    return { success: true, status: 201, participant: created };
  }

  if (!schemaReady && !usingDevFallback) {
    return {
      success: false,
      status: 503,
      error: 'Giveaway database tables are not initialized yet. Please run supabase/giveaway_referrals.sql.'
    };
  }

  const { data: taken } = await supabaseAdmin
    .from('giveaway_participants')
    .select('id')
    .eq('round_number', config.round_number)
    .eq('username', checked.username)
    .maybeSingle();

  if (taken) {
    return { success: false, status: 409, error: 'Username is already taken. Try another one!' };
  }

  const { data: inserted, error } = await supabaseAdmin
    .from('giveaway_participants')
    .insert({
      round_number: config.round_number,
      username: checked.username,
      ip_hash: identity.ipHash,
      device_id: identity.deviceId,
      browser_fp: identity.browserFp,
      user_agent_hash: identity.userAgentHash,
      last_seen_at: nowIso
    })
    .select('*')
    .single();

  if (error) {
    if (error.code === '23505') {
      return { success: false, status: 409, error: 'Username was just claimed by someone else. Please pick another!' };
    }
    return { success: false, status: 500, error: 'Could not reserve giveaway username right now.' };
  }

  return { success: true, status: 201, participant: inserted as GiveawayParticipant };
}

export async function recordReferralOpen(
  rawUsername: unknown,
  visitor: VisitorIdentity,
  landingPath = '/referral'
): Promise<{ recorded: boolean; reason: string; username?: string }> {
  const username = normalizeUsername(rawUsername);
  if (!username || username.length < 3 || RESERVED_USERNAMES.has(username)) {
    return { recorded: false, reason: 'invalid_username' };
  }

  const { config, schemaReady, usingDevFallback } = await getGiveawayConfig();
  if (!config.is_active) {
    return { recorded: false, reason: 'giveaway_inactive' };
  }

  const cleanPath = String(landingPath || '/referral').slice(0, 120);

  if (!schemaReady && usingDevFallback) {
    const store = readDevStore();
    const owner = store.participants.find(
      (p) => p.round_number === config.round_number && p.username === username && !p.is_banned
    );
    if (!owner) return { recorded: false, reason: 'participant_not_found' };

    const sameDevice =
      owner.device_id === visitor.deviceId ||
      (visitor.candidateDeviceIds || []).includes(owner.device_id);
    const sameBrowserSameIp =
      Boolean(visitor.browserFp) &&
      owner.ip_hash === visitor.ipHash &&
      owner.browser_fp === visitor.browserFp;
    const bareIpMatch = !visitor.browserFp && owner.ip_hash === visitor.ipHash;
    if (sameDevice || sameBrowserSameIp || bareIpMatch) {
      return { recorded: false, reason: 'self_open_blocked', username };
    }

    const dup = store.opens.some(
      (o) =>
        o.round_number === config.round_number &&
        o.referrer_username === username &&
        (o.visitor_ip_hash === visitor.ipHash || o.visitor_device_id === visitor.deviceId)
    );
    if (dup) return { recorded: false, reason: 'duplicate_open', username };

    store.opens.push({
      id: crypto.randomUUID(),
      round_number: config.round_number,
      participant_id: owner.id,
      referrer_username: username,
      visitor_ip_hash: visitor.ipHash,
      visitor_device_id: visitor.deviceId,
      visitor_browser_fp: visitor.browserFp,
      landing_path: cleanPath,
      created_at: new Date().toISOString()
    });
    owner.opens_count = store.opens.filter((o) => o.participant_id === owner.id).length;
    writeDevStore(store);
    return { recorded: true, reason: 'ok', username };
  }

  if (!schemaReady) {
    return { recorded: false, reason: 'schema_not_ready' };
  }

  const { data: owner } = await supabaseAdmin
    .from('giveaway_participants')
    .select('*')
    .eq('round_number', config.round_number)
    .eq('username', username)
    .maybeSingle();

  if (!owner || owner.is_banned) {
    return { recorded: false, reason: 'participant_not_found' };
  }

  const sameDevice =
    owner.device_id === visitor.deviceId ||
    (visitor.candidateDeviceIds || []).includes(owner.device_id);
  const sameBrowserSameIp =
    Boolean(visitor.browserFp) &&
    owner.ip_hash === visitor.ipHash &&
    owner.browser_fp === visitor.browserFp;
  const bareIpMatch = !visitor.browserFp && owner.ip_hash === visitor.ipHash;
  if (sameDevice || sameBrowserSameIp || bareIpMatch) {
    return { recorded: false, reason: 'self_open_blocked', username };
  }

  const { error: insertErr } = await supabaseAdmin.from('giveaway_opens').insert({
    round_number: config.round_number,
    participant_id: owner.id,
    referrer_username: username,
    visitor_ip_hash: visitor.ipHash,
    visitor_device_id: visitor.deviceId,
    visitor_browser_fp: visitor.browserFp,
    landing_path: cleanPath
  });

  if (insertErr) {
    if (insertErr.code === '23505') {
      return { recorded: false, reason: 'duplicate_open', username };
    }
    return { recorded: false, reason: 'open_insert_error', username };
  }

  const { count } = await supabaseAdmin
    .from('giveaway_opens')
    .select('id', { count: 'exact', head: true })
    .eq('participant_id', owner.id);

  await supabaseAdmin
    .from('giveaway_participants')
    .update({ opens_count: count ?? (owner.opens_count || 0) + 1 })
    .eq('id', owner.id);

  return { recorded: true, reason: 'ok', username };
}

async function recomputeParticipantConnectionCounts(participantId: string): Promise<void> {
  const [totalRes, liveRes] = await Promise.all([
    supabaseAdmin
      .from('giveaway_connections')
      .select('id', { count: 'exact', head: true })
      .eq('participant_id', participantId),
    supabaseAdmin
      .from('giveaway_connections')
      .select('id', { count: 'exact', head: true })
      .eq('participant_id', participantId)
      .eq('status', 'connected')
  ]);

  await supabaseAdmin
    .from('giveaway_participants')
    .update({
      verified_referrals_count: totalRes.count ?? 0,
      live_connected_count: liveRes.count ?? 0,
      last_seen_at: new Date().toISOString()
    })
    .eq('id', participantId);
}

export async function recordBotConnectionEvent(params: {
  phone: string;
  refCode?: string | null;
  botType?: string;
  workerNodeId?: string;
  status?: string;
}): Promise<{
  success: boolean;
  verified: boolean;
  reason: string;
  referrer?: string;
}> {
  const digits = normalizePhoneDigits(params.phone);
  if (!digits || digits.length < 10 || digits.length > 15) {
    return { success: false, verified: false, reason: 'invalid_phone' };
  }

  const phoneHmac = hashIdentifier(digits, 'phone');
  const maskedPhone = maskPhoneNumber(digits);
  const botType: 'main' | 'mini' = String(params.botType || '').toLowerCase() === 'mini' ? 'mini' : 'main';
  const rawStatus = String(params.status || 'connected').toLowerCase().trim();
  const status: 'connected' | 'disconnected' | 'logged_out' =
    rawStatus === 'disconnected' || rawStatus === 'logged_out' ? rawStatus : 'connected';
  const workerNodeId = String(params.workerNodeId || '').slice(0, 80);
  const cleanRef = normalizeUsername(params.refCode);

  const { config, schemaReady, usingDevFallback } = await getGiveawayConfig();
  const nowIso = new Date().toISOString();

  if (!schemaReady && usingDevFallback) {
    const store = readDevStore();
    let conn = store.connections.find(
      (c) => c.round_number === config.round_number && c.phone_hmac === phoneHmac
    );

    if (conn) {
      conn.status = status;
      conn.bot_type = botType;
      if (workerNodeId) conn.worker_node_id = workerNodeId;
      conn.last_status_at = nowIso;
      const owner = store.participants.find((p) => p.id === conn!.participant_id);
      if (owner) {
        owner.verified_referrals_count = store.connections.filter((c) => c.participant_id === owner.id).length;
        owner.live_connected_count = store.connections.filter(
          (c) => c.participant_id === owner.id && c.status === 'connected'
        ).length;
      }
      writeDevStore(store);
      return { success: true, verified: true, reason: 'status_updated', referrer: conn.referrer_username };
    }

    if (status !== 'connected' || !cleanRef) {
      return { success: true, verified: false, reason: 'no_matching_giveaway_referral' };
    }

    const participant = store.participants.find(
      (p) => p.round_number === config.round_number && p.username === cleanRef && !p.is_banned
    );
    if (!participant) {
      return { success: true, verified: false, reason: 'referrer_not_found' };
    }

    conn = {
      id: crypto.randomUUID(),
      round_number: config.round_number,
      participant_id: participant.id,
      referrer_username: participant.username,
      phone_hmac: phoneHmac,
      masked_phone: maskedPhone,
      bot_type: botType,
      worker_node_id: workerNodeId,
      status: 'connected',
      verified_at: nowIso,
      last_status_at: nowIso
    };
    store.connections.push(conn);
    participant.verified_referrals_count = store.connections.filter((c) => c.participant_id === participant.id).length;
    participant.live_connected_count = store.connections.filter(
      (c) => c.participant_id === participant.id && c.status === 'connected'
    ).length;
    writeDevStore(store);
    return { success: true, verified: true, reason: 'recorded_new_referral', referrer: participant.username };
  }

  if (!schemaReady) {
    return { success: false, verified: false, reason: 'schema_not_ready' };
  }

  const { data: existingConn } = await supabaseAdmin
    .from('giveaway_connections')
    .select('*')
    .eq('round_number', config.round_number)
    .eq('phone_hmac', phoneHmac)
    .maybeSingle();

  if (existingConn) {
    if (
      existingConn.status === status &&
      existingConn.bot_type === botType &&
      (!workerNodeId || existingConn.worker_node_id === workerNodeId)
    ) {
      return {
        success: true,
        verified: true,
        reason: 'already_recorded',
        referrer: existingConn.referrer_username
      };
    }

    await supabaseAdmin
      .from('giveaway_connections')
      .update({
        status,
        bot_type: botType,
        ...(workerNodeId ? { worker_node_id: workerNodeId } : {}),
        last_status_at: nowIso
      })
      .eq('id', existingConn.id);

    await recomputeParticipantConnectionCounts(existingConn.participant_id);
    return {
      success: true,
      verified: true,
      reason: 'status_updated',
      referrer: existingConn.referrer_username
    };
  }

  if (status !== 'connected' || !cleanRef) {
    return { success: true, verified: false, reason: 'no_matching_giveaway_referral' };
  }

  const { data: participant } = await supabaseAdmin
    .from('giveaway_participants')
    .select('*')
    .eq('round_number', config.round_number)
    .eq('username', cleanRef)
    .maybeSingle();

  if (!participant || participant.is_banned) {
    return { success: true, verified: false, reason: 'referrer_not_found' };
  }

  const { error: insertErr } = await supabaseAdmin.from('giveaway_connections').insert({
    round_number: config.round_number,
    participant_id: participant.id,
    referrer_username: participant.username,
    phone_hmac: phoneHmac,
    masked_phone: maskedPhone,
    bot_type: botType,
    worker_node_id: workerNodeId,
    status: 'connected',
    verified_at: nowIso,
    last_status_at: nowIso
  });

  if (insertErr && insertErr.code !== '23505') {
    return { success: false, verified: false, reason: 'insert_failed' };
  }

  await recomputeParticipantConnectionCounts(participant.id);
  return {
    success: true,
    verified: true,
    reason: 'recorded_new_referral',
    referrer: participant.username
  };
}

/** Fast DB check so /api/referral/verify-pair skips probing Heroku when webhook already recorded the link. */
export async function findRecordedConnectedReferral(
  rawPhone: string
): Promise<{ verified: boolean; referrer?: string }> {
  const digits = normalizePhoneDigits(rawPhone);
  if (!digits || digits.length < 10 || digits.length > 15) {
    return { verified: false };
  }
  const phoneHmac = hashIdentifier(digits, 'phone');
  const { config, schemaReady, usingDevFallback } = await getGiveawayConfig();

  if (!schemaReady && usingDevFallback) {
    const store = readDevStore();
    const hit = store.connections.find(
      (c) => c.round_number === config.round_number && c.phone_hmac === phoneHmac && c.status === 'connected'
    );
    return hit ? { verified: true, referrer: hit.referrer_username } : { verified: false };
  }
  if (!schemaReady) return { verified: false };

  const { data: conn } = await supabaseAdmin
    .from('giveaway_connections')
    .select('referrer_username, status')
    .eq('round_number', config.round_number)
    .eq('phone_hmac', phoneHmac)
    .maybeSingle();

  if (conn && conn.status === 'connected') {
    return { verified: true, referrer: conn.referrer_username };
  }
  return { verified: false };
}

export async function getLeaderboardSnapshot(options?: {
  limit?: number;
  search?: string;
  myParticipantId?: string | null;
}): Promise<{
  config: GiveawayConfig;
  summary: GiveawaySummary;
  entries: PublicParticipantEntry[];
  myRank: number | null;
  schemaReady: boolean;
  usingDevFallback: boolean;
}> {
  const { config, schemaReady, usingDevFallback } = await getGiveawayConfig();
  const limit = Math.min(Math.max(Number(options?.limit || 50), 1), 100);
  const search = normalizeUsername(options?.search);

  let rows: GiveawayParticipant[] = [];

  if (!schemaReady && usingDevFallback) {
    const store = readDevStore();
    rows = store.participants
      .filter((p) => p.round_number === config.round_number && !p.is_banned)
      .sort((a, b) => {
        if (b.verified_referrals_count !== a.verified_referrals_count) {
          return b.verified_referrals_count - a.verified_referrals_count;
        }
        if (b.live_connected_count !== a.live_connected_count) {
          return b.live_connected_count - a.live_connected_count;
        }
        if (b.opens_count !== a.opens_count) {
          return b.opens_count - a.opens_count;
        }
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      });
  } else if (schemaReady) {
    const { data } = await supabaseAdmin
      .from('giveaway_participants')
      .select('id, round_number, username, opens_count, verified_referrals_count, live_connected_count, is_banned, created_at')
      .eq('round_number', config.round_number)
      .eq('is_banned', false)
      .order('verified_referrals_count', { ascending: false })
      .order('live_connected_count', { ascending: false })
      .order('opens_count', { ascending: false })
      .order('created_at', { ascending: true })
      .limit(1000);

    rows = (data || []) as GiveawayParticipant[];
  }

  const summary: GiveawaySummary = {
    totalParticipants: rows.length,
    totalOpens: rows.reduce((sum, r) => sum + (Number(r.opens_count) || 0), 0),
    totalVerifiedReferrals: rows.reduce((sum, r) => sum + (Number(r.verified_referrals_count) || 0), 0),
    totalLiveConnected: rows.reduce((sum, r) => sum + (Number(r.live_connected_count) || 0), 0)
  };

  let myRank: number | null = null;
  const ranked: PublicParticipantEntry[] = rows.map((row, idx) => {
    const rank = idx + 1;
    const isMe = Boolean(options?.myParticipantId && row.id === options.myParticipantId);
    if (isMe) myRank = rank;
    return {
      rank,
      username: row.username,
      opensCount: Number(row.opens_count) || 0,
      verifiedReferralsCount: Number(row.verified_referrals_count) || 0,
      liveConnectedCount: Number(row.live_connected_count) || 0,
      createdAt: row.created_at,
      ...(isMe ? { isMe: true } : {})
    };
  });

  const filtered = search
    ? ranked.filter((item) => item.username.includes(search)).slice(0, limit)
    : ranked.slice(0, limit);

  return {
    config,
    summary,
    entries: filtered,
    myRank,
    schemaReady,
    usingDevFallback
  };
}

// ============================================================================
// ADMIN HELPERS
// ============================================================================

export async function getAdminGiveawayOverview(): Promise<{
  config: GiveawayConfig;
  summary: GiveawaySummary;
  participants: GiveawayParticipant[];
  recentConnections: GiveawayConnectionRow[];
  schemaReady: boolean;
  usingDevFallback: boolean;
}> {
  const { config, schemaReady, usingDevFallback } = await getGiveawayConfig();

  if (!schemaReady && usingDevFallback) {
    const store = readDevStore();
    const participants = store.participants
      .filter((p) => p.round_number === config.round_number)
      .sort((a, b) => b.verified_referrals_count - a.verified_referrals_count || b.opens_count - a.opens_count);
    const activeRows = participants.filter((p) => !p.is_banned);
    return {
      config,
      summary: {
        totalParticipants: activeRows.length,
        totalOpens: activeRows.reduce((s, r) => s + r.opens_count, 0),
        totalVerifiedReferrals: activeRows.reduce((s, r) => s + r.verified_referrals_count, 0),
        totalLiveConnected: activeRows.reduce((s, r) => s + r.live_connected_count, 0)
      },
      participants,
      recentConnections: store.connections
        .filter((c) => c.round_number === config.round_number)
        .slice(-50)
        .reverse(),
      schemaReady,
      usingDevFallback
    };
  }

  if (!schemaReady) {
    return {
      config,
      summary: { totalParticipants: 0, totalOpens: 0, totalVerifiedReferrals: 0, totalLiveConnected: 0 },
      participants: [],
      recentConnections: [],
      schemaReady: false,
      usingDevFallback: false
    };
  }

  const [partRes, connRes] = await Promise.all([
    supabaseAdmin
      .from('giveaway_participants')
      .select('*')
      .eq('round_number', config.round_number)
      .order('verified_referrals_count', { ascending: false })
      .order('live_connected_count', { ascending: false })
      .order('opens_count', { ascending: false })
      .limit(300),
    supabaseAdmin
      .from('giveaway_connections')
      .select('*')
      .eq('round_number', config.round_number)
      .order('last_status_at', { ascending: false })
      .limit(80)
  ]);

  const participants = (partRes.data || []) as GiveawayParticipant[];
  const activeRows = participants.filter((p) => !p.is_banned);

  return {
    config,
    summary: {
      totalParticipants: activeRows.length,
      totalOpens: activeRows.reduce((s, r) => s + (Number(r.opens_count) || 0), 0),
      totalVerifiedReferrals: activeRows.reduce((s, r) => s + (Number(r.verified_referrals_count) || 0), 0),
      totalLiveConnected: activeRows.reduce((s, r) => s + (Number(r.live_connected_count) || 0), 0)
    },
    participants,
    recentConnections: (connRes.data || []) as GiveawayConnectionRow[],
    schemaReady: true,
    usingDevFallback: false
  };
}

export async function updateGiveawayConfigAdmin(patch: {
  title?: string;
  subtitle?: string;
  prize_text?: string;
  rules_text?: string;
  is_active?: boolean;
  ends_at?: string;
}): Promise<{ success: boolean; config: GiveawayConfig; error?: string }> {
  const { config, schemaReady, usingDevFallback } = await getGiveawayConfig();
  const updated: GiveawayConfig = {
    ...config,
    title: typeof patch.title === 'string' && patch.title.trim() ? patch.title.trim().slice(0, 140) : config.title,
    subtitle: typeof patch.subtitle === 'string' && patch.subtitle.trim() ? patch.subtitle.trim().slice(0, 280) : config.subtitle,
    prize_text: typeof patch.prize_text === 'string' && patch.prize_text.trim() ? patch.prize_text.trim().slice(0, 160) : config.prize_text,
    rules_text: typeof patch.rules_text === 'string' && patch.rules_text.trim() ? patch.rules_text.trim().slice(0, 400) : config.rules_text,
    is_active: typeof patch.is_active === 'boolean' ? patch.is_active : config.is_active,
    ends_at:
      patch.ends_at && !isNaN(new Date(patch.ends_at).getTime())
        ? new Date(patch.ends_at).toISOString()
        : config.ends_at,
    updated_at: new Date().toISOString()
  };

  if (!schemaReady && usingDevFallback) {
    const store = readDevStore();
    store.config = updated;
    writeDevStore(store);
    return { success: true, config: updated };
  }

  if (!schemaReady) {
    return { success: false, config, error: 'Database schema not migrated yet.' };
  }

  const { error } = await supabaseAdmin.from('giveaway_config').upsert(updated, { onConflict: 'id' });
  if (error) {
    return { success: false, config, error: error.message };
  }
  return { success: true, config: updated };
}

export async function setParticipantBanStatus(
  participantId: string,
  isBanned: boolean,
  banReason = ''
): Promise<{ success: boolean; error?: string }> {
  const { schemaReady, usingDevFallback } = await getGiveawayConfig();

  if (!schemaReady && usingDevFallback) {
    const store = readDevStore();
    const target = store.participants.find((p) => p.id === participantId);
    if (!target) return { success: false, error: 'Participant not found.' };
    target.is_banned = isBanned;
    target.ban_reason = isBanned ? String(banReason || 'Disqualified by admin').slice(0, 200) : '';
    writeDevStore(store);
    return { success: true };
  }

  if (!schemaReady) {
    return { success: false, error: 'Database schema not migrated yet.' };
  }

  const { error } = await supabaseAdmin
    .from('giveaway_participants')
    .update({
      is_banned: isBanned,
      ban_reason: isBanned ? String(banReason || 'Disqualified by admin').slice(0, 200) : ''
    })
    .eq('id', participantId);

  if (error) return { success: false, error: error.message };
  return { success: true };
}

export async function startNextGiveawayRound(daysDuration = 4): Promise<{
  success: boolean;
  config?: GiveawayConfig;
  error?: string;
}> {
  const { config, schemaReady, usingDevFallback } = await getGiveawayConfig();
  const safeDays = Math.min(Math.max(Number(daysDuration) || 4, 1), 90);
  const now = Date.now();

  const nextConfig: GiveawayConfig = {
    ...config,
    round_number: Number(config.round_number || 1) + 1,
    is_active: true,
    starts_at: new Date(now).toISOString(),
    ends_at: new Date(now + safeDays * 24 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(now).toISOString()
  };

  if (!schemaReady && usingDevFallback) {
    const store = readDevStore();
    store.config = nextConfig;
    writeDevStore(store);
    return { success: true, config: nextConfig };
  }

  if (!schemaReady) {
    return { success: false, error: 'Database schema not migrated yet.' };
  }

  const { error } = await supabaseAdmin.from('giveaway_config').upsert(nextConfig, { onConflict: 'id' });
  if (error) return { success: false, error: error.message };
  return { success: true, config: nextConfig };
}
