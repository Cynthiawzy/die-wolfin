'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

// A swipeable lookbook carousel modeled on the client's reference (Louis
// Vuitton's "City Guide" card stack): one tall rounded card in view at a
// time — swiping fully replaces it rather than peeking the neighbor —
// with a bottom-left caption. Built as a native horizontal scroll-snap
// track (no new carousel dependency) so it gets free momentum scrolling
// and touch support on mobile; the active index is derived from scroll
// position for the dots/counter and arrows. The card itself is exactly
// as wide as this component's own (capped) box, so there's no sliver of
// the next/previous card visible at the edges.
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
  // The "1 / 5" counter stays hidden by default, briefly flashes in
  // whenever the visitor moves through the carousel (swipe, arrow, or
  // dot), then fades back out after a beat — rather than staying on
  // screen once shown.
  const [showCounter, setShowCounter] = useState(false)
  const hideCounterTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)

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
      setShowCounter(true)
      if (hideCounterTimeout.current) clearTimeout(hideCounterTimeout.current)
      hideCounterTimeout.current = setTimeout(() => setShowCounter(false), 1200)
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
      if (hideCounterTimeout.current) clearTimeout(hideCounterTimeout.current)
    }
  }, [])

  return (
    <div className="relative mx-auto w-full max-w-sm px-5 sm:max-w-md sm:px-8">
      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {images.map((src, i) => (
          <button
            key={src}
            type="button"
            onClick={onCaptionClick}
            data-cursor="hover"
            aria-label={caption}
            className="relative block aspect-[3/4] w-full shrink-0 snap-center overflow-hidden rounded-[1.75rem] bg-noir text-left"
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

            {/* Counter pill, top-right — matches the reference's "2 / 9".
                Flashes in on each interaction, then fades back out (see
                showCounter above), rather than staying on screen. */}
            <div
              className={`absolute right-3 top-3 rounded-full bg-noir/60 px-2.5 py-1 text-[0.6rem] tabular-nums tracking-[0.1em] text-primary backdrop-blur-sm transition-opacity duration-500 ${
                showCounter ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {i + 1} / {images.length}
            </div>

            <div className="absolute inset-x-0 bottom-0 p-5">
              <p className="text-[0.65rem] uppercase tracking-[0.22em] text-rose">Discover</p>
              {/* No underline, no hover color change — the whole card is
                  the link now, not just this caption. */}
              <span className="mt-1 block font-gothic text-xl leading-tight text-primary sm:text-2xl">
                {caption}
              </span>
            </div>
          </button>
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
