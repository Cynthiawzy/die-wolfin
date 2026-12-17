'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useStore } from '@/components/store'
import { setClientCookie } from '@/lib/cookies'
import {
  COUNTRY_COOKIE_NAME,
  OTHER_COUNTRY_OPTIONS,
  SHIPPING_COUNTRY_OPTIONS,
  countryName,
} from '@/lib/countries'

// Styled to sit in the footer's link row alongside "Contact" / "Refund
// Policy" — same quiet uppercase-tracking text treatment, no border/icon,
// so it reads as one more footer link rather than a standalone widget.
export function CountrySelect() {
  const { country } = useStore()
  const router = useRouter()
  const selectRef = useRef<HTMLSelectElement>(null)

  // A native <select> sizes its box to fit its WIDEST option (now, whichever
  // of ~244 country names is longest) no matter which one is actually
  // selected — so a short label leaves invisible slack on the right,
  // throwing off the footer row's centering against the wordmark/copyright
  // above and below. Measuring the current label's real rendered width and
  // setting it explicitly keeps the box sized to just what's showing.
  //
  // This used to measure via a canvas 2D context, approximating
  // letter-spacing by hand (`letterSpacing * label.length`). Canvas text
  // measurement doesn't reproduce the browser's actual text layout —
  // letter-spacing isn't applied uniformly after every glyph the way the
  // approximation assumed — so the computed width came out a hair too
  // narrow and the <select> clipped its last character. Measuring with a
  // real, identically-styled off-DOM span gives the exact layout width
  // instead of an approximation.
  useEffect(() => {
    const el = selectRef.current
    if (!el) return

    const label = countryName(country)
    const style = getComputedStyle(el)

    const span = document.createElement('span')
    span.textContent = label
    span.style.position = 'absolute'
    span.style.visibility = 'hidden'
    span.style.whiteSpace = 'pre'
    span.style.font = style.font
    span.style.letterSpacing = style.letterSpacing
    span.style.textTransform = style.textTransform
    document.body.appendChild(span)
    const width = span.getBoundingClientRect().width
    document.body.removeChild(span)

    // +4px safety margin: a few px of extra right-side slack is invisible
    // on a thin, borderless, uppercase-tracked label, but clipping the last
    // character is a real bug — better to round generously than exactly.
    el.style.width = `${Math.ceil(width) + 4}px`
  }, [country])

  return (
    <select
      ref={selectRef}
      value={country}
      onChange={(e) => {
        setClientCookie(COUNTRY_COOKIE_NAME, e.target.value)
        router.refresh()
      }}
      aria-label="Shipping country"
      className="m-0 cursor-pointer appearance-none border-none bg-transparent p-0 text-left text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-rose focus:outline-none"
    >
      <optgroup label="Ships to your country" className="bg-noir text-primary">
        {SHIPPING_COUNTRY_OPTIONS.map((opt) => (
          <option key={opt.code} value={opt.code} className="bg-noir text-primary">
            {opt.name}
          </option>
        ))}
      </optgroup>
      <optgroup label="Other countries" className="bg-noir text-primary">
        {OTHER_COUNTRY_OPTIONS.map((opt) => (
          <option key={opt.code} value={opt.code} className="bg-noir text-primary">
            {opt.name}
          </option>
        ))}
      </optgroup>
    </select>
  )
}
