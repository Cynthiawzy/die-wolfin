'use client'

import { StoreProvider, useStore } from '@/components/store'
import { TransitionCurtain } from '@/components/transition-curtain'
import { SiteNav } from '@/components/site-nav'
import { CartDrawer } from '@/components/cart-drawer'
import { LandingView } from '@/components/views/landing-view'
import { ClosetView } from '@/components/views/closet-view'
import { ShopView } from '@/components/views/shop-view'
import { ProductView } from '@/components/views/product-view'
import { ContactView } from '@/components/views/contact-view'
import { RefundPolicyView } from '@/components/views/refund-policy-view'
import { TopsView } from '@/components/views/tops-view'
import { SiteFooter } from '@/components/site-footer'
import type { Product } from '@/lib/products'

function ViewRouter() {
  const { view } = useStore()

  // The full-screen curtain (see TransitionCurtain) already hides the swap
  // between views, so the page content itself switches instantly underneath
  // it rather than running its own crossfade — a second, independently timed
  // fade here was racing the curtain's and left a visible stutter as the
  // curtain lifted before the new page had finished fading in.
  return (
    <main className="flex min-h-dvh flex-col">
      <div className="flex flex-1 flex-col">
        {view === 'landing' && <LandingView />}
        {view === 'closet' && <ClosetView />}
        {view === 'shop' && <ShopView />}
        {view === 'product' && <ProductView />}
        {view === 'contact' && <ContactView />}
        {view === 'refund-policy' && <RefundPolicyView />}
        {view === 'tops' && <TopsView />}
      </div>
      {view !== 'landing' && <SiteFooter />}
    </main>
  )
}

export function Experience({ products, country }: { products: Product[]; country: string }) {
  return (
    <StoreProvider products={products} country={country}>
      <SiteNav />
      <ViewRouter />
      <CartDrawer />
      <TransitionCurtain />
    </StoreProvider>
  )
}
