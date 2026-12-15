declare global {
  interface Window {
    dataLayer: unknown[]
    gtag: (...args: unknown[]) => void
  }
}

// Unset in development/preview until a real GA4 property exists — every call
// site below checks this before rendering/acting, so the whole integration
// is a no-op until it's set.
export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID

// Lets any component (e.g. a "Cookie settings" footer link) reopen the
// consent banner without threading state through React — CookieConsent
// lives in the root layout, outside the StoreProvider tree other components
// render under.
export const COOKIE_PREFS_EVENT = 'dollmoire:open-cookie-preferences'

export function updateAnalyticsConsent(granted: boolean) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return
  window.gtag('consent', 'update', {
    analytics_storage: granted ? 'granted' : 'denied',
  })
}
