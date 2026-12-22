'use client'

import { useEffect, useRef } from 'react'

declare global {
  interface Window {
    instgrm?: { Embeds: { process: () => void } }
  }
}

const EMBED_SCRIPT_SRC = 'https://www.instagram.com/embed.js'

// Instagram's own embed widget — the same markup you get from a post's
// "Embed" share option. It renders its own header/caption/footer chrome
// around the video; that's Instagram's widget, not something we can strip
// out while still using their script to actually play the video.
export function InstagramEmbed({ url, className }: { url: string; className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const process = () => window.instgrm?.Embeds.process()

    if (window.instgrm) {
      process()
      return
    }

    const existing = document.querySelector<HTMLScriptElement>(`script[src="${EMBED_SCRIPT_SRC}"]`)
    if (existing) {
      existing.addEventListener('load', process)
      return () => existing.removeEventListener('load', process)
    }

    const script = document.createElement('script')
    script.src = EMBED_SCRIPT_SRC
    script.async = true
    script.addEventListener('load', process)
    document.body.appendChild(script)
  }, [url])

  return (
    <div ref={containerRef} className={className}>
      <blockquote
        className="instagram-media"
        data-instgrm-permalink={url}
        data-instgrm-version="14"
        style={{ background: '#000', border: 0, margin: '0 auto', maxWidth: 540, minWidth: 326, width: '100%' }}
      />
    </div>
  )
}
