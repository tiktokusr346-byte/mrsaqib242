import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { Gift, ArrowRight, Sparkles } from 'lucide-react';
import {
  getClientBrowserFingerprint,
  getOrCreateClientDeviceId
} from '../../lib/visitorFingerprint';

export default function ReferralRedirectPage() {
  const router = useRouter();
  const [resolvedRef, setResolvedRef] = useState('');

  useEffect(() => {
    if (!router.isReady) return;
    const raw = String(router.query.username || '')
      .trim()
      .toLowerCase()
      .replace(/^@+/, '')
      .replace(/[^a-z0-9_-]/g, '');

    if (!raw || raw.length < 3) {
      router.replace('/referral');
      return;
    }

    setResolvedRef(raw);
    document.cookie = `sigma_ref=${encodeURIComponent(raw)}; path=/; max-age=604800; SameSite=Lax`;
    try {
      window.localStorage.setItem('sigma_ref', raw);
    } catch {}

    const deviceId = getOrCreateClientDeviceId();
    const browserFp = getClientBrowserFingerprint();

    fetch('/api/referral/open', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ref: raw,
        deviceId,
        browserFp,
        landingPath: `/r/${raw}`
      })
    })
      .catch(() => null)
      .finally(() => {
        router.replace(`/bot?ref=${encodeURIComponent(raw)}`);
      });
  }, [router]);

  const targetHref = resolvedRef ? `/bot?ref=${encodeURIComponent(resolvedRef)}` : '/bot';

  return (
    <div className="min-h-screen bg-[#ecfdf5] text-slate-900 flex items-center justify-center p-4">
      <Head>
        <title key="title">Saqib Bot Invite · Connecting Referral</title>
        <meta key="robots" name="robots" content="noindex, follow" />
      </Head>

      <main className="max-w-md w-full bg-white/90 backdrop-blur-xl rounded-3xl p-6 shadow-xl border border-emerald-200 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-md">
          <Gift size={26} />
        </div>
        <h1 className="text-xl font-black text-slate-900">
          {resolvedRef ? `Invited by @${resolvedRef}` : 'Opening Saqib Bot Giveaway...'}
        </h1>
        <p className="text-xs text-slate-600 leading-relaxed">
          Redirecting you to the official Saqib Bot pairing portal (Main 49-Node + Mini 74-Node Cloud) with your giveaway referral attached.
        </p>

        <div className="pt-2 flex flex-col gap-2.5">
          <Link
            href={targetHref}
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs inline-flex items-center justify-center gap-2"
          >
            <Sparkles size={14} />
            Continue to Saqib Bot Pairing
            <ArrowRight size={14} />
          </Link>
          <Link
            href="/referral"
            className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
          >
            View Giveaway Leaderboard
          </Link>
        </div>
      </main>
    </div>
  );
}
