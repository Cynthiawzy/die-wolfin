'use client'

import { useRouter } from 'next/navigation'
import { useStore } from '@/components/store'
import { setClientCookie } from '@/lib/cookies'
import { COUNTRY_COOKIE_NAME, COUNTRY_OPTIONS } from '@/lib/countries'

// Styled to sit in the footer's link row alongside "Contact" / "Refund
// Policy" — same quiet uppercase-tracking text treatment, no border/icon,
// so it reads as one more footer link rather than a standalone widget.
export function CountrySelect() {
  const { country } = useStore()
  const router = useRouter()

  return (
    <select
      value={country}
      onChange={(e) => {
        setClientCookie(COUNTRY_COOKIE_NAME, e.target.value)
        router.refresh()
      }}
      aria-label="Shipping country and currency"
      className="m-0 cursor-pointer appearance-none border-none bg-transparent p-0 text-center text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-rose focus:outline-none"
    >
      {COUNTRY_OPTIONS.map((opt) => (
        <option key={opt.code} value={opt.code} className="bg-noir text-primary">
          {opt.label} ({opt.currency})
        </option>
      ))}
    </select>
  )
}
