import { preload } from 'react-dom'
import { cookies } from 'next/headers'
import { Experience } from '@/components/experience'
import { getShopifyProducts } from '@/lib/shopify'
import { COUNTRY_COOKIE_NAME, DEFAULT_COUNTRY } from '@/lib/countries'

export default async function Page() {
  const cookieStore = await cookies()
  const country = cookieStore.get(COUNTRY_COOKIE_NAME)?.value ?? DEFAULT_COUNTRY
  const products = await getShopifyProducts(country)

  // This is now visible partway through the door-opening animation itself
  // (landing-view.tsx), well before the closet view mounts — preloading it
  // from the very first page load gives the browser the whole animation to
  // fetch it in the background instead of popping in once the doors swing.
  preload('/images/background-after-door-open.jpg', { as: 'image' })

  return <Experience products={products} country={country} />
}
