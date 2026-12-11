"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import { useStore } from "@/components/store";
import { Reveal } from "@/components/reveal";
import { FramedProduct } from "@/components/framed-product";
import { formatPrice } from "@/lib/products";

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
  } = useStore();
  const product = selectedProductId ? getProduct(selectedProductId) : undefined;

  const [size, setSize] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [isFinePointer, setIsFinePointer] = useState(false);
  const didSwipeRef = useRef(false);

  // Drag-to-swipe is the natural gesture on touch, but on desktop a mouse
  // drag too easily fires by accident while just trying to click — there,
  // edge-hover arrows are the better affordance instead.
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setIsFinePointer(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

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
  const ready = !needsSize || size;
  const relatedProducts = products.filter((p) => p.id !== product.id);

  const showGalleryNav = gallery.length > 1;
  const nextImage = () => setActiveImage((i) => (i + 1) % gallery.length);
  const prevImage = () =>
    setActiveImage((i) => (i - 1 + gallery.length) % gallery.length);

  const handleAddToCart = () => {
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
                  onClick={() => {
                    // A swipe ends with a pointer-up right on the image, which
                    // would otherwise also fire this click and pop the
                    // lightbox open right after the user just swiped.
                    if (didSwipeRef.current) {
                      didSwipeRef.current = false;
                      return;
                    }
                    setLightboxOpen(true);
                  }}
                  drag={showGalleryNav && !isFinePointer ? "x" : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.3}
                  onDragStart={() => {
                    // Set as soon as the gesture is recognized as a drag (not
                    // at drag end) — the browser's native click can otherwise
                    // fire before onDragEnd gets a chance to flag it.
                    didSwipeRef.current = true;
                  }}
                  onDragEnd={(_, info) => {
                    const SWIPE_THRESHOLD = 60;
                    if (info.offset.x < -SWIPE_THRESHOLD) nextImage();
                    else if (info.offset.x > SWIPE_THRESHOLD) prevImage();
                    // Most drags never trigger a click at all — release the
                    // guard shortly after so it doesn't block some later,
                    // unrelated click.
                    setTimeout(() => {
                      didSwipeRef.current = false;
                    }, 300);
                  }}
                  className={`absolute inset-0 h-full w-full touch-pan-y object-cover ${
                    showGalleryNav && !isFinePointer
                      ? "cursor-grab active:cursor-grabbing"
                      : "cursor-zoom-in"
                  }`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                />
              </AnimatePresence>

              {showGalleryNav && isFinePointer && (
                <>
                  {/* Edge click zones — the arrow itself is always visible;
                    a click anywhere in the zone besides the arrow still
                    opens the lightbox, same as the image. */}
                  <div
                    onClick={() => setLightboxOpen(true)}
                    className="absolute inset-y-0 left-0 w-12 cursor-zoom-in"
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        prevImage();
                      }}
                      aria-label="Previous image"
                      className="absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center text-white transition-opacity duration-200 hover:opacity-80"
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
                    className="absolute inset-y-0 right-0 w-12 cursor-zoom-in"
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        nextImage();
                      }}
                      aria-label="Next image"
                      className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center text-white transition-opacity duration-200 hover:opacity-80"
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
                  <span className="text-xl text-rose">
                    {formatPrice(product.salePrice, product.currency)}
                  </span>
                  <span className="text-base text-muted-foreground line-through">
                    {formatPrice(product.price, product.currency)}
                  </span>
                </>
              ) : (
                <span className="text-xl text-silver">
                  {formatPrice(product.price, product.currency)}
                </span>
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
                  {product.sizes!.map((s) => (
                    <button
                      key={s}
                      onClick={() => {
                        setSize(s);
                        setShowHint(false);
                      }}
                      data-cursor="hover"
                      className={`min-h-11 min-w-11 border px-3 py-2.5 text-[0.7rem] uppercase tracking-[0.15em] transition-colors ${
                        size === s
                          ? "border-rose bg-rose/10 text-primary"
                          : "border-border text-silver hover:border-silver"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </Reveal>
          )}

          <Reveal delay={0.25}>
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
                  <p className="mt-1 text-xs text-silver">
                    {formatPrice(p.salePrice ?? p.price, p.currency)}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </Reveal>
      )}

      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-noir/95 backdrop-blur-sm"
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
                className="max-h-[90vh] max-w-[90vw] cursor-default object-contain"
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
