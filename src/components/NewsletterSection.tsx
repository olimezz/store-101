"use client";

import React, { useState } from "react";
import { ArrowUpRight, Mail, MessageCircle, Phone } from "lucide-react";
import { SupportModal } from "@/components/SupportModal";

export function NewsletterSection() {
  const [supportOpen, setSupportOpen] = useState(false);

  return (
    <section
      aria-labelledby="assistenza-heading"
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
    >
      <div
        className="relative overflow-hidden rounded-2xl border border-[#DCE3E6] p-7 text-white shadow-2xl sm:p-10 lg:p-12"
        style={{
          background:
            "linear-gradient(125deg, #051C2B 0%, #082839 60%, #104A69 100%)",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-[#FFDB27]/15 blur-3xl"
        />

        <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#C2D0D7]">
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 bg-[#FFDB27]"
              />
              <span>05 / TROVIAMO IL MODELLO GIUSTO</span>
            </p>
            <h2
              id="assistenza-heading"
              className="mt-3 font-display font-extrabold uppercase leading-none tracking-tight text-white"
              style={{ fontSize: "clamp(1.9rem, 3.6vw, 2.9rem)" }}
            >
              Serve aiuto nella scelta o cerchi una misura specifica?
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#BDCCD4] sm:text-base">
              Inviaci la misura riportata sul libretto, il modello della tua
              auto e l&apos;utilizzo abituale (città, autostrada o quattro
              stagioni): verifichiamo compatibilità, disponibilità tra{" "}
              <strong className="text-white">DELMAX</strong> e marchi
              internazionali e tempi di consegna.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-5">
            <button
              type="button"
              onClick={() => setSupportOpen(true)}
              className="inline-flex min-h-[50px] w-full items-center justify-between rounded-lg bg-[#FFDB27] px-6 text-sm font-extrabold uppercase tracking-wider text-[#051C2B] transition-colors hover:bg-[#FFE765]"
            >
              <span>Richiedi consiglio o disponibilità</span>
              <ArrowUpRight className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            </button>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <a
                href="https://wa.me/393522172933"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/5 px-4 text-xs font-bold text-white transition-colors hover:border-[#FFDB27] hover:text-[#FFDB27]"
              >
                <MessageCircle className="h-4 w-4 text-[#FFDB27]" aria-hidden="true" />
                <span>WhatsApp +39 352 217 2933</span>
              </a>
              <a
                href="mailto:info@pneustore101.eu"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/5 px-4 text-xs font-bold text-white transition-colors hover:border-[#FFDB27] hover:text-[#FFDB27]"
              >
                <Mail className="h-4 w-4 text-[#FFDB27]" aria-hidden="true" />
                <span>info@pneustore101.eu</span>
              </a>
            </div>

            <p className="flex items-center gap-1.5 text-[11px] text-[#A2B9C6]">
              <Phone className="h-3.5 w-3.5 shrink-0 text-[#FFDB27]" aria-hidden="true" />
              <span>
                Assistenza telefonica e WhatsApp attiva &bull; Ritiro su
                appuntamento anche a Roma (CAP 00133 / 00134)
              </span>
            </p>
          </div>
        </div>
      </div>

      <SupportModal open={supportOpen} onOpenChange={setSupportOpen} />
    </section>
  );
}
