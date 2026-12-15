"use client";

import React from "react";
import { motion } from "framer-motion";
import { CalendarCheck2, RotateCcw, ShieldCheck, Truck } from "lucide-react";

const TRUST_ITEMS = [
  {
    title: "Prezzi Diretti & Pagamenti Sicuri",
    description:
      "Approvvigionamento diretto senza intermediari e checkout crittografato SSL 256-bit via Stripe (Carta, Apple Pay, Google Pay e Klarna).",
    icon: ShieldCheck,
    accentBg: "bg-[#0052FF]/10",
    accentText: "text-[#0052FF]",
    accentBorder: "border-t-[#0052FF]",
  },
  {
    title: "Logistica Tracciata 24/48h",
    description:
      "Spedizione espressa gratuita oltre €150 con tracking in tempo reale: ricevi le gomme a domicilio o direttamente in 1.200+ officine partner.",
    icon: Truck,
    accentBg: "bg-[#FF5A1F]/10",
    accentText: "text-[#FF5A1F]",
    accentBorder: "border-t-[#FF5A1F]",
  },
  {
    title: "DOT Fresco & Stoccaggio Certificato",
    description:
      "Solo pneumatici nuovi di fabbricazione recente (< 12 mesi), conservati in magazzini climatizzati secondo gli standard dei costruttori UE.",
    icon: CalendarCheck2,
    accentBg: "bg-[#10B981]/10",
    accentText: "text-[#10B981]",
    accentBorder: "border-t-[#10B981]",
  },
  {
    title: "Assistenza Tecnica & Reso 14gg",
    description:
      "Supporto diretto via WhatsApp ed email per scelta misura da libretto o preventivi flotte, garanzia 24 mesi e reso semplice su gomme non montate.",
    icon: RotateCcw,
    accentBg: "bg-[#0EA5E9]/10",
    accentText: "text-[#0EA5E9]",
    accentBorder: "border-t-[#0EA5E9]",
  },
];

export function TrustSection() {
  return (
    <section
      aria-labelledby="trust-heading"
      className="border-y border-[#E2E8F0] bg-white py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#0052FF]">
            Perché scegliere STORE 101
          </span>
          <h2
            id="trust-heading"
            className="mt-2 font-display font-extrabold uppercase tracking-[-0.02em] text-[#0F172A]"
            style={{ fontSize: "clamp(1.5rem, 2.6vw, 2.15rem)" }}
          >
            La solidità della distribuzione diretta, la rapidità dell&apos;e-commerce
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#475569] sm:text-base">
            Selezioniamo pneumatici dai migliori hub logistici europei per
            offrire a privati, officine e flotte prezzi competitivi tutto
            l&apos;anno, disponibilità verificata e consulenza specializzata.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className={`rounded-2xl border border-[#E2E8F0] border-t-4 ${item.accentBorder} bg-[#F8FAFC] p-6 transition-shadow hover:shadow-card-hover`}
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.accentBg} ${item.accentText}`}
                >
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-base font-extrabold text-[#0F172A]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
