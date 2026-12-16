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
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const setCategoryNav = useCallback((category: CategoryNavKey) => {
    setFilters((prev) => ({
      ...prev,
      category,
      season:
        category === "estivi" ||
        category === "invernali" ||
        category === "4-stagioni" ||
        category === "accessori"
          ? category
          : "all",
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const hasActiveFilters = useMemo(() => {
    return (
      filters.category !== "tutti" ||
      parseTireSize(filters.tireSize).digits.length > 0 ||
      filters.season !== "all" ||
      filters.brand !== "all" ||
      filters.search.trim().length > 0
    );
  }, [filters]);

  const filteredProducts = useMemo(() => {
    const query = filters.search.trim().toLowerCase().replace(/\s+/g, "");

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

      if (filters.season !== "all" && product.season !== filters.season) {
        return false;
      }
      if (!matchesTireSize(product, filters.tireSize)) {
        return false;
      }
      if (
        filters.brand !== "all" &&
        product.brand.toUpperCase() !== filters.brand.toUpperCase()
      ) {
        return false;
      }

      if (query.length > 0) {
        const diamDigits = (product.diameter ?? "").replace(/\D/g, "");
        const numericSize =
          product.width && product.aspectRatio && diamDigits
            ? `${product.width}${product.aspectRatio}${diamDigits}`
            : "";
        const slashSize =
          product.width && product.aspectRatio && diamDigits
            ? `${product.width}/${product.aspectRatio}/${diamDigits}`
            : "";

        const searchable = [
          product.sku,
          product.ean ?? "",
          product.brand,
          product.model,
          product.sizeLabel,
          product.sizeLabel.replace(/\//g, ""),
          product.loadSpeedIndex ?? "",
          numericSize,
          slashSize,
          product.seasonLabel,
          product.vehicleLabel,
          product.shortDescription,
        ]
          .join(" ")
          .toLowerCase()
          .replace(/\s+/g, "");

        if (!searchable.includes(query)) {
          return false;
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
