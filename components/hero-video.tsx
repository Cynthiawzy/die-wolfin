'use client'

import { useEffect, useRef, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'

// Self-hosted (same reasoning as before: a cross-origin embed's chrome
// can't be removed or restyled). This version autoplays once scrolled into
// view and pauses once scrolled away, rather than waiting for a click.
//
// Browsers block autoplay-with-sound outright — there's no configuration
// around that, so this starts muted (the only way autoplay works at all)
// and offers a manual unmute toggle for anyone who wants sound.
export function HeroVideo({
  src,
  poster,
  className,
}: {
  src: string
  poster: string
  className?: string
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {
            // Autoplay can still be rejected in rare cases (e.g. the OS's
            // own low-power mode) — the poster frame just stays visible
            // instead of erroring out.
          })
        } else {
          video.pause()
        }
      },
      { threshold: 0.5 },
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [])

  return (
    <div className={className}>
      <div className="relative aspect-video w-full overflow-hidden bg-noir">
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          muted={muted}
          loop
          playsInline
          preload="auto"
          className="h-full w-full object-cover"
        />
        <button
          onClick={() => setMuted((m) => !m)}
          data-cursor="hover"
          aria-label={muted ? 'Unmute video' : 'Mute video'}
          className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-noir/60 text-primary backdrop-blur-sm transition-colors hover:bg-noir/85 hover:text-rose"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
      </div>
    </div>
  )
}
