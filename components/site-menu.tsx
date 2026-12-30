'use client'

import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useStore } from '@/components/store'

export function SiteMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { navigate, viewProduct } = useStore()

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
            <div className="flex items-center justify-end border-b border-border px-6 py-5">
              <button
                onClick={onClose}
                aria-label="Close menu"
                className="text-silver transition-colors hover:text-rose"
              >
                <X className="h-6 w-6" strokeWidth={1.2} />
              </button>
            </div>

            <nav className="flex flex-1 flex-col gap-0 px-6 pt-4">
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
                onClick={() => {
                  onClose()
                  navigate('tops')
                }}
                data-cursor="hover"
                className="group border-b border-border py-7 text-left"
              >
                <span className="font-serif text-[clamp(1.5rem,5vw,2.25rem)] text-primary transition-colors group-hover:text-rose">
                  Tops
                </span>
              </button>
            </nav>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
