"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, ShoppingCart, Star } from "lucide-react";
import { evaluateProductLogistics, type Product } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { EuEnergyLabel, SeasonBadge } from "@/components/SeasonBadge";
import { LogisticsBadge } from "@/components/LogisticsBadge";
import { TireImage } from "@/components/TireImage";
import { cn, formatEur } from "@/lib/utils";

const QUICK_QTY_OPTIONS = [1, 2, 4] as const;

export function ProductCard({
  product,
  index,
}: {
  product: Product;
  index: number;
}) {
  const { addItem } = useCart();
  const [selectedQty, setSelectedQty] = useState<number>(product.isTire ? 4 : 1);
  const [added, setAdded] = useState(false);

  const isDelmax = product.brand.toUpperCase() === "DELMAX";
  const totalForSelection = product.priceEur * selectedQty;
  const logistics = evaluateProductLogistics(
    product.stockItalia,
    product.stockCina,
    selectedQty
  );

  const handleAdd = () => {
    if (!logistics.canFulfill) return;
    addItem(product.id, selectedQty);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.35,
        delay: Math.min(index * 0.05, 0.25),
        ease: "easeOut",
      }}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-xl border bg-white shadow-card transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:shadow-card-hover",
        isDelmax
          ? "border-[#082839]/35 ring-1 ring-[#FFDB27]/70 hover:border-[#082839]"
          : "border-[#DCE3E6] hover:border-[#0874BC]"
      )}
    >
      {/* Top badges row */}
      <div className="flex items-center justify-between gap-2 px-5 pt-5">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "flex h-7 min-w-[30px] items-center justify-center rounded px-1.5 font-mono text-xs font-bold tabular-nums",
              isDelmax
                ? "bg-[#082839] text-[#FFDB27]"
                : "bg-[#F3F5F4] text-[#082839]"
            )}
            aria-label={`Prodotto numero ${product.badgeNumber}`}
          >
            {product.badgeNumber}
          </span>
          <SeasonBadge season={product.season} label={product.seasonLabel} />
        </div>

        <LogisticsBadge
          logistics={evaluateProductLogistics(
            product.stockItalia,
            product.stockCina,
            1
          )}
          showDeliveryText={false}
        />
      </div>

      {/* Product Studio Image */}
      <Link
        href={`/prodotti/${product.slug}`}
        className="relative mx-5 mt-3 block aspect-[4/3] overflow-hidden rounded-lg bg-[#F3F5F4]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0874BC]"
      >
        <TireImage
          src={product.image}
          alt={`${product.brand} ${product.model} ${product.sizeLabel}`}
          season={product.season}
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
          className="object-contain p-3 transition-transform duration-300 group-hover:scale-105"
        />
      </Link>

      {/* Card Body */}
      <div className="flex flex-1 flex-col px-5 pb-5 pt-3">
        {/* Brand + Rating */}
        <div className="flex items-center justify-between gap-2">
          <span
            className={cn(
              "text-xs font-extrabold uppercase tracking-wider",
              isDelmax
                ? "rounded bg-[#082839] px-2 py-0.5 text-[#FFDB27]"
                : "text-[#0874BC]"
            )}
          >
            {product.brand}
          </span>
          {product.reviewCount > 0 ? (
            <div className="inline-flex items-center gap-1 text-xs font-semibold tabular-nums text-[#122E3E]">
              <Star
                className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]"
                aria-hidden="true"
              />
              <span>{product.rating.toFixed(1)}</span>
              <span className="text-[#4E6472]">({product.reviewCount})</span>
            </div>
          ) : null}
        </div>

        {/* Title & Size Spec */}
        <Link
          href={`/prodotti/${product.slug}`}
          className="mt-1.5 font-display text-xl font-extrabold uppercase leading-snug tracking-tight text-[#082839] transition-colors hover:text-[#0874BC]"
        >
          {product.model}
        </Link>

        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs font-semibold tabular-nums text-[#4E6472]">
          <span className="rounded bg-[#F3F5F4] px-2 py-0.5 font-mono font-bold text-[#082839] ring-1 ring-[#DCE3E6]">
            {product.sizeLabel}
          </span>
          {product.loadSpeedIndex ? (
            <span className="font-mono">{product.loadSpeedIndex}</span>
          ) : null}
          <span>&bull; {product.vehicleLabel}</span>
        </div>

        {/* EU Energy Label + Logistics */}
        <div className="mt-3 space-y-2">
          {product.euLabel ? (
            <EuEnergyLabel euLabel={product.euLabel} compact />
          ) : (
            <p className="line-clamp-2 text-xs leading-relaxed text-[#4E6472]">
              {product.shortDescription}
            </p>
          )}
          <LogisticsBadge logistics={logistics} className="w-full justify-start" />
        </div>

        {/* Price Block */}
        <div className="mt-4 flex items-baseline justify-between gap-2 border-t border-[#DCE3E6] pt-4">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-2xl font-extrabold tabular-nums text-[#082839]">
                {formatEur(product.priceEur)}
              </span>
              {product.compareAtEur ? (
                <span className="text-xs font-medium tabular-nums text-[#4E6472] line-through">
                  {formatEur(product.compareAtEur)}
                </span>
              ) : null}
            </div>
            <p className="text-[11px] text-[#4E6472]">
              {product.isTire
                ? "cad. IVA & spedizione incl. • +€3,50 PFU"
                : "IVA & spedizione incluse"}
            </p>
          </div>
          {product.dotGuarantee ? (
            <span className="rounded bg-[#DCF0EA] px-2 py-1 text-[11px] font-bold text-[#065F46]">
              {product.dotGuarantee}
            </span>
          ) : null}
        </div>

        {/* Quick Quantity Selector (1 / 2 / 4 gomme) */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-[11px]">
            <span className="font-semibold uppercase tracking-wider text-[#4E6472]">
              Quantità
            </span>
            <span className="font-mono font-bold tabular-nums text-[#082839]">
              Totale: {formatEur(totalForSelection)}
            </span>
          </div>

          <div
            className={cn(
              "grid gap-2",
              product.isTire ? "grid-cols-3" : "grid-cols-2"
            )}
          >
            {(product.isTire ? QUICK_QTY_OPTIONS : ([1, 2] as const)).map(
              (qty) => {
                const active = selectedQty === qty;
                const isFullSet = product.isTire && qty === 4;
                return (
                  <button
                    key={qty}
                    type="button"
                    onClick={() => setSelectedQty(qty)}
                    className={cn(
                      "relative flex min-h-[42px] flex-col items-center justify-center rounded-lg border text-xs font-bold tabular-nums transition-colors",
                      active
                        ? "border-[#082839] bg-[#082839] text-white"
                        : "border-[#DCE3E6] bg-[#F3F5F4] text-[#4E6472] hover:border-[#0874BC] hover:bg-white hover:text-[#082839]"
                    )}
                  >
                    <span>
                      {qty} {product.isTire ? (qty === 1 ? "gomma" : "gomme") : "pz"}
                    </span>
                    {isFullSet ? (
                      <span
                        className={cn(
                          "text-[9px] font-extrabold uppercase",
                          active ? "text-[#FFDB27]" : "text-[#0874BC]"
                        )}
                      >
                        TRENO 4
                      </span>
                    ) : null}
                  </button>
                );
              }
            )}
          </div>
        </div>

        {/* Add to Cart CTA */}
        <div className="mt-4 pt-1">
          <motion.button
            type="button"
            disabled={!logistics.canFulfill}
            whileTap={logistics.canFulfill ? { scale: 0.98 } : undefined}
            onClick={handleAdd}
            className={cn(
              "flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg px-4 text-xs font-extrabold uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#082839] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 sm:text-sm",
              added
                ? "bg-[#1F8A6F] text-white hover:bg-[#176B56]"
                : "bg-[#FFDB27] text-[#051C2B] hover:bg-[#F3C93D]"
            )}
          >
            {!logistics.canFulfill ? (
              <span>
                {logistics.type === "out_of_stock"
                  ? "Temporaneamente Esaurito"
                  : `Solo ${logistics.totalAvailable} disponibili`}
              </span>
            ) : added ? (
              <>
                <Check className="h-4 w-4 stroke-[3]" aria-hidden="true" />
                <span>Aggiunto al Carrello ✓</span>
              </>
            ) : (
              <>
                <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                <span>Aggiungi al Carrello</span>
              </>
            )}
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
