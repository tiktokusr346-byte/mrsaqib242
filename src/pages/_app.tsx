import { useEffect } from 'react';
import type { AppProps } from 'next/app';
import Head from 'next/head';
import Script from 'next/script';
import { useRouter } from 'next/router';
import { Inter, Plus_Jakarta_Sans, Alex_Brush, Bodoni_Moda } from 'next/font/google';
import { GoogleAnalytics } from '@next/third-parties/google';
import { AnalyticsTracker } from '../components/AnalyticsTracker';

import '../index.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-display',
});

const alexBrush = Alex_Brush({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-cursive',
});

const bodoniModa = Bodoni_Moda({
  weight: ['400', '700'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-serif',
});

export default function MyApp({ Component, pageProps }: AppProps) {
  const router = useRouter();

  // Ensure every page always opens strictly from the top (0, 0)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'manual';
      }
      window.scrollTo(0, 0);

      const handleRouteChange = () => {
        window.scrollTo(0, 0);
      };

      router.events.on('routeChangeComplete', handleRouteChange);
      return () => {
        router.events.off('routeChangeComplete', handleRouteChange);
      };
    }
  }, [router.events]);

  const cleanPath = router.asPath.split('?')[0].split('#')[0];
  const canonicalUrl = `https://www.mrsaqib.me${cleanPath === '/' ? '' : cleanPath}`;

  const unifiedSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://www.mrsaqib.me/#website",
        "url": "https://www.mrsaqib.me",
        "name": "Mr Saqib (Muhammad Saqib) Developer Portfolio",
        "alternateName": ["Mr Saqib", "mrsaqib242", "Saqib 242", "Saqib Visuals", "mrsaqib.me"],
        "image": {
          "@type": "ImageObject",
          "@id": "https://www.mrsaqib.me/#portrait",
          "url": "https://www.mrsaqib.me/avatar.png",
          "contentUrl": "https://www.mrsaqib.me/avatar.png",
          "caption": "Muhammad Saqib (Mr Saqib / mrsaqib242) Official Portrait"
        },
        "publisher": { "@id": "https://www.mrsaqib.me/#person" }
      },
      {
        "@type": "Person",
        "@id": "https://www.mrsaqib.me/#person",
        "name": "Muhammad Saqib",
        "givenName": "Muhammad",
        "familyName": "Saqib",
        "alternateName": ["Mr Saqib", "mrsaqib242", "Saqib 242", "Saqib Dev", "Saqib Visuals", "mr_saqib242"],
        "image": [
          { "@id": "https://www.mrsaqib.me/#portrait" },
          "https://www.mrsaqib.me/avatar.png",
          "https://ik.imagekit.io/mrsaqib/mrsaqib242-img1_yPzIc8MWvY.png"
        ],
        "telephone": "+923478936242",
        "email": "mrsaqib242242@gmail.com",
        "jobTitle": "Full-Stack Next.js App Architect, Heavy Backend Engineer, Technical SEO & Cyber Security Expert",
        "url": "https://www.mrsaqib.me",
        "mainEntityOfPage": "https://www.mrsaqib.me/",
        "subjectOf": "https://www.mrsaqib.me/press",
        "description": "Muhammad Saqib (Mr Saqib / mrsaqib242) is a high-performance Next.js web and mobile app developer, heavy backend architect, technical SEO strategist, cyber security specialist, and Generative AI builder based in Gojra, Faisalabad, Pakistan.",
        "disambiguatingDescription": "Official profile of Mr Saqib (Muhammad Saqib / mrsaqib242), software architect and founder of Saqib Visuals and Saqib MD Bot from Gojra, Punjab, Pakistan — distinct from other individuals named Saqib.",
        "address": {
          "@type": "PostalAddress",
          "addressLocality": "Gojra",
          "addressRegion": "Punjab",
          "addressCountry": "PK"
        },
        "sameAs": [
          "https://github.com/mr-saqib-242",
          "https://github.com/mrsaqib242",
          "https://github.com/techai342",
          "https://saqibxai.vercel.app",
          "https://saqibmd.vercel.app",
          "https://sigmamini.vercel.app",
          "https://ownweb-theta.vercel.app",
          "https://webcloner.xo.je",
          "https://techai1.kesug.com",
          "https://saqibaichabot.vercel.app",
          "https://techai3.great-site.net",
          "https://www.instagram.com/mr_saqib242",
          "https://www.tiktok.com/@mr_saqib_242",
          "https://www.facebook.com/profile.php?id=100085188689033",
          "https://t.me/mrsaqib242",
          "https://wa.me/923478936242",
          "https://www.whatsapp.com/channel/0029VbDzLTD1iUxe8Hsv1D0M"
        ],
        "knowsAbout": [
          "ArtificialIntelligence", "GenerativeAI", "PromptEngineering", "AutonomousAIAgents", "AnswerEngineOptimization", "TechnicalSEO",
          "CyberSecurity", "ApplicationSecurity", "WebApplicationSecurity", "PenetrationTesting", 
          "ZeroTrustArchitecture", "DatabaseSecurity", "RowLevelSecurity", "Supabase", "PostgreSQL", 
          "NodeJs", "ExpressJs", "RESTfulAPI", "JSONWebToken", "NextJs", "ReactJs", "TypeScript", 
          "TailwindCSS", "FramerMotion", "ProgressiveWebApps", "MobileAppDevelopment"
        ]
      },
      {
        "@type": "ProfessionalService",
        "@id": "https://www.mrsaqib.me/#service",
        "name": "Mr Saqib Web Development, AI Engineering & Local SEO Services",
        "image": "https://www.mrsaqib.me/avatar.png",
        "logo": "https://www.mrsaqib.me/avatar.png",
        "url": "https://www.mrsaqib.me",
        "telephone": "+923478936242",
        "email": "mrsaqib242242@gmail.com",
        "founder": { "@id": "https://www.mrsaqib.me/#person" },
        "address": {
          "@type": "PostalAddress",
          "addressLocality": "Gojra",
          "addressRegion": "Punjab",
          "addressCountry": "PK"
        },
        "areaServed": ["Gojra", "Faisalabad", "Lahore", "Islamabad", "Karachi", "Worldwide"],
        "priceRange": "$$"
      }
    ]
  };

  return (
    <div className={`${inter.variable} ${plusJakartaSans.variable} ${alexBrush.variable} ${bodoniModa.variable} font-sans`}>
      <Head>
        <title key="title">Mr Saqib (Saqib 242) | Best Web Developer & Local SEO Expert in Faisalabad, Gojra, Pakistan</title>
        <meta key="viewport" name="viewport" content="width=device-width, initial-scale=1" />
        <meta key="description" name="description" content="Transform your digital presence. Muhammad Saqib (mrsaqib242) engineers elite Next.js web apps & custom AI chatbots in Pakistan. Scale globally today." />
        <meta key="robots" name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
        
        {/* Canonical URL */}
        <link key="canonical" rel="canonical" href={canonicalUrl} />

        {/* High-Priority LCP Hero Image Preload */}
        <link 
          rel="preload" 
          as="image" 
          href="https://ik.imagekit.io/19imy4f1u/lite_1775822697436_IXJPba-z2.png?tr=w-800,q-80,f-auto" 
          imageSrcSet="https://ik.imagekit.io/19imy4f1u/lite_1775822697436_IXJPba-z2.png?tr=w-400,q-80,f-auto 400w, https://ik.imagekit.io/19imy4f1u/lite_1775822697436_IXJPba-z2.png?tr=w-600,q-80,f-auto 600w, https://ik.imagekit.io/19imy4f1u/lite_1775822697436_IXJPba-z2.png?tr=w-800,q-80,f-auto 800w" 
          imageSizes="(max-width: 640px) 90vw, (max-width: 1024px) 60vw, 800px" 
          fetchPriority="high" 
        />

        {/* AI & LLM Discovery Link */}
        <link rel="alternate" type="text/markdown" href="https://www.mrsaqib.me/llms.txt" title="LLM Summary Index" />

        {/* Geographic Targeting */}
        <meta name="geo.region" content="PK-PB" />
        <meta name="geo.placename" content="Gojra, Faisalabad, Punjab, Pakistan" />
        <meta name="geo.position" content="31.1481;72.6841" />
        <meta name="ICBM" content="31.1481, 72.6841" />

        {/* Favicons / Title Bar Icon */}
        <link rel="icon" type="image/png" sizes="32x32" href="https://ik.imagekit.io/mrsaqib/mrsaqib242-img25_7oG52NZUY.png?tr=w-32,h-32,fo-auto,q-90" />
        <link rel="apple-touch-icon" sizes="180x180" href="https://ik.imagekit.io/mrsaqib/mrsaqib242-img25_7oG52NZUY.png?tr=w-180,h-180,fo-auto,q-90" />
        <link rel="shortcut icon" href="https://ik.imagekit.io/mrsaqib/mrsaqib242-img25_7oG52NZUY.png" />

        {/* OpenGraph & WhatsApp Preview */}
        <link rel="image_src" href="https://www.mrsaqib.me/avatar.png" />
        <meta key="og:type" property="og:type" content="website" />
        <meta key="og:title" property="og:title" content="Mr Saqib (Muhammad Saqib / Saqib 242) | Next.js Apps, Heavy Backend, SEO & Cyber Security" />
        <meta key="og:description" property="og:description" content="Transform your digital presence. Muhammad Saqib (Mr Saqib / mrsaqib242) engineers Next.js web & mobile apps, heavy backends, technical SEO & cyber security in Pakistan." />
        <meta key="og:url" property="og:url" content={canonicalUrl} />
        <meta property="og:logo" content="https://www.mrsaqib.me/avatar.png" />
        <meta key="og:image" property="og:image" content="https://ik.imagekit.io/mrsaqib/mrsaqib242-img25_7oG52NZUY.png" />
        <meta key="og:image:secure_url" property="og:image:secure_url" content="https://ik.imagekit.io/mrsaqib/mrsaqib242-img25_7oG52NZUY.png" />
        <meta key="og:image:alt" property="og:image:alt" content="Muhammad Saqib (Mr Saqib / mrsaqib242) — Full-Stack Developer, AI & Cyber Security Expert" />
        <meta key="og:image:type" property="og:image:type" content="image/png" />
        <meta key="og:image:width" property="og:image:width" content="1200" />
        <meta key="og:image:height" property="og:image:height" content="630" />
        <meta key="og:site_name" property="og:site_name" content="Mr Saqib Portfolio" />

        {/* Twitter */}
        <meta key="twitter:card" name="twitter:card" content="summary_large_image" />
        <meta key="twitter:title" name="twitter:title" content="Mr Saqib (Saqib 242) | Web Developer & SEO Expert" />
        <meta key="twitter:description" name="twitter:description" content="Transform your digital presence. Muhammad Saqib (mrsaqib242) engineers elite Next.js web apps & custom AI chatbots in Pakistan. Scale globally today." />
        <meta key="twitter:image" name="twitter:image" content="https://ik.imagekit.io/mrsaqib/mrsaqib242-img25_7oG52NZUY.png" />
        <meta key="keywords" name="keywords" content="saqib gojra, gojra developer, mr saqib, mr saqib developer, saqib 242, web developer Faisalabad, website designer Gojra, freelance developer Lahore, software engineer Karachi" />
        
        {/* Unified Schema Graph */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(unifiedSchema).replace(/</g, '\\u003c'),
          }}
        />
      </Head>

      {process.env.NODE_ENV === 'production' && (
        <GoogleAnalytics gaId="G-F768LWQ7CB" />
      )}


      <AnalyticsTracker />
      <Component {...pageProps} />
    </div>
  );
}

