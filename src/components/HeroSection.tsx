"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight, CheckCircle2, MapPin } from "lucide-react";

export function HeroSection() {
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const tireY = useTransform(scrollYProgress, [0, 1], [0, 36]);
  const tireScale = useTransform(scrollYProgress, [0, 1], [1, 1.04]);

  const scrollTo = (id: string, focusId?: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    if (focusId) {
      window.setTimeout(() => {
        document.getElementById(focusId)?.focus({ preventScroll: true });
      }, 350);
    }
  };

  return (
    <section
      ref={heroRef}
      className="relative overflow-hidden bg-[#051C2B] pb-20 pt-10 text-white sm:pb-28 sm:pt-14 lg:pb-32 lg:pt-16"
    >
      {/* Store105 Deep Petrol Radial Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 76% 48%, rgba(16, 74, 105, 0.92) 0%, rgba(8, 40, 57, 0.35) 52%, rgba(5, 28, 43, 1) 100%)",
        }}
      />

      {/* Store105 80px Architectural Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Left Editorial Column */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="lg:col-span-6"
        >
          <p className="inline-flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.2em] text-[#C2D0D7]">
            <span
              aria-hidden="true"
              className="inline-block h-1.5 w-1.5 bg-[#FFDB27]"
            />
            <span>STORE 101 &middot; PNEUMATICI ONLINE</span>
          </p>

          <h1
            className="mt-5 font-display font-bold uppercase leading-[0.98] tracking-[-0.02em] text-white"
            style={{ fontSize: "clamp(2.85rem, 6vw, 5.1rem)" }}
          >
            La gomma giusta.
            <br />
            <span className="text-[#FFDB27]">Pronta per la tua strada.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#BDCCD4] sm:text-lg">
            Acquista online pneumatici per la tua auto, SUV 4&times;4 o furgone
            con prezzi chiari IVA inclusa. Dalla gamma{" "}
            <strong className="font-semibold text-white">DELMAX</strong> in
            pronta consegna ai grandi marchi internazionali, spediti a casa tua
            o ritirabili a Roma.
          </p>

          <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => scrollTo("configuratore-misure", "tire-size-input")}
              className="inline-flex min-h-[52px] items-center justify-between gap-5 rounded-lg bg-[#FFDB27] px-6 text-sm font-bold uppercase tracking-wider text-[#051C2B] shadow-lg transition-all hover:-translate-y-0.5 hover:bg-[#FFE765] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>Cerca per Misura</span>
              <ArrowUpRight className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => scrollTo("delmax")}
              className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-lg border border-white/20 bg-white/5 px-6 text-sm font-semibold text-white transition-colors hover:border-[#FFDB27]/60 hover:text-[#FFDB27] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <span>Scopri la gamma DELMAX</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-medium text-[#BDCCD4] sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#FFDB27]" aria-hidden="true" />
              Spedizione inclusa in tutta Italia (BRT / GLS)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#FFDB27]" aria-hidden="true" />
              Consegna 24/48h nel Lazio &amp; ritiro a Roma
            </span>
          </div>
        </motion.div>

        {/* Right Visual Column with Concentric Orbits + 101 Watermark */}
        <div className="relative lg:col-span-6">
          {/* Concentric Orbits & Watermark (Direct Heritage from Store 105) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#6F9EBA]/20 sm:h-[520px] sm:w-[520px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[330px] w-[330px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#6F9EBA]/15 sm:h-[410px] sm:w-[410px]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-3 -top-10 select-none font-display text-[130px] font-extrabold leading-none text-white/[0.04] sm:text-[180px]"
          >
            101
          </span>

          <motion.div
            style={{ y: tireY, scale: tireScale }}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="relative mx-auto max-w-xl will-change-transform lg:max-w-none"
          >
            <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#082839]/90 shadow-2xl">
              <div className="relative aspect-[16/10] w-full">
                <Image
                  src="/images/hero-tire.jpg"
                  alt="Pneumatici auto, SUV e furgoni — STORE 101"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#051C2B]/90 via-[#051C2B]/20 to-transparent"
                />
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
                  <div>
                    <span className="inline-block rounded bg-[#FFDB27] px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-wider text-[#051C2B]">
                      DELMAX &amp; MULTIMARCA
                    </span>
                    <p className="mt-1 font-display text-lg font-bold uppercase tracking-wide text-white">
                      Precisione in ogni dettaglio
                    </p>
                  </div>
                  <span className="font-mono text-[11px] font-semibold tracking-widest text-[#BDCCD4]">
                    01 &mdash; STORE 101
                  </span>
                </div>
              </div>

              {/* Truthful B2C Service Telemetry Strip */}
              <div className="grid grid-cols-3 divide-x divide-white/10 border-t border-white/10 bg-[#051C2B]/95 px-3 py-3 text-center">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A2B9C6] sm:text-[11px]">
                    Corriere Italia
                  </p>
                  <p className="mt-0.5 font-display text-base font-bold uppercase tracking-wide text-white sm:text-lg">
                    4–7 gg lav.
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A2B9C6] sm:text-[11px]">
                    Lazio &amp; Roma
                  </p>
                  <p className="mt-0.5 font-display text-base font-bold uppercase tracking-wide text-[#FFDB27] sm:text-lg">
                    24/48 ore
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A2B9C6] sm:text-[11px]">
                    Prezzi Chiari
                  </p>
                  <p className="mt-0.5 font-display text-base font-bold uppercase tracking-wide text-white sm:text-lg">
                    IVA &amp; Sped. Incl.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Vehicle Direction Strip (Coherent with Store105 .hero-bottom) */}
      <div className="relative mx-auto mt-10 hidden max-w-7xl items-center justify-between border-t border-white/10 px-4 pt-5 text-xs uppercase tracking-[0.16em] text-[#A2B9C6] sm:flex sm:px-6 lg:px-8">
        <span className="font-semibold text-white/80">
          Pneumatici per ogni tua guida
        </span>
        <div className="flex items-center gap-6 font-medium">
          <span>Autovetture</span>
          <span>SUV / 4&times;4</span>
          <span>Quattro Stagioni &amp; Invernali</span>
          <span>Furgoni &amp; Van</span>
        </div>
      </div>
    </section>
  );
}
