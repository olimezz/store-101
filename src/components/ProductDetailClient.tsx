"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  RotateCcw,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from "lucide-react";
import { evaluateProductLogistics, type Product } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { EuEnergyLabel, SeasonBadge } from "@/components/SeasonBadge";
import { LogisticsBadge } from "@/components/LogisticsBadge";
import { TireImage } from "@/components/TireImage";
import { PFU_FEE_PER_TIRE_EUR } from "@/lib/pricing";
import { cn, formatEur } from "@/lib/utils";

export function ProductDetailClient({
  product,
  relatedProducts,
}: {
  product: Product;
  relatedProducts: Product[];
}) {
  const { addItem, openCart } = useCart();
  const [quantity, setQuantity] = useState<number>(product.isTire ? 4 : 1);
  const [added, setAdded] = useState(false);

  const isDelmax = product.brand.toUpperCase() === "DELMAX";
  const lineGross = product.priceEur * quantity;
  const pfuTotal = product.isTire ? PFU_FEE_PER_TIRE_EUR * quantity : 0;
  const estimatedTotal = lineGross + pfuTotal;
  const logistics = evaluateProductLogistics(
    product.stockItalia,
    product.stockCina,
    quantity
  );

  const handleAdd = (openDrawerAfter = false) => {
    if (!logistics.canFulfill) return;
    addItem(product.id, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
    if (openDrawerAfter) {
      openCart();
    }
  };

  return (
    <div className="pb-28 lg:pb-16">
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <Link
          href="/#catalogo"
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#4E6472] transition-colors hover:text-[#0874BC]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Torna al catalogo STORE 101
        </Link>

        {/* Main Split Detail */}
        <div className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Image Gallery Box */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border border-[#DCE3E6] bg-white p-6 shadow-card sm:p-10">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "flex h-8 min-w-[34px] items-center justify-center rounded px-2 font-mono text-xs font-bold tabular-nums",
                      isDelmax
                        ? "bg-[#082839] text-[#FFDB27]"
                        : "bg-[#F3F5F4] text-[#082839]"
                    )}
                  >
                    {product.badgeNumber}
                  </span>
                  <SeasonBadge
                    season={product.season}
                    label={product.seasonLabel}
                  />
                </div>
                <span className="inline-flex items-center gap-1 rounded-md bg-[#F3F5F4] px-3 py-1 text-xs font-bold text-[#082839]">
                  <Truck className="h-3.5 w-3.5 text-[#0874BC]" aria-hidden="true" />
                  Spedizione inclusa
                </span>
              </div>

              <div className="relative mx-auto mt-6 aspect-square max-w-md">
                <TireImage
                  src={product.image}
                  alt={`${product.brand} ${product.model} ${product.sizeLabel}`}
                  season={product.season}
                  priority
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-contain p-4"
                />
              </div>

              {product.euLabel ? (
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE3E6] pt-5">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#4E6472]">
                    Etichetta Energetica UE 2020/740
                  </span>
                  <EuEnergyLabel euLabel={product.euLabel} compact={false} />
                </div>
              ) : null}
            </div>
          </div>

          {/* Info & Purchase Column */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-[#DCE3E6] bg-white p-6 shadow-card sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={cn(
                    "text-sm font-extrabold uppercase tracking-wider",
                    isDelmax
                      ? "rounded bg-[#082839] px-2.5 py-0.5 text-[#FFDB27]"
                      : "text-[#0874BC]"
                  )}
                >
                  {product.brand}
                </span>
                {product.reviewCount > 0 ? (
                  <div className="inline-flex items-center gap-1.5 text-sm font-bold tabular-nums text-[#082839]">
                    <Star className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" />
                    <span>{product.rating.toFixed(1)}</span>
                    <span className="font-medium text-[#4E6472]">
                      ({product.reviewCount} valutazioni)
                    </span>
                  </div>
                ) : null}
              </div>

              <h1
                className="mt-2 font-display font-extrabold uppercase tracking-tight text-[#082839]"
                style={{ fontSize: "clamp(1.85rem, 3.2vw, 2.6rem)" }}
              >
                {product.model}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-sm font-semibold tabular-nums text-[#4E6472]">
                <span className="rounded bg-[#082839] px-3 py-1 font-mono font-bold text-[#FFDB27]">
                  {product.sizeLabel}
                </span>
                {product.loadSpeedIndex ? (
                  <span className="rounded bg-[#F3F5F4] px-3 py-1 font-mono text-[#082839] ring-1 ring-[#DCE3E6]">
                    Indice {product.loadSpeedIndex}
                  </span>
                ) : null}
                {product.dotGuarantee ? (
                  <span className="rounded bg-[#DCF0EA] px-3 py-1 text-[#065F46]">
                    {product.dotGuarantee}
                  </span>
                ) : null}
              </div>

              <div className="mt-3">
                <LogisticsBadge logistics={logistics} />
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#4E6472] sm:text-base">
                {product.description}
              </p>

              {/* Pricing */}
              <div className="mt-6 rounded-xl border border-[#DCE3E6] bg-[#F3F5F4]/70 p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-display text-3xl font-extrabold tabular-nums text-[#082839]">
                        {formatEur(product.priceEur)}
                      </span>
                      {product.compareAtEur ? (
                        <span className="text-sm font-medium tabular-nums text-[#4E6472] line-through">
                          {formatEur(product.compareAtEur)}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-xs text-[#4E6472]">
                      Prezzo unitario IVA e spedizione incluse{" "}
                      {product.isTire
                        ? "• +€3,50/cad. contributo PFU di legge"
                        : "• esente PFU"}
                    </p>
                  </div>
                </div>

                {/* Quantity selector */}
                <div className="mt-5">
                  <span className="block text-xs font-bold uppercase tracking-wider text-[#4E6472]">
                    Seleziona quantità
                  </span>
                  <div className="mt-2 grid grid-cols-3 gap-2.5">
                    {(product.isTire ? [1, 2, 4] : [1, 2, 3]).map((qty) => {
                      const active = quantity === qty;
                      const isFour = product.isTire && qty === 4;
                      return (
                        <button
                          key={qty}
                          type="button"
                          onClick={() => setQuantity(qty)}
                          className={cn(
                            "flex min-h-[50px] flex-col items-center justify-center rounded-lg border text-sm font-bold tabular-nums transition-colors",
                            active
                              ? "border-[#082839] bg-[#082839] text-white"
                              : "border-[#DCE3E6] bg-white text-[#4E6472] hover:border-[#0874BC]"
                          )}
                        >
                          <span>
                            {qty}{" "}
                            {product.isTire
                              ? qty === 1
                                ? "gomma"
                                : "gomme"
                              : "pz"}
                          </span>
                          {isFour ? (
                            <span
                              className={cn(
                                "text-[10px] font-extrabold uppercase",
                                active ? "text-[#FFDB27]" : "text-[#0874BC]"
                              )}
                            >
                              TRENO COMPLETO
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Order total preview */}
                <div className="mt-4 space-y-1 border-t border-[#DCE3E6] pt-3.5 text-xs tabular-nums text-[#4E6472]">
                  <div className="flex justify-between">
                    <span>Spedizione corriere (BRT / GLS)</span>
                    <span className="font-bold text-[#1F8A6F]">INCLUSA</span>
                  </div>
                  {pfuTotal > 0 ? (
                    <div className="flex justify-between">
                      <span>Contributo PFU ({quantity} &times; €3,50)</span>
                      <span className="font-semibold text-[#082839]">
                        {formatEur(pfuTotal)}
                      </span>
                    </div>
                  ) : null}
                  <div className="flex justify-between pt-1 font-display text-lg font-extrabold text-[#082839]">
                    <span>Totale selezione</span>
                    <span>{formatEur(estimatedTotal)}</span>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <motion.button
                    type="button"
                    disabled={!logistics.canFulfill}
                    whileTap={logistics.canFulfill ? { scale: 0.98 } : undefined}
                    onClick={() => handleAdd(false)}
                    className={cn(
                      "flex min-h-[50px] items-center justify-center gap-2 rounded-lg px-5 text-sm font-extrabold uppercase tracking-wider transition-colors disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500",
                      added
                        ? "bg-[#1F8A6F] text-white"
                        : "bg-[#FFDB27] text-[#051C2B] hover:bg-[#F3C93D]"
                    )}
                  >
                    {added ? (
                      <>
                        <Check className="h-4 w-4 stroke-[3]" />
                        Aggiunto ✓
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="h-4 w-4" />
                        Aggiungi al Carrello
                      </>
                    )}
                  </motion.button>

                  <button
                    type="button"
                    disabled={!logistics.canFulfill}
                    onClick={() => handleAdd(true)}
                    className="flex min-h-[50px] items-center justify-center gap-2 rounded-lg bg-[#082839] px-5 text-sm font-extrabold uppercase tracking-wider text-white transition-colors hover:bg-[#0874BC] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                  >
                    Acquista Ora
                  </button>
                </div>
              </div>

              {/* Technical Highlights */}
              {product.highlights.length > 0 ? (
                <div className="mt-6">
                  <h2 className="font-display text-base font-bold uppercase tracking-wider text-[#082839]">
                    Caratteristiche del modello
                  </h2>
                  <ul className="mt-3 space-y-2.5">
                    {product.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-[#4E6472]"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1F8A6F]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {/* Guarantee mini-strip */}
              <div className="mt-6 grid grid-cols-1 gap-3 border-t border-[#DCE3E6] pt-5 text-xs text-[#4E6472] sm:grid-cols-3">
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-[#0874BC]" />
                  <span>Spedizione inclusa</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#1F8A6F]" />
                  <span>Garanzia Legale 24 mesi</span>
                </div>
                <div className="flex items-center gap-2">
                  <RotateCcw className="h-4 w-4 text-[#082839]" />
                  <span>Recesso 14 giorni</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 ? (
          <section className="mt-14">
            <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-[#082839]">
              Alternative consigliate
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
              {relatedProducts.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/prodotti/${rel.slug}`}
                  className="flex items-center gap-4 rounded-xl border border-[#DCE3E6] bg-white p-4 shadow-card transition-all hover:-translate-y-0.5 hover:border-[#0874BC] hover:shadow-card-hover"
                >
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#F3F5F4]/60">
                    <TireImage
                      src={rel.image}
                      alt={`${rel.brand} ${rel.model}`}
                      season={rel.season}
                      sizes="80px"
                      className="object-contain p-1.5"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold uppercase text-[#0874BC]">
                      {rel.brand}
                    </p>
                    <p className="truncate font-display text-base font-bold uppercase text-[#082839]">
                      {rel.model}
                    </p>
                    <p className="font-mono text-xs tabular-nums text-[#4E6472]">
                      {rel.sizeLabel} &bull; {rel.seasonLabel}
                    </p>
                    <p className="mt-1 font-display text-lg font-extrabold tabular-nums text-[#082839]">
                      {formatEur(rel.priceEur)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </div>

      {/* Sticky Bottom Bar Mobile */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#DCE3E6] bg-white/95 px-4 py-3 shadow-[0_-10px_28px_rgba(5,28,43,0.14)] backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#4E6472]">
              Totale ({quantity} {product.isTire ? "gomme" : "pz"}) &bull; Sped. incl.
            </p>
            <p className="font-display text-xl font-extrabold tabular-nums text-[#082839]">
              {formatEur(estimatedTotal)}
            </p>
          </div>
          <button
            type="button"
            disabled={!logistics.canFulfill}
            onClick={() => handleAdd(true)}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#FFDB27] px-5 text-xs font-extrabold uppercase tracking-wider text-[#051C2B] shadow-sm hover:bg-[#F3C93D] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            <ShoppingCart className="h-4 w-4" />
            <span>Aggiungi</span>
          </button>
        </div>
      </div>
    </div>
  );
}
