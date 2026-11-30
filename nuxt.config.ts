// Nuxt static-generate foundation. `npm run build` (nuxi generate) prerenders
// the five pages and writes them to dist/, which GitHub Pages publishes.
export default defineNuxtConfig({
  compatibilityDate: '2026-11-30',
  css: ['~/assets/css/index.css'],
  app: {
    baseURL: '/',
    head: {
      htmlAttrs: { lang: 'en' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1.0' },
        { name: 'theme-color', content: '#151B15' },
      ],
      link: [
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' },
        { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/fredoka-latin.woff2', crossorigin: 'anonymous' },
        { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/nunito-latin.woff2', crossorigin: 'anonymous' },
      ],
    },
  },
  postcss: {
    plugins: {
      tailwindcss: {},
      autoprefixer: {},
    },
  },
  nitro: {
    output: {
      publicDir: 'dist',
    },
    prerender: {
      crawlLinks: true,
      routes: ['/', '/privacy/', '/terms/', '/delete-account/', '/wishlist/'],
      ignore: ['/404.html'],
    },
  },
})
