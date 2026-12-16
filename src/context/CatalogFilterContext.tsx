"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { PRODUCTS, type Product } from "@/data/products";
import { matchesTireSize, parseTireSize } from "@/lib/tire-size";

export type CategoryNavKey =
  | "tutti"
  | "estivi"
  | "invernali"
  | "4-stagioni"
  | "auto"
  | "suv-furgo"
  | "accessori";

export type SortOption =
  | "featured"
  | "price-asc"
  | "price-desc"
  | "brand-asc"
  | "rating";

export interface CatalogFilters {
  category: CategoryNavKey;
  tireSize: string;
  season: string;
  brand: string;
  search: string;
  sort: SortOption;
}

const ALL_FILTER_VALUES = new Set([
  "",
  "all",
  "tutti",
  "tutte",
  "tutte le marche",
  "tutte le stagioni",
]);

export function isAllFilterValue(value: string | null | undefined): boolean {
  return ALL_FILTER_VALUES.has(String(value ?? "").trim().toLowerCase());
}

const DEFAULT_FILTERS: CatalogFilters = {
  category: "tutti",
  tireSize: "",
  season: "all",
  brand: "all",
  search: "",
  sort: "featured",
};

interface CatalogFilterContextValue {
  products: Product[];
  refreshProducts: () => Promise<void>;
  filters: CatalogFilters;
  filteredProducts: Product[];
  hasActiveFilters: boolean;
  setFilter: <K extends keyof CatalogFilters>(
    key: K,
    value: CatalogFilters[K]
  ) => void;
  setCategoryNav: (category: CategoryNavKey) => void;
  resetFilters: () => void;
}

const CatalogFilterContext = createContext<CatalogFilterContextValue | null>(
  null
);

export function CatalogFilterProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [filters, setFilters] = useState<CatalogFilters>(DEFAULT_FILTERS);

  const refreshProducts = useCallback(async () => {
    try {
      const res = await fetch("/api/products", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { products?: Product[] };
      if (Array.isArray(data.products)) {
        setProducts(data.products);
      }
    } catch {
      // Mantiene il fallback statico in caso di offline
    }
  }, []);

  useEffect(() => {
    void refreshProducts();
  }, [refreshProducts]);

  const setFilter = useCallback(
    <K extends keyof CatalogFilters>(key: K, value: CatalogFilters[K]) => {
      setFilters((prev) => {
        if (key === "brand" && typeof value === "string") {
          const normalized = isAllFilterValue(value) ? "all" : value.trim();
          return { ...prev, brand: normalized };
        }
        if (key === "season" && typeof value === "string") {
          const normalized = isAllFilterValue(value) ? "all" : value.trim();
          const prevWasSeasonCategory =
            prev.category === "estivi" ||
            prev.category === "invernali" ||
            prev.category === "4-stagioni" ||
            prev.category === "accessori";
          return {
            ...prev,
            season: normalized,
            category: prevWasSeasonCategory ? "tutti" : prev.category,
          };
        }
        return { ...prev, [key]: value };
      });
    },
    []
  );

  const setCategoryNav = useCallback((category: CategoryNavKey) => {
    setFilters((prev) => {
      const prevWasSeasonCategory =
        prev.category === "estivi" ||
        prev.category === "invernali" ||
        prev.category === "4-stagioni" ||
        prev.category === "accessori";

      if (
        category === "estivi" ||
        category === "invernali" ||
        category === "4-stagioni" ||
        category === "accessori"
      ) {
        return {
          ...prev,
          category,
          season: category,
        };
      }

      return {
        ...prev,
        category,
        season: prevWasSeasonCategory ? "all" : prev.season,
      };
    });
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const hasActiveFilters = useMemo(() => {
    return (
      filters.category !== "tutti" ||
      parseTireSize(filters.tireSize).digits.length > 0 ||
      !isAllFilterValue(filters.season) ||
      !isAllFilterValue(filters.brand) ||
      filters.search.trim().length > 0
    );
  }, [filters]);

  const filteredProducts = useMemo(() => {
    const rawSearchTokens = filters.search
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length > 0 && !ALL_FILTER_VALUES.has(t));
    const compactSearchQuery = rawSearchTokens.join("");
    const searchDigits = filters.search.replace(/\D/g, "");

    const activeSeason = isAllFilterValue(filters.season)
      ? "all"
      : filters.season;
    const activeBrand = isAllFilterValue(filters.brand)
      ? "all"
      : filters.brand.trim().toUpperCase();

    const matched = products.filter((product) => {
      if (filters.category === "auto" && product.vehicle !== "auto") {
        return false;
      }
      if (filters.category === "suv-furgo" && product.vehicle !== "suv-furgo") {
        return false;
      }
      if (filters.category === "accessori" && product.season !== "accessori") {
        return false;
      }
      if (
        (filters.category === "estivi" ||
          filters.category === "invernali" ||
          filters.category === "4-stagioni") &&
        product.season !== filters.category
      ) {
        return false;
      }

      if (activeSeason !== "all" && product.season !== activeSeason) {
        return false;
      }
      if (!matchesTireSize(product, filters.tireSize)) {
        return false;
      }
      if (
        activeBrand !== "all" &&
        product.brand.trim().toUpperCase() !== activeBrand
      ) {
        return false;
      }

      if (rawSearchTokens.length > 0) {
        const diamDigits = (product.diameter ?? "").replace(/\D/g, "");
        const numericSize =
          product.width && product.aspectRatio && diamDigits
            ? `${product.width}${product.aspectRatio}${diamDigits}`
            : "";
        const slashSize =
          product.width && product.aspectRatio && diamDigits
            ? `${product.width}/${product.aspectRatio}/${diamDigits}`
            : "";
        const dashSize =
          product.width && product.aspectRatio && diamDigits
            ? `${product.width}-${product.aspectRatio}-${diamDigits}`
            : "";

        const searchableWithSpaces = [
          product.sku,
          product.ean ?? "",
          product.brand,
          product.model,
          product.sizeLabel,
          product.sizeLabel.replace(/\//g, ""),
          product.loadSpeedIndex ?? "",
          numericSize,
          slashSize,
          dashSize,
          product.seasonLabel,
          product.vehicleLabel,
          product.shortDescription,
        ]
          .join(" ")
          .toLowerCase();

        const searchableCompact = searchableWithSpaces.replace(/\s+/g, "");

        const isPureSizeQuery =
          searchDigits.length >= 5 &&
          searchDigits === filters.search.replace(/[\s/\-rR]/g, "");

        if (isPureSizeQuery) {
          if (!matchesTireSize(product, searchDigits)) {
            return false;
          }
        } else {
          const matchesCompact =
            compactSearchQuery.length > 0 &&
            searchableCompact.includes(compactSearchQuery);
          const matchesAllTokens = rawSearchTokens.every((token) => {
            const cleanToken = token.replace(/[^a-z0-9/.-]/g, "");
            if (!cleanToken) return true;
            const tokenDigits = cleanToken.replace(/\D/g, "");
            return (
              searchableWithSpaces.includes(cleanToken) ||
              searchableCompact.includes(cleanToken.replace(/[/\-]/g, "")) ||
              (tokenDigits.length >= 5 && numericSize.startsWith(tokenDigits))
            );
          });

          if (!matchesCompact && !matchesAllTokens) {
            return false;
          }
        }
      }

      return true;
    });

    const availabilityPriority = (p: Product): number => {
      const isDelmax = p.brand.toUpperCase() === "DELMAX";
      if (isDelmax && p.stockItalia > 0) return 0;
      if (isDelmax) return 1;
      if (p.stockItalia > 0) return 2;
      return 3;
    };

    const sorted = [...matched];
    switch (filters.sort) {
      case "price-asc":
        sorted.sort(
          (a, b) =>
            availabilityPriority(a) - availabilityPriority(b) ||
            a.priceEur - b.priceEur
        );
        break;
      case "price-desc":
        sorted.sort(
          (a, b) =>
            availabilityPriority(a) - availabilityPriority(b) ||
            b.priceEur - a.priceEur
        );
        break;
      case "brand-asc":
        sorted.sort((a, b) =>
          a.brand.localeCompare(b.brand, "it") || a.priceEur - b.priceEur
        );
        break;
      case "rating":
        sorted.sort(
          (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount
        );
        break;
      case "featured":
      default:
        sorted.sort(
          (a, b) =>
            availabilityPriority(a) - availabilityPriority(b) ||
            Number(a.badgeNumber || 999) - Number(b.badgeNumber || 999)
        );
        break;
    }

    return sorted;
  }, [filters, products]);

  const value = useMemo<CatalogFilterContextValue>(
    () => ({
      products,
      refreshProducts,
      filters,
      filteredProducts,
      hasActiveFilters,
      setFilter,
      setCategoryNav,
      resetFilters,
    }),
    [
      products,
      refreshProducts,
      filters,
      filteredProducts,
      hasActiveFilters,
      setFilter,
      setCategoryNav,
      resetFilters,
    ]
  );

  return (
    <CatalogFilterContext.Provider value={value}>
      {children}
    </CatalogFilterContext.Provider>
  );
}

export function useCatalogFilter(): CatalogFilterContextValue {
  const ctx = useContext(CatalogFilterContext);
  if (!ctx) {
    throw new Error(
      "useCatalogFilter deve essere usato dentro CatalogFilterProvider"
    );
  }
  return ctx;
}
