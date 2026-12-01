export type CountryOption = { label: string; code: string; currency: string }

// Shopify's Storefront API CountryCode enum has no single value for "Europe" —
// it's one code per real country. The client is grouping several European
// countries into one Market in Shopify admin herself, so we only need ONE
// representative country code from inside that Market to resolve its
// currency. Keep it isolated here so it's a one-line change if the Market
// setup changes.
export const EUROPE_REPRESENTATIVE_COUNTRY = 'DE'

// `currency` is just the label shown in the picker (e.g. "Canada (CAD)") —
// the actual currency a visitor sees is always whatever Shopify's own
// @inContext resolution returns for the country code, not this string.
export const COUNTRY_OPTIONS: CountryOption[] = [
  { label: 'United States', code: 'US', currency: 'USD' },
  { label: 'Canada', code: 'CA', currency: 'CAD' },
  { label: 'Europe', code: EUROPE_REPRESENTATIVE_COUNTRY, currency: 'EUR' },
  { label: 'Australia', code: 'AU', currency: 'AUD' },
]

export const DEFAULT_COUNTRY = 'US'
export const COUNTRY_COOKIE_NAME = 'country'
