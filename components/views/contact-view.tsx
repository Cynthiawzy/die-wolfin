'use client'

import { ArrowLeft } from 'lucide-react'
import { useStore } from '@/components/store'
import { Reveal } from '@/components/reveal'

const CONTACT_EMAIL = 'contact@atelierdollmoire.com'

export function ContactView() {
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
        <p className="text-[0.65rem] uppercase tracking-[0.35em] text-rose/90">
          Get in touch
        </p>
        <h1 className="mt-3 font-serif text-[clamp(2.5rem,6vw,4rem)] leading-[0.95] tracking-tight text-primary">
          Contact
        </h1>
      </Reveal>

      <Reveal delay={0.1}>
        <p className="mt-6 max-w-md text-pretty text-sm leading-relaxed text-silver/80">
          Questions about an order, a piece, or anything else. Write to us
          and we&apos;ll get back to you as soon as we can.
        </p>
      </Reveal>

      <Reveal delay={0.15}>
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          data-cursor="hover"
          className="mt-10 inline-block border-b border-rose/60 pb-1 font-serif text-xl text-primary transition-colors hover:text-rose"
        >
          {CONTACT_EMAIL}
        </a>
      </Reveal>
    </div>
  )
}
