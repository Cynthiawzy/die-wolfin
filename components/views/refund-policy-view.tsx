'use client'

import { ArrowLeft } from 'lucide-react'
import { useStore } from '@/components/store'
import { Reveal } from '@/components/reveal'

export function RefundPolicyView() {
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
          Policies
        </p>
        <h1 className="mt-3 font-serif text-[clamp(2.5rem,6vw,4rem)] leading-[0.95] tracking-tight text-primary">
          Refund Policy
        </h1>
      </Reveal>

      <Reveal delay={0.1}>
        <div className="mt-10 flex flex-col gap-8 text-sm leading-relaxed text-silver/80">
          <section>
            <h2 className="mb-2 text-[0.7rem] uppercase tracking-[0.24em] text-silver">
              All Sales Are Final
            </h2>
            <p>
              We do not accept returns, exchanges, or refunds for change of
              mind, sizing, or fit. Every piece is produced in limited
              numbers. Please review sizing and product details carefully
              before purchasing. By completing your order, you acknowledge
              and agree that the sale is final.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-[0.7rem] uppercase tracking-[0.24em] text-silver">
              Damaged or Incorrect Items
            </h2>
            <p>
              If your order arrives damaged, defective, or incorrect, contact
              us within 48 hours of delivery with your order number and
              photos of the issue. Claims are reviewed on a case-by-case
              basis.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-[0.7rem] uppercase tracking-[0.24em] text-silver">
              Questions
            </h2>
            <p>
              Reach out through our{' '}
              <button
                onClick={() => navigate('contact')}
                data-cursor="hover"
                className="border-b border-rose/60 text-primary transition-colors hover:text-rose"
              >
                Contact
              </button>{' '}
              page and we&apos;ll be glad to help.
            </p>
          </section>
        </div>
      </Reveal>
    </div>
  )
}
