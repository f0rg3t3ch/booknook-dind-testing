import '../src/index.css'
import { MoodProvider } from '../src/mood'
import { moodCss } from '../src/moods'
import { site } from '../src/siteInfo'

export const metadata = {
  title: 'BookNook',
}

const MOOD_CSS = moodCss()

/** Shared head, header and footer for every page. Paths are root-relative. */
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="theme-color" content="#151B15" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <link rel="preload" as="font" type="font/woff2" href="/fonts/fredoka-latin.woff2" crossOrigin="" />
        <link rel="preload" as="font" type="font/woff2" href="/fonts/nunito-latin.woff2" crossOrigin="" />
        <style dangerouslySetInnerHTML={{ __html: MOOD_CSS }} />
      </head>
      <body>
        <MoodProvider>
          <div className="min-h-screen text-ink">
            <header className="mx-auto flex max-w-6xl items-center px-4 pt-5 sm:px-6">
              <a href="/" className="flex items-center gap-2.5 font-display text-xl font-semibold text-ink no-underline">
                <img src="/icon.png" width="128" height="128" alt="" className="h-9 w-9 drop-shadow-sm" />
                BookNook
              </a>
            </header>
            {children}
            <footer className="mx-auto max-w-6xl px-4 pb-10 pt-16 text-sm text-ink-soft sm:px-6">
              <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
                <a href="/privacy/">Privacy</a>
                <a href="/terms/">Terms</a>
                <a href="/delete-account/">Delete account</a>
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </nav>
              <p className="mt-4 text-center opacity-80">
                © {new Date().getFullYear()} <a href={site.companyUrl}>{site.company}</a> · Book data from{' '}
                <a href="https://openlibrary.org">Open Library</a>
              </p>
            </footer>
          </div>
        </MoodProvider>
      </body>
    </html>
  )
}
