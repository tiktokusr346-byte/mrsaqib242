import React from 'react';
import Head from 'next/head';
import App from '../ClientApp';

export default function Home() {
  return (
    <>
      <Head>
        <title key="title">Mr Saqib (Saqib 242) | Web Developer in Gojra, Faisalabad &amp; AI Expert Pakistan</title>
        <meta key="description" name="description" content="Muhammad Saqib (Mr Saqib / Saqib 242) — Best Web Developer in Gojra, Faisalabad, Pakistan. High-performance Next.js web &amp; mobile apps, heavy backend engineering, technical SEO &amp; cyber security." />
        <meta key="keywords" name="keywords" content="gojra developer, web developer gojra, web developer in gojra, best developer in gojra, mr saqib, mrsaqib242, saqib 242, saqib bot, saqib whatsapp bot, saqib md bot, web developer faisalabad, next.js developer pakistan, cyber security expert gojra" />
        <link key="canonical" rel="canonical" href="https://www.mrsaqib.me/" />

        {/* Title Bar Icon & Favicons */}
        <link key="icon" rel="icon" type="image/png" sizes="32x32" href="https://ik.imagekit.io/mrsaqib/mrsaqib242-img25_7oG52NZUY.png?tr=w-32,h-32,fo-auto,q-90" />
        <link key="apple-icon" rel="apple-touch-icon" sizes="180x180" href="https://ik.imagekit.io/mrsaqib/mrsaqib242-img25_7oG52NZUY.png?tr=w-180,h-180,fo-auto,q-90" />
        <link key="shortcut-icon" rel="shortcut icon" href="https://ik.imagekit.io/mrsaqib/mrsaqib242-img25_7oG52NZUY.png" />

        {/* OpenGraph & WhatsApp Preview */}
        <meta key="og:type" property="og:type" content="website" />
        <meta key="og:title" property="og:title" content="Mr Saqib (Saqib 242) | Web Developer in Gojra, Faisalabad &amp; AI Expert Pakistan" />
        <meta key="og:description" content="Muhammad Saqib (Mr Saqib / Saqib 242) — Web Developer in Gojra, Faisalabad, Pakistan building Next.js web &amp; mobile apps, heavy backends, technical SEO &amp; cyber security." property="og:description" />
        <meta key="og:url" property="og:url" content="https://www.mrsaqib.me/" />
        <meta key="og:image" property="og:image" content="https://ik.imagekit.io/mrsaqib/mrsaqib242-img25_7oG52NZUY.png" />
        <meta key="og:image:secure_url" property="og:image:secure_url" content="https://ik.imagekit.io/mrsaqib/mrsaqib242-img25_7oG52NZUY.png" />
        <meta key="og:image:type" property="og:image:type" content="image/png" />
        <meta key="og:image:width" property="og:image:width" content="1200" />
        <meta key="og:image:height" property="og:image:height" content="630" />
        <meta key="og:site_name" property="og:site_name" content="Mr Saqib Portfolio" />

        {/* Twitter */}
        <meta key="twitter:card" name="twitter:card" content="summary_large_image" />
        <meta key="twitter:title" name="twitter:title" content="Mr Saqib (Saqib 242) | Web Developer in Gojra, Faisalabad &amp; AI Expert Pakistan" />
        <meta key="twitter:description" name="twitter:description" content="Muhammad Saqib (Mr Saqib / Saqib 242) — Web Developer in Gojra, Faisalabad, Pakistan building Next.js apps, heavy backends, technical SEO &amp; cyber security." />
        <meta key="twitter:image" name="twitter:image" content="https://ik.imagekit.io/mrsaqib/mrsaqib242-img25_7oG52NZUY.png" />
      </Head>
      <App />
    </>
  );
}
