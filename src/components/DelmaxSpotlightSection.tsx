"use client";

import React, { useMemo, useState } from "react";
import { ArrowUpRight, Fuel, CloudRain, Volume2 } from "lucide-react";
import { useCatalogFilter } from "@/context/CatalogFilterContext";
import { SupportModal } from "@/components/SupportModal";
import { cn } from "@/lib/utils";

interface DelmaxModelProfile {
  index: string;
  name: string;
  categoryLabel: string;
  filterKey: "all" | "estivi" | "4-stagioni" | "van";
  description: string;
  fuel: string;
  wet: string;
  noise: string;
}

const DELMAX_PROFILES: DelmaxModelProfile[] = [
  {
    index: "01",
    name: "TOURING C3",
    categoryLabel: "ESTIVO / AUTO",
    filterKey: "estivi",
    description:
      "Equilibrio ideale per la guida di tutti i giorni, utilitarie e berline da viaggio.",
    fuel: "C/D",
    wet: "B",
    noise: "70 dB",
  },
  {
    index: "02",
    name: "FURIOUS C3",
    categoryLabel: "ESTIVO / SPORT UHP",
    filterKey: "estivi",
    description:
      "Profilo Ultra High Performance per auto sportive, precisione di sterzo e stabilità in curva.",
    fuel: "B/C",
    wet: "B/C",
    noise: "72 dB",
  },
  {
    index: "03",
    name: "X-WEATHER FLEX",
    categoryLabel: "4 STAGIONI / AUTO",
    filterKey: "4-stagioni",
    description:
      "Un unico pneumatico per tutto l'anno: tenuta sicura con pioggia, freddo e asfalto estivo.",
    fuel: "C/D",
    wet: "B/C",
    noise: "70–73 dB",
  },
  {
    index: "04",
    name: "X-WEATHER TREK",
    categoryLabel: "4 STAGIONI / VAN 8PR",
    filterKey: "van",
    description:
      "Quattro stagioni con carcassa rinforzata 8PR progettato per furgoni e trasporto leggero.",
    fuel: "C",
    wet: "B",
    noise: "71 dB",
  },
  {
    index: "05",
    name: "EXPRESSPRO C3",
    categoryLabel: "ESTIVO / FURGONI",
    filterKey: "van",
    description:
      "Struttura rinforzata ad alta resa chilometrica per carichi gravosi e lavoro quotidiano.",
    fuel: "C",
    wet: "C",
    noise: "71 dB",
  },
];

const FEATURED_BRANDS = [
  "DELMAX",
  "MICHELIN",
  "CONTINENTAL",
  "PIRELLI",
  "BRIDGESTONE",
  "GOODYEAR",
  "HANKOOK",
  "DUNLOP",
  "VREDESTEIN",
  "YOKOHAMA",
  "NEXEN",
  "FALKEN",
];

export function DelmaxSpotlightSection() {
  const { products, filters, setFilter } = useCatalogFilter();
  const [activeProfileFilter, setActiveProfileFilter] = useState<
    "all" | "estivi" | "4-stagioni" | "van"
  >("all");
  const [supportOpen, setSupportOpen] = useState(false);

  const displayedBrands = useMemo(() => {
    if (products.length === 0) {
      return FEATURED_BRANDS;
    }
    const unique = Array.from(
      new Set(products.map((p) => p.brand.trim().toUpperCase()).filter(Boolean))
    ).sort((a, b) => {
      if (a === "DELMAX") return -1;
      if (b === "DELMAX") return 1;
      return a.localeCompare(b, "it");
    });
    return unique.length > 0 ? unique : FEATURED_BRANDS;
  }, [products]);

  const visibleProfiles =
    activeProfileFilter === "all"
      ? DELMAX_PROFILES
      : DELMAX_PROFILES.filter((m) => m.filterKey === activeProfileFilter);

  const handleBrandClick = (brand: string) => {
    if (filters.brand.toUpperCase() === brand.toUpperCase()) {
      setFilter("brand", "all");
    } else {
      setFilter("brand", brand);
    }
    document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="delmax"
      aria-labelledby="delmax-heading"
      className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 sm:pt-16 lg:px-8"
    >
      {/* Clickable Multibrand Strip (Coherent with PneumaticiStore.net & Store105.eu) */}
      <div className="mb-10 rounded-xl border border-[#DCE3E6] bg-white px-4 py-3.5 shadow-card sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#4E6472]">
            Più marchi, un solo negozio:
          </span>
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {displayedBrands.map((brand) => {
              const isDelmax = brand === "DELMAX";
              const isSelected =
                filters.brand.toUpperCase() === brand.toUpperCase();
              return (
                <button
                  key={brand}
                  type="button"
                  onClick={() => handleBrandClick(brand)}
                  className={cn(
                    "rounded-md px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider transition-colors sm:text-sm",
                    isSelected
                      ? "bg-[#0874BC] text-white"
                      : isDelmax
                        ? "bg-[#082839] text-[#FFDB27] hover:bg-[#0874BC] hover:text-white"
                        : "bg-[#F3F5F4] text-[#122E3E] hover:bg-[#DCE3E6]/70"
                  )}
                >
                  {brand}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 02 / SCOPRI DELMAX — Dark Petrol Editorial Banner + 5 Models Collection */}
      <div className="overflow-hidden rounded-2xl border border-[#DCE3E6] bg-white shadow-card">
        <div
          className="grid grid-cols-1 gap-6 p-6 text-white sm:p-8 lg:grid-cols-12 lg:items-center lg:p-10"
          style={{
            background:
              "linear-gradient(125deg, #051C2B 0%, #082839 62%, #104A69 100%)",
          }}
        >
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#C2D0D7]">
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 bg-[#FFDB27]"
              />
              <span>02 / IL NOSTRO MARCHIO IN PRIMO PIANO</span>
            </p>
            <div className="mt-3 flex flex-wrap items-baseline gap-3">
              <h2
                id="delmax-heading"
                className="font-display font-extrabold uppercase leading-none tracking-tight text-white"
                style={{ fontSize: "clamp(2rem, 4vw, 3.1rem)" }}
              >
                DELMAX:{" "}
                <span className="text-[#FFDB27]">
                  Più possibilità. Per ogni chilometro.
                </span>
              </h2>
            </div>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#BDCCD4] sm:text-base">
              Gamma del gruppo Best Choice selezionata per chi cerca il miglior
              equilibrio tra sicurezza quotidiana, tenuta sul bagnato e prezzo
              accessibile su auto, SUV e furgoni. Articoli a magazzino con{" "}
              <strong className="text-white">
                consegna rapida 24/48h nel Lazio
              </strong>
              , spedizione inclusa in tutta Italia o ritiro a Roma.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
            <button
              type="button"
              onClick={() => handleBrandClick("DELMAX")}
              className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-lg bg-[#FFDB27] px-5 text-xs font-extrabold uppercase tracking-wider text-[#051C2B] transition-colors hover:bg-[#FFE765] sm:text-sm"
            >
              <span>Vedi disponibili DELMAX</span>
              <ArrowUpRight className="h-4 w-4 stroke-[2.5]" />
            </button>
            <button
              type="button"
              onClick={() => setSupportOpen(true)}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/5 px-4 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-[#FFDB27] hover:text-[#FFDB27] sm:text-sm"
            >
              <span>Chiedi la tua misura</span>
            </button>
          </div>
        </div>

        {/* 5 Signature DELMAX Profiles Bar (Direct evolution of Store105 Range Section) */}
        <div className="border-t border-[#DCE3E6] bg-[#F3F5F4]/60 p-5 sm:p-7">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-display text-xl font-bold uppercase tracking-wide text-[#082839]">
                Il profilo giusto per la tua guida
              </h3>
              <p className="text-xs text-[#4E6472]">
                I principali disegni battistrada DELMAX per autovetture, guida
                sportiva, 4 stagioni e trasporto leggero
              </p>
            </div>

            <div
              className="flex flex-wrap gap-1.5"
              role="group"
              aria-label="Filtra profili DELMAX"
            >
              {(
                [
                  { key: "all", label: "Tutti i profili" },
                  { key: "estivi", label: "Estivi" },
                  { key: "4-stagioni", label: "Quattro Stagioni" },
                  { key: "van", label: "Furgoni & Van" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveProfileFilter(tab.key)}
                  className={cn(
                    "min-h-[36px] rounded-md border px-3 text-xs font-bold transition-colors",
                    activeProfileFilter === tab.key
                      ? "border-[#082839] bg-[#082839] text-white"
                      : "border-[#DCE3E6] bg-white text-[#4E6472] hover:border-[#082839] hover:text-[#082839]"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
            {visibleProfiles.map((profile) => (
              <article
                key={profile.name}
                className="group relative flex flex-col justify-between rounded-xl border border-[#DCE3E6] bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-[#0874BC] hover:shadow-card-hover"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold text-[#0874BC]">
                      {profile.categoryLabel}
                    </span>
                    <span className="font-mono text-xs font-bold text-[#4E6472]/60">
                      {profile.index}
                    </span>
                  </div>
                  <h4 className="mt-1.5 font-display text-xl font-extrabold uppercase tracking-tight text-[#082839]">
                    {profile.name}
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4E6472]">
                    {profile.description}
                  </p>
                </div>

                <div className="mt-4 border-t border-[#DCE3E6] pt-3">
                  <div className="flex items-center justify-between font-mono text-[11px] font-semibold text-[#122E3E]">
                    <span
                      className="inline-flex items-center gap-1"
                      title="Resistenza al rotolamento"
                    >
                      <Fuel className="h-3 w-3 text-[#4E6472]" />
                      {profile.fuel}
                    </span>
                    <span
                      className="inline-flex items-center gap-1"
                      title="Aderenza sul bagnato"
                    >
                      <CloudRain className="h-3 w-3 text-[#0874BC]" />
                      {profile.wet}
                    </span>
                    <span
                      className="inline-flex items-center gap-1"
                      title="Rumorosità esterna"
                    >
                      <Volume2 className="h-3 w-3 text-[#4E6472]" />
                      {profile.noise}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      <SupportModal open={supportOpen} onOpenChange={setSupportOpen} />
    </section>
  );
}
