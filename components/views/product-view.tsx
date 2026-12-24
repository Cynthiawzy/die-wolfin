"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import { useStore } from "@/components/store";
import { Reveal } from "@/components/reveal";
import { FramedProduct } from "@/components/framed-product";
import { NotifyMeForm } from "@/components/notify-me-form";
import { PriceWithCurrency } from "@/components/price-with-currency";
import { formatPrice } from "@/lib/products";
import { shipsTo } from "@/lib/countries";

// Local photo sets for products the client has dedicated carousel shots
// for, keyed by Shopify handle. Not all products have one — anything
// absent here just falls back to its single Shopify product image below.
const PRODUCT_GALLERIES: Record<string, string[]> = {
  "leather-jacket": [1, 2, 3, 4, 5, 6].map(
    (n) => `/images/leather-jacket-carousel-${n}.webp`,
  ),
};

export function ProductView() {
  const {
    selectedProductId,
    navigate,
    addToCart,
    getProduct,
    products,
    viewProduct,
    country,
  } = useStore();
  const product = selectedProductId ? getProduct(selectedProductId) : undefined;

  const [size, setSize] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Computed before the early return (rules of hooks: the effect below
  // needs gallery.length regardless of whether `product` exists yet).
  const gallery = product
    ? (PRODUCT_GALLERIES[product.id] ?? [product.image || "/placeholder.svg"])
    : [];

  // Locks background scroll while the lightbox is open, and lets Escape
  // close it / arrow keys step through the gallery — same as the cart
  // drawer's full-screen overlay behavior, plus the nav a lightbox needs.
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      else if (e.key === "ArrowRight")
        setActiveImage((i) => (i + 1) % gallery.length);
      else if (e.key === "ArrowLeft")
        setActiveImage((i) => (i - 1 + gallery.length) % gallery.length);
    };
    document.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [lightboxOpen, gallery.length]);

  if (!product) {
    return (
      <div className="mx-auto flex max-w-7xl flex-1 flex-col items-center justify-center gap-4 px-5 text-center sm:px-8">
        <p className="font-serif text-2xl text-silver">Coming Soon</p>
        <button
          onClick={() => navigate("closet")}
          data-cursor="hover"
          className="mt-6 inline-flex items-center gap-2 text-[0.7rem] uppercase tracking-[0.28em] text-primary transition-colors hover:text-rose"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to the shop
        </button>
      </div>
    );
  }

  const price = product.salePrice ?? product.price;
  const needsSize = !!product.sizes?.length;
  // Sized products: sold out once every size is. Single-variant products
  // had no sold-out check at all before this — `needsSize` was false so
  // `allSoldOut` was always false, leaving a genuinely out-of-stock product
  // showing an always-enabled "Add to bag." This covers both.
  const allSoldOut = needsSize
    ? product.sizes!.every(
        (s) => product.variants.find((v) => v.size === s)?.available === false,
      )
    : product.variants[0]?.available === false;
  const shipsHere = shipsTo(country);
  const unavailable = !shipsHere || allSoldOut;
  const ready = !needsSize || size;
  const relatedProducts = products.filter((p) => p.id !== product.id);

  const showGalleryNav = gallery.length > 1;
  const nextImage = () => setActiveImage((i) => (i + 1) % gallery.length);
  const prevImage = () =>
    setActiveImage((i) => (i - 1 + gallery.length) % gallery.length);

  const handleAddToCart = () => {
    if (unavailable) return;
    if (!ready) {
      setShowHint(true);
      return;
    }
    addToCart(product, size ?? undefined);
  };

  return (
    <div className="dot-texture mx-auto max-w-7xl px-5 pb-28 pt-28 sm:px-8 sm:pt-32">
      <Reveal>
        <button
          onClick={() => navigate("closet")}
          data-cursor="hover"
          className="group mb-10 inline-flex items-center gap-2 text-[0.7rem] uppercase tracking-[0.28em] text-muted-foreground transition-colors hover:text-rose"
        >
          <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />
          Back to the shop
        </button>
      </Reveal>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[2fr_1fr] lg:gap-16">
        <Reveal>
          <div className="lg:sticky lg:top-28">
            <div className="relative aspect-[3/4] overflow-hidden bg-charcoal">
              <AnimatePresence mode="wait">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <motion.img
                  key={activeImage}
                  src={gallery[activeImage]}
                  alt={product.name}
                  onClick={() => setLightboxOpen(true)}
                  className="absolute inset-0 h-full w-full cursor-zoom-in object-cover"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                />
              </AnimatePresence>

              {showGalleryNav && (
                <>
                  {/* Edge click zones — the arrow itself is always visible;
                    a click anywhere in the zone besides the arrow still
                    opens the lightbox, same as the image. */}
                  <div
                    onClick={() => setLightboxOpen(true)}
                    className="absolute inset-y-0 left-0 w-14 cursor-zoom-in"
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        prevImage();
                      }}
                      aria-label="Previous image"
                      className="absolute left-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-white transition-opacity duration-200 hover:opacity-80"
                    >
                      <ChevronLeft
                        className="h-6 w-6"
                        style={{
                          filter:
                            "drop-shadow(0 0 2px rgba(0,0,0,0.85)) drop-shadow(0 0 5px rgba(0,0,0,0.6))",
                        }}
                      />
                    </button>
                  </div>
                  <div
                    onClick={() => setLightboxOpen(true)}
                    className="absolute inset-y-0 right-0 w-14 cursor-zoom-in"
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        nextImage();
                      }}
                      aria-label="Next image"
                      className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-white transition-opacity duration-200 hover:opacity-80"
                    >
                      <ChevronRight
                        className="h-6 w-6"
                        style={{
                          filter:
                            "drop-shadow(0 0 2px rgba(0,0,0,0.85)) drop-shadow(0 0 5px rgba(0,0,0,0.6))",
                        }}
                      />
                    </button>
                  </div>
                </>
              )}

              {/* Flat tick row, bottom-left — the trailing edge is the
                hover-arrow's territory on desktop, so a vertical stack
                there collided with it; horizontal here stays clear. */}
              {showGalleryNav && (
                <div className="absolute bottom-3 left-3 flex gap-1.5">
                  {gallery.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImage(i)}
                      aria-label={`View image ${i + 1}`}
                      data-cursor="hover"
                      className={`h-1 w-5 rounded-sm transition-colors ${
                        i === activeImage
                          ? "bg-primary"
                          : "bg-silver/40"
                      }`}
                    />
                  ))}
                </div>
              )}

              <div className="absolute left-3 top-3 flex flex-col gap-1">
                {product.sale && (
                  <span className="bg-rose px-2 py-1 text-[0.55rem] font-semibold uppercase tracking-[0.18em] text-accent-foreground">
                    Sale
                  </span>
                )}
                {product.preorder && (
                  <span className="bg-noir/80 px-2 py-1 text-[0.55rem] uppercase tracking-[0.18em] text-rose">
                    Pre-order
                  </span>
                )}
                {product.archive && (
                  <span className="border border-silver/40 bg-noir/70 px-2 py-1 text-[0.55rem] uppercase tracking-[0.18em] text-silver">
                    Archive
                  </span>
                )}
              </div>
            </div>

            {/* Thumbnail scrubber — tap any shot to jump straight to it,
              the horizontal filmstrip from the client's SSENSE reference. */}
            {showGalleryNav && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {gallery.map((src, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    aria-label={`View image ${i + 1}`}
                    data-cursor="hover"
                    className={`relative aspect-[3/4] w-14 shrink-0 overflow-hidden border transition-colors sm:w-16 ${
                      i === activeImage
                        ? "border-rose"
                        : "border-transparent opacity-60 hover:opacity-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </Reveal>

        <div>
          <Reveal delay={0.05}>
            <p className="text-[0.65rem] uppercase tracking-[0.35em] text-rose/90">
              {product.category}
            </p>
            <h1 className="mt-3 font-serif text-[clamp(2rem,4vw,3rem)] leading-tight tracking-tight text-primary">
              {product.name}
            </h1>
            <div className="mt-4 flex items-center gap-3">
              {product.salePrice ? (
                <>
                  <PriceWithCurrency
                    amount={product.salePrice}
                    currency={product.currency}
                    className="text-xl text-rose"
                  />
                  {/* Client asked for the currency text to be dropped on
                      just the crossed-out original price, unlike every
                      other price on the site. */}
                  <span className="text-base text-muted-foreground line-through">
                    {formatPrice(product.price, product.currency)}
                  </span>
                </>
              ) : (
                <PriceWithCurrency
                  amount={product.price}
                  currency={product.currency}
                  className="text-xl text-silver"
                />
              )}
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            {product.descriptionHtml ? (
              // Shopify's plain `description` field has all HTML stripped,
              // which flattened any paragraphs/bold/bullet lists a client
              // formats in the admin's rich-text editor. descriptionHtml
              // keeps that formatting — safe to render directly since it
              // only ever comes from the client's own Shopify admin, not
              // third-party input.
              <div
                className="mt-6 max-w-md overflow-x-auto text-pretty text-sm leading-relaxed text-silver/80 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&_a]:text-rose [&_a]:underline [&_a]:underline-offset-2 [&_em]:italic [&_ol]:mt-3 [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-5 [&_p]:mb-5 [&_p:last-child]:mb-0 [&_strong]:font-semibold [&_strong]:text-primary [&_table]:my-5 [&_table]:w-full [&_table]:min-w-max [&_table]:border-collapse [&_td]:border [&_td]:border-border [&_td]:px-3 [&_td]:py-2 [&_th]:border [&_th]:border-border [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:text-[0.6rem] [&_th]:uppercase [&_th]:tracking-[0.1em] [&_th]:text-muted-foreground [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5"
                dangerouslySetInnerHTML={{ __html: product.descriptionHtml }}
              />
            ) : (
              <p className="mt-6 max-w-md text-pretty text-sm leading-relaxed text-silver/80">
                {product.description ?? product.blurb}
              </p>
            )}
          </Reveal>

          {needsSize && (
            <Reveal delay={0.15}>
              <div className="mt-9">
                <p className="mb-3 text-[0.65rem] uppercase tracking-[0.28em] text-muted-foreground">
                  Size{size ? ` · ${size}` : ""}
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes!.map((s) => {
                    // Country-blocked visitors see every size crossed out
                    // too, not just genuinely out-of-stock ones — same
                    // reasoning as the Notify Me copy above: it should
                    // look identical to a real sell-out, not reveal that
                    // the block is about their country rather than stock.
                    const soldOut =
                      unavailable ||
                      product.variants.find((v) => v.size === s)?.available === false;
                    return (
                      <button
                        key={s}
                        onClick={() => {
                          if (soldOut) return;
                          setSize(s);
                          setShowHint(false);
                        }}
                        disabled={soldOut}
                        aria-disabled={soldOut}
                        data-cursor={soldOut ? undefined : "hover"}
                        className={`relative min-h-11 min-w-11 px-3 py-2.5 text-[0.7rem] uppercase tracking-[0.15em] transition-colors ${
                          soldOut
                            ? "cursor-not-allowed border border-border/40 bg-white/[0.03] text-muted-foreground/40"
                            : size === s
                              ? "border-2 border-rose bg-rose/10 text-primary"
                              : "border-2 border-silver text-silver hover:border-primary hover:text-primary"
                        }`}
                      >
                        {/* A real centered line instead of the `line-through`
                            text-decoration — that utility positions the strike
                            using the font's own metrics, which for a single
                            uppercase glyph in a small box reads as noticeably
                            off-center. This one is centered on the box itself. */}
                        {soldOut && (
                          <span
                            aria-hidden
                            className="pointer-events-none absolute left-1/2 top-1/2 h-px w-[1.1em] -translate-x-1/2 -translate-y-1/2 bg-muted-foreground/40"
                          />
                        )}
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>
            </Reveal>
          )}

          <Reveal delay={0.25}>
            {unavailable ? (
              // Same copy either way, on purpose — a country-blocked item
              // and a genuinely sold-out one must look identical to the
              // customer. The real reason only ever reaches Shopify (via
              // the `reason` tag below), never the page.
              <NotifyMeForm
                productHandle={product.id}
                productName={product.name}
                reason={!shipsHere ? "country" : "sold-out"}
                country={country}
                message="Sold out."
              />
            ) : (
              <>
                <motion.button
                  onClick={handleAddToCart}
                  data-cursor="hover"
                  whileTap={{ scale: 0.98 }}
                  className="group mt-10 flex w-full max-w-sm items-center justify-center gap-2 border border-rose/60 bg-rose py-4 text-[0.72rem] font-semibold uppercase tracking-[0.3em] text-accent-foreground transition-colors hover:bg-rose/90"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {product.preorder ? "Reserve this piece" : "Add to bag"}
                </motion.button>
                {showHint && (
                  <p className="mt-3 text-[0.7rem] uppercase tracking-[0.2em] text-rose">
                    Select a size to continue.
                  </p>
                )}
              </>
            )}
          </Reveal>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <Reveal delay={0.1}>
          <div className="mt-24 border-t border-border pt-12">
            <p className="text-[0.65rem] uppercase tracking-[0.35em] text-rose/90">
              More from the atelier
            </p>
            <div className="mt-6 flex gap-5 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {relatedProducts.map((p) => (
                <button
                  key={p.id}
                  onClick={() => viewProduct(p.id)}
                  data-cursor="hover"
                  className="group w-40 shrink-0 text-left sm:w-48"
                >
                  <FramedProduct
                    image={p.image}
                    alt={p.name}
                    imageClassName="transition-transform duration-500 group-hover:scale-105"
                  />
                  <h3 className="mt-3 font-serif text-sm leading-tight text-primary transition-colors group-hover:text-rose">
                    {p.name}
                  </h3>
                  <PriceWithCurrency
                    amount={p.salePrice ?? p.price}
                    currency={p.currency}
                    className="mt-1 block text-xs text-silver"
                  />
                </button>
              ))}
            </div>
          </div>
        </Reveal>
      )}

      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            className="fixed inset-0 z-[100] flex h-dvh items-center justify-center bg-noir/95 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setLightboxOpen(false)}
          >
            <button
              onClick={() => setLightboxOpen(false)}
              aria-label="Close"
              className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-noir/60 text-silver backdrop-blur-sm transition-colors hover:bg-noir/85 hover:text-rose"
            >
              <X className="h-5 w-5" strokeWidth={1.4} />
            </button>

            <AnimatePresence mode="wait">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <motion.img
                key={activeImage}
                src={gallery[activeImage]}
                alt={product.name}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[90dvh] max-w-[90vw] cursor-default object-contain"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              />
            </AnimatePresence>

            {showGalleryNav && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    prevImage();
                  }}
                  aria-label="Previous image"
                  className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-noir/60 text-silver backdrop-blur-sm transition-colors hover:bg-noir/85 hover:text-rose"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    nextImage();
                  }}
                  aria-label="Next image"
                  className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-noir/60 text-silver backdrop-blur-sm transition-colors hover:bg-noir/85 hover:text-rose"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute bottom-6 left-6 flex gap-2"
                >
                  {gallery.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImage(i)}
                      aria-label={`View image ${i + 1}`}
                      className={`h-1 w-6 rounded-sm transition-colors ${
                        i === activeImage ? "bg-primary" : "bg-silver/40"
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
