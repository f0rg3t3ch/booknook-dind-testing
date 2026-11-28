import { site } from './siteInfo'

const OG = { url: `${site.url}og.png`, width: 1200, height: 630, alt: 'BookNook: a reader and a sleeping dog in a cabin nook at night' }

/** Next metadata for one page. path is relative to the site root, e.g. 'privacy/'. */
export function pageMetadata({ title, description, path = '' }) {
  const url = `${site.url}${path}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: 'website', siteName: site.name, title, description, url, images: [OG] },
    twitter: { card: 'summary_large_image', images: [OG.url] },
  }
}
