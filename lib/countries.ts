// Every CountryCode value Shopify's Storefront API accepts, except `ZZ`
// ("Unknown Region" — not a real destination a visitor can select). Sourced
// directly from a GraphQL introspection of Shopify's own `CountryCode` enum
// (`query { __type(name: "CountryCode") { enumValues { name } } }`), so this
// list always matches exactly what `@inContext(country: ...)` accepts —
// nothing here needs to be kept in sync by hand against a separate country
// database.
const ALL_COUNTRY_CODES = [
  'AF', 'AX', 'AL', 'DZ', 'AD', 'AO', 'AI', 'AG', 'AR', 'AM', 'AW', 'AC', 'AU', 'AT', 'AZ', 'BS',
  'BH', 'BD', 'BB', 'BY', 'BE', 'BZ', 'BJ', 'BM', 'BT', 'BO', 'BA', 'BW', 'BV', 'BR', 'IO', 'BN',
  'BG', 'BF', 'BI', 'KH', 'CA', 'CV', 'BQ', 'KY', 'CF', 'TD', 'CL', 'CN', 'CX', 'CC', 'CO', 'KM',
  'CG', 'CD', 'CK', 'CR', 'HR', 'CU', 'CW', 'CY', 'CZ', 'CI', 'DK', 'DJ', 'DM', 'DO', 'EC', 'EG',
  'SV', 'GQ', 'ER', 'EE', 'SZ', 'ET', 'FK', 'FO', 'FJ', 'FI', 'FR', 'GF', 'PF', 'TF', 'GA', 'GM',
  'GE', 'DE', 'GH', 'GI', 'GR', 'GL', 'GD', 'GP', 'GT', 'GG', 'GN', 'GW', 'GY', 'HT', 'HM', 'VA',
  'HN', 'HK', 'HU', 'IS', 'IN', 'ID', 'IR', 'IQ', 'IE', 'IM', 'IL', 'IT', 'JM', 'JP', 'JE', 'JO',
  'KZ', 'KE', 'KI', 'KP', 'XK', 'KW', 'KG', 'LA', 'LV', 'LB', 'LS', 'LR', 'LY', 'LI', 'LT', 'LU',
  'MO', 'MG', 'MW', 'MY', 'MV', 'ML', 'MT', 'MQ', 'MR', 'MU', 'YT', 'MX', 'MD', 'MC', 'MN', 'ME',
  'MS', 'MA', 'MZ', 'MM', 'NA', 'NR', 'NP', 'NL', 'AN', 'NC', 'NZ', 'NI', 'NE', 'NG', 'NU', 'NF',
  'MK', 'NO', 'OM', 'PK', 'PS', 'PA', 'PG', 'PY', 'PE', 'PH', 'PN', 'PL', 'PT', 'QA', 'CM', 'RE',
  'RO', 'RU', 'RW', 'BL', 'SH', 'KN', 'LC', 'MF', 'PM', 'WS', 'SM', 'ST', 'SA', 'SN', 'RS', 'SC',
  'SL', 'SG', 'SX', 'SK', 'SI', 'SB', 'SO', 'ZA', 'GS', 'KR', 'SS', 'ES', 'LK', 'VC', 'SD', 'SR',
  'SJ', 'SE', 'CH', 'SY', 'TW', 'TJ', 'TZ', 'TH', 'TL', 'TG', 'TK', 'TO', 'TT', 'TA', 'TN', 'TR',
  'TM', 'TC', 'TV', 'UG', 'UA', 'AE', 'GB', 'US', 'UM', 'UY', 'UZ', 'VU', 'VE', 'VN', 'VG', 'WF',
  'EH', 'YE', 'ZM', 'ZW',
] as const

// Countries with a real, currently-configured Shopify market *and* (per the
// client) actual shipping support — confirmed live against the Storefront
// API's localization.availableCountries. Any other country code still shows
// in the picker and resolves pricing fine (Shopify falls back to the shop's
// default currency), but product pages treat it as unavailable — see
// `shipsTo` below. Update this one list when a new country actually ships.
export const SHIPPING_COUNTRIES: readonly string[] = [
  'US', 'CA', 'GB', 'DE', 'FR', 'IT', 'ES', 'NL', 'BE', 'PL', 'AU', 'CN', 'JP', 'KR', 'SG',
]

const shippingSet = new Set(SHIPPING_COUNTRIES)

export function shipsTo(code: string): boolean {
  return shippingSet.has(code)
}

const allCountryCodeSet: ReadonlySet<string> = new Set(ALL_COUNTRY_CODES)

// Guards the country code submitted alongside a Notify Me signup (see
// app/api/notify-me/route.ts) — it comes from the client's own cookie, so
// this is the one place that confirms it's a real Shopify country code
// before it gets written to Shopify as a tag.
export function isValidCountryCode(code: string): boolean {
  return allCountryCodeSet.has(code)
}

const displayNames = new Intl.DisplayNames(['en'], { type: 'region' })

// Every code in ALL_COUNTRY_CODES is confirmed (at write time) to resolve a
// real name — the fallback below only guards against a future Shopify enum
// addition this list hasn't picked up yet.
export function countryName(code: string): string {
  try {
    return displayNames.of(code) ?? code
  } catch {
    return code
  }
}

export type CountryOption = { code: string; name: string }

function byName(a: CountryOption, b: CountryOption): number {
  return a.name.localeCompare(b.name)
}

// Deliberately one flat, alphabetized list with no ships-to/doesn't-ship-to
// split — the picker should read as "we ship everywhere." Which countries
// actually ship stays an internal-only distinction, enforced on the product
// page via `shipsTo` and never surfaced in this list's presentation.
export const COUNTRY_OPTIONS: CountryOption[] = ALL_COUNTRY_CODES.map((code) => ({
  code,
  name: countryName(code),
})).sort(byName)

export const DEFAULT_COUNTRY = 'US'
export const COUNTRY_COOKIE_NAME = 'country'
