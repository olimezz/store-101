"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpDown,
  Check,
  LayoutGrid,
  List,
  RotateCcw,
  ShoppingCart,
} from "lucide-react";
import {
  useCatalogFilter,
  type CategoryNavKey,
  type SortOption,
} from "@/context/CatalogFilterContext";
import { evaluateProductLogistics, type Product } from "@/data/products";
import { useCart } from "@/context/CartContext";
import { ProductCard } from "@/components/ProductCard";
import { SeasonBadge, EuEnergyLabel } from "@/components/SeasonBadge";
import { LogisticsBadge } from "@/components/LogisticsBadge";
import { SupportModal } from "@/components/SupportModal";
import { TireImage } from "@/components/TireImage";
import { cn, formatEur } from "@/lib/utils";

const QUICK_PILLS: { key: CategoryNavKey; label: string; activeClass: string }[] = [
  {
    key: "tutti",
    label: "Tutti",
    activeClass: "bg-[#082839] text-white border-[#082839]",
  },
  {
    key: "estivi",
    label: "Estivi",
    activeClass: "bg-[#FEF3C7] text-[#92400E] border-[#D97706]",
  },
  {
    key: "invernali",
    label: "Invernali",
    activeClass: "bg-[#E0F2FE] text-[#082839] border-[#0874BC]",
  },
  {
    key: "4-stagioni",
    label: "4 Stagioni",
    activeClass: "bg-[#DCF0EA] text-[#065F46] border-[#1F8A6F]",
  },
  {
    key: "auto",
    label: "Autovetture",
    activeClass: "bg-[#0874BC] text-white border-[#0874BC]",
  },
  {
    key: "suv-furgo",
    label: "SUV, 4×4 & Furgoni",
    activeClass: "bg-[#0874BC] text-white border-[#0874BC]",
  },
];

function CompactProductRow({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [qty, setQty] = useState<number>(product.isTire ? 4 : 1);
  const [added, setAdded] = useState(false);
  const isDelmax = product.brand.toUpperCase() === "DELMAX";
  const logistics = evaluateProductLogistics(
    product.stockItalia,
    product.stockCina,
    qty
  );

  const handleAdd = () => {
    if (!logistics.canFulfill) return;
    addItem(product.id, qty);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-xl border bg-white p-4 shadow-card transition-colors sm:flex-row sm:items-center sm:justify-between",
        isDelmax
          ? "border-[#082839]/35 ring-1 ring-[#FFDB27]/60"
          : "border-[#DCE3E6] hover:border-[#0874BC]/50"
      )}
    >
      <div className="flex items-center gap-4">
        <Link
          href={`/prodotti/${product.slug}`}
          className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-[#DCE3E6] bg-white"
        >
          <TireImage
            src={product.image}
            alt={`${product.brand} ${product.model} ${product.sizeLabel}`}
            season={product.season}
            sizes="64px"
            className="object-contain p-1.5"
          />
        </Link>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "rounded px-2 py-0.5 font-display text-xs font-extrabold uppercase tracking-wider",
                isDelmax
                  ? "bg-[#082839] text-[#FFDB27]"
                  : "bg-[#F3F5F4] text-[#0874BC]"
              )}
            >
              {product.brand}
            </span>
            <span className="font-mono text-sm font-bold text-[#082839]">
              {product.sizeLabel}
            </span>
            {product.loadSpeedIndex ? (
              <span className="font-mono text-xs text-[#4E6472]">
                {product.loadSpeedIndex}
              </span>
            ) : null}
            <SeasonBadge season={product.season} label={product.seasonLabel} />
          </div>

          <Link
            href={`/prodotti/${product.slug}`}
            className="mt-1 block font-display text-lg font-bold uppercase tracking-tight text-[#122E3E] hover:text-[#0874BC]"
          >
            {product.model}
          </Link>

          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <LogisticsBadge logistics={logistics} />
            {product.euLabel ? (
              <EuEnergyLabel euLabel={product.euLabel} compact />
            ) : null}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE3E6] pt-3 sm:border-t-0 sm:pt-0">
        <div className="sm:text-right">
          <p className="font-display text-2xl font-extrabold tabular-nums text-[#082839]">
            {formatEur(product.priceEur)}
          </p>
          <p className="text-[11px] text-[#4E6472]">
            IVA &amp; spedizione incl.
            {product.isTire ? " • +€3,50 PFU" : ""}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={qty}
            onChange={(e) => setQty(Number(e.target.value))}
            aria-label="Quantità"
            className="min-h-[42px] rounded-lg border border-[#DCE3E6] bg-[#F3F5F4] px-2.5 font-mono text-xs font-bold text-[#082839] focus:border-[#0874BC] focus:outline-none"
          >
            {[1, 2, 4].map((n) => (
              <option key={n} value={n}>
                {n} {product.isTire ? (n === 1 ? "gomma" : "gomme") : "pz"}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={!logistics.canFulfill}
            onClick={handleAdd}
            className={cn(
              "inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg px-4 text-xs font-extrabold uppercase tracking-wider transition-colors disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500",
              added
                ? "bg-[#1F8A6F] text-white"
                : "bg-[#FFDB27] text-[#051C2B] hover:bg-[#F3C93D]"
            )}
          >
            {added ? (
              <>
                <Check className="h-4 w-4 stroke-[2.5]" />
                <span>Aggiunto</span>
              </>
            ) : (
              <>
                <ShoppingCart className="h-4 w-4" />
                <span>Aggiungi</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export function CatalogSection() {
  const {
    products,
    filters,
    filteredProducts,
    hasActiveFilters,
    setCategoryNav,
    setFilter,
    resetFilters,
  } = useCatalogFilter();
  const [showAll, setShowAll] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [supportOpen, setSupportOpen] = useState(false);

  const visibleProducts =
    hasActiveFilters || showAll
      ? filteredProducts
      : filteredProducts.slice(0, 12);

  return (
    <section
      id="catalogo"
      aria-labelledby="catalogo-heading"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
    >
      {/* Section Header */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#0874BC]">
            <span
              aria-hidden="true"
              className="inline-block h-1.5 w-1.5 bg-[#082839]"
            />
            <span>03 / CATALOGO PNEUMATICI &bull; PREZZI IVA &amp; SPEDIZIONE INCLUSE</span>
          </p>
          <h2
            id="catalogo-heading"
            className="mt-2 font-display font-extrabold uppercase tracking-tight text-[#082839]"
            style={{ fontSize: "clamp(1.85rem, 3.4vw, 2.75rem)" }}
          >
            {hasActiveFilters
              ? `Catalogo Pneumatici (${filteredProducts.length} risultati)`
              : "Catalogo Pneumatici Online"}
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-[#4E6472] sm:text-base">
            Gli pneumatici{" "}
            <strong className="font-semibold text-[#082839]">DELMAX</strong> e
            gli articoli in pronta consegna nel magazzino Italia sono mostrati
            sempre per primi, con etichetta UE e tempi di spedizione chiari.
          </p>
        </div>

        {/* View Mode Switcher (Griglia / Elenco come su pneumaticistore.net) + Sort */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div
            className="inline-flex rounded-lg border border-[#DCE3E6] bg-white p-1"
            role="group"
            aria-label="Modalità visualizzazione catalogo"
          >
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={cn(
                "inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3 text-xs font-bold transition-colors",
                viewMode === "grid"
                  ? "bg-[#082839] text-white"
                  : "text-[#4E6472] hover:text-[#082839]"
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Griglia</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={cn(
                "inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3 text-xs font-bold transition-colors",
                viewMode === "list"
                  ? "bg-[#082839] text-white"
                  : "text-[#4E6472] hover:text-[#082839]"
              )}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Elenco</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-4 w-4 text-[#4E6472]" aria-hidden="true" />
            <label htmlFor="catalog-sort" className="sr-only">
              Ordina prodotti
            </label>
            <select
              id="catalog-sort"
              value={filters.sort}
              onChange={(e) => setFilter("sort", e.target.value as SortOption)}
              className="min-h-[44px] rounded-lg border border-[#DCE3E6] bg-white px-3.5 text-sm font-semibold text-[#122E3E] focus:border-[#0874BC] focus:outline-none focus:ring-2 focus:ring-[#0874BC]/20"
            >
              <option value="featured">Ordina: Pronta consegna &amp; DELMAX</option>
              <option value="price-asc">Prezzo: dal più basso</option>
              <option value="price-desc">Prezzo: dal più alto</option>
              <option value="brand-asc">Marca: A &rarr; Z</option>
              <option value="rating">Valutazione clienti</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Quick Filter Pills */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {QUICK_PILLS.map((pill) => {
          const active = filters.category === pill.key;
          return (
            <button
              key={pill.key}
              type="button"
              onClick={() => setCategoryNav(pill.key)}
              className={cn(
                "min-h-[40px] rounded-lg border px-4 text-xs font-bold transition-colors sm:text-sm",
                active
                  ? pill.activeClass
                  : "border-[#DCE3E6] bg-white text-[#4E6472] hover:border-[#082839] hover:text-[#082839]"
              )}
            >
              {pill.label}
            </button>
          );
        })}

        {filters.brand !== "all" ? (
          <button
            type="button"
            onClick={() => setFilter("brand", "all")}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#082839] px-3.5 text-xs font-bold uppercase text-[#FFDB27]"
          >
            <span>Marca: {filters.brand}</span>
            <span aria-hidden="true">&times;</span>
          </button>
        ) : null}

        {hasActiveFilters ? (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#082839]/25 bg-white px-3.5 text-xs font-bold text-[#082839] transition-colors hover:bg-[#082839] hover:text-white sm:text-sm"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Rimuovi filtri
          </button>
        ) : null}
      </div>

      {/* Product Grid / List or B2C Empty State */}
      {visibleProducts.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-[#DCE3E6] bg-white p-10 text-center shadow-card">
          <p className="font-display text-2xl font-bold uppercase tracking-tight text-[#082839]">
            {products.length === 0
              ? "Catalogo in aggiornamento — chiedici subito la tua misura"
              : "Nessun pneumatico corrisponde ai filtri selezionati"}
          </p>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#4E6472]">
            {products.length === 0
              ? "Le disponibilità aggiornate vengono caricate tramite sincronizzazione CSV. Inviaci la misura della tua auto o furgone: verifichiamo subito disponibilità e prezzo in magazzino o presso i nostri fornitori."
              : "Prova ad allargare i filtri oppure inviaci misura e veicolo: oltre agli articoli già a magazzino verifichiamo la disponibilità su tutto l'assortimento DELMAX e multimarca."}
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            {products.length > 0 ? (
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[46px] rounded-lg bg-[#082839] px-6 text-sm font-bold text-white hover:bg-[#0874BC]"
              >
                Mostra tutto il catalogo
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setSupportOpen(true)}
              className="min-h-[46px] rounded-lg bg-[#FFDB27] px-6 text-sm font-extrabold uppercase tracking-wider text-[#051C2B] hover:bg-[#F3C93D]"
            >
              Richiedi disponibilità misura
            </button>
          </div>
        </div>
      ) : (
        <>
          {viewMode === "list" ? (
            <div className="mt-8 space-y-3">
              {visibleProducts.map((product) => (
                <CompactProductRow key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {visibleProducts.map((product, idx) => (
                <ProductCard key={product.id} product={product} index={idx} />
              ))}
            </div>
          )}

          {!hasActiveFilters && filteredProducts.length > 12 ? (
            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="min-h-[50px] rounded-lg border-2 border-[#082839] bg-white px-8 text-sm font-extrabold uppercase tracking-wider text-[#082839] transition-colors hover:bg-[#082839] hover:text-white"
              >
                {showAll
                  ? "Mostra selezione principale"
                  : `Vedi tutti gli pneumatici (${filteredProducts.length})`}
              </button>
            </div>
          ) : null}
        </>
      )}

      <SupportModal open={supportOpen} onOpenChange={setSupportOpen} />
    </section>
  );
}
