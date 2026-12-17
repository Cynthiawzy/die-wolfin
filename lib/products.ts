// category is a plain string, not a fixed union: it comes straight from
// each Shopify product's productType field, which the client sets freely
// in their own admin — the app has no say over what values exist.
export type ProductVariant = {
  id: string
  size?: string
  price: number
  compareAtPrice?: number
  available: boolean
}

export type Product = {
  id: string
  name: string
  category: string
  price: number
  currency: string
  image: string
  blurb: string
  description?: string
  descriptionHtml?: string
  preorder?: boolean
  sale?: boolean
  salePrice?: number
  archive?: boolean
  sizes?: string[]
  variants: ProductVariant[]
}

// Resolves which Shopify variant a cart mutation should target: the
// matching size if one was selected, otherwise the product's only/first
// variant (covers today's no-size products as well as future sized ones).
export function resolveVariantId(product: Product, size?: string): string | undefined {
  if (!size) return product.variants[0]?.id
  return product.variants.find((v) => v.size === size)?.id
}

export type FilterKey =
  | 'All'
  | 'Clothing'
  | 'Outerwear'
  | 'Shoes'
  | 'Accessories'
  | 'Beauty'
  | 'Archive'
  | 'Sale'

// Shoes, Accessories, and Beauty aren't part of the initial launch catalog,
// and no current piece is archive-tagged — all left out of this list (which
// drives the visible filter pills) rather than removed from the FilterKey
// type, so bringing one back later is just a client-side change, nothing to
// do with what's in Shopify. Clothing is left out too: with no other
// apparel category live yet, every piece not tagged Outerwear already
// reads as "clothing," so a dedicated pill for it was redundant.
export const FILTERS: FilterKey[] = ['All', 'Outerwear', 'Sale']

export function filterProducts(products: Product[], filter: FilterKey): Product[] {
  if (filter === 'All') return products
  if (filter === 'Archive') return products.filter((p) => p.archive)
  if (filter === 'Sale') return products.filter((p) => p.sale)
  return products.filter((p) => p.category === filter)
}

export function getProduct(products: Product[], id: string): Product | undefined {
  return products.find((p) => p.id === id)
}

// narrowSymbol drops the disambiguating country prefix Intl otherwise adds
// for currencies that share the $ glyph (CA$, A$, etc.) — client wants a
// plain $ regardless of which country's dollar it is.
export function formatPrice(n: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
  }).format(n)
}

// Same as formatPrice, with the ISO currency code spelled out alongside the
// symbol (e.g. "$189.00 USD") — used on the bag, where a customer is about
// to check out and the client wants the currency unambiguous.
export function formatPriceWithCurrency(n: number, currency: string): string {
  return `${formatPrice(n, currency)} ${currency}`
}
