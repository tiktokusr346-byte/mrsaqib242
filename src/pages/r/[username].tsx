import type { GetServerSideProps } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { ArrowRight, Gift } from 'lucide-react';
import {
  recordReferralOpen,
  resolveVisitorIdentity,
  setCookieHeader
} from '../../lib/giveawayService';

const PREVIEW_BOT_UA_RE = /whatsapp|facebookexternalhit|facebot|telegrambot|twitterbot|discordbot|slackbot|googlebot|bingbot|linkedinbot|applebot|petalbot/i;

export const getServerSideProps: GetServerSideProps = async (context) => {
  const raw = String(context.params?.username || '')
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9_-]/g, '');

  if (!raw || raw.length < 3 || raw.length > 24) {
    return {
      redirect: {
        destination: '/referral',
        permanent: false
      }
    };
  }

  const isProd = process.env.NODE_ENV === 'production';
  const cookieParts = [
    `sigma_ref=${encodeURIComponent(raw)}`,
    'Path=/',
    'Max-Age=604800',
    'SameSite=Lax'
  ];
  if (isProd) cookieParts.push('Secure');
  setCookieHeader(context.res, cookieParts.join('; '));

  const ua = String(context.req.headers['user-agent'] || '');
  if (!PREVIEW_BOT_UA_RE.test(ua)) {
    try {
      const identity = resolveVisitorIdentity(context.req, context.res, {
        issueCookieIfMissing: true
      });
      await recordReferralOpen(raw, identity, `/r/${raw}`).catch(() => {});
    } catch {
      // Non-blocking server-side open capture
    }
  }

  return {
    redirect: {
      destination: `/bot?ref=${encodeURIComponent(raw)}`,
      permanent: false
    }
  };
};

export default function ReferralRedirectPage() {
  const router = useRouter();
  const cleanRef = String(router.query.username || '')
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9_-]/g, '');
  const targetHref = cleanRef ? `/bot?ref=${encodeURIComponent(cleanRef)}` : '/bot';

  useEffect(() => {
    if (!router.isReady) return;
    router.replace(targetHref);
  }, [router, targetHref]);

  return (
    <div className="min-h-screen bg-[#ecfdf5] text-slate-900 flex items-center justify-center p-4">
      <Head>
        <title key="title">Free 24/7 WhatsApp Bot · Saqib MD</title>
        <meta key="robots" name="robots" content="noindex, follow" />
      </Head>
      <main className="max-w-sm w-full bg-white/90 rounded-2xl p-5 shadow-md border border-emerald-200 text-center space-y-3">
        <div className="w-11 h-11 mx-auto rounded-2xl bg-emerald-600 text-white flex items-center justify-center">
          <Gift size={20} />
        </div>
        <p className="text-sm font-bold text-slate-800">Opening WhatsApp Bot Pairing...</p>
        <Link
          href={targetHref}
          className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs inline-flex items-center justify-center gap-1.5"
        >
          <span>Open Pairing Site</span>
          <ArrowRight size={14} />
        </Link>
      </main>
    </div>
  );
}
