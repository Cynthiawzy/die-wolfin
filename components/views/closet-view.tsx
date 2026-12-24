'use client'

import { motion } from 'framer-motion'
import { useStore } from '@/components/store'
import { Reveal } from '@/components/reveal'
import { EnterChrome } from '@/components/enter-chrome'
import { HeroVideo } from '@/components/hero-video'
import { ArchiveCarousel } from '@/components/archive-carousel'

const ARCHIVE_IMAGES = [1, 2, 3, 4, 5].map((n) => `/images/archive-${n}.webp`)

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

      {/* v2: client swapped in a new, landscape video and asked for it to
          autoplay (muted — see HeroVideo) once scrolled into view, sized
          edge-to-edge like the reference's full-bleed video block rather
          than the previous version's narrower centered column. */}
      <section className="relative overflow-hidden bg-noir py-16">
        <Reveal>
          {/* Edge-to-edge at the mobile width the client's reference
              screenshot showed; capped and centered from sm: up so it
              doesn't balloon into a near-fullscreen band on desktop, which
              her reference (a phone screenshot) never spoke to either way. */}
          <HeroVideo
            src="/videos/hero-reel-2.mp4"
            poster="/images/hero-reel-2-poster.webp"
            className="sm:mx-auto sm:max-w-3xl sm:px-5"
          />
          <button
            onClick={() => viewProduct('leather-jacket')}
            data-cursor="hover"
            className="mx-auto mt-4 block px-5 text-center text-sm text-muted-foreground underline underline-offset-4 transition-colors hover:text-rose"
          >
            The Dollmoire Leather Jacket
          </button>
        </Reveal>
      </section>

      {/* "The Archive" — a lookbook carousel for the leather jacket, styled
          after the client's reference (a circular badge straddling each
          card, a "Discover" eyebrow, and a caption that links out). */}
      <section className="relative overflow-hidden bg-noir pb-20 pt-4">
        <Reveal>
          <h2 className="mb-8 px-5 font-serif text-[clamp(1.75rem,4vw,2.75rem)] tracking-tight text-primary sm:px-8">
            The Archive
          </h2>
          <ArchiveCarousel
            images={ARCHIVE_IMAGES}
            caption="The Dollmoire Leather Jacket"
            onCaptionClick={() => viewProduct('leather-jacket')}
          />
        </Reveal>
      </section>
    </div>
  )
}
