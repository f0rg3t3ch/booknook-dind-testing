export default function SiteHeader() {
  return (
    <header className="mx-auto flex max-w-6xl items-center px-4 pt-5 sm:px-6">
      <a href="/" className="flex items-center gap-2.5 font-display text-xl font-semibold text-ink no-underline">
        <img src="/icon.png" width="128" height="128" alt="" className="h-9 w-9 drop-shadow-sm" />
        BookNook
      </a>
    </header>
  )
}
