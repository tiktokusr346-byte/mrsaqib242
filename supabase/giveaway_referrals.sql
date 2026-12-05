-- ============================================================================
-- SAQIB BOT :: ZERO-SIGNUP GIVEAWAY & REFERRAL SYSTEM SCHEMA
-- Run in Supabase Dashboard -> SQL Editor -> New Query -> Run
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Giveaway Round & Banner Configuration
CREATE TABLE IF NOT EXISTS public.giveaway_config (
    id TEXT PRIMARY KEY DEFAULT 'active',
    round_number INTEGER NOT NULL DEFAULT 1,
    title TEXT NOT NULL DEFAULT 'Saqib Bot Official Channel Giveaway',
    subtitle TEXT NOT NULL DEFAULT 'Share your Refferal link — visitors open & pair Saqib WhatsApp Bot and you climb the live leaderboard!',
    prize_text TEXT NOT NULL DEFAULT 'Official WhatsApp Channel + VIP Bot Access',
    rules_text TEXT NOT NULL DEFAULT 'Zero signup required. One username per IP & device. Self-opens and duplicate hits are automatically blocked.',
    is_active BOOLEAN NOT NULL DEFAULT true,
    starts_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ends_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '3 days 23 hours'),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.giveaway_config (id, round_number, title, prize_text)
VALUES (
    'active',
    1,
    'Saqib Bot Official Channel Giveaway',
    'Official WhatsApp Channel + VIP Bot Access'
)
ON CONFLICT (id) DO NOTHING;

-- 2. Zero-Signup Participants (1 username per IP / Device per round)
CREATE TABLE IF NOT EXISTS public.giveaway_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    round_number INTEGER NOT NULL DEFAULT 1,
    username TEXT NOT NULL,
    ip_hash TEXT NOT NULL,
    device_id TEXT NOT NULL,
    browser_fp TEXT NOT NULL DEFAULT '',
    user_agent_hash TEXT NOT NULL DEFAULT '',
    opens_count INTEGER NOT NULL DEFAULT 0,
    verified_referrals_count INTEGER NOT NULL DEFAULT 0,
    live_connected_count INTEGER NOT NULL DEFAULT 0,
    is_banned BOOLEAN NOT NULL DEFAULT false,
    ban_reason TEXT NOT NULL DEFAULT '',
    last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT giveaway_participants_round_username_uniq UNIQUE (round_number, username)
);

CREATE INDEX IF NOT EXISTS idx_giveaway_participants_round_rank
    ON public.giveaway_participants (round_number, is_banned, verified_referrals_count DESC, live_connected_count DESC, opens_count DESC, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_giveaway_participants_round_ip
    ON public.giveaway_participants (round_number, ip_hash);

CREATE INDEX IF NOT EXISTS idx_giveaway_participants_round_device
    ON public.giveaway_participants (round_number, device_id);

-- 3. Deduplicated Link Opens (blocks F5 spam & same-person multi-clicks)
CREATE TABLE IF NOT EXISTS public.giveaway_opens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    round_number INTEGER NOT NULL DEFAULT 1,
    participant_id UUID NOT NULL REFERENCES public.giveaway_participants(id) ON DELETE CASCADE,
    referrer_username TEXT NOT NULL,
    visitor_ip_hash TEXT NOT NULL,
    visitor_device_id TEXT NOT NULL,
    visitor_browser_fp TEXT NOT NULL DEFAULT '',
    landing_path TEXT NOT NULL DEFAULT '/referral',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT giveaway_opens_uniq_ip UNIQUE (round_number, referrer_username, visitor_ip_hash),
    CONSTRAINT giveaway_opens_uniq_device UNIQUE (round_number, referrer_username, visitor_device_id)
);

CREATE INDEX IF NOT EXISTS idx_giveaway_opens_participant
    ON public.giveaway_opens (participant_id);

-- 4. Verified Bot Pairings & Real-Time Live Connection Tracking (Main + Mini)
CREATE TABLE IF NOT EXISTS public.giveaway_connections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    round_number INTEGER NOT NULL DEFAULT 1,
    participant_id UUID NOT NULL REFERENCES public.giveaway_participants(id) ON DELETE CASCADE,
    referrer_username TEXT NOT NULL,
    phone_hmac TEXT NOT NULL,
    masked_phone TEXT NOT NULL DEFAULT '+***',
    bot_type TEXT NOT NULL DEFAULT 'main' CHECK (bot_type IN ('main', 'mini')),
    worker_node_id TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'connected' CHECK (status IN ('connected', 'disconnected', 'logged_out')),
    verified_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_status_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT giveaway_connections_round_phone_uniq UNIQUE (round_number, phone_hmac)
);

CREATE INDEX IF NOT EXISTS idx_giveaway_connections_participant_status
    ON public.giveaway_connections (participant_id, status);

-- 5. Lock Down RLS: Only Server Service Role (`supabaseAdmin`) Reads & Writes PII/Hashes
ALTER TABLE public.giveaway_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.giveaway_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.giveaway_opens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.giveaway_connections ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public deny giveaway_config" ON public.giveaway_config;
CREATE POLICY "Public deny giveaway_config" ON public.giveaway_config FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);

DROP POLICY IF EXISTS "Public deny giveaway_participants" ON public.giveaway_participants;
CREATE POLICY "Public deny giveaway_participants" ON public.giveaway_participants FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);

DROP POLICY IF EXISTS "Public deny giveaway_opens" ON public.giveaway_opens;
CREATE POLICY "Public deny giveaway_opens" ON public.giveaway_opens FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);

DROP POLICY IF EXISTS "Public deny giveaway_connections" ON public.giveaway_connections;
CREATE POLICY "Public deny giveaway_connections" ON public.giveaway_connections FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);
