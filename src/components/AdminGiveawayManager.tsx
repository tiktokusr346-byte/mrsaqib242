import React, { useCallback, useEffect, useState } from 'react';
import {
  Ban,
  CheckCircle2,
  Copy,
  Database,
  Gift,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  ShieldAlert,
  Sparkles,
  Trophy,
  Users,
  Wifi
} from 'lucide-react';

interface AdminGiveawayManagerProps {
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

interface GiveawayConfig {
  round_number: number;
  title: string;
  subtitle: string;
  prize_text: string;
  rules_text: string;
  is_active: boolean;
  starts_at: string;
  ends_at: string;
}

interface AdminParticipant {
  id: string;
  username: string;
  ip_hash: string;
  device_id: string;
  opens_count: number;
  verified_referrals_count: number;
  live_connected_count: number;
  is_banned: boolean;
  ban_reason: string;
  created_at: string;
}

interface AdminConnection {
  id: string;
  referrer_username: string;
  masked_phone: string;
  bot_type: 'main' | 'mini';
  worker_node_id: string;
  status: 'connected' | 'disconnected' | 'logged_out';
  last_status_at: string;
}

export default function AdminGiveawayManager({ onNotify }: AdminGiveawayManagerProps) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [schemaReady, setSchemaReady] = useState(true);
  const [usingDevFallback, setUsingDevFallback] = useState(false);
  const [migrationSql, setMigrationSql] = useState('');
  const [search, setSearch] = useState('');

  const [config, setConfig] = useState<GiveawayConfig>({
    round_number: 1,
    title: 'Saqib Bot Official Channel Giveaway',
    subtitle: 'Share your Refferal link — visitors open & pair Saqib WhatsApp Bot and you climb the live leaderboard!',
    prize_text: 'Official WhatsApp Channel + VIP Bot Access',
    rules_text: 'Zero signup required. One username per IP & device. Self-opens and duplicate hits are automatically blocked.',
    is_active: true,
    starts_at: new Date().toISOString(),
    ends_at: new Date(Date.now() + (3 * 24 + 23) * 60 * 60 * 1000).toISOString()
  });

  const [endsAtInput, setEndsAtInput] = useState('');
  const [summary, setSummary] = useState({
    totalParticipants: 0,
    totalOpens: 0,
    totalVerifiedReferrals: 0,
    totalLiveConnected: 0
  });
  const [participants, setParticipants] = useState<AdminParticipant[]>([]);
  const [recentConnections, setRecentConnections] = useState<AdminConnection[]>([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/giveaway', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok || !data.success) {
        onNotify(data.error || 'Failed to load giveaway data', 'error');
        return;
      }
      setSchemaReady(Boolean(data.schemaReady));
      setUsingDevFallback(Boolean(data.usingDevFallback));
      setMigrationSql(data.migrationSql || '');
      if (data.config) {
        setConfig(data.config);
        const dt = new Date(data.config.ends_at);
        if (!isNaN(dt.getTime())) {
          setEndsAtInput(new Date(dt.getTime() - dt.getTimezoneOffset() * 60000).toISOString().slice(0, 16));
        }
      }
      setSummary(data.summary || { totalParticipants: 0, totalOpens: 0, totalVerifiedReferrals: 0, totalLiveConnected: 0 });
      setParticipants(Array.isArray(data.participants) ? data.participants : []);
      setRecentConnections(Array.isArray(data.recentConnections) ? data.recentConnections : []);
    } catch {
      onNotify('Network error loading giveaway overview', 'error');
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/giveaway', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update_config',
          title: config.title,
          subtitle: config.subtitle,
          prize_text: config.prize_text,
          rules_text: config.rules_text,
          is_active: config.is_active,
          ends_at: endsAtInput ? new Date(endsAtInput).toISOString() : config.ends_at
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        onNotify(data.error || 'Failed to save settings', 'error');
        return;
      }
      onNotify('Giveaway settings saved!', 'success');
      await loadData();
    } catch {
      onNotify('Error saving giveaway settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleBanToggle = async (p: AdminParticipant) => {
    const nextAction = p.is_banned ? 'unban' : 'ban';
    const reason =
      nextAction === 'ban'
        ? window.prompt(`Disqualify @${p.username}? Enter reason (optional):`, 'Suspected spam / fake traffic') ?? null
        : '';
    if (nextAction === 'ban' && reason === null) return;

    try {
      const res = await fetch('/api/admin/giveaway', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: nextAction,
          participantId: p.id,
          reason: reason || 'Disqualified by admin'
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        onNotify(data.error || 'Action failed', 'error');
        return;
      }
      onNotify(nextAction === 'ban' ? `@${p.username} disqualified.` : `@${p.username} restored.`, 'success');
      await loadData();
    } catch {
      onNotify('Failed to update participant status', 'error');
    }
  };

  const handleStartNextRound = async () => {
    const daysInput = window.prompt('Start next giveaway round? Duration in days (4 displays ~3d 23h):', '4');
    if (!daysInput) return;
    const days = Math.min(Math.max(Number(daysInput) || 4, 1), 90);

    try {
      const res = await fetch('/api/admin/giveaway', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'next_round', daysDuration: days })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        onNotify(data.error || 'Could not start next round', 'error');
        return;
      }
      onNotify(`Round #${data.config?.round_number} started cleanly!`, 'success');
      await loadData();
    } catch {
      onNotify('Error starting new round', 'error');
    }
  };

  const filteredParticipants = participants.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return p.username.includes(q) || p.ip_hash.slice(0, 8).includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-white flex items-center gap-2.5">
            <Gift className="text-emerald-400" size={22} />
            <span>Refferal Giveaway Control</span>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              Round #{config.round_number}
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Manage prize details, countdown timer, anti-cheat bans, and inspect Main + Mini bot live referral sync.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={loadData}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleStartNextRound}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw size={14} />
            Start Next Round
          </button>
        </div>
      </div>

      {!schemaReady && (
        <div className="p-4 rounded-2xl bg-amber-950/50 border border-amber-500/40 text-xs space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Database size={18} className="text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-amber-200">
                  Supabase Giveaway Tables Not Migrated Yet {usingDevFallback ? '(Local Dev Fallback Active)' : ''}
                </p>
                <p className="text-amber-300/80 mt-0.5">
                  Run <code className="text-amber-100">supabase/giveaway_referrals.sql</code> inside your Supabase SQL Editor to enable production persistence.
                </p>
              </div>
            </div>
            {migrationSql && (
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(migrationSql);
                  onNotify('SQL migration copied to clipboard!', 'success');
                }}
                className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-extrabold text-[11px] flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <Copy size={12} /> Copy SQL
              </button>
            )}
          </div>
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Participants</span>
            <Users size={15} className="text-sky-400" />
          </div>
          <p className="text-2xl font-black text-white">{summary.totalParticipants}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Unique Opens</span>
            <Sparkles size={15} className="text-amber-400" />
          </div>
          <p className="text-2xl font-black text-white">{summary.totalOpens}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Verified Pairs</span>
            <Trophy size={15} className="text-emerald-400" />
          </div>
          <p className="text-2xl font-black text-emerald-400">{summary.totalVerifiedReferrals}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Live Connected Now</span>
            <Wifi size={15} className="text-emerald-400" />
          </div>
          <p className="text-2xl font-black text-emerald-300">{summary.totalLiveConnected}</p>
        </div>
      </div>

      {/* Config Form */}
      <form onSubmit={handleSaveConfig} className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-white">Giveaway Banner &amp; Countdown Settings</h3>
          <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={config.is_active}
              onChange={(e) => setConfig((prev) => ({ ...prev, is_active: e.target.checked }))}
              className="rounded accent-emerald-500"
            />
            <span className={config.is_active ? 'text-emerald-400' : 'text-rose-400'}>
              {config.is_active ? 'Giveaway Active' : 'Paused'}
            </span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <label className="space-y-1.5">
            <span className="text-slate-400 font-semibold block">Headline Title</span>
            <input
              type="text"
              value={config.title}
              onChange={(e) => setConfig((prev) => ({ ...prev, title: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-slate-400 font-semibold block">Prize Label</span>
            <input
              type="text"
              value={config.prize_text}
              onChange={(e) => setConfig((prev) => ({ ...prev, prize_text: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-slate-400 font-semibold block">Subtitle</span>
            <input
              type="text"
              value={config.subtitle}
              onChange={(e) => setConfig((prev) => ({ ...prev, subtitle: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-slate-400 font-semibold block">Round Ends At</span>
            <input
              type="datetime-local"
              value={endsAtInput}
              onChange={(e) => setEndsAtInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
            />
          </label>
        </div>

        <label className="space-y-1.5 text-xs block">
          <span className="text-slate-400 font-semibold block">Rules Summary</span>
          <textarea
            rows={2}
            value={config.rules_text}
            onChange={(e) => setConfig((prev) => ({ ...prev, rules_text: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/10 text-white focus:outline-none focus:border-emerald-500"
          />
        </label>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center gap-2 disabled:opacity-60 cursor-pointer"
          >
            <Save size={14} />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>

      {/* Participants Table */}
      <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-sm font-extrabold text-white">Participants &amp; Anti-Cheat Moderation</h3>
          <div className="relative w-full sm:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Filter username..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-slate-400">
                <th className="py-2.5 px-3">Username</th>
                <th className="py-2.5 px-3">Opens</th>
                <th className="py-2.5 px-3">Verified Pairs</th>
                <th className="py-2.5 px-3">Live Connected</th>
                <th className="py-2.5 px-3">Device / IP Hash</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredParticipants.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-slate-500">
                    No participants yet in Round #{config.round_number}.
                  </td>
                </tr>
              ) : (
                filteredParticipants.map((p) => (
                  <tr key={p.id} className={p.is_banned ? 'opacity-55 bg-rose-950/20' : 'hover:bg-white/[0.02]'}>
                    <td className="py-2.5 px-3 font-bold text-white">@{p.username}</td>
                    <td className="py-2.5 px-3 text-slate-300">{p.opens_count}</td>
                    <td className="py-2.5 px-3 font-bold text-emerald-400">{p.verified_referrals_count}</td>
                    <td className="py-2.5 px-3 font-semibold text-sky-300">{p.live_connected_count}</td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500">
                      {p.device_id.slice(0, 8)} / {p.ip_hash.slice(0, 8)}
                    </td>
                    <td className="py-2.5 px-3">
                      {p.is_banned ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold">
                          <ShieldAlert size={11} /> Banned
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                          <CheckCircle2 size={11} /> Clean
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleBanToggle(p)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer inline-flex items-center gap-1 ${
                          p.is_banned
                            ? 'bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                            : 'bg-rose-500/15 text-rose-300 hover:bg-rose-500/25'
                        }`}
                      >
                        <Ban size={11} />
                        {p.is_banned ? 'Restore' : 'Ban'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Bot Connections */}
      <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
        <h3 className="text-sm font-extrabold text-white">Recent Main + Mini Verified Referrals</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-slate-400">
                <th className="py-2 px-3">Referrer</th>
                <th className="py-2 px-3">Masked Phone</th>
                <th className="py-2 px-3">Bot Engine</th>
                <th className="py-2 px-3">Node</th>
                <th className="py-2 px-3">Status</th>
                <th className="py-2 px-3">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {recentConnections.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-5 text-center text-slate-500">
                    No bot pairings attributed yet in this round.
                  </td>
                </tr>
              ) : (
                recentConnections.map((c) => (
                  <tr key={c.id} className="hover:bg-white/[0.02]">
                    <td className="py-2 px-3 font-bold text-white">@{c.referrer_username}</td>
                    <td className="py-2 px-3 font-mono text-slate-300">{c.masked_phone}</td>
                    <td className="py-2 px-3 uppercase text-[10px] font-extrabold text-sky-300">{c.bot_type}</td>
                    <td className="py-2 px-3 text-slate-400">{c.worker_node_id || 'cluster'}</td>
                    <td className="py-2 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          c.status === 'connected'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-slate-700/40 text-slate-400'
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-slate-500">
                      {new Date(c.last_status_at).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
