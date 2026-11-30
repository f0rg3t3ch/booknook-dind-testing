import { useCallback, useEffect, useState } from 'react'
import { Head } from 'vite-react-ssg'
import Layout from '../components/Layout'
import Seo from '../components/Seo'
import { useMood } from '../mood'
import { asset, prefix } from '../images'
import Icon from '../components/Icon'
import { fetchWishlist, coverSources, look } from '../wishlist'

function Cover({ book }) {
  const sources = coverSources(book)
  const [i, setI] = useState(0)
  return (
    <span className="wish-cover">
      <span className="wish-drawn" aria-hidden="true">{book.title}</span>
      {sources[i] && (
        <img key={sources[i]} src={sources[i]} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setI(i + 1)} />
      )}
    </span>
  )
}

function Nook({ name, books }) {
  const { mood, dark } = useMood()
  // dark is null until mount in system mode: wait, so only one picture is fetched
  const art = dark === null ? null : asset(`rooms/${mood}-${dark ? 'dark' : 'light'}.webp`, 1)
  return (
    <>
      {art && <div className="nook-backdrop" aria-hidden="true" style={{ backgroundImage: `url(${art})` }} />}
      <div className="nook-hero">{art && <img src={art} alt="" width="1344" height="768" />}</div>
      <h1 className="wish-sign">{name ? `${name}’s wishlist` : 'A wishlist'}</h1>
      <p className="wish-tag mt-3">
        {books.length === 0 ? 'Nothing on it just yet.' : `${books.length} ${books.length === 1 ? 'book' : 'books'} waiting for a spot on the shelf`}
      </p>
      {books.length > 0 && (
        <ul className="wish-case">
          {books.map((b) => (
            <li key={b.id}>
              <Cover book={b} />
              <span className="wish-plank" aria-hidden="true" />
              <span className="wish-label">
                <span className="block break-words font-display leading-tight text-ink">{b.title}</span>
                <span className="mt-1 block text-sm text-ink-soft">{(b.authors ?? []).join(', ')}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

function Note({ title, children }) {
  return (
    <div className="mx-auto mt-28 max-w-md rounded-xl bg-surface px-6 py-10 text-center shadow-soft" role="status">
      <h1 className="font-display text-3xl text-ink">{title}</h1>
      <div className="mt-3 text-ink-soft">{children}</div>
    </div>
  )
}

/** The token is the URL fragment, so it is only known in the browser: the prerendered page is "loading". */
function Shared() {
  const { wear } = useMood()
  const [state, setState] = useState({ status: 'loading' })

  const load = useCallback(async () => {
    setState({ status: 'loading' })
    try {
      const list = await fetchWishlist(window.location.hash.slice(1))
      if (!list) return setState({ status: 'gone' })
      wear(...look(list))
      setState({ status: 'ready', list })
    } catch {
      setState({ status: 'error' })
    }
  }, [wear])

  useEffect(() => {
    load()
    window.addEventListener('hashchange', load)
    return () => window.removeEventListener('hashchange', load)
  }, [load])

  if (state.status === 'ready') return <Nook name={state.list.name} books={state.list.books} />
  if (state.status === 'gone') {
    return <Note title="This wishlist isn’t shared">The link may have been switched off, or part of it is missing. Ask for a fresh one.</Note>
  }
  if (state.status === 'error') {
    return (
      <Note title="Couldn’t open the nook">
        <p>Check your connection and try again.</p>
        <button type="button" className="btn-primary mt-5 !pr-5" onClick={load}>Try again</button>
      </Note>
    )
  }
  return <Note title="Opening the nook…">One moment.</Note>
}

export default function Wishlist() {
  return (
    <Layout depth={1} header={false}>
      <Seo title="A BookNook wishlist" description="Books someone would love to read." path="wishlist/" />
      {/* Personal lists stay out of search engines. */}
      <Head><meta name="robots" content="noindex" /></Head>
      <a href={prefix(1)} className="nook-home">
        <Icon depth={1} className="h-8 w-8" />
        BookNook
      </a>
      <main>
        <Shared />
      </main>
    </Layout>
  )
}
