import { preload } from 'react-dom'
import { cookies } from 'next/headers'
import { Experience } from '@/components/experience'
import { getShopifyProducts } from '@/lib/shopify'
import { COUNTRY_COOKIE_NAME, DEFAULT_COUNTRY, shipsTo } from '@/lib/countries'

export default async function Page() {
  const cookieStore = await cookies()
  const country = cookieStore.get(COUNTRY_COOKIE_NAME)?.value ?? DEFAULT_COUNTRY

  // Shopify only has real market pricing configured for the countries we
  // ship to — ask it for anything else and it quietly falls back to the
  // shop's own default currency (CAD), not USD. A visitor outside our
  // shipping list can't check out anyway (see shipsTo gating in
  // product-view.tsx), so there's no real localized price to show them;
  // querying with a shipping country instead keeps their prices in a
  // consistent, correct currency rather than whatever Shopify defaults to.
  const queryCountry = shipsTo(country) ? country : DEFAULT_COUNTRY
  const products = await getShopifyProducts(queryCountry)

  // This is now visible partway through the door-opening animation itself
  // (landing-view.tsx), well before the closet view mounts — preloading it
  // from the very first page load gives the browser the whole animation to
  // fetch it in the background instead of popping in once the doors swing.
  preload('/images/background-after-door-open.jpg', { as: 'image' })

  return <Experience products={products} country={country} />
}
