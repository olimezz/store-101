import React from "react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Condizioni di Vendita, Consegna e Recesso",
  description:
    "Condizioni generali di vendita STORE 101 (Pneustore 101 Srls): spedizione inclusa in Italia, ritiro a Roma, contributo PFU, recesso 14 giorni per i consumatori e garanzia legale 24 mesi.",
};

export default function TerminiCondizioniPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="rounded-2xl border border-[#DCE3E6] bg-white p-6 shadow-card sm:p-10">
        <p className="text-xs font-extrabold uppercase tracking-widest text-[#0874BC]">
          Codice del Consumo (D.Lgs. 206/2005) &bull; D.M. 182/2019
        </p>
        <h1
          className="mt-2 font-display font-extrabold uppercase tracking-tight text-[#082839]"
          style={{ fontSize: "clamp(1.85rem, 3.6vw, 2.75rem)" }}
        >
          Condizioni di Vendita, Consegna e Recesso
        </h1>
        <p className="mt-2 text-sm text-[#4E6472]">
          Venditore:{" "}
          <strong className="text-[#082839]">PNEUSTORE 101 SRLS</strong> &bull;
          Via Colle Carnarolo snc, 00039 Zagarolo (RM) &bull; P.IVA 18267571000
          &bull; REA RM-1773094 &bull; Cap. soc. € 4.500,00
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#4E6472]">
          <section>
            <h2 className="font-display text-xl font-bold uppercase text-[#082839]">
              1. Prezzi, IVA e Spedizione Inclusa
            </h2>
            <p className="mt-2">
              Tutti i prezzi esposti su STORE 101 sono espressi in Euro (€),{" "}
              <strong>comprensivi di IVA al 22% e di spedizione</strong> in
              tutta Italia. L&apos;evasione dell&apos;ordine è subordinata
              all&apos;accettazione espressa delle presenti condizioni prima del
              pagamento e alla ricezione del pagamento stesso.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold uppercase text-[#082839]">
              2. Contributo Ambientale PFU (Obbligatorio per Legge)
            </h2>
            <p className="mt-2">
              In ottemperanza all&apos;art. 228 del D.Lgs. 152/2006 e al{" "}
              <strong>D.M. 182/2019</strong>, su ogni pneumatico nuovo venduto
              nel territorio italiano si applica il{" "}
              <strong>Contributo Ambientale PFU</strong> (Pneumatici Fuori Uso)
              pari a <strong>€3,50 IVA inclusa per singolo pneumatico</strong>,
              indicato in modo chiaro e separato nel carrello, nella sessione di
              checkout e nei documenti fiscali.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold uppercase text-[#082839]">
              3. Consegna in Italia e Ritiro nei Magazzini di Roma
            </h2>
            <p className="mt-2">
              Le consegne sono effettuate in Italia tramite corriere espresso
              tracciato (Bartolini o GLS) presso l&apos;indirizzo indicato dal
              cliente (domicilio o proprio gommista di fiducia):
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong>Articoli disponibili nel Magazzino Italia:</strong>{" "}
                consegna standard in <strong>4–7 giorni lavorativi</strong>{" "}
                dalla conferma dell&apos;ordine (consegna rapida in{" "}
                <strong>24/48 ore nel Lazio</strong> sugli articoli a magazzino
                pronto).
              </li>
              <li>
                <strong>Ritiro di persona a Roma:</strong> per gli articoli
                disponibili a magazzino è possibile richiedere il ritiro su
                appuntamento presso i due magazzini di logistica a{" "}
                <strong>Roma (CAP 00133 e 00134)</strong>, dopo la conferma
                dell&apos;ordine.
              </li>
              <li>
                <strong>Articoli su ordinazione / Import:</strong> consegna in{" "}
                <strong>5–15 giorni lavorativi</strong> (con possibilità di
                scegliere nel carrello tra spedizione separata o unica
                consolidata in caso di ordine misto).
              </li>
            </ul>
            <p className="mt-2">
              Alla consegna si raccomanda di verificare l&apos;integrità
              dell&apos;imballo segnalando tempestivamente al corriere e a{" "}
              <strong>info@pneustore101.eu</strong> eventuali anomalie.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold uppercase text-[#082839]">
              4. Modalità di Pagamento
            </h2>
            <p className="mt-2">
              I pagamenti online avvengono in sicurezza tramite piattaforma
              certificata <strong>Stripe</strong> (Carta di Credito e Debito
              Visa, Mastercard, American Express, Apple Pay, Google Pay e
              Klarna). L&apos;importo viene ricalcolato e verificato lato server
              e l&apos;ordine risulta confermato alla ricezione del pagamento.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold uppercase text-[#082839]">
              5. Diritto di Recesso per i Consumatori (14 Giorni)
            </h2>
            <p className="mt-2">
              Ai sensi degli artt. 52 e seguenti del Codice del Consumo (D.Lgs.
              206/2005), il cliente che acquista in qualità di{" "}
              <strong>consumatore</strong> può recedere senza indicare il motivo
              entro <strong>14 giorni solari dal ricevimento</strong> degli
              pneumatici, inviando comunicazione esplicita all&apos;email{" "}
              <strong>info@pneustore101.eu</strong>. Gli pneumatici devono essere
              restituiti <strong>integri, non montati su cerchio e non usati</strong>{" "}
              entro 14 giorni dalla comunicazione, con spese di restituzione a
              carico del consumatore. Il rimborso viene effettuato entro 14
              giorni sullo stesso mezzo di pagamento utilizzato (e può essere
              sospeso fino al rientro dei beni). Il diritto di recesso non si
              applica agli acquisti effettuati da professionisti con Partita IVA.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold uppercase text-[#082839]">
              6. Garanzia Legale di Conformità (24 Mesi) e Assistenza
            </h2>
            <p className="mt-2">
              Tutti gli pneumatici nuovi venduti su STORE 101 sono coperti dalla{" "}
              <strong>Garanzia Legale di Conformità di 24 mesi</strong> (artt.
              128 e seguenti del Codice del Consumo). Eventuali difetti di
              conformità vanno segnalati scrivendo a{" "}
              <strong>info@pneustore101.eu</strong> (o contattando il{" "}
              <strong>+39 352 217 2933</strong>) indicando numero d&apos;ordine
              e documentazione fotografica. Per i consumatori il foro competente
              è quello di residenza o domicilio del consumatore.
            </p>
          </section>
        </div>

        <div className="mt-8 flex flex-wrap gap-3 border-t border-[#DCE3E6] pt-6">
          <Link
            href="/privacy-policy"
            className="inline-flex min-h-[44px] items-center rounded-lg border border-[#DCE3E6] px-4 text-sm font-bold text-[#082839] hover:bg-[#F3F5F4]"
          >
            Informativa Privacy
          </Link>
          <Link
            href="/cookie-policy"
            className="inline-flex min-h-[44px] items-center rounded-lg border border-[#DCE3E6] px-4 text-sm font-bold text-[#082839] hover:bg-[#F3F5F4]"
          >
            Cookie Policy
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-lg bg-[#082839] px-5 text-sm font-bold text-white hover:bg-[#0874BC]"
          >
            Torna a STORE 101
          </Link>
        </div>
      </div>
    </article>
  );
}
