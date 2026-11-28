import Icon from '../../src/components/Icon'
import SharedWishlist from '../../src/components/SharedWishlist'
import { pageMetadata } from '../../src/seo'

// Personal lists stay out of search engines.
export const metadata = {
  ...pageMetadata({ title: 'A BookNook wishlist', description: 'Books someone would love to read.', path: 'wishlist/' }),
  robots: { index: false },
}

export default function Page() {
  return (
    <>
      <a href="/" className="nook-home">
        <Icon className="h-8 w-8" />
        BookNook
      </a>
      <main>
        <SharedWishlist />
      </main>
    </>
  )
}
