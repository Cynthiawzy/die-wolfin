'use client'

import { motion } from 'framer-motion'
import { useStore } from '@/components/store'
import { Reveal } from '@/components/reveal'
import { EnterChrome } from '@/components/enter-chrome'
import { HeroVideo } from '@/components/hero-video'

export function ClosetView() {
  const { viewProduct } = useStore()

  return (
    <div className="relative overflow-hidden">
      {/* Hero */}
      <section className="relative flex min-h-[92dvh] items-end overflow-hidden">
        {/* Scoped to the hero itself (not the whole combined section) — a
            portrait photo like this one needs its own crop math; stretching
            it across the much taller category section below squashed the
            subject out of frame entirely. The bottom-heavy fade still meets
            solid noir by the very bottom, so the category section (which
            has no background of its own, just the page's noir) reads as a
            continuous surface with no seam. */}
        <motion.img
          src="/images/hero-image-light.webp"
          alt="Two models in black leather jackets with fur-trimmed hoods, facing away from each other"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: '50% 25%', filter: 'brightness(0.86) saturate(0.85) contrast(1.08)' }}
          initial={{ scale: 1.12 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(to top, var(--noir) 0%, rgba(11,11,11,0.55) 30%, rgba(11,11,11,0.12) 62%, transparent 100%)',
          }}
        />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-20 sm:px-8">
          <Reveal delay={0.1}>
            <h1 className="max-w-4xl font-serif text-[clamp(2.75rem,9vw,7rem)] leading-[0.9] tracking-tight text-primary">
              The Collection
            </h1>
          </Reveal>
          <Reveal delay={0.2}>
            <EnterChrome
              label="Browse the pieces"
              onClick={() => viewProduct('leather-jacket')}
              data-cursor="hover"
              textClassName="text-xs"
              className="mt-9"
            />
          </Reveal>
        </div>
      </section>

      {/* Preview: client's reel (self-hosted — she asked to drop the
          Instagram embed once she saw it always carries Instagram's own
          header/footer chrome, which can't be stripped from a cross-origin
          embed) in place of the category bubbles, styled after the
          reference site's bottom video block: full-width, black
          background, centered, paused on a poster with a play button. */}
      <section className="relative overflow-hidden bg-noir py-16">
        <Reveal>
          <HeroVideo
            src="/videos/leather-jacket-reel.mp4"
            poster="/images/leather-jacket-reel-poster.webp"
            className="flex justify-center px-5"
          />
          <button
            onClick={() => viewProduct('leather-jacket')}
            data-cursor="hover"
            className="mx-auto mt-4 block text-center text-sm text-muted-foreground underline underline-offset-4 transition-colors hover:text-rose"
          >
            The Dollmoire Leather Jacket
          </button>
        </Reveal>
      </section>
    </div>
  )
}
