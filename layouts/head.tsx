import React from "react";
import NextHead from "next/head";

import { siteConfig } from "@/config/site";

export const Head = ({ title }: { title?: string }) => {
  const fullTitle = title ? `${title} | ${siteConfig.name}` : siteConfig.name;

  return (
    <NextHead>
      <title>{fullTitle}</title>
      <meta key="title" content={fullTitle} property="og:title" />
      <meta content={siteConfig.description} property="og:description" />
      <meta content={siteConfig.description} name="description" />
      <meta content="https://fin-seva.vercel.app/og.jpg" property="og:image" />
      <meta content="summary_large_image" name="twitter:card" />
      <meta
        key="viewport"
        content="viewport-fit=cover, width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0"
        name="viewport"
      />
      <link href="/favicon.ico" rel="icon" />
      <meta name='application-name' content='FinSeva' />
        <meta name='apple-mobile-web-app-capable' content='yes' />
        <meta name='apple-mobile-web-app-status-bar-style' content='default' />
        <meta name='apple-mobile-web-app-title' content='FinSeva' />
        <meta name='format-detection' content='telephone=no' />
        <meta name='mobile-web-app-capable' content='yes' />
        <link rel='apple-touch-icon' href='/icons/icon-192x192.png' />
        <link rel='manifest' href='/manifest.json' />
    </NextHead>
  );
};
