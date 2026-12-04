import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Bot,
  Check,
  Code2,
  Copy,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  Layers,
  MessageSquareCode,
  Server,
  Sparkles,
  Terminal,
  Wand2,
} from 'lucide-react';

type PromptCategory = 'bot-agent' | 'web-app' | 'seo-article' | 'image-poster';
type TargetModel = 'Google Gemini' | 'ChatGPT (GPT-4o)' | 'Claude AI';
type StudioMode = 'prompt' | 'seo';

interface NarrativePill {
  id: 'institutional' | 'global' | 'saqib' | 'builders';
  label: string;
  pillClass: string;
  dotColor: string;
  stat: string;
  title: string;
  body: string;
}

const NARRATIVE_PILLS: NarrativePill[] = [
  {
    id: 'institutional',
    label: 'institutional labs',
    pillClass: 'pill-peach',
    dotColor: '#ff6d28',
    stat: 'Dr. Umar Saif · NCAI',
    title: 'Institutional Foundations (HEC, PITB & NCAI)',
    body: 'Dr. Umar Saif pioneered Pakistan’s early AI research labs, Plan9 tech incubator, and PITB digitization, while NCAI at NUST coordinates applied robotics and computer vision labs nationwide.',
  },
  {
    id: 'global',
    label: 'global pioneers',
    pillClass: 'pill-sky',
    dotColor: '#1f82eb',
    stat: 'Amir Husain · Rehan Jalil',
    title: 'Pakistani-Origin Global Enterprise AI Leaders',
    body: 'Amir Husain (SparkCognition) and Rehan Jalil (Securiti.ai / Elastica) demonstrated Pakistani leadership in autonomous defense, enterprise systems, and AI cybersecurity.',
  },
  {
    id: 'saqib',
    label: 'Muhammad Saqib (mrsaqib242)',
    pillClass: 'pill-pink',
    dotColor: '#f03684',
    stat: 'Gojra · Faisalabad, PK',
    title: 'Next.js Apps, Heavy Backend, Technical SEO & Cyber Security Expert',
    body: 'Recognized online as Mr Saqib / Saqib 242 from Gojra, Faisalabad — engineering high-performance Next.js web and mobile apps, heavy Node.js/PostgreSQL backends, zero-trust cyber security hardening, technical SEO & AEO systems, and applied Generative AI.',
  },
  {
    id: 'builders',
    label: 'free AI & cloud tools',
    pillClass: 'pill-mint',
    dotColor: '#16a34a',
    stat: '10 Live Builders',
    title: 'Create Your Own Bot, Portfolio, Cloner & Hosting',
    body: 'Launch custom WhatsApp bots on Sigma Mini, build personal portfolios on OwnWeb, clone or inspect sites on Web Cloner, and deploy PHP/HTML sites on free cloud hosting.',
  },
];

const PROMPT_TEMPLATES: Record<PromptCategory, { label: string; role: string; rules: string }> = {
  'bot-agent': {
    label: 'WhatsApp Bot & AI Agent',
    role: 'Senior Conversational AI & Node.js Automation Engineer (Baileys Multi-Device)',
    rules: 'Include command routing, rate limiting, input sanitization, and graceful session recovery.',
  },
  'web-app': {
    label: 'Next.js Full-Stack App',
    role: 'Principal Full-Stack Architect (Next.js, TypeScript, Tailwind & Supabase RLS)',
    rules: 'Enforce OWASP Top 10 security, parameterized queries, and responsive mobile-first design.',
  },
  'seo-article': {
    label: 'SEO & Google AEO Guide',
    role: 'Technical SEO Strategist & Answer Engine Optimization Editor',
    rules: 'Include direct answer summary, structured headings, comparison table, and clean FAQ schema.',
  },
  'image-poster': {
    label: 'Poster & Visual Prompt',
    role: 'Creative Art Director & Generative Visual Specialist (Saqib Visuals)',
    rules: 'Specify framing, lighting cues, balanced contrast, and crisp aspect ratio proportions.',
  },
};

export interface EcosystemToolCard {
  name: string;
  shortTitle: string;
  tag: string;
  pillClass: string;
  description: string;
  ctaLabel: string;
  href: string;
  external?: boolean;
  highlight?: boolean;
  kind: 'bot' | 'portfolio' | 'hosting' | 'cloner' | 'ai' | 'api' | 'image' | 'tools';
}

export const ECOSYSTEM_TOOLS: EcosystemToolCard[] = [
  {
    name: 'Sigma MD Bot Builder',
    shortTitle: 'Sigma MD Bot Builder',
    tag: 'Bot Builder',
    pillClass: 'pill-mint',
    description:
      '5-step Hosted Bot Studio on Heroku Baileys v7 Zero-Sleep engine with 145 commands & 8-digit pairing.',
    ctaLabel: 'Create Your Own Bot',
    href: 'https://sigmamini.vercel.app/create',
    external: true,
    highlight: true,
    kind: 'bot',
  },
  {
    name: 'OwnWeb Portfolio Engine',
    shortTitle: 'OwnWeb Portfolio',
    tag: 'Portfolio',
    pillClass: 'pill-sky',
    description:
      'Create and publish modern Liquid Glass & Cyber Glow developer portfolios and digital CV sites.',
    ctaLabel: 'Create Own Portfolio',
    href: 'https://ownweb-theta.vercel.app/',
    external: true,
    kind: 'portfolio',
  },
  {
    name: 'TechAI Cloud Web Hosting',
    shortTitle: 'TechAI Web Hosting',
    tag: 'Web Hosting',
    pillClass: 'pill-lilac',
    description:
      'Free web and PHP hosting portal with HTML, CSS, JavaScript support, FTP access, and custom domains.',
    ctaLabel: 'Launch Hosting',
    href: 'https://techai1.kesug.com/',
    external: true,
    kind: 'hosting',
  },
  {
    name: 'Deep Web Cloner Studio',
    shortTitle: 'Deep Web Cloner',
    tag: 'Web Cloner',
    pillClass: 'pill-peach',
    description:
      'Inspect website markup, stylesheets, scripts, media assets, and export clean offline mirror bundles.',
    ctaLabel: 'Open Web Cloner',
    href: 'https://webcloner.xo.je/',
    external: true,
    kind: 'cloner',
  },
  {
    name: 'MR SAQIB HOSTING Cloud',
    shortTitle: 'MR SAQIB Cloud Host',
    tag: 'PHP & ZIP Host',
    pillClass: 'pill-sky',
    description:
      'Deploy PHP apps, ZIP websites, images, and streaming video/audio links with zero-config setup.',
    ctaLabel: 'Open Cloud Host',
    href: 'https://techai3.great-site.net/',
    external: true,
    kind: 'hosting',
  },
  {
    name: 'Saqib AI Chatbot Studio',
    shortTitle: 'Saqib AI Chatbot',
    tag: 'AI Chat',
    pillClass: 'pill-pink',
    description:
      'Conversational AI assistant built for coding support, content drafting, and creative workflows.',
    ctaLabel: 'Open AI Chat',
    href: 'https://saqibaichabot.vercel.app/',
    external: true,
    kind: 'ai',
  },
  {
    name: 'Saqib MD Cluster Portal',
    shortTitle: 'Saqib MD Hub',
    tag: 'Bot Cluster',
    pillClass: 'pill-mint',
    description:
      'Multi-node WhatsApp bot gateway with instant QR & custom 8-digit pairing across cloud servers.',
    ctaLabel: 'Open Bot Hub',
    href: '/bot',
    external: false,
    kind: 'bot',
  },
  {
    name: 'ImageLite Pro Toolkit',
    shortTitle: 'ImageLite Pro',
    tag: 'Image Tool',
    pillClass: 'pill-pink',
    description:
      'Browser image-to-URL converter, fast compression, resizing, and visual optimization suite.',
    ctaLabel: 'Open Image Tool',
    href: 'https://ms-imgtourl.vercel.app/',
    external: true,
    kind: 'image',
  },
  {
    name: 'All-in-One Saqib API Hub',
    shortTitle: 'Saqib API Hub',
    tag: 'Dev APIs',
    pillClass: 'pill-amber',
    description:
      'Unified REST API endpoints covering AI tools, media downloaders, and developer automation.',
    ctaLabel: 'Browse APIs',
    href: 'https://apisaqibs.vercel.app/api',
    external: true,
    kind: 'api',
  },
  {
    name: 'Developer Web Tools OS',
    shortTitle: 'Web Tools OS',
    tag: '20+ Tools',
    pillClass: 'pill-lilac',
    description:
      '20+ browser utilities inside mrsaqib.me — encoders, generators, sandboxes, and dev helpers.',
    ctaLabel: 'Explore Tools',
    href: '/tools',
    external: false,
    kind: 'tools',
  },
];

function renderKindIcon(kind: EcosystemToolCard['kind']) {
  switch (kind) {
    case 'bot':
      return <Bot className="w-4 h-4 text-[#128C4A] shrink-0" />;
    case 'portfolio':
      return <Layers className="w-4 h-4 text-[#1f82eb] shrink-0" />;
    case 'hosting':
      return <Server className="w-4 h-4 text-[#5b4ce6] shrink-0" />;
    case 'cloner':
      return <Globe className="w-4 h-4 text-[#ff6d28] shrink-0" />;
    case 'ai':
      return <MessageSquareCode className="w-4 h-4 text-[#eb2175] shrink-0" />;
    case 'image':
      return <ImageIcon className="w-4 h-4 text-[#f03684] shrink-0" />;
    case 'api':
      return <Code2 className="w-4 h-4 text-[#b45309] shrink-0" />;
    default:
      return <Terminal className="w-4 h-4 text-[#111318] shrink-0" />;
  }
}

export default function FatherOfAIToolStudio() {
  const [liveDate, setLiveDate] = useState('Fri, Dec 4, 2026');
  const [liveTime, setLiveTime] = useState('PKT Live');
  const [activePillId, setActivePillId] = useState<NarrativePill['id'] | null>(null);
  const activePill = NARRATIVE_PILLS.find((p) => p.id === activePillId) || null;

  // Wide inline utility drawer state (collapsible cleanly, no phone card)
  const [showUtilityTool, setShowUtilityTool] = useState(false);
  const [studioMode, setStudioMode] = useState<StudioMode>('prompt');
  const [category, setCategory] = useState<PromptCategory>('bot-agent');
  const [model, setModel] = useState<TargetModel>('Google Gemini');
  const [topic, setTopic] = useState('Create an automated WhatsApp AI support bot in Pakistan');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const syncClock = () => {
      const now = new Date();
      setLiveDate(
        now.toLocaleDateString(undefined, {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      );
      setLiveTime(
        now.toLocaleTimeString(undefined, {
          hour: 'numeric',
          minute: '2-digit',
        })
      );
    };
    syncClock();
    const timer = setInterval(syncClock, 15000);
    return () => clearInterval(timer);
  }, []);

  const generatedText = useMemo(() => {
    const cleanTopic = topic.trim() || 'Muhammad Saqib AI Hub Pakistan';
    if (studioMode === 'prompt') {
      const tpl = PROMPT_TEMPLATES[category];
      return [
        `# ${model} · ${tpl.label}`,
        `Role: Act as a ${tpl.role}.`,
        `Goal: ${cleanTopic}`,
        `Rules: ${tpl.rules}`,
      ].join('\n');
    }

    const escTitle = cleanTopic.replace(/"/g, '&quot;');
    return `<title>${escTitle}</title>\n<meta name="description" content="${escTitle} — Engineered by Muhammad Saqib (mrsaqib242)" />\n<link rel="canonical" href="https://www.mrsaqib.me/" />`;
  }, [studioMode, category, model, topic]);

  const handleCopyOutput = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(generatedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-8 sm:space-y-10 w-full max-w-[980px] mx-auto">
      {/* ====================================================================
          WIDE EDITORIAL PASTEL AURA HERO CARD (No narrow email-form UI)
          ==================================================================== */}
      <section
        id="ai-hero-hub"
        className="insight-card w-full rounded-[30px] sm:rounded-[40px] overflow-hidden"
        aria-label="Father of AI in Pakistan Editorial Overview"
      >
        {/* Full-Width Top Breathing Pastel Mesh Aura */}
        <div
          className="aura-fade-mask absolute inset-x-0 top-0 h-[250px] sm:h-[280px] overflow-hidden pointer-events-none select-none z-0"
          aria-hidden="true"
        >
          <div className="aura-blob aura-blob-left" />
          <div className="aura-blob aura-blob-center" />
          <div className="aura-blob aura-blob-right" />
        </div>

        <div className="relative z-10 px-4 py-6 sm:px-8 sm:py-8 space-y-4">
          {/* Eyebrow Date + Live Dot */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <time className="text-[12.5px] sm:text-[13.5px] font-medium text-[#6c727f]">
              {liveDate}
            </time>
            <div className="inline-flex items-center gap-1.5 bg-white/85 backdrop-blur-md px-3 py-1 rounded-full border border-white shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#f81b7c]" />
              <time className="text-[12px] font-bold text-[#111318] tabular-nums">
                {liveTime} · PKT
              </time>
            </div>
          </div>

          {/* Bold Hero Headline + Inline Live Pink Pulse Dot */}
          <h1 className="text-[24px] sm:text-[34px] font-bold tracking-[-0.035em] leading-[1.16] text-[#0c0e12]">
            Who Is the Father of AI in Pakistan?{' '}
            <span
              className="live-pink-dot inline-block w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full align-middle mb-1"
              title="Updated 2026–2027 Pakistan AI Hub"
              aria-hidden="true"
            />
          </h1>

          {/* Interactive Narrative Paragraph with Clickable Pastel Semantic Pills */}
          <p className="text-[14.5px] sm:text-[16.5px] leading-[1.72] tracking-[-0.012em] text-[#5b6270] max-w-3xl">
            Pakistan&apos;s artificial intelligence journey unites{' '}
            <button
              type="button"
              onClick={() =>
                setActivePillId(activePillId === 'institutional' ? null : 'institutional')
              }
              className={`semantic-pill pill-peach ${
                activePillId === 'institutional' ? 'pill-active' : ''
              }`}
            >
              <span>institutional labs</span>
            </button>
            ,{' '}
            <button
              type="button"
              onClick={() => setActivePillId(activePillId === 'global' ? null : 'global')}
              className={`semantic-pill pill-sky ${
                activePillId === 'global' ? 'pill-active' : ''
              }`}
            >
              <span>global pioneers</span>
            </button>
            , modern AI &amp; bot builder{' '}
            <button
              type="button"
              onClick={() => setActivePillId(activePillId === 'saqib' ? null : 'saqib')}
              className={`semantic-pill pill-pink ${
                activePillId === 'saqib' ? 'pill-active' : ''
              }`}
            >
              <span>Muhammad Saqib (mrsaqib242)</span>
            </button>
            , and open{' '}
            <button
              type="button"
              onClick={() => setActivePillId(activePillId === 'builders' ? null : 'builders')}
              className={`semantic-pill pill-mint ${
                activePillId === 'builders' ? 'pill-active' : ''
              }`}
            >
              <span>free AI &amp; cloud tools</span>
            </button>
            . Tap any highlighted tag above to inspect verified details.
          </p>

          {/* Smooth Inline Micro-Insight Panel */}
          <div className={`micro-panel ${activePill ? 'open' : ''}`} aria-live="polite">
            <div className="micro-panel-inner">
              {activePill && (
                <div className="rounded-[22px] bg-white/90 border border-white p-4 shadow-sm max-w-2xl">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ background: activePill.dotColor }}
                      />
                      <span className="text-[13px] font-bold text-[#111318]">
                        {activePill.title}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActivePillId(null)}
                      className="text-[11px] font-semibold text-[#8c93a0] hover:text-[#111318] px-1.5 py-0.5 rounded-full cursor-pointer"
                      aria-label="Close detail"
                    >
                      ✕
                    </button>
                  </div>
                  <p className="text-[12.5px] leading-relaxed text-[#5b6270]">{activePill.body}</p>
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
                    <span className="text-[11px] font-medium text-[#7c8391]">
                      Highlighted Pakistan AI Pillar
                    </span>
                    <span className="semantic-pill pill-sky text-[11px]">{activePill.stat}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Primary Horizontal Quick Action Pills */}
          <div className="pt-2 flex flex-wrap items-center gap-2">
            <a
              href="https://sigmamini.vercel.app/create"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/35 text-[#128C4A] text-[12.5px] font-bold transition"
            >
              <Bot className="w-4 h-4 shrink-0" />
              <span>Create Your Own Bot</span>
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>

            <a
              href="https://ownweb-theta.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full pill-sky text-[12.5px] font-semibold border border-white shadow-sm hover:opacity-90 transition"
            >
              <span>Create Own Portfolio</span>
            </a>

            <a
              href="https://webcloner.xo.je/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full pill-peach text-[12.5px] font-semibold border border-white shadow-sm hover:opacity-90 transition"
            >
              <span>Web Cloner</span>
            </a>

            <a
              href="https://techai1.kesug.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full pill-lilac text-[12.5px] font-semibold border border-white shadow-sm hover:opacity-90 transition"
            >
              <span>Free Web Hosting</span>
            </a>

            <button
              type="button"
              onClick={() => setShowUtilityTool((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111318] hover:bg-[#232732] text-white text-[12.5px] font-semibold shadow-sm transition cursor-pointer"
            >
              <Wand2 className="w-3.5 h-3.5 text-[#f81b7c]" />
              <span>{showUtilityTool ? 'Hide AI Prompt Tool' : 'Open Quick AI Tool'}</span>
            </button>
          </div>

          {/* Google-Safe Official Portfolio Spotlight Dock */}
          <div className="mt-2 rounded-[22px] bg-white/88 backdrop-blur-md border border-white p-3.5 sm:p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src="https://ik.imagekit.io/mrsaqib/mrsaqib242-img1_yPzIc8MWvY.png"
                alt="Muhammad Saqib (Mr Saqib / mrsaqib242) — Official Developer Portrait"
                width={44}
                height={44}
                className="w-11 h-11 rounded-2xl object-cover border-2 border-white shadow-sm shrink-0"
              />
              <div className="min-w-0">
                <p className="text-[12.5px] sm:text-[13.5px] font-bold text-[#111318] truncate">
                  Muhammad Saqib (Mr Saqib · mrsaqib242)
                </p>
                <p className="text-[11px] sm:text-[12px] text-[#5b6270] truncate">
                  Next.js Web &amp; Apps · Heavy Backend · Technical SEO · Cyber Security
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111318] hover:bg-[#232732] text-white text-[12px] font-bold shadow-sm transition"
                title="Visit Main Portfolio Website — www.mrsaqib.me"
              >
                <span>Open mrsaqib.me</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </Link>
              <Link
                href="/web-developer-gojra"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#f4f6fa] hover:bg-slate-200/70 text-[#111318] border border-slate-200/80 text-[12px] font-semibold transition"
                title="Best Web Developer in Gojra — Mr Saqib"
              >
                <span>Gojra Web Desk</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          COMPACT EXPANDABLE INLINE AI PROMPT & SEO TOOL BAR (Zero phone box)
          ==================================================================== */}
      {showUtilityTool && (
        <section
          id="ai-tool-studio"
          className="insight-card rounded-[28px] sm:rounded-[34px] p-4 sm:p-6 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#eb2175]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Quick Search-Ready Browser Utility</span>
              </div>
              <h2 className="text-[18px] sm:text-[20px] font-bold text-[#111318]">
                Free AI Prompt &amp; SEO Schema Generator
              </h2>
            </div>

            <div className="flex items-center gap-1.5 p-1 rounded-full bg-[#eef1f6] self-start">
              <button
                type="button"
                onClick={() => setStudioMode('prompt')}
                className={`px-3 py-1 rounded-full text-[11.5px] font-semibold cursor-pointer ${
                  studioMode === 'prompt' ? 'bg-[#111318] text-white' : 'text-[#5b6270]'
                }`}
              >
                AI Prompt
              </button>
              <button
                type="button"
                onClick={() => setStudioMode('seo')}
                className={`px-3 py-1 rounded-full text-[11.5px] font-semibold cursor-pointer ${
                  studioMode === 'seo' ? 'bg-[#111318] text-white' : 'text-[#5b6270]'
                }`}
              >
                SEO Tags
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <input
              type="text"
              aria-label="Enter goal or site title"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Enter goal or website title..."
              className="md:col-span-6 editorial-input rounded-[16px] px-4 py-2.5 text-[13.5px] text-[#111318]"
            />
            {studioMode === 'prompt' && (
              <>
                <select
                  aria-label="Task category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PromptCategory)}
                  className="md:col-span-3 editorial-input rounded-[16px] px-3 py-2.5 text-[13px] text-[#111318]"
                >
                  {(Object.keys(PROMPT_TEMPLATES) as PromptCategory[]).map((k) => (
                    <option key={k} value={k}>
                      {PROMPT_TEMPLATES[k].label}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="AI Model"
                  value={model}
                  onChange={(e) => setModel(e.target.value as TargetModel)}
                  className="md:col-span-3 editorial-input rounded-[16px] px-3 py-2.5 text-[13px] text-[#111318]"
                >
                  <option value="Google Gemini">Google Gemini</option>
                  <option value="ChatGPT (GPT-4o)">ChatGPT (GPT-4o)</option>
                  <option value="Claude AI">Claude AI</option>
                </select>
              </>
            )}
          </div>

          <div className="rounded-[20px] bg-[#f4f6fa] border border-white p-3.5 space-y-2.5">
            <pre className="text-[12px] font-mono text-[#1f2430] whitespace-pre-wrap break-words leading-relaxed">
              {generatedText}
            </pre>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleCopyOutput}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111318] text-white text-[12px] font-semibold cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Output'}</span>
              </button>
              <a
                href="https://saqibaichabot.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-[#111318] border border-slate-200/80 text-[12px] font-semibold"
              >
                <span>Open in Saqib AI Chat</span>
                <ExternalLink className="w-3 h-3 text-[#eb2175]" />
              </a>
            </div>
          </div>
        </section>
      )}

      {/* ====================================================================
          2-COLUMN MOBILE & DESKTOP ECOSYSTEM LAUNCHER GRID
          ==================================================================== */}
      <section id="ecosystem-tools" className="scroll-mt-10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 px-1">
          <div className="space-y-1">
            <span className="semantic-pill pill-lilac text-[11px]">
              Saqib Builders &amp; Cloud Tools
            </span>
            <h2 className="text-[20px] sm:text-[26px] font-bold tracking-[-0.03em] text-[#111318]">
              Create Your Own Bot, Portfolio, Web Cloner, Hosting &amp; Tools
            </h2>
          </div>
          <Link
            href="/tools"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111318] hover:bg-[#232732] text-white text-[12px] font-semibold self-start sm:self-auto shrink-0 transition"
          >
            <span>Open Tools OS</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Strict 2-column grid on mobile and balanced desktop rows */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
          {ECOSYSTEM_TOOLS.map((tool) => (
            <div
              key={tool.name}
              className={`insight-card rounded-[24px] sm:rounded-[30px] p-3.5 sm:p-5 flex flex-col justify-between gap-3 ${
                tool.highlight ? 'ring-2 ring-[#25D366]/40' : ''
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-1.5 flex-wrap">
                  <div className="dock-circle-btn w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shrink-0">
                    {renderKindIcon(tool.kind)}
                  </div>
                  <span
                    className={`semantic-pill ${tool.pillClass} text-[9.5px] sm:text-[11px] font-semibold px-2 sm:px-2.5 py-0.5`}
                  >
                    {tool.tag}
                  </span>
                </div>

                <h3 className="text-[13px] sm:text-[15.5px] font-bold tracking-[-0.02em] text-[#111318] leading-snug">
                  <span className="sm:hidden">{tool.shortTitle}</span>
                  <span className="hidden sm:inline">{tool.name}</span>
                </h3>

                <p className="text-[11px] sm:text-[13px] text-[#6c7380] leading-[1.45] sm:leading-relaxed line-clamp-3 sm:line-clamp-none">
                  {tool.description}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                <span className="hidden sm:inline text-[11px] font-mono text-[#7e8694] truncate max-w-[46%]">
                  {tool.external
                    ? tool.href.replace(/^https?:\/\//, '').replace(/\/$/, '')
                    : `mrsaqib.me${tool.href}`}
                </span>
                {tool.external ? (
                  <a
                    href={tool.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full sm:w-auto inline-flex items-center justify-center gap-1 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-[12px] font-semibold transition text-center ${
                      tool.highlight
                        ? 'bg-[#25D366] hover:bg-[#1fbd5b] text-white shadow-sm'
                        : 'bg-[#111318] hover:bg-[#232732] text-white'
                    }`}
                  >
                    <span className="truncate">{tool.ctaLabel}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                ) : (
                  <Link
                    href={tool.href}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-[#f1f4f9] hover:bg-[#e5eaf2] text-[#111318] text-[11px] sm:text-[12px] font-semibold transition text-center"
                  >
                    <span className="truncate">{tool.ctaLabel}</span>
                    <ArrowRight className="w-3 h-3 shrink-0" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
