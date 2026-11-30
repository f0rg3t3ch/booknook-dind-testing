import { useHead } from '#imports'
import { site } from '~/utils/siteInfo'

/**
 * Per-page <head>, ported from src/components/Seo.jsx. Call it once in a page's setup.
 * app/app.vue or the layout keeps only what every page shares.
 */
export function useSeo({ title, description, path = '', jsonLd, noindex = false }) {
  const url = `${site.url}${path}`
  const og = `${site.url}og.png`
  useHead({
    title,
    meta: [
      { name: 'description', content: description },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: site.name },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: url },
      { property: 'og:image', content: og },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { property: 'og:image:alt', content: 'BookNook: a reader and a sleeping dog in a cabin nook at night' },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:image', content: og },
      ...(noindex ? [{ name: 'robots', content: 'noindex' }] : []),
    ],
    link: [{ rel: 'canonical', href: url }],
    script: jsonLd ? [{ type: 'application/ld+json', innerHTML: JSON.stringify(jsonLd) }] : [],
  })
}
