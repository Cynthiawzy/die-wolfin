'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

// A swipeable lookbook carousel modeled on the client's reference (Louis
// Vuitton's "City Guide" card stack): tall rounded cards, a circular
// emblem straddling the top edge, and a bottom-left caption. Built as a
// native horizontal scroll-snap track (no new carousel dependency) so it
// gets free momentum scrolling and touch support on mobile; the active
// index is derived from scroll position for the dots/counter and arrows.
export function ArchiveCarousel({
  images,
  caption,
  onCaptionClick,
}: {
  images: string[]
  caption: string
  onCaptionClick: () => void
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  const scrollToIndex = useCallback((index: number) => {
    const track = trackRef.current
    if (!track) return
    const card = track.children[index] as HTMLElement | undefined
    if (!card) return
    track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: 'smooth' })
  }, [])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const cards = Array.from(track.children) as HTMLElement[]
        const center = track.scrollLeft + track.clientWidth / 2
        let closest = 0
        let closestDist = Infinity
        cards.forEach((card, i) => {
          const cardCenter = card.offsetLeft - track.offsetLeft + card.clientWidth / 2
          const dist = Math.abs(cardCenter - center)
          if (dist < closestDist) {
            closestDist = dist
            closest = i
          }
        })
        setActive(closest)
      })
    }
    track.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      track.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div className="relative">
      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-5 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] sm:px-8 [&::-webkit-scrollbar]:hidden"
      >
        {images.map((src, i) => (
          <div
            key={src}
            className="relative aspect-[3/4] w-[78vw] shrink-0 snap-center overflow-hidden rounded-[1.75rem] bg-noir sm:w-[320px]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={`${caption} — look ${i + 1}`}
              className="h-full w-full object-cover"
              loading={i === 0 ? 'eager' : 'lazy'}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(to top, rgba(11,11,11,0.88) 0%, rgba(11,11,11,0.32) 38%, transparent 62%)',
              }}
            />

            {/* Circular emblem, straddling the card's top edge — the
                counterpart to the reference's circular logo badge. */}
            <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2">
              <Emblem />
            </div>

            {/* Counter pill, top-right — matches the reference's "2 / 9". */}
            <div className="absolute right-3 top-3 rounded-full bg-noir/60 px-2.5 py-1 text-[0.6rem] tabular-nums tracking-[0.1em] text-primary backdrop-blur-sm">
              {i + 1} / {images.length}
            </div>

            <div className="absolute inset-x-0 bottom-0 p-5">
              <p className="text-[0.65rem] uppercase tracking-[0.22em] text-rose">Discover</p>
              <button
                onClick={onCaptionClick}
                data-cursor="hover"
                className="mt-1 block font-gothic text-xl leading-tight text-primary underline decoration-primary/50 underline-offset-4 transition-colors hover:text-rose hover:decoration-rose sm:text-2xl"
              >
                {caption}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Arrow nav — desktop-only; touch/trackpad users already have the
          scroll-snap track itself. */}
      <button
        onClick={() => scrollToIndex(Math.max(0, active - 1))}
        aria-label="Previous"
        data-cursor="hover"
        className="absolute left-2 top-1/2 hidden -translate-y-1/2 items-center justify-center rounded-full bg-noir/60 p-2 text-primary backdrop-blur-sm transition-colors hover:bg-noir/85 hover:text-rose disabled:opacity-30 sm:flex"
        disabled={active === 0}
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        onClick={() => scrollToIndex(Math.min(images.length - 1, active + 1))}
        aria-label="Next"
        data-cursor="hover"
        className="absolute right-2 top-1/2 hidden -translate-y-1/2 items-center justify-center rounded-full bg-noir/60 p-2 text-primary backdrop-blur-sm transition-colors hover:bg-noir/85 hover:text-rose disabled:opacity-30 sm:flex"
        disabled={active === images.length - 1}
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Dots */}
      <div className="mt-4 flex items-center justify-center gap-2">
        {images.map((_, i) => (
          <button
            key={i}
            onClick={() => scrollToIndex(i)}
            aria-label={`Go to look ${i + 1}`}
            data-cursor="hover"
            className={`h-1.5 rounded-full transition-all ${
              i === active ? 'w-5 bg-rose' : 'w-1.5 bg-primary/30'
            }`}
          />
        ))}
      </div>
    </div>
  )
}

// A small circular text-ring emblem built in plain SVG — no extra image
// asset, and themes with the site's existing color tokens.
function Emblem() {
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" className="drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]">
      <circle cx="32" cy="32" r="31" fill="var(--noir)" stroke="var(--rose)" strokeWidth="1" />
      <circle cx="32" cy="32" r="26" fill="none" stroke="var(--primary)" strokeOpacity="0.35" strokeWidth="0.5" />
      <path id="emblem-ring" d="M 32,6 A 26,26 0 1,1 31.9,6" fill="none" />
      <text className="fill-primary" fontSize="6.2" letterSpacing="2.2">
        <textPath href="#emblem-ring" startOffset="2%">
          ATELIER · DOLLMOIRE ·
        </textPath>
      </text>
      <path
        d="M32 22 L34.2 29.8 L42 32 L34.2 34.2 L32 42 L29.8 34.2 L22 32 L29.8 29.8 Z"
        className="fill-rose"
      />
    </svg>
  )
}
