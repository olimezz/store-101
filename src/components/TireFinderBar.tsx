"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  HelpCircle,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { getUniqueBrands, type Product } from "@/data/products";
import {
  isAllFilterValue,
  useCatalogFilter,
} from "@/context/CatalogFilterContext";
import { SupportModal } from "@/components/SupportModal";
import { formatTireSizeInput, parseTireSize } from "@/lib/tire-size";
import { cn } from "@/lib/utils";

const DEFAULT_POPULAR_SIZES = [
  { digits: "2055516", label: "205/55R16" },
  { digits: "1956515", label: "195/65R15" },
  { digits: "2254517", label: "225/45R17" },
  { digits: "1955516", label: "195/55R16" },
  { digits: "1856015", label: "185/60R15" },
];

export const SEASON_SELECT_OPTIONS = [
  { value: "estivi", label: "Estivi" },
  { value: "invernali", label: "Invernali" },
  { value: "4-stagioni", label: "4 Stagioni" },
];

const FALLBACK_BRANDS = [
  "DELMAX",
  "MICHELIN",
  "CONTINENTAL",
  "PIRELLI",
  "BRIDGESTONE",
  "GOODYEAR",
  "HANKOOK",
  "DUNLOP",
];

export function buildBrandSelectOptions(
  products: Product[]
): { value: string; label: string }[] {
  const dynamic = getUniqueBrands(products);
  const list =
    dynamic.length > 0
      ? [...dynamic].sort((a, b) => {
          if (a.toUpperCase() === "DELMAX") return -1;
          if (b.toUpperCase() === "DELMAX") return 1;
          return a.localeCompare(b, "it");
        })
      : FALLBACK_BRANDS;
  return list.map((b) => ({ value: b, label: b }));
}

export interface FinderSelectProps {
  id: string;
  label: string;
  value: string;
  onValueChange: (val: string) => void;
  allLabel: string;
  options: { value: string; label: string }[];
  className?: string;
}

export function FinderSelect({
  id,
  label,
  value,
  onValueChange,
  allLabel,
  options,
  className,
}: FinderSelectProps) {
  const normalizedValue = useMemo(() => {
    if (isAllFilterValue(value)) return "all";
    const match = options.find(
      (opt) => opt.value.toUpperCase() === value.trim().toUpperCase()
    );
    return match ? match.value : "all";
  }, [value, options]);

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label
        htmlFor={id}
        className="text-[11px] font-bold uppercase tracking-wider text-[#4E6472]"
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          aria-label={label}
          value={normalizedValue}
          onChange={(e) => onValueChange(e.target.value)}
          className="min-h-[46px] w-full cursor-pointer appearance-none rounded-lg border border-[#DCE3E6] bg-[#F3F5F4] pl-3.5 pr-9 text-sm font-semibold tabular-nums text-[#122E3E] transition-colors hover:border-[#0874BC] hover:bg-white focus:border-[#0874BC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0874BC]/20"
        >
          <option value="all">{allLabel}</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4E6472]"
        />
      </div>
    </div>
  );
}

export function TireFinderBar() {
  const {
    products,
    filters,
    filteredProducts,
    hasActiveFilters,
    setFilter,
    resetFilters,
  } = useCatalogFilter();
  const [supportOpen, setSupportOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const parsedSize = useMemo(
    () => parseTireSize(filters.tireSize),
    [filters.tireSize]
  );

  const brandOptions = useMemo(
    () => buildBrandSelectOptions(products),
    [products]
  );

  const popularSizes = useMemo(() => {
    const tires = products.filter(
      (p) => p.isTire && p.width && p.aspectRatio && p.diameter
    );
    if (tires.length === 0) return DEFAULT_POPULAR_SIZES;

    const counts = new Map<string, { digits: string; label: string; count: number }>();
    for (const p of tires) {
      const diam = (p.diameter ?? "").replace(/\D/g, "");
      if (!p.width || !p.aspectRatio || diam.length < 2) continue;
      const digits = `${p.width}${p.aspectRatio}${diam.slice(0, 2)}`;
      const label = `${p.width}/${p.aspectRatio}R${diam.slice(0, 2)}`;
      const cur = counts.get(digits);
      if (cur) {
        cur.count += 1;
      } else {
        counts.set(digits, { digits, label, count: 1 });
      }
    }

    const sorted = Array.from(counts.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)
      .map(({ digits, label }) => ({ digits, label }));

    return sorted.length > 0 ? sorted : DEFAULT_POPULAR_SIZES;
  }, [products]);

  const clearConflictingHiddenFilters = () => {
    if (filters.search.trim().length > 0) {
      setFilter("search", "");
    }
    if (
      filters.category === "auto" ||
      filters.category === "suv-furgo" ||
      filters.category === "accessori"
    ) {
      setFilter("category", "tutti");
    }
  };

  const handleSizeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatTireSizeInput(e.target.value, filters.tireSize);
    clearConflictingHiddenFilters();
    setFilter("tireSize", formatted);
  };

  const handleClearSize = () => {
    setFilter("tireSize", "");
    inputRef.current?.focus();
  };

  const handleSeasonChange = (val: string) => {
    clearConflictingHiddenFilters();
    setFilter("season", val);
    setFilter("category", "tutti");
  };

  const handleBrandChange = (val: string) => {
    clearConflictingHiddenFilters();
    setFilter("brand", val);
  };

  const trackSizeSearch = (sizeQuery: string | null) => {
    if (!sizeQuery) return;
    void fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "search", sizeQuery }),
    }).catch(() => undefined);
  };

  const handleSelectPopular = (digits: string) => {
    const formatted = formatTireSizeInput(digits);
    clearConflictingHiddenFilters();
    setFilter("tireSize", formatted);
    trackSizeSearch(parseTireSize(formatted).standardLabel);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    clearConflictingHiddenFilters();
    if (isAllFilterValue(filters.season) && filters.category !== "tutti") {
      setFilter("category", "tutti");
    }
    trackSizeSearch(parsedSize.standardLabel);
    document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="configuratore-misure"
      aria-label="Ricerca rapida pneumatici per misura"
      className="relative z-20 mx-auto -mt-12 max-w-7xl px-4 sm:-mt-16 sm:px-6 lg:px-8"
    >
      <div className="rounded-xl border border-[#DCE3E6] bg-white p-5 shadow-finder sm:p-6 lg:p-7">
        {/* Top bar */}
        <div className="flex flex-col gap-3 border-b border-[#DCE3E6] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#082839] font-display text-lg font-extrabold text-[#FFDB27]">
              01
            </div>
            <div>
              <h2 className="font-display text-xl font-bold uppercase tracking-wide text-[#082839] sm:text-2xl">
                Cerca il tuo pneumatico per misura
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#DCE3E6] bg-[#F3F5F4] px-3.5 text-xs font-semibold text-[#4E6472] transition-colors hover:border-[#082839] hover:text-[#082839]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Azzera filtri
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => setSupportOpen(true)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#0874BC]/10 px-3.5 text-xs font-semibold text-[#0874BC] transition-colors hover:bg-[#0874BC]/15"
            >
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
              Aiuto sulla misura?
            </button>
          </div>
        </div>

        {/* Numeric Tire Size Input + Season/Brand filters + Signal Yellow CTA */}
        <form
          onSubmit={handleSearchSubmit}
          className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-12 lg:items-end"
        >
          <div className="flex flex-col gap-1.5 sm:col-span-2 lg:col-span-5">
            <label
              htmlFor="tire-size-input"
              className="text-[11px] font-bold uppercase tracking-wider text-[#4E6472]"
            >
              Misura sul fianco (Larghezza / Spalla / Cerchio)
            </label>
            <div className="relative flex items-center">
              <input
                ref={inputRef}
                id="tire-size-input"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                spellCheck={false}
                value={filters.tireSize}
                onChange={handleSizeChange}
                placeholder="Es. 205/55/16"
                aria-describedby="tire-size-helper"
                className="min-h-[46px] w-full rounded-lg border border-[#DCE3E6] bg-[#F3F5F4] pl-3.5 pr-28 font-mono text-base font-bold tracking-wider tabular-nums text-[#082839] placeholder:font-sans placeholder:font-medium placeholder:tracking-normal placeholder:text-[#8A94A3] transition-colors hover:border-[#0874BC] hover:bg-white focus:border-[#0874BC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0874BC]/20"
              />
              <div className="absolute right-2 flex items-center gap-1">
                {parsedSize.standardLabel ? (
                  <span className="rounded bg-[#082839] px-2 py-1 font-mono text-[11px] font-bold tabular-nums text-[#FFDB27]">
                    {parsedSize.standardLabel}
                  </span>
                ) : null}
                {filters.tireSize.length > 0 ? (
                  <button
                    type="button"
                    onClick={handleClearSize}
                    aria-label="Cancella misura"
                    className="flex h-8 w-8 items-center justify-center rounded-md text-[#4E6472] transition-colors hover:bg-[#DCE3E6]/60 hover:text-[#082839]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </div>
          </div>

          <FinderSelect
            id="finder-season"
            label="Stagione"
            value={filters.season}
            onValueChange={handleSeasonChange}
            allLabel="Tutte"
            options={SEASON_SELECT_OPTIONS}
            className="lg:col-span-2"
          />

          <FinderSelect
            id="finder-brand"
            label="Marca"
            value={filters.brand}
            onValueChange={handleBrandChange}
            allLabel="Tutte le Marche"
            options={brandOptions}
            className="lg:col-span-3"
          />

          <button
            type="submit"
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#FFDB27] px-5 text-sm font-extrabold uppercase tracking-wider text-[#051C2B] shadow-sm transition-colors hover:bg-[#F3C93D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#082839] focus-visible:ring-offset-2 sm:col-span-2 lg:col-span-2"
          >
            <Search className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            <span>
              Cerca{products.length > 0 ? ` (${filteredProducts.length})` : ""}
            </span>
          </button>
        </form>

        {/* Live decoded size feedback OR popular quick-select sizes */}
        <div
          id="tire-size-helper"
          className="mt-3.5 flex flex-wrap items-center gap-2 text-xs text-[#4E6472]"
        >
          {parsedSize.digits.length > 0 ? (
            <>
              <span className="font-semibold text-[#4E6472]">
                Misura inserita:
              </span>
              <span
                className={cn(
                  "rounded-md border px-2.5 py-1 font-mono font-semibold tabular-nums",
                  parsedSize.width.length === 3
                    ? "border-[#0874BC]/35 bg-[#0874BC]/10 text-[#082839]"
                    : "border-[#DCE3E6] bg-[#F3F5F4] text-[#4E6472]"
                )}
              >
                Larghezza: {parsedSize.width || "___"} mm
              </span>
              <span
                className={cn(
                  "rounded-md border px-2.5 py-1 font-mono font-semibold tabular-nums",
                  parsedSize.aspectRatio.length === 2
                    ? "border-[#0874BC]/35 bg-[#0874BC]/10 text-[#082839]"
                    : "border-[#DCE3E6] bg-[#F3F5F4] text-[#4E6472]"
                )}
              >
                Spalla: /{parsedSize.aspectRatio || "__"}
              </span>
              <span
                className={cn(
                  "rounded-md border px-2.5 py-1 font-mono font-semibold tabular-nums",
                  parsedSize.diameter.length === 2
                    ? "border-[#0874BC]/35 bg-[#0874BC]/10 text-[#082839]"
                    : "border-[#DCE3E6] bg-[#F3F5F4] text-[#4E6472]"
                )}
              >
                Cerchio: R{parsedSize.diameter || "__"}
              </span>
            </>
          ) : (
            <>
              <span className="font-semibold text-[#4E6472]">
                Misure più cercate:
              </span>
              {popularSizes.map((size) => (
                <button
                  key={size.digits}
                  type="button"
                  onClick={() => handleSelectPopular(size.digits)}
                  className="rounded-md border border-[#DCE3E6] bg-[#F3F5F4] px-2.5 py-1 font-mono font-semibold tabular-nums text-[#122E3E] transition-colors hover:border-[#0874BC] hover:bg-[#082839] hover:text-[#FFDB27]"
                >
                  {size.label}
                </button>
              ))}
            </>
          )}
        </div>
      </div>

      <SupportModal open={supportOpen} onOpenChange={setSupportOpen} />
    </section>
  );
}
