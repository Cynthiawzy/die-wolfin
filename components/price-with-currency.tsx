import { formatPrice } from '@/lib/products'

// The ISO code (e.g. "USD") set as a small, quiet, letter-spaced suffix
// rather than plain text at the price's own size/weight — same treatment
// the rest of the site gives secondary labels (see the bag's "Subtotal ·
// N pieces"), so it reads as a unit label, not a second number competing
// with the price. Shared by every price display on the site (bag, product
// page, shop grid) so the currency always reads the same way.
export function PriceWithCurrency({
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
