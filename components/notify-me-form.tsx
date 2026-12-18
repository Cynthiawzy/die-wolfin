'use client'

import { useState } from 'react'
import type { NotifyMeReason } from '@/lib/shopify-admin'

export function NotifyMeForm({
  productHandle,
  productName,
  reason,
  country,
  message,
}: {
  productHandle: string
  productName: string
  reason: NotifyMeReason
  country: string
  message: string
}) {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'submitting' | 'done' | 'error'>('idle')

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (status === 'submitting' || status === 'done') return
    setStatus('submitting')
    try {
      const res = await fetch('/api/notify-me', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, productHandle, reason, country }),
      })
      if (!res.ok) throw new Error('request failed')
      setStatus('done')
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="mt-10 max-w-sm">
      <p className="text-[0.72rem] uppercase tracking-[0.2em] text-muted-foreground">
        {message}
      </p>

      {status === 'done' ? (
        <p className="mt-4 text-[0.72rem] uppercase tracking-[0.3em] text-rose">
          We&rsquo;ll let you know!
        </p>
      ) : (
        <form onSubmit={submit} className="mt-4 flex gap-2">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email"
            aria-label={`Get notified when ${productName} is available`}
            // text-[16px], not text-sm — under 16px, iOS Safari auto-zooms
            // the page in on focus and back out on blur.
            className="min-w-0 flex-1 border-2 border-silver bg-transparent px-3 py-3 text-[16px] text-primary placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
          <button
            type="submit"
            disabled={status === 'submitting'}
            data-cursor={status === 'submitting' ? undefined : 'hover'}
            className="shrink-0 whitespace-nowrap border border-rose/60 bg-rose px-5 py-3 text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-accent-foreground transition-colors hover:bg-rose/90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Notify me
          </button>
        </form>
      )}
      {status === 'error' && (
        <p className="mt-3 text-[0.7rem] uppercase tracking-[0.2em] text-rose">
          Something went wrong — please try again.
        </p>
      )}
    </div>
  )
}
