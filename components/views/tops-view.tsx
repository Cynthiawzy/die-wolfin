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

      <Reveal delay={0.05}>
        <p className="text-[0.65rem] uppercase tracking-[0.35em] text-rose/90">
          Tops
        </p>
      </Reveal>

      {/* "Coming soon" + its copy sit in their own vertically-centered
          block, lowered toward the middle of the page rather than
          following directly under the "Tops" label above — the client
          wants this pair centered on the page, not the "Tops" eyebrow. */}
      <div className="flex min-h-[50vh] flex-col items-center justify-center text-center sm:min-h-[55vh]">
        <Reveal delay={0.1}>
          <h1 className="font-serif text-[clamp(1.75rem,3.5vw,2.5rem)] leading-[0.95] tracking-tight text-primary">
            Coming soon
          </h1>
        </Reveal>

        <Reveal delay={0.15}>
          <p className="mx-auto mt-10 max-w-md text-pretty text-sm leading-relaxed text-silver/80">
            This category isn&apos;t live yet. Check back soon for the next
            pieces.
          </p>
        </Reveal>
      </div>
    </div>
  )
}
