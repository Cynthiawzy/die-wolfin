'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  getProduct as findProduct,
  resolveVariantId,
  type FilterKey,
  type Product,
} from '@/lib/products'
import {
  addCartLines,
  createCart,
  fetchCart,
  removeCartLines,
  updateCartBuyerIdentity,
  updateCartLines,
  type ShopifyCart,
} from '@/lib/shopify'

export type View = 'landing' | 'closet' | 'shop' | 'product' | 'contact' | 'refund-policy'

const CART_ID_STORAGE_KEY = 'dollmoire_cart_id'

type StoreValue = {
  view: View
  navigate: (target: View) => void
  transitioning: boolean
  reducedMotion: boolean

  filter: FilterKey
  setFilter: (f: FilterKey) => void
  goToShop: (f?: FilterKey) => void

  products: Product[]
  selectedProductId: string | null
  viewProduct: (id: string) => void
  getProduct: (id: string) => Product | undefined

  country: string
  cart: ShopifyCart | null
  cartLoading: boolean
  cartCount: number
  subtotal: number
  cartCurrency: string
  addToCart: (p: Product, size?: string) => void
  setLineQty: (lineId: string, qty: number) => void
  removeFromCart: (lineId: string) => void
  checkout: () => void

  cartOpen: boolean
  setCartOpen: (o: boolean) => void
}

const StoreContext = createContext<StoreValue | null>(null)

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  return reduced
}

const TRANSITION_MS = 800

export function StoreProvider({
  children,
  products,
  country,
}: {
  children: React.ReactNode
  products: Product[]
  country: string
}) {
  const reducedMotion = usePrefersReducedMotion()
  const [view, setView] = useState<View>('landing')
  const [transitioning, setTransitioning] = useState(false)
  const [filter, setFilter] = useState<FilterKey>('All')
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null)
  const [cart, setCart] = useState<ShopifyCart | null>(null)
  const [cartLoading, setCartLoading] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const timer = useRef<number | null>(null)

  // toggle custom-cursor body class only for fine pointers + motion allowed
  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches
    if (fine && !reducedMotion) {
      document.body.classList.add('wolf-cursor')
    } else {
      document.body.classList.remove('wolf-cursor')
    }
    return () => document.body.classList.remove('wolf-cursor')
  }, [reducedMotion])

  // Rehydrate a previously created Shopify cart from its id, once on mount —
  // a page refresh shouldn't lose the customer's bag. An id that no longer
  // resolves (expired/invalid) is simply dropped; the next add-to-cart
  // lazily creates a fresh one.
  useEffect(() => {
    const storedId = window.localStorage.getItem(CART_ID_STORAGE_KEY)
    if (!storedId) return
    let cancelled = false
    ;(async () => {
      const existing = await fetchCart(storedId, country)
      if (cancelled) return
      if (existing) {
        setCart(existing)
      } else {
        window.localStorage.removeItem(CART_ID_STORAGE_KEY)
      }
    })()
    return () => {
      cancelled = true
    }
    // Only ever runs once, against whatever country the page loaded with —
    // deliberately not re-run when `country` changes (see the effect below).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // If the visitor switches country/currency with items already in the bag,
  // keep the existing cart's checkout currency in step with what's now on
  // screen, rather than leaving it pinned to whatever country it was
  // created under.
  const skipFirstCountrySync = useRef(true)
  useEffect(() => {
    if (skipFirstCountrySync.current) {
      skipFirstCountrySync.current = false
      return
    }
    if (!cart) return
    let cancelled = false
    ;(async () => {
      const updated = await updateCartBuyerIdentity(cart.id, country)
      if (!cancelled && updated) setCart(updated)
    })()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [country])

  const navigate = useCallback(
    (target: View) => {
      setCartOpen(false)
      if (target === view) return
      if (reducedMotion) {
        setView(target)
        window.scrollTo(0, 0)
        return
      }
      setTransitioning(true)
      if (timer.current) window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => {
        setView(target)
        window.scrollTo(0, 0)
        setTransitioning(false)
      }, TRANSITION_MS)
    },
    [view, reducedMotion],
  )

  const goToShop = useCallback(
    (f?: FilterKey) => {
      if (f) setFilter(f)
      navigate('shop')
    },
    [navigate],
  )

  const viewProduct = useCallback(
    (id: string) => {
      setSelectedProductId(id)
      navigate('product')
    },
    [navigate],
  )

  const getProduct = useCallback(
    (id: string) => findProduct(products, id),
    [products],
  )

  const addToCart = useCallback(
    (p: Product, size?: string) => {
      const variantId = resolveVariantId(p, size)
      if (!variantId) return
      setCartLoading(true)
      ;(async () => {
        try {
          const line = { merchandiseId: variantId, quantity: 1 }
          if (!cart) {
            const created = await createCart([line], country)
            if (created) {
              setCart(created)
              window.localStorage.setItem(CART_ID_STORAGE_KEY, created.id)
            }
          } else {
            const updated = await addCartLines(cart.id, [line], country)
            if (updated) setCart(updated)
          }
        } finally {
          setCartLoading(false)
        }
      })()
      setCartOpen(true)
    },
    [cart, country],
  )

  const setLineQty = useCallback(
    (lineId: string, qty: number) => {
      if (!cart) return
      setCartLoading(true)
      ;(async () => {
        try {
          const updated =
            qty <= 0
              ? await removeCartLines(cart.id, [lineId], country)
              : await updateCartLines(cart.id, [{ id: lineId, quantity: qty }], country)
          if (updated) setCart(updated)
        } finally {
          setCartLoading(false)
        }
      })()
    },
    [cart, country],
  )

  const removeFromCart = useCallback(
    (lineId: string) => {
      if (!cart) return
      setCartLoading(true)
      ;(async () => {
        try {
          const updated = await removeCartLines(cart.id, [lineId], country)
          if (updated) setCart(updated)
        } finally {
          setCartLoading(false)
        }
      })()
    },
    [cart, country],
  )

  const checkout = useCallback(() => {
    if (cart?.checkoutUrl) window.location.href = cart.checkoutUrl
  }, [cart])

  const cartCount = cart?.totalQuantity ?? 0
  const subtotal = cart?.subtotal ?? 0
  const cartCurrency = cart?.currency ?? 'USD'

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current)
    }
  }, [])

  const value: StoreValue = {
    view,
    navigate,
    transitioning,
    reducedMotion,
    filter,
    setFilter,
    goToShop,
    products,
    selectedProductId,
    viewProduct,
    getProduct,
    country,
    cart,
    cartLoading,
    cartCount,
    subtotal,
    cartCurrency,
    addToCart,
    setLineQty,
    removeFromCart,
    checkout,
    cartOpen,
    setCartOpen,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}
