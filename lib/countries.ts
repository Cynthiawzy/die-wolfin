export type CountryOption = { label: string; code: string; currency: string }

// `currency` is just the label shown in the picker (e.g. "Canada (CAD)") —
// the actual currency a visitor sees is always whatever Shopify's own
// @inContext resolution returns for the country code, not this string.
//
// The 8 European entries below (UK + 7) match the client's Shopify Europe
// Market exactly — confirmed directly against the Storefront API's
// localization.availableCountries, not just the client's own list, since
// two of them don't use EUR (UK is GBP, Poland is PLN).
export const COUNTRY_OPTIONS: CountryOption[] = [
  { label: 'United States', code: 'US', currency: 'USD' },
  { label: 'Canada', code: 'CA', currency: 'CAD' },
  { label: 'United Kingdom', code: 'GB', currency: 'GBP' },
  { label: 'Germany', code: 'DE', currency: 'EUR' },
  { label: 'France', code: 'FR', currency: 'EUR' },
  { label: 'Italy', code: 'IT', currency: 'EUR' },
  { label: 'Spain', code: 'ES', currency: 'EUR' },
  { label: 'Netherlands', code: 'NL', currency: 'EUR' },
  { label: 'Belgium', code: 'BE', currency: 'EUR' },
  { label: 'Poland', code: 'PL', currency: 'PLN' },
  { label: 'Australia', code: 'AU', currency: 'AUD' },
]

export const DEFAULT_COUNTRY = 'US'
export const COUNTRY_COOKIE_NAME = 'country'
