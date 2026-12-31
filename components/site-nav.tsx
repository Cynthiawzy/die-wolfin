'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, Search, ShoppingBag } from 'lucide-react'
import { useStore } from '@/components/store'
import { SiteMenu } from '@/components/site-menu'
import { SiteSearch } from '@/components/site-search'

export function SiteNav() {
  const { view, navigate, cartCount, setCartOpen } = useStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const show = view !== 'landing'

  return (
    <>
    <AnimatePresence>
      {show && (
        <motion.header
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          // Not fixed — this bar sits in normal document flow and scrolls
          // away with the page, matching the Dior reference the client
          // pointed to, rather than staying pinned on screen.
          className="relative z-[60] bg-white"
        >
          <nav className="relative mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-3 sm:px-8">
            <div className="flex shrink-0 items-center">
              <button
                onClick={() => setMenuOpen(true)}
                aria-label="Open menu"
                className="flex items-center p-2 text-accent-foreground transition-colors hover:text-rose"
              >
                <Menu className="h-4 w-4" strokeWidth={1.4} />
              </button>
              <button
                onClick={() => setSearchOpen(true)}
                aria-label="Search"
                className="flex items-center p-2 text-accent-foreground transition-colors hover:text-rose"
              >
                <Search className="h-4 w-4" strokeWidth={1.4} />
              </button>
            </div>

            <button
              onClick={() => navigate('landing')}
              className="group absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              aria-label="Return to the doors"
            >
              {/* The wordmark asset is cream-on-transparent, made for our
                  noir backgrounds — invert renders it dark on this white
                  bar instead of going near-invisible. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/wordmark-logo.webp"
                alt="atelier.dollmoire"
                className="h-6 w-auto invert transition-opacity group-hover:opacity-70 sm:h-7"
              />
            </button>

            <button
              onClick={() => setCartOpen(true)}
              className="flex shrink-0 items-center p-2 text-accent-foreground transition-colors hover:text-rose"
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
