'use client'

import { useEffect, useState } from 'react'
import { updateAnalyticsConsent } from '@/lib/analytics'

const CONSENT_KEY = 'dollmoire_cookie_consent'

export function CookieConsent() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const stored = window.localStorage.getItem(CONSENT_KEY)
    if (stored === 'granted') {
      updateAnalyticsConsent(true)
    } else if (stored !== 'denied') {
      setVisible(true)
    }
  }, [])

  const respond = (granted: boolean) => {
    window.localStorage.setItem(CONSENT_KEY, granted ? 'granted' : 'denied')
    if (granted) updateAnalyticsConsent(true)
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex flex-col gap-3 border-t border-white/10 bg-noir/95 p-5 text-sm text-white/80 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
      <p className="max-w-2xl">
        We use cookies to understand how visitors use this site. You can accept or decline —
        your choice only affects analytics, never checkout.
      </p>
      <div className="flex shrink-0 gap-3">
        <button
          onClick={() => respond(false)}
          className="rounded border border-white/20 px-4 py-2 text-xs uppercase tracking-wide text-white/70 transition-colors hover:bg-white/5"
        >
          Decline
        </button>
        <button
          onClick={() => respond(true)}
          className="rounded bg-white px-4 py-2 text-xs uppercase tracking-wide text-noir transition-colors hover:bg-white/90"
        >
          Accept
        </button>
      </div>
    </div>
  )
}
