// Shopify's Admin API — a separate, more powerful credential from the
// public Storefront token in lib/shopify.ts. This file must only ever be
// imported from a server-only context (a route handler), never from a
// 'use client' component, since SHOPIFY_ADMIN_ACCESS_TOKEN deliberately has
// no NEXT_PUBLIC_ prefix and must never reach the browser bundle.
const STORE_DOMAIN = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN
const ADMIN_TOKEN = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN
const API_VERSION = '2025-10'

async function adminFetch<T>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<T | null> {
  if (!STORE_DOMAIN || !ADMIN_TOKEN) {
    console.error(
      'Shopify Admin API is not configured — set SHOPIFY_ADMIN_ACCESS_TOKEN in .env.local.',
    )
    return null
  }

  try {
    const res = await fetch(`https://${STORE_DOMAIN}/admin/api/${API_VERSION}/graphql.json`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': ADMIN_TOKEN,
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
      edges { node { id tags } }
    }
  }
`

const CUSTOMER_CREATE_MUTATION = `
  mutation CustomerCreate($input: CustomerInput!) {
    customerCreate(input: $input) {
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

export type NotifyMeReason = 'country' | 'sold-out'

export type NotifyMeSignup = {
  email: string
  productHandle: string
  reason: NotifyMeReason
}

// Finds-or-creates a Shopify Customer for `email` and tags it with
// `notify:<productHandle>` plus `notify-reason:<reason>`, so the client can
// search/count interested emails per product right in Shopify admin's
// customer search (filter by tag) — no new app or dashboard needed. Merges
// into existing tags rather than overwriting, and is a no-op if the
// product's tag is already present (no duplicate signups).
export async function notifyMeSignup({
  email,
  productHandle,
  reason,
}: NotifyMeSignup): Promise<{ ok: true } | { ok: false; error: string }> {
  const productTag = `notify:${productHandle}`
  const reasonTag = `notify-reason:${reason}`

  const found = await adminFetch<{
    customers: { edges: { node: { id: string; tags: string[] } }[] }
  }>(FIND_CUSTOMER_QUERY, { query: `email:${email}` })

  if (found === null) {
    return { ok: false, error: 'Shopify Admin API request failed.' }
  }

  const existing = found.customers.edges[0]?.node

  if (existing) {
    if (existing.tags.includes(productTag)) {
      return { ok: true } // already signed up for this product — no-op
    }
    const tags = Array.from(new Set([...existing.tags, productTag, reasonTag]))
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
    customerCreate: { userErrors: { field: string[]; message: string }[] }
  }>(CUSTOMER_CREATE_MUTATION, { input: { email, tags: [productTag, reasonTag] } })

  const errors = result?.customerCreate.userErrors
  if (!result || (errors && errors.length > 0)) {
    return { ok: false, error: errors?.[0]?.message ?? 'Failed to create customer.' }
  }
  return { ok: true }
}
