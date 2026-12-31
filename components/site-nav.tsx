'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, Search, ShoppingBag } from 'lucide-react'
import { useStore } from '@/components/store'
import { cn } from '@/lib/utils'
import { SiteMenu } from '@/components/site-menu'
import { SiteSearch } from '@/components/site-search'

export function SiteNav() {
  const { view, navigate, cartCount, setCartOpen } = useStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const show = view !== 'landing'

  // The header floats transparently over whatever's directly behind it —
  // the closet view's light hero photo, or every other page's plain noir
  // background. Black icons (what the client asked for, "for now") read
  // fine over that light photo but disappear over solid black, so they
  // only go dark there; everywhere else keeps the light/cream treatment
  // the rest of the site already uses on noir.
  const onLightHero = view === 'closet'

  // The site's usual hover pink (--rose) is itself light, so over the
  // closet hero's pale wall it does the same disappearing-on-hover trick
  // the base icon color did — worse, since hover is exactly when the
  // icon needs to stay visible. A darker, deeper rose keeps the same
  // accent family while actually reading against that light background.
  const hoverClass = onLightHero ? 'hover:text-[#9c4a5e]' : 'hover:text-rose'

  return (
    <>
    <AnimatePresence>
      {show && (
        <motion.header
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          // Absolute, not fixed — this floats transparently over whatever
          // sits at the very top of the page (the hero image, on the
          // closet view) without reserving its own space, and — because it
          // isn't fixed to the viewport — scrolls away with the page once
          // you pass that point, rather than staying pinned on screen.
          // Matches the Dior reference the client pointed to.
          className="absolute inset-x-0 top-0 z-[60]"
        >
          <nav className="relative mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-3 sm:px-8">
            <div className="flex shrink-0 items-center">
              <button
                onClick={() => setMenuOpen(true)}
                aria-label="Open menu"
                className={cn(
                  'flex items-center p-2 transition-colors',
                  onLightHero ? 'text-accent-foreground' : 'text-silver',
                  hoverClass,
                )}
              >
                <Menu className="h-4 w-4" strokeWidth={1.4} />
              </button>
              <button
                onClick={() => setSearchOpen(true)}
                aria-label="Search"
                className={cn(
                  'flex items-center p-2 transition-colors',
                  onLightHero ? 'text-accent-foreground' : 'text-silver',
                  hoverClass,
                )}
              >
                <Search className="h-4 w-4" strokeWidth={1.4} />
              </button>
            </div>

            <button
              onClick={() => navigate('landing')}
              className="group absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              aria-label="Return to the doors"
            >
              {/* The wordmark asset is cream-on-transparent — its natural
                  color already reads fine on noir, but over the closet
                  view's light hero photo it needs inverting to render dark
                  instead of going near-invisible. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/wordmark-logo.webp"
                alt="atelier.dollmoire"
                className={cn(
                  'h-6 w-auto transition-opacity group-hover:opacity-70 sm:h-7',
                  onLightHero && 'invert',
                )}
              />
            </button>

            <button
              onClick={() => setCartOpen(true)}
              className={cn(
                'flex shrink-0 items-center p-2 transition-colors',
                onLightHero ? 'text-accent-foreground' : 'text-silver',
                hoverClass,
              )}
              aria-label={`Open bag, ${cartCount} items`}
            >
              <span className="relative flex">
                <ShoppingBag className="h-4 w-4" strokeWidth={1.4} />
                {cartCount > 0 && (
                  <span className="absolute -right-2.5 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose px-1 font-sans text-[0.6rem] font-semibold text-accent-foreground">
                    {cartCount}
                  </span>
                )}
              </span>
            </button>
          </nav>
        </motion.header>
      )}
    </AnimatePresence>
    <SiteMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    <SiteSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  )
}
