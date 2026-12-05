import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import {
  Bot,
  CheckCircle2,
  Cpu,
  Gift,
  Globe,
  ShieldCheck,
  Sparkles,
  Terminal,
  Zap,
  ArrowRight
} from 'lucide-react';

const FAQS = [
  {
    q: 'What is Saqib Bot (MR SAQIB MD)?',
    a: 'Saqib Bot (officially MR SAQIB MD) is a free 24/7 multi-device WhatsApp automation bot engineered by Muhammad Saqib (mrsaqib242). It connects via official WhatsApp 8-character pairing codes or QR scan across a 49-node Main Cluster and a 74-node Sigma Mini Cluster with zero keeping your phone online.'
  },
  {
    q: 'Is Saqib Bot free to connect and use?',
    a: 'Yes. Standard pairing on both the 49-node Main Cluster and 74-node Mini Cluster at https://www.mrsaqib.me/bot is completely free with 24/7 uptime, media downloaders, AI chat, and group moderation.'
  },
  {
    q: 'How do I pair Saqib Bot on WhatsApp using a pairing code?',
    a: 'Open https://www.mrsaqib.me/bot, select Main (49 Nodes) or Mini Bot (74 Nodes), enter your WhatsApp number with country code, click Get Pairing Code, then go to WhatsApp -> Linked Devices -> Link with phone number instead and enter the 8-character code.'
  },
  {
    q: 'What is the difference between Saqib Main Bot and Sigma Mini Bot?',
    a: 'Saqib Main Bot runs on a 49-node balanced cluster optimized for heavy media downloads, group administration, and rich MD plugins. Sigma Mini Bot runs across 74 lightweight cloud nodes built for instant deployment, custom bot creation, and ultra-low latency auto-replies.'
  },
  {
    q: 'Who is the developer behind Saqib Bot?',
    a: 'Saqib Bot was created and is actively maintained by Muhammad Saqib (Mr Saqib / mrsaqib242), a full-stack Next.js and Node.js systems architect and cyber security specialist from Gojra, Faisalabad, Pakistan.'
  },
  {
    q: 'How does the Saqib Bot Refferal Channel Giveaway work?',
    a: 'Visit https://www.mrsaqib.me/referral, verify a username with zero signup (bound securely by IP & device), share your link, and earn live leaderboard rank whenever real visitors open your link and pair a Main or Mini WhatsApp bot.'
  }
];

export default function SaqibBotPillarPage() {
  const schemaGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        '@id': 'https://www.mrsaqib.me/saqib-bot#breadcrumb',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.mrsaqib.me/' },
          { '@type': 'ListItem', position: 2, name: 'Saqib Bot', item: 'https://www.mrsaqib.me/saqib-bot' }
        ]
      },
      {
        '@type': 'SoftwareApplication',
        '@id': 'https://www.mrsaqib.me/saqib-bot#software',
        name: 'Saqib Bot',
        alternateName: [
          'Saqib Bot',
          'Saqib WhatsApp Bot',
          'MR SAQIB MD',
          'Saqib MD Bot',
          'Sigma Mini Bot'
        ],
        applicationCategory: 'CommunicationApplication',
        operatingSystem: 'All (Web, Android, iOS, Windows, macOS)',
        url: 'https://www.mrsaqib.me/saqib-bot',
        installUrl: 'https://www.mrsaqib.me/bot',
        description:
          'Official Saqib Bot (MR SAQIB MD) — Free 24/7 Multi-Device WhatsApp Bot running across a 49-node Main Cluster and 74-node Mini Cluster built by Muhammad Saqib (mrsaqib242).',
        image: 'https://www.mrsaqib.me/saqib-md-preview.jpg',
        author: { '@id': 'https://www.mrsaqib.me/#person' },
        publisher: { '@id': 'https://www.mrsaqib.me/#person' },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock'
        }
      },
      {
        '@type': 'HowTo',
        '@id': 'https://www.mrsaqib.me/saqib-bot#howto',
        name: 'How to Connect Saqib Bot to WhatsApp',
        description: 'Pair your WhatsApp account to Saqib Bot in under 30 seconds with an 8-digit pairing code.',
        totalTime: 'PT30S',
        step: [
          {
            '@type': 'HowToStep',
            position: 1,
            name: 'Open Saqib Bot Pairing Portal',
            text: 'Go to https://www.mrsaqib.me/bot and pick either Main (49 Nodes) or Mini Bot (74 Nodes).'
          },
          {
            '@type': 'HowToStep',
            position: 2,
            name: 'Generate 8-Digit Pairing Code',
            text: 'Enter your WhatsApp phone number with country code (no + sign) and generate your pairing code.'
          },
          {
            '@type': 'HowToStep',
            position: 3,
            name: 'Link Device inside WhatsApp',
            text: 'In WhatsApp, open Settings -> Linked Devices -> Link a Device -> Link with phone number instead and enter the code.'
          }
        ]
      },
      {
        '@type': 'FAQPage',
        '@id': 'https://www.mrsaqib.me/saqib-bot#faq',
        mainEntity: FAQS.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a
          }
        }))
      }
    ]
  };

  return (
    <div className="min-h-screen bg-[#ecfdf5] text-slate-800 font-sans selection:bg-emerald-200 selection:text-emerald-900 antialiased py-4 sm:py-8 px-3 sm:px-6">
      <Head>
        <title key="title">Saqib Bot (MR SAQIB MD) · Official Free 24/7 WhatsApp Bot &amp; Cloud Portal</title>
        <meta
          key="description"
          name="description"
          content="Saqib Bot (MR SAQIB MD) is the official 24/7 multi-device WhatsApp Bot created by Muhammad Saqib. Pair Main Bot (49 Nodes) or Mini Bot (74 Nodes) free with instant pairing codes."
        />
        <meta
          key="keywords"
          name="keywords"
          content="saqib bot, saqib whatsapp bot, mr saqib md, saqib md bot, saqib bot pairing code, whatsapp bot pakistan, sigma mini bot, mrsaqib242"
        />
        <link key="canonical" rel="canonical" href="https://www.mrsaqib.me/saqib-bot" />
        <meta key="robots" name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
        <meta key="og:type" property="og:type" content="website" />
        <meta key="og:url" property="og:url" content="https://www.mrsaqib.me/saqib-bot" />
        <meta key="og:title" property="og:title" content="Saqib Bot (MR SAQIB MD) · Official Free 24/7 WhatsApp Bot" />
        <meta
          key="og:description"
          property="og:description"
          content="Connect Saqib Bot to WhatsApp for free across a 123-node cloud cluster (49 Main + 74 Mini) built by Muhammad Saqib."
        />
        <meta key="og:image" property="og:image" content="https://www.mrsaqib.me/saqib-md-preview.jpg" />
        <meta key="twitter:card" name="twitter:card" content="summary_large_image" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaGraph).replace(/</g, '\\u003c') }}
        />
      </Head>

      <main className="max-w-5xl mx-auto space-y-6">
        <header className="bg-white/85 backdrop-blur-xl rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 border border-emerald-200/80 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-md">
              <Bot size={22} />
            </div>
            <div>
              <p className="text-sm font-black text-slate-900">SAQIB BOT · OFFICIAL HUB</p>
              <p className="text-xs text-slate-500">Engineered by Muhammad Saqib (mrsaqib242)</p>
            </div>
          </div>

          <nav aria-label="Saqib Bot Navigation" className="flex items-center gap-2 flex-wrap">
            <Link
              href="/bot"
              className="px-4 py-2 rounded-xl text-xs font-extrabold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm inline-flex items-center gap-1.5"
            >
              <Zap size={14} /> Pair Saqib Bot
            </Link>
            <Link
              href="/referral"
              className="px-3.5 py-2 rounded-xl text-xs font-extrabold text-amber-900 bg-amber-100 border border-amber-300 hover:bg-amber-200 inline-flex items-center gap-1.5"
            >
              <Gift size={14} /> Refferal Giveaway
            </Link>
            <Link
              href="/"
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50"
            >
              Portfolio
            </Link>
          </nav>
        </header>

        {/* Hero */}
        <section className="bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 text-white rounded-3xl p-6 sm:p-9 shadow-xl border border-emerald-500/30 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
            <ShieldCheck size={14} />
            <span>Official 24/7 Cloud Multi-Device WhatsApp Automation</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
            Saqib Bot — Free 24/7 WhatsApp Bot &amp; Instant Cloud Pairing (MR SAQIB MD)
          </h1>

          <p className="text-sm sm:text-base text-emerald-100/90 max-w-3xl leading-relaxed">
            <strong>Saqib Bot</strong> is a high-speed WhatsApp multi-device user bot developed by{' '}
            <Link href="/" className="underline font-bold text-white">
              Muhammad Saqib (Mr Saqib)
            </Link>
            . Backed by a live <strong>49-node Main Cluster</strong> and <strong>74-node Sigma Mini Cluster</strong>, Saqib Bot stays online 24/7 even when your phone is turned off, giving you AI chat, HD video downloaders, group protection, sticker creation, and custom bot deployment.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/bot"
              className="px-6 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm inline-flex items-center gap-2 shadow-lg"
            >
              <span>Connect Saqib Bot Now</span>
              <ArrowRight size={16} />
            </Link>
            <Link
              href="/referral"
              className="px-5 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/20 inline-flex items-center gap-2"
            >
              <Gift size={16} className="text-amber-300" />
              <span>Join Channel Giveaway</span>
            </Link>
          </div>
        </section>

        {/* Direct Answer & Feature Grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <article className="bg-white/90 rounded-2xl p-5 border border-emerald-200/80 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Cpu size={20} />
            </div>
            <h2 className="text-base font-black text-slate-900">123 Live Cloud Nodes</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Automatic load balancing across 49 Main Bot servers (Heroku &amp; Railway) and 74 Sigma Mini servers prevents downtime and guarantees fast pairing codes.
            </p>
          </article>

          <article className="bg-white/90 rounded-2xl p-5 border border-emerald-200/80 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
              <Terminal size={20} />
            </div>
            <h2 className="text-base font-black text-slate-900">145+ Automation Commands</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Download TikTok, Instagram, Facebook &amp; YouTube media, run Gemini AI assistants, enable anti-link/anti-delete shields, and customize menus effortlessly.
            </p>
          </article>

          <article className="bg-white/90 rounded-2xl p-5 border border-emerald-200/80 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <Sparkles size={20} />
            </div>
            <h2 className="text-base font-black text-slate-900">8-Digit Code · No PC Needed</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Connect right from mobile Safari or Chrome in under 30 seconds — zero Termux setup, zero VPS costs, and zero QR camera gymnastics required.
            </p>
          </article>
        </section>

        {/* How To Pair */}
        <section className="bg-white/90 rounded-3xl p-6 border border-emerald-200/80 shadow-sm space-y-4">
          <h2 className="text-xl font-black text-slate-900">How to Pair Saqib Bot in 3 Steps</h2>
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <li className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-600 text-white font-black text-[11px]">Step 1</span>
              <h3 className="font-extrabold text-sm text-slate-900">Enter WhatsApp Number</h3>
              <p className="text-slate-600">
                Open the <Link href="/bot" className="font-bold text-emerald-700 underline">Saqib Bot Pairing Portal</Link>, pick Main or Mini Bot, and enter your full international number.
              </p>
            </li>
            <li className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-600 text-white font-black text-[11px]">Step 2</span>
              <h3 className="font-extrabold text-sm text-slate-900">Copy Pairing Code</h3>
              <p className="text-slate-600">
                Receive your unique 8-character code instantly from the healthiest available cloud server.
              </p>
            </li>
            <li className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-600 text-white font-black text-[11px]">Step 3</span>
              <h3 className="font-extrabold text-sm text-slate-900">Confirm in Linked Devices</h3>
              <p className="text-slate-600">
                Paste the code in WhatsApp -&gt; Linked Devices -&gt; Link with phone number instead. Send <code className="font-bold">.menu</code> to test!
              </p>
            </li>
          </ol>
        </section>

        {/* FAQs */}
        <section className="bg-white/90 rounded-3xl p-6 border border-emerald-200/80 shadow-sm space-y-4">
          <h2 className="text-xl font-black text-slate-900">Frequently Asked Questions About Saqib Bot</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {FAQS.map((item) => (
              <article key={item.q} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <h3 className="text-sm font-black text-slate-900 flex items-start gap-2">
                  <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item.q}</span>
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed pl-6">{item.a}</p>
              </article>
            ))}
          </div>
        </section>

        <footer className="pt-2 pb-6 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-600">
          <Link href="/" className="font-bold hover:text-slate-900 inline-flex items-center gap-1">
            <Globe size={13} /> mrsaqib.me
          </Link>
          <span>•</span>
          <Link href="/bot" className="font-bold text-emerald-700 hover:underline">
            Saqib Bot Pairing Portal
          </Link>
          <span>•</span>
          <Link href="/referral" className="font-bold text-amber-700 hover:underline">
            Refferal Giveaway Leaderboard
          </Link>
          <span>•</span>
          <Link href="/tools" className="font-semibold hover:underline">
            Developer Tools
          </Link>
        </footer>
      </main>
    </div>
  );
}
