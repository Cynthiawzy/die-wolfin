'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Search as SearchIcon, X } from 'lucide-react'
import { useStore } from '@/components/store'
import { PriceWithCurrency } from '@/components/price-with-currency'

export function SiteSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { products, viewProduct } = useStore()
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    setQuery('')
    const frame = requestAnimationFrame(() => inputRef.current?.focus())
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      cancelAnimationFrame(frame)
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  const q = query.trim().toLowerCase()
  const results = q ? products.filter((p) => p.name.toLowerCase().includes(q)) : products

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[95] flex flex-col bg-noir"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          role="dialog"
          aria-label="Search"
        >
          <div className="flex items-center gap-4 border-b border-border px-6 py-5 sm:px-8">
            <SearchIcon
              className="h-5 w-5 shrink-0 text-muted-foreground"
              strokeWidth={1.4}
            />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search pieces"
              aria-label="Search pieces"
              className="w-full bg-transparent font-serif text-xl text-primary placeholder:text-muted-foreground focus:outline-none sm:text-2xl"
            />
            <button
              onClick={onClose}
              aria-label="Close search"
              className="shrink-0 text-silver transition-colors hover:text-rose"
            >
              <X className="h-6 w-6" strokeWidth={1.2} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8">
            {results.length === 0 ? (
              <p className="pt-12 text-center text-sm text-muted-foreground">
                No pieces match &ldquo;{query}&rdquo;.
              </p>
            ) : (
              <ul className="mx-auto flex max-w-2xl flex-col divide-y divide-border">
                {results.map((p) => {
                  const price = p.salePrice ?? p.price
                  return (
                    <li key={p.id}>
                      <button
                        onClick={() => {
                          onClose()
                          viewProduct(p.id)
                        }}
                        data-cursor="hover"
                        className="group flex w-full items-center gap-4 py-4 text-left"
                      >
                        <div className="h-16 w-14 shrink-0 overflow-hidden bg-charcoal">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={p.image || '/placeholder.svg'}
                            alt={p.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="flex-1">
                          <p className="font-serif text-base text-primary transition-colors group-hover:text-rose">
                            {p.name}
                          </p>
                          <p className="mt-0.5 text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground">
                            {p.category}
                          </p>
                        </div>
                        <PriceWithCurrency
                          amount={price}
                          currency={p.currency}
                          className="shrink-0 text-sm text-silver"
                        />
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
