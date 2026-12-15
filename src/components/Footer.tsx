"use client";

import React from "react";
import Link from "next/link";
import { Cookie, Lock, Mail, MapPin, Phone, Warehouse } from "lucide-react";
import { useConsent } from "@/context/ConsentContext";

const PAYMENT_BADGES = [
  "VISA",
  "Mastercard",
  "AMEX",
  "Apple Pay",
  "Google Pay",
  "Klarna",
];

export function Footer() {
  const { openPreferences } = useConsent();

  return (
    <footer className="border-t border-white/10 bg-[#051C2B] text-[#BDCCD4]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand & Real Company Details (PNEUSTORE 101 SRLS) */}
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5"
              aria-label="STORE 101 Home"
            >
              <span
                aria-hidden="true"
                className="inline-block h-8 w-1.5 -skew-x-[14deg] bg-[#FFDB27]"
              />
              <div className="flex flex-col">
                <span className="font-display text-3xl font-extrabold uppercase leading-[0.9] tracking-tight text-white">
                  STORE<span className="ml-0.5 text-[#FFDB27]">101</span>
                </span>
                <span className="mt-1 text-[9px] font-bold uppercase tracking-[0.24em] text-[#A2B9C6]">
                  Pneumatici Online
                </span>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-[#A2B9C6]">
              Vendita online di pneumatici per autovetture, SUV 4&times;4 e
              veicoli commerciali leggeri. Gamma{" "}
              <strong className="text-white">DELMAX</strong> e grandi marchi
              internazionali con spedizione inclusa in tutta Italia.
            </p>
            <address className="space-y-1.5 not-italic text-xs text-[#A2B9C6]">
              <p className="font-bold text-white">PNEUSTORE 101 SRLS</p>
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FFDB27]" />
                <span>Via Colle Carnarolo snc, 00039 Zagarolo (RM)</span>
              </p>
              <p>P.IVA 18267571000 &bull; REA RM-1773094</p>
              <p>Capitale sociale € 4.500,00</p>
            </address>
          </div>

          {/* Categorie */}
          <div>
            <h3 className="font-display text-base font-bold uppercase tracking-wider text-white">
              Gamma Pneumatici
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/#delmax" className="font-semibold text-[#FFDB27] hover:underline">
                  Pneumatici DELMAX
                </Link>
              </li>
              <li>
                <Link href="/#catalogo" className="hover:text-white">
                  Pneumatici Estivi Auto &amp; UHP
                </Link>
              </li>
              <li>
                <Link href="/#catalogo" className="hover:text-white">
                  Pneumatici Invernali 3PMSF
                </Link>
              </li>
              <li>
                <Link href="/#catalogo" className="hover:text-white">
                  Pneumatici Quattro Stagioni
                </Link>
              </li>
              <li>
                <Link href="/#catalogo" className="hover:text-white">
                  SUV, 4&times;4 &amp; Furgoni (8PR)
                </Link>
              </li>
            </ul>
          </div>

          {/* Assistenza, Contatti & Ritiro Roma */}
          <div>
            <h3 className="font-display text-base font-bold uppercase tracking-wider text-white">
              Assistenza &amp; Ritiro
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#FFDB27]" aria-hidden="true" />
                <a
                  href="mailto:info@pneustore101.eu"
                  className="font-semibold text-white hover:text-[#FFDB27]"
                >
                  info@pneustore101.eu
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#FFDB27]" aria-hidden="true" />
                <a
                  href="https://wa.me/393522172933"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  Tel. / WhatsApp: +39 352 217 2933
                </a>
              </li>
              <li className="flex items-start gap-2.5 text-xs leading-relaxed text-[#A2B9C6]">
                <Warehouse
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#0874BC]"
                  aria-hidden="true"
                />
                <span>
                  Ritiro su appuntamento presso due magazzini logistici a{" "}
                  <strong className="text-white">
                    Roma (CAP 00133 e 00134)
                  </strong>
                  .
                </span>
              </li>
            </ul>
          </div>

          {/* Area Legale & GDPR */}
          <div>
            <h3 className="font-display text-base font-bold uppercase tracking-wider text-white">
              Condizioni &amp; Privacy
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/termini-e-condizioni" className="hover:text-white">
                  Condizioni di Vendita, Consegna &amp; Recesso
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-white">
                  Informativa Privacy (GDPR)
                </Link>
              </li>
              <li>
                <Link href="/cookie-policy" className="hover:text-white">
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="text-xs font-semibold text-[#A2B9C6] hover:text-white"
                >
                  Area Riservata Gestionale / CRM
                </Link>
              </li>
              <li className="pt-1">
                <button
                  type="button"
                  onClick={openPreferences}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/20 bg-white/5 px-3.5 text-xs font-bold text-white transition-colors hover:border-[#FFDB27] hover:text-[#FFDB27]"
                >
                  <Cookie className="h-4 w-4 text-[#FFDB27]" aria-hidden="true" />
                  Gestisci preferenze cookie
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Payment Circuit Badges */}
        <div className="mt-12 flex flex-col items-start justify-between gap-5 border-t border-white/10 pt-8 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A2B9C6]">
              <Lock className="h-3.5 w-3.5 text-[#FFDB27]" aria-hidden="true" />
              Pagamenti protetti SSL / <strong className="text-white">Stripe</strong>:
            </span>
            {PAYMENT_BADGES.map((badge) => (
              <span
                key={badge}
                className="rounded border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-bold tracking-wide text-white"
              >
                {badge}
              </span>
            ))}
          </div>

          <p className="text-xs text-[#A2B9C6]">
            &copy; {new Date().getFullYear()} PNEUSTORE 101 SRLS &bull; STORE
            101 &bull; Prezzi IVA e spedizione incluse.
          </p>
        </div>
      </div>
    </footer>
  );
}
