// Shopify's Admin API — a separate, more powerful credential from the
// public Storefront token in lib/shopify.ts. This file must only ever be
// imported from a server-only context (a route handler), never from a
// 'use client' component, since neither credential below has a
// NEXT_PUBLIC_ prefix and must never reach the browser bundle.
const STORE_DOMAIN = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN
const CLIENT_ID = process.env.SHOPIFY_ADMIN_CLIENT_ID
const CLIENT_SECRET = process.env.SHOPIFY_ADMIN_CLIENT_SECRET
const API_VERSION = '2025-10'

// Apps created through Shopify's current "Dev Dashboard" flow (as opposed
// to the old per-store "Develop apps" screen, closed to new apps since
// Jan 2026) no longer hand out a static, manually-copyable Admin API
// token — only a Client ID and Client Secret. A usable token has to be
// exchanged for those via Shopify's Client Credentials Grant, and it
// expires after 24 hours, so this caches it in memory and re-fetches
// shortly before it actually expires rather than on every request. A
// module-level cache is fine here: this file only ever runs server-side,
// and a fresh one is picked up automatically on the next cold start.
let cachedToken: { token: string; expiresAt: number } | null = null
let pendingTokenFetch: Promise<string | null> | null = null

const TOKEN_REFRESH_SAFETY_MARGIN_MS = 5 * 60 * 1000

async function getAccessToken(): Promise<string | null> {
  if (!STORE_DOMAIN || !CLIENT_ID || !CLIENT_SECRET) {
    console.error(
      'Shopify Admin API is not configured — set SHOPIFY_ADMIN_CLIENT_ID and SHOPIFY_ADMIN_CLIENT_SECRET in .env.local.',
    )
    return null
  }

  if (cachedToken && cachedToken.expiresAt - TOKEN_REFRESH_SAFETY_MARGIN_MS > Date.now()) {
    return cachedToken.token
  }

  // Several requests can land while the cached token is stale at once —
  // share one in-flight exchange instead of firing one per request.
  if (pendingTokenFetch) return pendingTokenFetch

  pendingTokenFetch = (async () => {
    try {
      const res = await fetch(`https://${STORE_DOMAIN}/admin/oauth/access_token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: CLIENT_ID,
          client_secret: CLIENT_SECRET,
          grant_type: 'client_credentials',
        }),
        cache: 'no-store',
      })
      const json = await res.json()
      if (!res.ok || !json.access_token) {
        // shop_not_permitted here specifically means the app and store
        // aren't in the same Shopify organization — the one real
        // precondition this grant has.
        console.error('Shopify token exchange failed:', json)
        return null
      }
      cachedToken = {
        token: json.access_token as string,
        expiresAt: Date.now() + (Number(json.expires_in) || 86400) * 1000,
      }
      return cachedToken.token
    } catch (err) {
      console.error('Shopify token exchange request failed:', err)
      return null
    } finally {
      pendingTokenFetch = null
    }
  })()

  return pendingTokenFetch
}

async function adminFetch<T>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<T | null> {
  const token = await getAccessToken()
  if (!STORE_DOMAIN || !token) return null

  try {
    const res = await fetch(`https://${STORE_DOMAIN}/admin/api/${API_VERSION}/graphql.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': token,
      },
      body: JSON.stringify({ query, variables }),
      cache: 'no-store',
    })
    const json = await res.json()
    if (json.errors) {
      console.error('Shopify Admin API error:', json.errors)
      return null
    }
    return json.data as T
  } catch (err) {
    console.error('Shopify Admin API request failed:', err)
    return null
  }
}

const FIND_CUSTOMER_QUERY = `
  query FindCustomer($query: String!) {
    customers(first: 1, query: $query) {
      edges { node { id tags defaultAddress { id } } }
    }
  }
`

const CUSTOMER_CREATE_MUTATION = `
  mutation CustomerCreate($input: CustomerInput!) {
    customerCreate(input: $input) {
      customer { id }
      userErrors { field message }
    }
  }
`

const CUSTOMER_UPDATE_MUTATION = `
  mutation CustomerUpdate($input: CustomerInput!) {
    customerUpdate(input: $input) {
      userErrors { field message }
    }
  }
`

// Customer addresses live on a separate mutation from CustomerInput in the
// current Admin API — there's no "addresses" field on customerCreate/
// customerUpdate to set alongside tags. Only ever called with just a
// country (no street/city — we don't have that), which is still enough
// for Shopify admin's customer list to show a location instead of a blank
// one. setAsDefault makes it the one that list actually reads from.
const CUSTOMER_ADDRESS_CREATE_MUTATION = `
  mutation CustomerAddressCreate($customerId: ID!, $address: MailingAddressInput!) {
    customerAddressCreate(customerId: $customerId, address: $address, setAsDefault: true) {
      userErrors { field message }
    }
  }
`

export type NotifyMeReason = 'country' | 'sold-out'

export type NotifyMeSignup = {
  email: string
  productHandle: string
  reason: NotifyMeReason
  country: string
}

// Best-effort only — the tag above is the authoritative "they signed up
// from X" record. This just makes Shopify admin's customer list show a
// location instead of a blank one, so it's never allowed to fail the
// signup itself, and it never overwrites a customer's existing address
// (e.g. a real one from a past order or Shop Pay) with this country-only
// placeholder.
async function setCountryAsDefaultAddress(customerId: string, country: string): Promise<void> {
  const result = await adminFetch<{
    customerAddressCreate: { userErrors: { field: string[]; message: string }[] }
  }>(CUSTOMER_ADDRESS_CREATE_MUTATION, {
    customerId,
    address: { countryCode: country },
  })

  const errors = result?.customerAddressCreate.userErrors
  if (!result || (errors && errors.length > 0)) {
    console.error(
      'Failed to set notify-me country as customer address:',
      errors ?? 'Shopify Admin API request failed.',
    )
  }
}

// Finds-or-creates a Shopify Customer for `email` and tags it with
// `notify:<productHandle>`, `notify-reason:<reason>`, and
// `notify-country:<code>` (whichever country the shopper had selected on
// the site when they signed up — not a geolocation lookup, per the
// client), so the client can search/count interested emails per product
// — or per product and country — right in Shopify admin's customer search
// (filter by tag), no new app or dashboard needed. Merges into existing
// tags rather than overwriting, and is a no-op if the product's tag is
// already present (no duplicate signups). Also sets that country as the
// customer's default address (country only) if they don't already have
// one, so it shows up as a Location in Shopify admin's customer list too.
export async function notifyMeSignup({
  email,
  productHandle,
  reason,
  country,
}: NotifyMeSignup): Promise<{ ok: true } | { ok: false; error: string }> {
  const productTag = `notify:${productHandle}`
  const reasonTag = `notify-reason:${reason}`
  const countryTag = `notify-country:${country}`

  const found = await adminFetch<{
    customers: { edges: { node: { id: string; tags: string[]; defaultAddress: { id: string } | null } }[] }
  }>(FIND_CUSTOMER_QUERY, { query: `email:${email}` })

  if (found === null) {
    return { ok: false, error: 'Shopify Admin API request failed.' }
  }

  const existing = found.customers.edges[0]?.node

  if (existing) {
    if (!existing.defaultAddress) {
      await setCountryAsDefaultAddress(existing.id, country)
    }

    if (existing.tags.includes(productTag)) {
      return { ok: true } // already signed up for this product — no-op
    }
    const tags = Array.from(new Set([...existing.tags, productTag, reasonTag, countryTag]))
    const result = await adminFetch<{
      customerUpdate: { userErrors: { field: string[]; message: string }[] }
    }>(CUSTOMER_UPDATE_MUTATION, { input: { id: existing.id, tags } })

    const errors = result?.customerUpdate.userErrors
    if (!result || (errors && errors.length > 0)) {
      return { ok: false, error: errors?.[0]?.message ?? 'Failed to update customer.' }
    }
    return { ok: true }
  }

  const result = await adminFetch<{
    customerCreate: {
      customer: { id: string } | null
      userErrors: { field: string[]; message: string }[]
    }
  }>(CUSTOMER_CREATE_MUTATION, { input: { email, tags: [productTag, reasonTag, countryTag] } })

  const errors = result?.customerCreate.userErrors
  if (!result || (errors && errors.length > 0)) {
    return { ok: false, error: errors?.[0]?.message ?? 'Failed to create customer.' }
  }

  const newCustomerId = result.customerCreate.customer?.id
  if (newCustomerId) {
    await setCountryAsDefaultAddress(newCustomerId, country)
  }

  return { ok: true }
}
