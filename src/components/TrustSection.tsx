"use client";

import React from "react";
import { motion } from "framer-motion";
import { ChevronDown, MapPin, RotateCcw, ShieldCheck, Truck } from "lucide-react";

const TRUST_ITEMS = [
  {
    index: "01",
    title: "Spedizione Inclusa in Italia",
    description:
      "Consegna in 4–7 giorni lavorativi in tutta Italia tramite corriere espresso Bartolini o GLS. I prezzi indicati comprendono sempre IVA e spedizione.",
    icon: Truck,
    accentBg: "bg-[#082839]",
    accentText: "text-[#FFDB27]",
    accentBorder: "border-t-[#082839]",
  },
  {
    index: "02",
    title: "24/48h nel Lazio & Ritiro a Roma",
    description:
      "Gli articoli presenti nel nostro magazzino sono consegnati in 24/48 ore nel Lazio oppure ritirabili su appuntamento presso i due poli logistici di Roma (CAP 00133 e 00134).",
    icon: MapPin,
    accentBg: "bg-[#0874BC]/12",
    accentText: "text-[#0874BC]",
    accentBorder: "border-t-[#0874BC]",
  },
  {
    index: "03",
    title: "Pagamenti Protetti & Prezzi Chiari",
    description:
      "Acquisto online immediato con Carta di credito/debito, Apple Pay, Google Pay e Klarna tramite piattaforma crittografata Stripe, con riepilogo PFU trasparente.",
    icon: ShieldCheck,
    accentBg: "bg-[#1F8A6F]/12",
    accentText: "text-[#1F8A6F]",
    accentBorder: "border-t-[#1F8A6F]",
  },
  {
    index: "04",
    title: "Garanzia 24 Mesi & Recesso 14gg",
    description:
      "Tutti gli pneumatici nuovi godono della garanzia legale di conformità di 24 mesi e del diritto di recesso entro 14 giorni dalla consegna per i consumatori.",
    icon: RotateCcw,
    accentBg: "bg-[#FFDB27]/35",
    accentText: "text-[#051C2B]",
    accentBorder: "border-t-[#F3C93D]",
  },
];

const FAQ_ITEMS = [
  {
    q: "Come cerco velocemente la misura giusta per la mia auto?",
    a: "Controlla la sigla sul fianco della gomma attuale o sul libretto di circolazione (es. 205/55 R16) e scrivi solo i numeri (205 55 16) nel box di ricerca in alto: gli slash si inseriscono in automatico e vedrai subito gli pneumatici compatibili disponibili.",
  },
  {
    q: "Quali sono i tempi di consegna e come funziona il ritiro a Roma?",
    a: "Per gli pneumatici disponibili nel Magazzino Italia la consegna avviene in 4–7 giorni lavorativi in tutta Italia con corriere Bartolini o GLS (24/48 ore nel Lazio sugli articoli a magazzino pronto). Se preferisci, dopo la conferma dell'ordine puoi ritirare su appuntamento presso i nostri due magazzini logistici a Roma (CAP 00133 e 00134). Gli articoli su ordinazione / import hanno consegna in 5–15 giorni lavorativi.",
  },
  {
    q: "Posso far spedire le gomme direttamente dal mio gommista di fiducia?",
    a: "Sì: durante il checkout ti basta inserire come indirizzo di consegna il nome e l'indirizzo dell'officina o del tuo gommista di fiducia (avvisandolo dell'arrivo della spedizione) e invieremo lì il codice di tracciamento del corriere.",
  },
  {
    q: "Come funzionano il diritto di recesso di 14 giorni e la garanzia?",
    a: "Se acquisti come cliente privato (consumatore) hai 14 giorni dal ricevimento per esercitare il recesso scrivendo a info@pneustore101.eu, purché gli pneumatici siano integri, non montati su cerchio e non utilizzati. Ogni pneumatico nuovo è inoltre coperto da Garanzia Legale di 24 mesi.",
  },
];

export function TrustSection() {
  return (
    <section
      id="condizioni-consegna"
      aria-labelledby="trust-heading"
      className="border-y border-[#DCE3E6] bg-white py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#0874BC]">
            <span
              aria-hidden="true"
              className="inline-block h-1.5 w-1.5 bg-[#082839]"
            />
            <span>04 / CONSEGNA, RITIRO &amp; TUTELA DEL CLIENTE</span>
          </p>
          <h2
            id="trust-heading"
            className="mt-2 font-display font-extrabold uppercase tracking-tight text-[#082839]"
            style={{ fontSize: "clamp(1.85rem, 3.2vw, 2.65rem)" }}
          >
            L&apos;acquisto inizia dalla fiducia.
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#4E6472] sm:text-base">
            Condizioni chiare per chi acquista online: spedizione compresa nel
            prezzo, disponibilità verificata tra magazzino pronto e fornitura
            diretta, e persone reali a supporto di ogni ordine.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className={`rounded-xl border border-[#DCE3E6] border-t-4 ${item.accentBorder} bg-[#F3F5F4]/65 p-6 transition-shadow hover:bg-white hover:shadow-card-hover`}
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-lg ${item.accentBg} ${item.accentText}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs font-bold text-[#4E6472]/70">
                    {item.index}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-xl font-bold uppercase tracking-tight text-[#082839]">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#4E6472] sm:text-sm">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* FAQ Accordion ("Utile da sapere" — Direct Heritage from Store105.eu + PneumaticiStore.net) */}
        <div className="mt-14 grid grid-cols-1 gap-8 border-t border-[#DCE3E6] pt-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0874BC]">
              Domande Frequenti
            </p>
            <h3 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-tight text-[#082839]">
              Utile da sapere.
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4E6472]">
              Le risposte rapide su ricerca misura, spedizione gratuita con
              corriere, ritiro nei magazzini di Roma e garanzie per il
              consumatore.
            </p>
          </div>

          <div className="divide-y divide-[#DCE3E6] rounded-xl border border-[#DCE3E6] bg-[#F3F5F4]/40 lg:col-span-8">
            {FAQ_ITEMS.map((faq) => (
              <details key={faq.q} className="group p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-[#082839]">
                  <span className="text-sm sm:text-base">{faq.q}</span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-[#0874BC] transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-xs leading-relaxed text-[#4E6472] sm:text-sm">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
