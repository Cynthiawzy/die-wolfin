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
  // A strike applied only on the outer span is positioned using ITS font
  // size — on the much smaller nested currency code, that fixed-height line
  // lands near the bottom of the glyphs instead of through their middle.
  // Re-specifying line-through on the inner span fixes the position, but the
  // outer span's own strike still paints straight through the nested box on
  // top of it (a line-through line isn't suppressed by a descendant also
  // setting one), which read as a second, lower line. `inline-block` gives
  // the currency code its own atomic box that the outer line-through can't
  // draw across, leaving only the inner, correctly-centered one.
  const strikethrough = className.includes('line-through')

  return (
    <span className={className}>
      {formatPrice(amount, currency)}{' '}
      <span
        className={`text-[0.6em] font-sans tracking-[0.15em] text-muted-foreground ${strikethrough ? 'inline-block line-through' : ''}`}
      >
        {currency}
      </span>
    </span>
  )
}
