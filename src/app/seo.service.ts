import { DOCUMENT } from '@angular/common'
import { Injectable, inject } from '@angular/core'
import { Meta, Title } from '@angular/platform-browser'
import { site } from './site-info'

export interface SeoInput {
  title: string
  description: string
  /** Path under the site origin, e.g. `/privacy/`. Empty for the landing page. */
  path?: string
  jsonLd?: unknown
}

/** Per-page <head>. index.html keeps only what every page shares. */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title)
  private readonly meta = inject(Meta)
  private readonly doc = inject(DOCUMENT)

  set({ title, description, path = '', jsonLd }: SeoInput): void {
    const url = `${site.url}${path}`
    const og = `${site.url}og.png`
    this.title.setTitle(title)
    this.meta.updateTag({ name: 'description', content: description })
    this.canonical(url)
    this.meta.updateTag({ property: 'og:type', content: 'website' })
    this.meta.updateTag({ property: 'og:site_name', content: site.name })
    this.meta.updateTag({ property: 'og:title', content: title })
    this.meta.updateTag({ property: 'og:description', content: description })
    this.meta.updateTag({ property: 'og:url', content: url })
    this.meta.updateTag({ property: 'og:image', content: og })
    this.meta.updateTag({ property: 'og:image:width', content: '1200' })
    this.meta.updateTag({ property: 'og:image:height', content: '630' })
    this.meta.updateTag({
      property: 'og:image:alt',
      content: 'BookNook: a reader and a sleeping dog in a cabin nook at night',
    })
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' })
    this.meta.updateTag({ name: 'twitter:image', content: og })
    this.jsonLd(jsonLd)
  }

  private canonical(href: string): void {
    let link = this.doc.head.querySelector<HTMLLinkElement>('link#canonical')
    if (!link) {
      link = this.doc.createElement('link')
      link.id = 'canonical'
      link.setAttribute('rel', 'canonical')
      this.doc.head.appendChild(link)
    }
    link.setAttribute('href', href)
  }

  /** Writes the JSON-LD script when given one, and drops a stale one when not. */
  private jsonLd(data: unknown): void {
    const existing = this.doc.head.querySelector('script#json-ld')
    if (data === undefined) {
      existing?.remove()
      return
    }
    const script = existing ?? this.doc.createElement('script')
    if (!existing) {
      script.id = 'json-ld'
      script.setAttribute('type', 'application/ld+json')
      this.doc.head.appendChild(script)
    }
    script.textContent = JSON.stringify(data)
  }
}
