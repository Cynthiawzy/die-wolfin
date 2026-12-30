'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, X } from 'lucide-react'
import { useStore } from '@/components/store'

type Panel = 'root' | 'tops'

export function SiteMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { viewProduct } = useStore()
  const [panel, setPanel] = useState<Panel>('root')

  // Every time the menu is (re)opened it should start back at the category
  // list, not wherever the visitor last drilled into (e.g. "Tops").
  useEffect(() => {
    if (open) setPanel('root')
  }, [open])

  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-[90] h-dvh bg-noir/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            onClick={onClose}
          />
          <motion.aside
            className="fixed left-0 top-0 z-[95] flex h-dvh w-full max-w-md flex-col border-r border-border bg-[#0e0e0e]"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-label="Menu"
          >
            <div className="flex items-center justify-between border-b border-border px-6 py-5">
              {panel === 'tops' ? (
                <button
                  onClick={() => setPanel('root')}
                  className="flex items-center gap-1.5 text-[0.7rem] uppercase tracking-[0.24em] text-silver transition-colors hover:text-rose"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={1.4} />
                  Back
                </button>
              ) : (
                <span />
              )}
              <button
                onClick={onClose}
                aria-label="Close menu"
                className="text-silver transition-colors hover:text-rose"
              >
                <X className="h-6 w-6" strokeWidth={1.2} />
              </button>
            </div>

            {panel === 'root' ? (
              <nav className="flex flex-1 flex-col justify-center gap-0 px-6">
                <button
                  onClick={() => {
                    onClose()
                    viewProduct('leather-jacket')
                  }}
                  data-cursor="hover"
                  className="group border-b border-border py-7 text-left"
                >
                  <span className="font-serif text-[clamp(1.5rem,5vw,2.25rem)] text-primary transition-colors group-hover:text-rose">
                    Jacket and coats
                  </span>
                </button>

                <button
                  onClick={() => setPanel('tops')}
                  data-cursor="hover"
                  className="group border-b border-border py-7 text-left"
                >
                  <span className="font-serif text-[clamp(1.5rem,5vw,2.25rem)] text-primary transition-colors group-hover:text-rose">
                    Tops
                  </span>
                </button>
              </nav>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
                <p className="font-serif text-2xl text-silver">Coming soon</p>
                <p className="max-w-xs text-sm text-muted-foreground">
                  This category isn&apos;t live yet — check back soon.
                </p>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
