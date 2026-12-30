'use client'

import { ArrowLeft } from 'lucide-react'
import { useStore } from '@/components/store'
import { Reveal } from '@/components/reveal'

export function TopsView() {
  const { navigate } = useStore()

  return (
    <div className="dot-texture mx-auto max-w-3xl px-5 pb-28 pt-28 sm:px-8 sm:pt-32">
      <Reveal>
        <button
          onClick={() => navigate('closet')}
          data-cursor="hover"
          className="group mb-10 inline-flex items-center gap-2 text-[0.7rem] uppercase tracking-[0.28em] text-muted-foreground transition-colors hover:text-rose"
        >
          <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
          Back to the shop
        </button>
      </Reveal>

      <Reveal delay={0.05}>
        <p className="text-center text-[0.65rem] uppercase tracking-[0.35em] text-rose/90">
          Tops
        </p>
        <h1 className="mt-5 text-center font-serif text-[clamp(1.75rem,3.5vw,2.5rem)] leading-[0.95] tracking-tight text-primary">
          Coming soon
        </h1>
      </Reveal>

      <Reveal delay={0.1}>
        <p className="mx-auto mt-10 max-w-md text-pretty text-center text-sm leading-relaxed text-silver/80">
          This category isn&apos;t live yet. Check back soon for the next
          pieces.
        </p>
      </Reveal>
    </div>
  )
}
