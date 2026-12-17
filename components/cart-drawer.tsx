'use client'

import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Minus, Plus, X } from 'lucide-react'
import { useStore } from '@/components/store'
import { formatPrice } from '@/lib/products'

// The ISO code (e.g. "USD") set as a small, quiet, letter-spaced suffix
// rather than plain text at the price's own size/weight — same treatment
// the rest of the site gives secondary labels (see "Subtotal · N pieces"
// below), so it reads as a unit label, not a second number competing with
// the price.
function PriceWithCurrency({
  amount,
  currency,
  className,
}: {
  amount: number
  currency: string
  className: string
}) {
  return (
    <span className={className}>
      {formatPrice(amount, currency)}{' '}
      <span className="text-[0.6em] font-sans tracking-[0.15em] text-muted-foreground">
        {currency}
      </span>
    </span>
  )
}

// Local cart-thumbnail overrides, keyed by Shopify handle — same idea as
// product-view.tsx's PRODUCT_GALLERIES. Anything absent here just falls
// back to whatever image Shopify's cart line itself carries below.
const CART_IMAGE_OVERRIDES: Record<string, string> = {
  'leather-jacket': '/images/leather-jacket-cart.webp',
}

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    cartLoading,
    subtotal,
    cartCurrency,
    setLineQty,
    removeFromCart,
    cartCount,
    checkout,
  } = useStore()

  const lines = cart?.lines ?? []

  // Without this, the drawer sits fixed on top of the page but the page
  // itself stays scrollable underneath it — on mobile, a swipe inside the
  // drawer can scroll the body behind it instead (the drawer doesn't visibly
  // move, but its own native scrollbar does, which reads as "stuck"). Same
  // lock the lightbox already uses in product-view.tsx.
  useEffect(() => {
    if (!cartOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [cartOpen])

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-[90] h-dvh bg-noir/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            onClick={() => setCartOpen(false)}
          />
          <motion.aside
            className="fixed right-0 top-0 z-[95] flex h-dvh w-full max-w-md flex-col border-l border-border bg-[#0e0e0e]"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-label="Shopping bag"
          >
            <div className="flex items-center justify-between border-b border-border px-6 py-5">
              <h2 className="font-serif text-lg tracking-[0.3em] text-primary">
                THE BAG
              </h2>
              <button
                onClick={() => setCartOpen(false)}
                aria-label="Close bag"
                className="text-silver transition-colors hover:text-rose"
              >
                <X className="h-5 w-5" strokeWidth={1.4} />
              </button>
            </div>

            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
                <p className="font-serif text-xl text-silver">
                  {cartLoading ? 'Adding…' : 'Nothing chosen yet.'}
                </p>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto px-6 py-4">
                <ul className="flex flex-col divide-y divide-border">
                  {lines.map((line) => {
                    // "Default Title" is Shopify's synthetic variant name for
                    // a product with no real options (no sizes/colors) —
                    // showing it to a customer would read as a bug.
                    const variantLabel =
                      line.variantTitle && line.variantTitle !== 'Default Title'
                        ? line.variantTitle
                        : ''
                    return (
                      <li key={line.id} className="flex gap-4 py-5">
                        <div className="h-24 w-20 shrink-0 overflow-hidden bg-charcoal">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={CART_IMAGE_OVERRIDES[line.productHandle] || line.image || '/placeholder.svg'}
                            alt={line.productTitle}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="flex flex-1 flex-col">
                          <div className="flex justify-between gap-2">
                            <div>
                              <p className="font-serif text-base leading-tight text-primary">
                                {line.productTitle}
                              </p>
                              <p className="mt-0.5 text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground">
                                {line.productType || 'Clothing'}
                              </p>
                              {variantLabel && (
                                <p className="mt-0.5 text-[0.65rem] uppercase tracking-[0.2em] text-silver/70">
                                  {variantLabel}
                                </p>
                              )}
                            </div>
                            <button
                              onClick={() => removeFromCart(line.id)}
                              disabled={cartLoading}
                              aria-label={`Remove ${line.productTitle}`}
                              className="h-fit text-muted-foreground transition-colors hover:text-rose disabled:opacity-40"
                            >
                              <X className="h-4 w-4" strokeWidth={1.4} />
                            </button>
                          </div>
                          <div className="mt-auto flex items-center justify-between pt-3">
                            <div className="flex items-center border border-border">
                              <button
                                onClick={() => setLineQty(line.id, line.quantity - 1)}
                                disabled={cartLoading}
                                aria-label="Decrease quantity"
                                className="flex h-8 w-8 items-center justify-center text-silver transition-colors hover:text-rose disabled:opacity-40"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-8 text-center text-sm text-primary">
                                {line.quantity}
                              </span>
                              <button
                                onClick={() => setLineQty(line.id, line.quantity + 1)}
                                disabled={cartLoading}
                                aria-label="Increase quantity"
                                className="flex h-8 w-8 items-center justify-center text-silver transition-colors hover:text-rose disabled:opacity-40"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <PriceWithCurrency
                              amount={line.totalAmount}
                              currency={line.currency}
                              className="font-sans text-sm text-silver"
                            />
                          </div>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}

            {lines.length > 0 && (
              <div className="border-t border-border px-6 py-6">
                <div className="flex items-center justify-between pb-4">
                  <span className="text-[0.7rem] uppercase tracking-[0.28em] text-muted-foreground">
                    Subtotal · {cartCount} {cartCount === 1 ? 'piece' : 'pieces'}
                  </span>
                  <PriceWithCurrency
                    amount={subtotal}
                    currency={cartCurrency}
                    className="text-xl text-primary"
                  />
                </div>
                <button
                  onClick={checkout}
                  disabled={cartLoading || !cart?.checkoutUrl}
                  className="group relative w-full overflow-hidden border border-rose/60 bg-rose py-4 text-[0.72rem] font-semibold uppercase tracking-[0.3em] text-accent-foreground transition-colors disabled:opacity-60"
                >
                  <span className="relative z-10">Checkout</span>
                </button>
                <p className="mt-3 text-center text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground">
                  Shipping &amp; taxes calculated at checkout
                </p>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
