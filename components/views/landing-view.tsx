'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useStore } from '@/components/store'
import { OrnateCross3D } from '@/components/ornate-cross-3d'
import { Door3D } from '@/components/door-3d'
import { EnterChrome } from '@/components/enter-chrome'

const doorEase = [0.76, 0, 0.24, 1] as const

const ARRIVE_MS = 900
const OPEN_MS = 1600

type Phase = 'idle' | 'arriving' | 'opening'

export function LandingView() {
  const { navigate, reducedMotion } = useStore()
  const [phase, setPhase] = useState<Phase>('idle')

  // This view is meant to be exactly one screen, no scrolling — but on
  // mobile a pull-down gesture still rubber-bands the body past its top,
  // which briefly reveals a scrollbar. Locking body scroll while this view
  // is mounted (same pattern as the cart drawer/lightbox) stops that bounce
  // instead of just hiding its result.
  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [])

  const enter = () => {
    if (reducedMotion) {
      navigate('closet')
      return
    }
    if (phase !== 'idle') return
    setPhase('arriving')
    window.setTimeout(() => setPhase('opening'), ARRIVE_MS)
    window.setTimeout(() => navigate('closet'), ARRIVE_MS + OPEN_MS)
  }

  const doorsIn = phase !== 'idle'
  const opening = phase === 'opening'

  return (
    <section className="relative h-[100dvh] w-full overflow-hidden bg-noir">
      {/* Waiting-room backdrop, visible until the doors rise into view */}
      <img
        src="/images/landing-bg.webp"
        alt=""
        aria-hidden
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-noir via-noir/30 to-noir/60"
      />

      {/* What's revealed behind the doors as they open. Replaces the old
          abstract pink/black glow, which read as a placeholder lingering
          through the transition. */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        initial={false}
        animate={{ opacity: opening ? 1 : doorsIn ? 0.25 : 0 }}
        transition={{ duration: OPEN_MS / 1000, ease: doorEase }}
      >
        <img
          src="/images/background-after-door-open.jpg"
          alt=""
          draggable={false}
          className="h-full w-full object-cover"
          style={{
            // The source photo is portrait (1500×2000). On a wide desktop
            // window, object-cover's default center crop scales it up
            // enough to fit the width that only a thin horizontal band of
            // the image's middle is visible — which happened to land on
            // the wing/arm rather than the subject's face. Biasing the
            // vertical anchor toward the top keeps the face in frame on
            // wide screens; on portrait (mobile) viewports the image is
            // cropped by width instead, where this has no effect at all,
            // so mobile is unchanged.
            objectPosition: '50% 25%',
            // The door leaves pivot at their outer edges, so as they swing
            // open, the frame geometry baked into that outer edge sweeps
            // inward with them — opening a sliver at the screen's left/right
            // edges where this backdrop shows through mid-swing. Fading the
            // backdrop to transparent right at those edges (revealing the
            // section's own noir behind it) turns that sliver into shadow
            // instead of a hard photographic edge.
            maskImage:
              'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
          }}
        />
      </motion.div>

      {/* Real 3D door — a modeled, lit double door (not a flat image on a
          CSS-rotated plane), so its shading actually changes as it swings
          instead of reading as a paper cutout. */}
      <motion.div
        aria-hidden
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: doorsIn ? 1 : 0 }}
        transition={{ duration: ARRIVE_MS / 1000, ease: doorEase }}
      >
        <Door3D phase={phase} className="h-full w-full" />
      </motion.div>

      {/* Seam vignette */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.55) 100%)',
        }}
      />

      {/* Center content */}
      <motion.div
        className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: doorsIn ? 0 : 1 }}
        transition={{
          duration: doorsIn ? 0.8 : 1.4,
          delay: doorsIn ? 0 : 0.6,
          ease: 'easeOut',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <motion.img
          src="/images/wordmark-logo.webp"
          alt="atelier.dollmoire"
          initial={{ opacity: 0, y: 14, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.2, delay: 0.8, ease: doorEase }}
          className="mb-5 h-16 w-auto sm:h-20"
        />

        <motion.h1
          initial={{ opacity: 0, y: 18, scale: 1.04 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.3, delay: 0.85, ease: doorEase }}
          className="relative mx-auto"
          style={{ width: 'clamp(220px, 40vw, 460px)', height: 'clamp(220px, 40vw, 460px)' }}
        >
          <span className="sr-only">atelier.dollmoire</span>
          <div aria-hidden className="h-full w-full">
            <OrnateCross3D
              className="h-full w-full"
              speed={reducedMotion ? 0 : 0.25}
              scale={1}
            />
          </div>
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, delay: 1.7, ease: doorEase }}
          className="mt-11"
        >
          <EnterChrome onClick={enter} data-cursor="hover" textClassName="font-serif" />
        </motion.div>
      </motion.div>
    </section>
  )
}
