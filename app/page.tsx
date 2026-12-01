import { cookies } from 'next/headers'
import { Experience } from '@/components/experience'
import { getShopifyProducts } from '@/lib/shopify'
import { COUNTRY_COOKIE_NAME, DEFAULT_COUNTRY } from '@/lib/countries'

export default async function Page() {
  const cookieStore = await cookies()
  const country = cookieStore.get(COUNTRY_COOKIE_NAME)?.value ?? DEFAULT_COUNTRY
  const products = await getShopifyProducts(country)
  return <Experience products={products} country={country} />
}
