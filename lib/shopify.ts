import type { Product, ProductVariant } from './products'

const STORE_DOMAIN = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN
const STOREFRONT_TOKEN = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN
const API_VERSION = '2025-10'

const PRODUCTS_QUERY = `
  query Products($first: Int!, $country: CountryCode!) @inContext(country: $country) {
    products(first: $first) {
      edges {
        node {
          id
          handle
          title
          description
          descriptionHtml
          productType
          tags
          images(first: 1) {
            edges {
              node {
                url(transform: { maxWidth: 1200 })
                altText
              }
            }
          }
          variants(first: 50) {
            edges {
              node {
                id
                availableForSale
                price {
                  amount
                  currencyCode
                }
                compareAtPrice {
                  amount
                  currencyCode
                }
                selectedOptions {
                  name
                  value
                }
              }
            }
          }
        }
      }
    }
  }
`

const CART_FIELDS_FRAGMENT = `
  fragment CartFields on Cart {
    id
    checkoutUrl
    totalQuantity
    cost {
      subtotalAmount { amount currencyCode }
      totalAmount { amount currencyCode }
    }
    lines(first: 100) {
      edges {
        node {
          id
          quantity
          cost {
            totalAmount { amount currencyCode }
          }
          merchandise {
            ... on ProductVariant {
              id
              title
              image { url(transform: { maxWidth: 200 }) altText }
              product { handle title productType }
            }
          }
        }
      }
    }
  }
`

const CART_CREATE_MUTATION = `
  ${CART_FIELDS_FRAGMENT}
  mutation CartCreate($lines: [CartLineInput!], $country: CountryCode!) @inContext(country: $country) {
    cartCreate(input: { lines: $lines, buyerIdentity: { countryCode: $country } }) {
      cart { ...CartFields }
      userErrors { field message }
    }
  }
`

const CART_LINES_ADD_MUTATION = `
  ${CART_FIELDS_FRAGMENT}
  mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!, $country: CountryCode!) @inContext(country: $country) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart { ...CartFields }
      userErrors { field message }
    }
  }
`

const CART_LINES_UPDATE_MUTATION = `
  ${CART_FIELDS_FRAGMENT}
  mutation CartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!, $country: CountryCode!) @inContext(country: $country) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) {
      cart { ...CartFields }
      userErrors { field message }
    }
  }
`

const CART_LINES_REMOVE_MUTATION = `
  ${CART_FIELDS_FRAGMENT}
  mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!, $country: CountryCode!) @inContext(country: $country) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
      cart { ...CartFields }
      userErrors { field message }
    }
  }
`

const CART_QUERY = `
  ${CART_FIELDS_FRAGMENT}
  query CartQuery($cartId: ID!, $country: CountryCode!) @inContext(country: $country) {
    cart(id: $cartId) { ...CartFields }
  }
`

const CART_BUYER_IDENTITY_UPDATE_MUTATION = `
  ${CART_FIELDS_FRAGMENT}
  mutation CartBuyerIdentityUpdate($cartId: ID!, $country: CountryCode!) @inContext(country: $country) {
    cartBuyerIdentityUpdate(cartId: $cartId, buyerIdentity: { countryCode: $country }) {
      cart { ...CartFields }
      userErrors { field message }
    }
  }
`

type Money = { amount: string; currencyCode: string }

type ShopifyVariantNode = {
  id: string
  availableForSale: boolean
  price: Money
  compareAtPrice: Money | null
  selectedOptions: { name: string; value: string }[]
}

type ShopifyProductNode = {
  id: string
  handle: string
  title: string
  description: string
  descriptionHtml: string
  productType: string
  tags: string[]
  images: { edges: { node: { url: string; altText: string | null } }[] }
  variants: { edges: { node: ShopifyVariantNode }[] }
}

type ProductsQueryResult = {
  products: { edges: { node: ShopifyProductNode }[] }
}

export type ShopifyCartLine = {
  id: string
  quantity: number
  totalAmount: number
  currency: string
  productHandle: string
  productTitle: string
  productType: string
  variantTitle: string
  image: string
}

export type ShopifyCart = {
  id: string
  checkoutUrl: string
  totalQuantity: number
  subtotal: number
  total: number
  currency: string
  lines: ShopifyCartLine[]
}

type CartMutationResult<K extends string> = {
  [key in K]: {
    cart: RawCart | null
    userErrors: { field: string[]; message: string }[]
  }
}

type RawCart = {
  id: string
  checkoutUrl: string
  totalQuantity: number
  cost: {
    subtotalAmount: Money
    totalAmount: Money
  }
  lines: {
    edges: {
      node: {
        id: string
        quantity: number
        cost: { totalAmount: Money }
        merchandise: {
          id: string
          title: string
          image: { url: string; altText: string | null } | null
          product: { handle: string; title: string; productType: string }
        }
      }
    }[]
  }
}

async function shopifyFetch<T>(
  query: string,
  variables?: Record<string, unknown>,
  options: { cache?: RequestCache } = {},
): Promise<T | null> {
  if (!STORE_DOMAIN || !STOREFRONT_TOKEN) {
    console.error(
      'Shopify is not configured — set NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN and NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN in .env.local.',
    )
    return null
  }

  try {
    const res = await fetch(`https://${STORE_DOMAIN}/api/${API_VERSION}/graphql.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': STOREFRONT_TOKEN,
      },
      body: JSON.stringify({ query, variables }),
      ...(options.cache
        ? { cache: options.cache }
        : // Product data doesn't need to be instant-fresh — a short revalidation
          // window means edits in Shopify admin show up within a minute without
          // hitting the API on every single page load.
          { next: { revalidate: 60 } }),
    })
    const json = await res.json()
    if (json.errors) {
      console.error('Shopify Storefront API error:', json.errors)
      return null
    }
    return json.data as T
  } catch (err) {
    console.error('Shopify Storefront API request failed:', err)
    return null
  }
}

// Truncates the plain-text product description down to a short grid-card
// caption, since the Storefront API only gives us the one description field.
function toBlurb(description: string): string {
  if (description.length <= 120) return description
  return description.slice(0, 117).trimEnd() + '…'
}

function mapProduct(node: ShopifyProductNode): Product {
  const image = node.images.edges[0]?.node.url ?? ''
  const rawVariants = node.variants.edges.map((e) => e.node)
  const firstVariant = rawVariants[0]

  const basePrice = firstVariant ? parseFloat(firstVariant.price.amount) : 0
  const currency = firstVariant?.price.currencyCode ?? 'USD'
  const compareAt = firstVariant?.compareAtPrice
    ? parseFloat(firstVariant.compareAtPrice.amount)
    : null
  // Shopify's native way to mark a sale: a variant's compareAtPrice set
  // higher than its current price. No manual "sale" tag needed in admin.
  const onSale = compareAt !== null && compareAt > basePrice

  const variants: ProductVariant[] = rawVariants.map((v) => {
    const size = v.selectedOptions.find((o) => o.name.toLowerCase() === 'size')?.value
    return {
      id: v.id,
      size,
      price: parseFloat(v.price.amount),
      compareAtPrice: v.compareAtPrice ? parseFloat(v.compareAtPrice.amount) : undefined,
      available: v.availableForSale,
    }
  })

  const sizes = Array.from(
    new Set(variants.map((v) => v.size).filter((s): s is string => !!s)),
  )

  const tags = node.tags.map((t) => t.toLowerCase())
  const description = node.description || ''

  return {
    id: node.handle,
    name: node.title,
    category: node.productType || 'Clothing',
    price: onSale ? (compareAt as number) : basePrice,
    currency,
    salePrice: onSale ? basePrice : undefined,
    sale: onSale,
    image,
    blurb: toBlurb(description),
    description,
    descriptionHtml: node.descriptionHtml || undefined,
    preorder: tags.includes('preorder'),
    archive: tags.includes('archive'),
    sizes: sizes.length > 0 ? sizes : undefined,
    variants,
  }
}

export async function getShopifyProducts(country: string): Promise<Product[]> {
  const data = await shopifyFetch<ProductsQueryResult>(PRODUCTS_QUERY, { first: 50, country })
  if (!data) return []
  return data.products.edges.map((e) => mapProduct(e.node))
}

function mapCart(cart: RawCart): ShopifyCart {
  const lines = cart.lines.edges.map(({ node }) => ({
    id: node.id,
    quantity: node.quantity,
    totalAmount: parseFloat(node.cost.totalAmount.amount),
    currency: node.cost.totalAmount.currencyCode,
    productHandle: node.merchandise.product.handle,
    productTitle: node.merchandise.product.title,
    productType: node.merchandise.product.productType,
    variantTitle: node.merchandise.title,
    image: node.merchandise.image?.url ?? '',
  }))

  return {
    id: cart.id,
    checkoutUrl: cart.checkoutUrl,
    totalQuantity: cart.totalQuantity,
    subtotal: parseFloat(cart.cost.subtotalAmount.amount),
    total: parseFloat(cart.cost.totalAmount.amount),
    currency: cart.cost.subtotalAmount.currencyCode,
    lines,
  }
}

async function runCartMutation<K extends string>(
  key: K,
  query: string,
  variables: Record<string, unknown>,
): Promise<ShopifyCart | null> {
  const data = await shopifyFetch<CartMutationResult<K>>(query, variables, { cache: 'no-store' })
  if (!data) return null
  const result = data[key]
  if (result.userErrors.length > 0) {
    console.error('Shopify cart error:', result.userErrors)
    return null
  }
  return result.cart ? mapCart(result.cart) : null
}

export type CartLineInput = { merchandiseId: string; quantity: number }

export async function createCart(lines: CartLineInput[], country: string) {
  return runCartMutation('cartCreate', CART_CREATE_MUTATION, { lines, country })
}

export async function addCartLines(cartId: string, lines: CartLineInput[], country: string) {
  return runCartMutation('cartLinesAdd', CART_LINES_ADD_MUTATION, { cartId, lines, country })
}

export async function updateCartLines(
  cartId: string,
  lines: { id: string; quantity: number }[],
  country: string,
) {
  return runCartMutation('cartLinesUpdate', CART_LINES_UPDATE_MUTATION, { cartId, lines, country })
}

export async function removeCartLines(cartId: string, lineIds: string[], country: string) {
  return runCartMutation('cartLinesRemove', CART_LINES_REMOVE_MUTATION, { cartId, lineIds, country })
}

export async function updateCartBuyerIdentity(cartId: string, country: string) {
  return runCartMutation(
    'cartBuyerIdentityUpdate',
    CART_BUYER_IDENTITY_UPDATE_MUTATION,
    { cartId, country },
  )
}

export async function fetchCart(cartId: string, country: string): Promise<ShopifyCart | null> {
  const data = await shopifyFetch<{ cart: RawCart | null }>(
    CART_QUERY,
    { cartId, country },
    { cache: 'no-store' },
  )
  if (!data?.cart) return null
  return mapCart(data.cart)
}
