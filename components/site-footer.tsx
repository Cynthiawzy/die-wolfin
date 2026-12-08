'use client'

import { useStore } from '@/components/store'
import { CountrySelect } from '@/components/country-select'

export function SiteFooter() {
  const { navigate } = useStore()

  return (
    <footer className="dot-texture border-t border-border bg-[#0a0a0a]">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-5 px-5 py-12 text-center sm:px-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/wordmark-logo.webp" alt="atelier.dollmoire" className="h-10 w-auto opacity-80" />
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          <button
            onClick={() => navigate('contact')}
            className="whitespace-nowrap text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-rose"
          >
            Contact
          </button>
          <button
            onClick={() => navigate('refund-policy')}
            className="whitespace-nowrap text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-rose"
          >
            Refund Policy
          </button>
          <CountrySelect />
        </div>
        <p className="text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground">
          © MMXXVI atelier.dollmoire. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
