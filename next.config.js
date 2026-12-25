// next.config.js
const withPWA = require('next-pwa');

/** @type {import('next').NextConfig} */
const nextConfig = withPWA({
 dest: 'public',
 register: true,
 skipWaiting: true,
 // Leave out Supabase answers, or a copy of someone's return outlives their log out.
 runtimeCaching: require('next-pwa/cache').filter((rule) => rule.options.cacheName !== 'cross-origin'),
 disable: process.env.NODE_ENV === 'development'
})({
 reactStrictMode: true,
 redirects: async () => [
  { source: '/userInfo', destination: '/fileityourself', permanent: false },
  { source: '/incometaxtable', destination: '/fileityourself', permanent: false },
  { source: '/incometaxsummary', destination: '/dashboard', permanent: false },
  { source: '/logout', destination: '/', permanent: false },
 ],
});

module.exports = nextConfig;