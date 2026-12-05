import { preload } from 'react-dom'
import { cookies } from 'next/headers'
import { Experience } from '@/components/experience'
import { getShopifyProducts } from '@/lib/shopify'
import { COUNTRY_COOKIE_NAME, DEFAULT_COUNTRY } from '@/lib/countries'

export default async function Page() {
  const cookieStore = await cookies()
  const country = cookieStore.get(COUNTRY_COOKIE_NAME)?.value ?? DEFAULT_COUNTRY
  const products = await getShopifyProducts(country)

  // The closet view's hero photo only starts downloading once that view
  // mounts, ~3.3s into the door-opening animation — too late to avoid a
  // visible pop-in. Preloading it from the very first page load gives the
  // browser the whole animation to fetch it in the background instead.
  preload('/images/hero-image-light.webp', { as: 'image' })

  return <Experience products={products} country={country} />
}
