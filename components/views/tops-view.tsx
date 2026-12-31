'use client'

import { ArrowLeft } from 'lucide-react'
import { useStore } from '@/components/store'
import { Reveal } from '@/components/reveal'

export function TopsView() {
  const { navigate } = useStore()

  return (
    <div className="mx-auto max-w-3xl px-5 pb-28 pt-20 sm:px-8 sm:pt-24">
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

      {/* "Tops", "Coming soon", and the description are the three items in
          one flex column with justify-between — that splits the leftover
          vertical space into two gaps of exactly the same size, so "Coming
          soon" reads as evenly centered between its neighbors rather than
          sitting closer to one than the other. */}
      <div className="flex min-h-[55vh] flex-col justify-between sm:min-h-[60vh]">
        <Reveal delay={0.05}>
          <p className="text-[0.65rem] uppercase tracking-[0.35em] text-rose/90">
            Tops
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <h1 className="text-center font-serif text-[clamp(1.75rem,3.5vw,2.5rem)] leading-[0.95] tracking-tight text-primary">
            Coming soon
          </h1>
        </Reveal>

        <Reveal delay={0.15}>
          <p className="mx-auto max-w-md text-pretty text-center text-sm leading-relaxed text-silver/80">
            This category isn&apos;t live yet. Check back soon for the next
            pieces.
          </p>
        </Reveal>
      </div>
    </div>
  )
}
