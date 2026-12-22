'use client'

import { useRef, useState } from 'react'
import { Play } from 'lucide-react'

// Self-hosted, in place of the Instagram embed — gives full control over
// how it looks (no Instagram header/footer chrome), at the cost of needing
// the raw video file instead of just a link. Paused on a poster frame with
// a centered play button until clicked, matching the reference site's
// video block.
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
  const [playing, setPlaying] = useState(false)

  const play = () => {
    videoRef.current?.play()
    setPlaying(true)
  }

  return (
    <div className={className}>
      <div className="relative aspect-[9/16] w-full max-w-[380px] overflow-hidden bg-noir">
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          playsInline
          preload="none"
          controls={playing}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          className="h-full w-full object-cover"
        />
        {!playing && (
          <button
            onClick={play}
            data-cursor="hover"
            aria-label="Play video"
            className="absolute inset-0 flex items-center justify-center bg-black/10 transition-colors hover:bg-black/25"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-noir shadow-lg">
              <Play className="ml-1 h-7 w-7" fill="currentColor" />
            </span>
          </button>
        )}
      </div>
    </div>
  )
}
