'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'
import { setClientCookie } from '@/lib/cookies'
import { COUNTRY_COOKIE_NAME, COUNTRY_OPTIONS, countryName } from '@/lib/countries'
import { useStore } from '@/components/store'

// A native <select> can't hold a search box — with ~244 options, the client
// asked for a way to type a country's name instead of scrolling. This is a
// small custom combobox: the trigger keeps the footer's existing quiet
// link look, and opening it reveals a search input plus the filtered list.
export function CountrySelect() {
  const { country } = useStore()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    setQuery('')
    const frame = requestAnimationFrame(() => inputRef.current?.focus())

    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return COUNTRY_OPTIONS
    return COUNTRY_OPTIONS.filter((opt) => opt.name.toLowerCase().includes(q))
  }, [query])

  const select = (code: string) => {
    setClientCookie(COUNTRY_COOKIE_NAME, code)
    setOpen(false)
    router.refresh()
  }

  return (
    // flex (not the plain block default) so the trigger button sits inside
    // a flex formatting context instead of an inline one — otherwise the
    // button's own smaller line-height doesn't set this div's height; an
    // invisible "strut" sized off the *inherited* (larger, default) font
    // metrics does, baseline-aligning the button a couple pixels below
    // center and out of line with "Contact" / "Refund Policy" next to it.
    <div ref={containerRef} className="relative flex items-center">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Shipping country"
        className="m-0 cursor-pointer border-none bg-transparent p-0 text-left text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-rose focus:outline-none"
      >
        {countryName(country)}
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Choose your country"
          className="absolute bottom-[calc(100%+10px)] left-1/2 z-10 flex max-h-72 w-[min(78vw,260px)] -translate-x-1/2 flex-col overflow-hidden border border-border bg-noir normal-case tracking-normal text-left shadow-xl shadow-black/40"
        >
          <div className="flex items-center gap-2 border-b border-border px-3 py-2.5">
            <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && filtered.length === 1) select(filtered[0].code)
              }}
              placeholder="Search countries"
              aria-label="Search countries"
              // text-[16px] rather than text-sm: iOS Safari auto-zooms the
              // whole page in on focus for any input under 16px, then zooms
              // back out on blur — reading as the page "zooming in and out
              // on its own." 16px is the threshold where it leaves zoom
              // alone.
              className="w-full bg-transparent text-[16px] text-primary placeholder:text-muted-foreground focus:outline-none"
            />
          </div>
          <div className="overflow-y-auto">
            {filtered.length === 0 ? (
              <p className="px-3 py-3 text-xs text-muted-foreground">No matches.</p>
            ) : (
              filtered.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  role="option"
                  aria-selected={opt.code === country}
                  onClick={() => select(opt.code)}
                  className={`block w-full px-3 py-2 text-left text-sm transition-colors hover:bg-white/5 ${
                    opt.code === country ? 'text-rose' : 'text-primary'
                  }`}
                >
                  {opt.name}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
