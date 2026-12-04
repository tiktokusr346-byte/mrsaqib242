import Head from 'next/head';
import Link from 'next/link';
import {
  ArrowRight,
  Bot,
  Briefcase,
  Code2,
  Cpu,
  ExternalLink,
  Globe,
  Layers,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Terminal,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import { FaGithub, FaWhatsapp } from 'react-icons/fa';

const PAGE_URL = 'https://www.mrsaqib.me/web-developer-gojra';
const PREVIEW_IMAGE = 'https://ik.imagekit.io/mrsaqib/mrsaqib242-img25_7oG52NZUY.png';
const AVATAR_IMAGE = 'https://ik.imagekit.io/mrsaqib/mrsaqib242-img1_yPzIc8MWvY.png';
const SITE_PORTRAIT = 'https://www.mrsaqib.me/avatar.png';
const LAST_MODIFIED = '2026-12-04';

const GOJRA_SERVICES = [
  {
    title: 'Next.js Web & Mobile Apps',
    badge: 'SSR & Fast UI',
    pillClass: 'pill-mint',
    summary:
      'High-speed Next.js web applications, SaaS portals, progressive web apps, and cross-platform mobile experiences engineered for sub-second loading across Pakistan.',
    icon: Code2,
  },
  {
    title: 'Heavy Backend Architecture',
    badge: 'Node.js & Postgres',
    pillClass: 'pill-sky',
    summary:
      'Scalable REST & WebSocket APIs, Node.js workers, PostgreSQL & Supabase Row Level Security (RLS) databases built for high concurrency and multi-node clusters.',
    icon: Layers,
  },
  {
    title: 'Technical SEO & Local AEO',
    badge: 'Google & ChatGPT',
    pillClass: 'pill-amber',
    summary:
      'Full structured JSON-LD schema graphs, Core Web Vitals optimization, local Gojra & Faisalabad citation architecture, and ChatGPT Search / Google AI Overviews readiness.',
    icon: TrendingUp,
  },
  {
    title: 'Zero-Trust Cyber Security',
    badge: 'Hardened Defense',
    pillClass: 'pill-pink',
    summary:
      'OWASP Top 10 auditing, strict CSP headers, PBKDF2 auth workflows, CSRF/XSS defense, rate limiting, and production cloud hardening for commercial platforms.',
    icon: ShieldCheck,
  },
];

const REGIONAL_HUBS = [
  {
    area: 'Gojra City & Samundri Road',
    badge: 'Primary HQ',
    pillClass: 'pill-mint',
    detail:
      'Direct in-person & digital consultation for Gojra businesses, local clinics, education institutes, real estate brands, and trading stores.',
  },
  {
    area: 'Toba Tek Singh District',
    badge: 'District Coverage',
    pillClass: 'pill-sky',
    detail:
      'Custom e-commerce websites, POS/inventory portals, and local Google Maps SEO across Gojra, Toba Tek Singh, Kamalia, and Pirmahal.',
  },
  {
    area: 'Faisalabad Industrial Belt',
    badge: 'Textile & Export',
    pillClass: 'pill-peach',
    detail:
      'Export catalogs, B2B manufacturer dashboards, high-traffic storefronts, and enterprise backend automation for Faisalabad companies.',
  },
  {
    area: 'Pakistan & Global Remote',
    badge: 'Lahore · Islamabad · UK/US',
    pillClass: 'pill-lilac',
    detail:
      'NDA-protected SaaS engineering, AI chatbots, and dedicated full-stack retainers across Lahore, Karachi, Islamabad, UAE, UK, and US.',
  },
];

const GOJRA_FAQS = [
  {
    q: 'Who is the best web developer in Gojra?',
    a: 'Muhammad Saqib (professionally known as Mr Saqib, Saqib 242, and mrsaqib242) is a full-stack web & mobile app developer, heavy backend architect, technical SEO expert, and cyber security specialist based in Gojra, Faisalabad, Punjab, Pakistan at mrsaqib.me.',
  },
  {
    q: 'Is this page about software developers or housing scheme developers in Gojra?',
    a: 'Searching "Gojra developer" often mixes real estate housing projects with IT engineers. This page represents Gojra’s software engineering, website design, custom web/mobile app, heavy backend, technical SEO, and cyber security practice led by Mr Saqib (mrsaqib242).',
  },
  {
    q: 'What software and website services does Mr Saqib provide in Gojra?',
    a: 'Mr Saqib engineers Next.js & React business websites, e-commerce stores (Shopify/WooCommerce/custom), cross-platform mobile apps, heavy Node.js & PostgreSQL/Supabase RLS backends, WhatsApp automation bots, AI chatbots, zero-trust security audits, and technical SEO campaigns.',
  },
  {
    q: 'How can businesses in Gojra and Faisalabad hire Mr Saqib?',
    a: 'You can message directly on official WhatsApp (+92 347 8936242), email mrsaqib242242@gmail.com, review pricing tiers on mrsaqib.me/plans, or submit your project brief at mrsaqib.me/contact.',
  },
];

const PAGE_SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.mrsaqib.me/' },
        { '@type': 'ListItem', position: 2, name: 'Web Developer in Gojra', item: PAGE_URL },
      ],
    },
    {
      '@type': ['ProfessionalService', 'LocalBusiness'],
      '@id': `${PAGE_URL}#localbusiness`,
      name: 'Mr Saqib — Web Developer, Heavy Backend & Cyber Security Desk (Gojra)',
      alternateName: ['Gojra Web Developer Mr Saqib', 'Saqib 242 Gojra Software Engineer'],
      description:
        'Software, Next.js web apps, heavy backend engineering, technical SEO, and zero-trust cyber security practice in Gojra, Toba Tek Singh & Faisalabad, Pakistan.',
      url: PAGE_URL,
      image: [SITE_PORTRAIT, AVATAR_IMAGE, PREVIEW_IMAGE],
      telephone: '+923478936242',
      email: 'mrsaqib242242@gmail.com',
      priceRange: '$$',
      founder: { '@id': 'https://www.mrsaqib.me/#person' },
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Gojra',
        addressRegion: 'Punjab',
        addressCountry: 'PK',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: 31.1481,
        longitude: 72.6841,
      },
      areaServed: ['Gojra', 'Toba Tek Singh', 'Faisalabad', 'Lahore', 'Islamabad', 'Karachi', 'Worldwide'],
      knowsAbout: [
        'Web Development in Gojra',
        'Software Development Gojra',
        'Next.js High-Performance Web Apps',
        'Mobile App Development',
        'Heavy Backend Engineering',
        'Technical SEO & Local SEO',
        'Zero-Trust Cyber Security',
        'Generative AI Chatbots & WhatsApp Automation',
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${PAGE_URL}#faq`,
      mainEntity: GOJRA_FAQS.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    },
  ],
};

export default function WebDeveloperGojraPage() {
  return (
    <div className="pastel-aura-canvas w-full min-h-screen flex flex-col justify-between px-3 py-5 sm:p-8 md:p-10 selection:bg-pink-200/70 selection:text-slate-900">
      <Head>
        <title key="title">
          Best Web Developer in Gojra, Pakistan | Next.js, Backend &amp; SEO | Mr Saqib
        </title>
        <meta
          key="description"
          name="description"
          content="Hire Gojra’s full-stack web & software developer Muhammad Saqib (Mr Saqib / mrsaqib242). High-performance Next.js apps, heavy Node.js/PostgreSQL backends, technical SEO & cyber security in Gojra, Toba Tek Singh & Faisalabad."
        />
        <meta
          key="keywords"
          name="keywords"
          content="web developer gojra, web developer in gojra, gojra developer, software developer gojra, website designer gojra, best developer in gojra, mr saqib gojra, mrsaqib242, web developer toba tek singh, web developer faisalabad"
        />
        <meta
          key="robots"
          name="robots"
          content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1"
        />
        <link key="canonical" rel="canonical" href={PAGE_URL} />

        {/* Geographic Context */}
        <meta name="geo.region" content="PK-PB" />
        <meta name="geo.placename" content="Gojra, Toba Tek Singh, Faisalabad, Punjab, Pakistan" />
        <meta name="geo.position" content="31.1481;72.6841" />
        <meta name="ICBM" content="31.1481, 72.6841" />

        {/* OpenGraph */}
        <meta key="og:type" property="og:type" content="website" />
        <meta key="og:url" property="og:url" content={PAGE_URL} />
        <meta
          key="og:title"
          property="og:title"
          content="Best Web Developer in Gojra, Pakistan | Mr Saqib (mrsaqib242)"
        />
        <meta
          key="og:description"
          property="og:description"
          content="Full-stack Next.js web & mobile apps, heavy backend systems, technical SEO & cyber security engineering by Mr Saqib in Gojra, Punjab, Pakistan."
        />
        <meta key="og:image" property="og:image" content={PREVIEW_IMAGE} />
        <meta key="og:image:secure_url" property="og:image:secure_url" content={PREVIEW_IMAGE} />

        {/* Twitter */}
        <meta key="twitter:card" name="twitter:card" content="summary_large_image" />
        <meta
          key="twitter:title"
          name="twitter:title"
          content="Best Web Developer in Gojra, Pakistan | Mr Saqib (mrsaqib242)"
        />
        <meta
          key="twitter:description"
          name="twitter:description"
          content="Software, Next.js apps, heavy backends, technical SEO & cyber security developer in Gojra, Toba Tek Singh & Faisalabad."
        />
        <meta key="twitter:image" name="twitter:image" content={PREVIEW_IMAGE} />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(PAGE_SCHEMA).replace(/</g, '\\u003c'),
          }}
        />
      </Head>

      {/* Full-Width Top Pastel Wash */}
      <div className="page-top-aura" aria-hidden="true">
        <div className="aura-blob aura-blob-left" />
        <div className="aura-blob aura-blob-center" />
        <div className="aura-blob aura-blob-right" />
      </div>

      {/* Top Scalloped Nav */}
      <header className="relative z-10 w-full max-w-5xl mx-auto mb-4 sm:mb-6 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <Link
            href="/"
            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white shadow-sm hover:scale-105 transition-transform"
            style={{ background: '#eb2175' }}
            aria-label="Back to mrsaqib.me homepage"
          >
            <Code2 className="w-4 h-4" strokeWidth={2.3} />
          </Link>
          <span className="text-[12.5px] sm:text-[13px] font-semibold text-[#111318] tracking-tight truncate">
            Gojra Software Desk · Powered by Mr Saqib
          </span>
        </div>

        <nav className="flex items-center gap-1.5 sm:gap-2 text-[11.5px] font-semibold">
          <Link
            href="/"
            className="px-3 py-1.5 rounded-full bg-white/90 hover:bg-white border border-slate-200/80 text-[#3c4352] transition"
          >
            Home
          </Link>
          <Link
            href="/father-of-ai-in-pakistan"
            className="px-3 py-1.5 rounded-full bg-white/90 hover:bg-white border border-slate-200/80 text-[#3c4352] transition"
          >
            Father of AI PK
          </Link>
          <Link
            href="/plans"
            className="px-3 py-1.5 rounded-full bg-white/90 hover:bg-white border border-slate-200/80 text-[#3c4352] transition"
          >
            Plans
          </Link>
          <Link
            href="/contact"
            className="px-3 py-1.5 rounded-full bg-[#111318] text-white hover:bg-[#232732] transition"
          >
            Hire
          </Link>
        </nav>
      </header>

      <main className="relative z-10 w-full max-w-5xl mx-auto space-y-6 sm:space-y-8 flex-1">
        {/* Hero Card */}
        <section className="insight-card rounded-[28px] sm:rounded-[34px] p-5 sm:p-9 space-y-5 relative overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] font-semibold text-[#6b7280]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#eb2175]" />
              Gojra · Toba Tek Singh · Faisalabad, PK
            </span>
            <span className="semantic-pill pill-mint text-[11px]">Updated {LAST_MODIFIED}</span>
          </div>

          <h1 className="text-[24px] sm:text-[36px] font-bold tracking-[-0.035em] leading-[1.16] text-[#0c0e12]">
            Best Web &amp; Software Developer in Gojra{' '}
            <span
              className="live-pink-dot inline-block w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full align-middle mb-1"
              aria-hidden="true"
            />
          </h1>

          <p className="text-[14.5px] sm:text-[16px] leading-[1.72] text-[#4c5360] max-w-3xl">
            <span className="semantic-pill pill-pink">Muhammad Saqib (Mr Saqib / mrsaqib242)</span>{' '}
            builds high-speed <span className="semantic-pill pill-mint">Next.js web &amp; mobile apps</span>,{' '}
            <span className="semantic-pill pill-sky">heavy Node.js &amp; PostgreSQL backends</span>,{' '}
            <span className="semantic-pill pill-amber">technical SEO systems</span>, and{' '}
            <span className="semantic-pill pill-peach">zero-trust cyber security</span> directly from{' '}
            <strong>Gojra, Faisalabad, Punjab, Pakistan</strong>.
          </p>

          {/* Software vs Real Estate Clarification Notice */}
          <div className="rounded-[20px] bg-white/90 border border-slate-200/80 p-3.5 sm:p-4 text-[12.5px] sm:text-[13.5px] text-[#4c5360] leading-relaxed">
            <strong className="text-[#111318]">Software &amp; IT Engineering Notice:</strong> Queries
            for <em>&ldquo;Gojra developer&rdquo;</em> often return real-estate housing schemes. This
            official hub serves Gojra businesses, exporters, startups, and global clients seeking{' '}
            <strong className="text-[#111318]">custom websites, apps, APIs, SEO, and AI systems</strong>.
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <a
              href="https://wa.me/923478936242?text=Hi%20Mr%20Saqib%2C%20I%20found%20your%20Gojra%20Web%20Developer%20page%20and%20want%20to%20discuss%20a%20project."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#128C4A] hover:bg-[#0e723b] text-white text-[12.5px] font-bold transition shadow-sm"
            >
              <FaWhatsapp className="w-4 h-4 shrink-0" />
              <span>WhatsApp +92 347 8936242</span>
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>

            <Link
              href="/plans"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#111318] hover:bg-[#232732] text-white text-[12.5px] font-bold transition"
            >
              <Briefcase className="w-3.5 h-3.5 shrink-0" />
              <span>View Website Plans</span>
            </Link>

            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-[#111318] text-[12.5px] font-semibold transition"
            >
              <Terminal className="w-3.5 h-3.5 shrink-0" />
              <span>Live Projects</span>
            </Link>
          </div>
        </section>

        {/* Core Services (2-Column Mobile Grid) */}
        <section className="insight-card rounded-[28px] sm:rounded-[34px] p-5 sm:p-8 space-y-4">
          <h2 className="text-[20px] sm:text-[26px] font-bold tracking-[-0.03em] text-[#111318] flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-[#eb2175] shrink-0" />
            <span>Web, Backend, SEO &amp; Security Services in Gojra</span>
          </h2>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
            {GOJRA_SERVICES.map((svc) => {
              const Icon = svc.icon;
              return (
                <article
                  key={svc.title}
                  className="p-3.5 sm:p-5 rounded-[22px] bg-[#f4f6fa] border border-white space-y-2 flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <Icon className="w-4 h-4 text-[#111318] shrink-0" />
                      <span className={`semantic-pill ${svc.pillClass} text-[10px] sm:text-[11px]`}>
                        {svc.badge}
                      </span>
                    </div>
                    <h3 className="text-[13.5px] sm:text-[16px] font-bold text-[#111318] leading-snug">
                      {svc.title}
                    </h3>
                    <p className="text-[11.5px] sm:text-[13.5px] text-[#4c5360] leading-relaxed">
                      {svc.summary}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Local Coverage Grid (2-Column Mobile Grid) */}
        <section className="insight-card rounded-[28px] sm:rounded-[34px] p-5 sm:p-8 space-y-4">
          <h2 className="text-[20px] sm:text-[26px] font-bold tracking-[-0.03em] text-[#111318] flex items-center gap-2.5">
            <Globe className="w-5 h-5 sm:w-6 sm:h-6 text-[#2563eb] shrink-0" />
            <span>Cities &amp; Regions Served from Gojra</span>
          </h2>
          <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
            {REGIONAL_HUBS.map((hub) => (
              <div
                key={hub.area}
                className="p-3.5 sm:p-5 rounded-[22px] bg-[#f4f6fa] border border-white space-y-1.5"
              >
                <span className={`semantic-pill ${hub.pillClass} text-[10px] sm:text-[11px]`}>
                  {hub.badge}
                </span>
                <h3 className="text-[13.5px] sm:text-[15.5px] font-bold text-[#111318] leading-snug">
                  {hub.area}
                </h3>
                <p className="text-[11.5px] sm:text-[13px] text-[#4c5360] leading-relaxed">
                  {hub.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="insight-card rounded-[28px] sm:rounded-[34px] p-5 sm:p-8 space-y-4">
          <h2 className="text-[20px] sm:text-[26px] font-bold tracking-[-0.03em] text-[#111318] flex items-center gap-2.5">
            <Phone className="w-5 h-5 sm:w-6 sm:h-6 text-[#128C4A] shrink-0" />
            <span>Gojra Web Development FAQ</span>
          </h2>
          <div className="space-y-2.5">
            {GOJRA_FAQS.map((item) => (
              <div
                key={item.q}
                className="rounded-[20px] bg-white border border-slate-200/80 p-4 space-y-1.5"
              >
                <h3 className="text-[14px] sm:text-[15px] font-bold text-[#111318]">{item.q}</h3>
                <p className="text-[12.5px] sm:text-[13.5px] text-[#4c5360] leading-relaxed">
                  {item.a}
                </p>
              </div>
            ))}
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-2 text-[12px] font-semibold">
            <Link
              href="/father-of-ai-in-pakistan"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#fff1f6] text-[#9d174d] border border-pink-200 hover:bg-pink-100/70 transition"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Father of AI in Pakistan</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
            <Link
              href="/tools"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#f4f6fa] text-[#111318] border border-slate-200 hover:bg-slate-200/60 transition"
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>Free Tools OS</span>
            </Link>
            <Link
              href="/bot"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#f4f6fa] text-[#111318] border border-slate-200 hover:bg-slate-200/60 transition"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Saqib MD Bot</span>
            </Link>
            <a
              href="https://github.com/mrsaqib242"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#f4f6fa] text-[#111318] border border-slate-200 hover:bg-slate-200/60 transition"
            >
              <FaGithub className="w-3.5 h-3.5" />
              <span>GitHub</span>
            </a>
          </div>
        </section>
      </main>

      <footer className="relative z-10 w-full max-w-5xl mx-auto mt-8 pt-4 text-center text-[11.5px] font-medium text-[#6b7280]">
        © 2026 Muhammad Saqib (Mr Saqib / mrsaqib242) · Gojra, Faisalabad,
        Pakistan ·{' '}
        <Link href="/press" className="underline hover:text-[#111318]">
          Verified Press Facts
        </Link>
      </footer>
    </div>
  );
}
