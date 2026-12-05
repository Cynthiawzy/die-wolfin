'use client'

import { useEffect, useRef } from 'react'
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
  const selectRef = useRef<HTMLSelectElement>(null)

  // A native <select> sizes its box to fit its WIDEST option (here,
  // "United States (USD)") no matter which one is actually selected — so a
  // short label like "Italy (EUR)" leaves invisible slack on the right,
  // throwing off the footer row's centering against the wordmark/copyright
  // above and below. Measuring the current label's real rendered width and
  // setting it explicitly keeps the box sized to just what's showing.
  useEffect(() => {
    const el = selectRef.current
    if (!el) return
    const opt = COUNTRY_OPTIONS.find((o) => o.code === country)
    if (!opt) return

    const label = `${opt.label} (${opt.currency})`.toUpperCase()
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const style = getComputedStyle(el)
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
    const letterSpacing = parseFloat(style.letterSpacing) || 0
    const width = ctx.measureText(label).width + letterSpacing * label.length
    el.style.width = `${Math.ceil(width)}px`
  }, [country])

  return (
    <select
      ref={selectRef}
      value={country}
      onChange={(e) => {
        setClientCookie(COUNTRY_COOKIE_NAME, e.target.value)
        router.refresh()
      }}
      aria-label="Shipping country and currency"
      className="m-0 cursor-pointer appearance-none border-none bg-transparent p-0 text-left text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-rose focus:outline-none"
    >
      {COUNTRY_OPTIONS.map((opt) => (
        <option key={opt.code} value={opt.code} className="bg-noir text-primary">
          {opt.label} ({opt.currency})
        </option>
      ))}
    </select>
  )
}
