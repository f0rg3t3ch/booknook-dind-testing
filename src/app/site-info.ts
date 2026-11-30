/** Facts about the app and the site. Everything here is real; see CLAUDE.md → What is placeholder. */
export const site = {
  name: 'BookNook',
  url: 'https://booknook.lol/',
  // Fixed by the app's applicationId, so it is right before the listing goes live.
  playUrl: 'https://play.google.com/store/apps/details?id=dev.forgetech.booknook',
  price: '$2.99',
  priceValue: '2.99',
  email: 'info@forge-tech.dev',
  company: 'Forge-Tech',
  companyUrl: 'https://forge-tech.dev',
  // The app's sync project, for shared wishlists. The publishable key is public by design (see the
  // app's gradle.properties); the database decides what a visitor may read.
  supabaseUrl: 'https://zyaqqteivuzapbwuhvnx.supabase.co',
  supabaseKey: 'sb_publishable_RP6-ZMAs4CznfgBreTn4bw_v3eyhZSx',
} as const
