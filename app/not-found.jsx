import SiteHeader from '../src/components/SiteHeader'

export const metadata = { title: 'Page not found · BookNook', robots: { index: false, follow: true } }

/** Served for unknown paths. Links are root-relative. */
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <h1 className="font-display text-4xl font-semibold text-ink">This shelf is empty</h1>
        <p className="mt-3 text-lg text-ink-soft">The page you were looking for isn't here.</p>
        <p className="mt-8"><a href="/" className="btn-primary">Back to BookNook</a></p>
      </main>
    </>
  )
}
