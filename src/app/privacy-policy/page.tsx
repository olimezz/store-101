import React from "react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Informativa Privacy",
  description:
    "Informativa sul trattamento dei dati personali ai sensi dell'art. 13 del Regolamento (UE) 2016/679 (GDPR) per STORE 101 — Pneustore 101 Srls.",
};

export default function PrivacyPolicyPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="rounded-2xl border border-[#DCE3E6] bg-white p-6 shadow-card sm:p-10">
        <p className="text-xs font-extrabold uppercase tracking-widest text-[#0874BC]">
          Regolamento (UE) 2016/679 (GDPR)
        </p>
        <h1
          className="mt-2 font-display font-extrabold uppercase tracking-tight text-[#082839]"
          style={{ fontSize: "clamp(1.85rem, 3.6vw, 2.75rem)" }}
        >
          Informativa Privacy
        </h1>
        <p className="mt-2 text-sm text-[#4E6472]">
          Ultimo aggiornamento: 2026 &bull; Titolare del Trattamento:{" "}
          <strong className="text-[#082839]">PNEUSTORE 101 SRLS</strong>
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#4E6472]">
          <section>
            <h2 className="font-display text-xl font-bold uppercase text-[#082839]">
              1. Titolare del Trattamento
            </h2>
            <p className="mt-2">
              Il Titolare del trattamento dei dati personali raccolti tramite
              l&apos;e-commerce <strong>STORE 101</strong> è{" "}
              <strong>PNEUSTORE 101 SRLS</strong>, con sede legale in{" "}
              <strong>Via Colle Carnarolo snc, 00039 Zagarolo (RM)</strong>,
              P.IVA <strong>18267571000</strong> (REA RM-1773094), contattabile
              all&apos;indirizzo email <strong>info@pneustore101.eu</strong> o al
              recapito telefonico / WhatsApp <strong>+39 352 217 2933</strong>.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold uppercase text-[#082839]">
              2. Dati Trattati, Finalità e Base Giuridica
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong>Esecuzione dell&apos;ordine e consegna (Art. 6.1.b GDPR):</strong>{" "}
                nome, cognome, eventuale ragione sociale, indirizzo di consegna
                (o preferenza di ritiro presso i magazzini di Roma), email,
                telefono e dati dell&apos;ordine. Il conferimento è necessario
                per perfezionare l&apos;acquisto.
              </li>
              <li>
                <strong>Pagamenti elettronici tramite Stripe:</strong> i dati di
                pagamento sono elaborati direttamente da{" "}
                <em>Stripe Payments Europe, Limited</em> secondo gli standard di
                sicurezza PCI-DSS Level 1; STORE 101 non memorizza mai numeri di
                carta sui propri server.
              </li>
              <li>
                <strong>Obblighi fiscali, contabili e PFU (Art. 6.1.c GDPR):</strong>{" "}
                fatturazione, tenuta delle scritture contabili e gestione del
                contributo ambientale PFU di legge.
              </li>
              <li>
                <strong>Assistenza clienti e verifica misura (Art. 6.1.b GDPR):</strong>{" "}
                gestione delle richieste inviate via modulo web, email o
                WhatsApp/telefono (il numero telefonico di assistenza può
                avvalersi di un assistente virtuale IA, con possibilità in ogni
                momento di richiedere il contatto con un operatore umano).
              </li>
            </ul>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold uppercase text-[#082839]">
              3. Destinatari e Conservazione
            </h2>
            <p className="mt-2">
              I dati strettamente necessari all&apos;evasione dell&apos;ordine
              possono essere comunicati a fornitori di servizi di pagamento
              (Stripe), corrieri espressi (Bartolini, GLS), partner logistici e
              di spedizione diretta e consulenti fiscali. I dati fiscali degli
              ordini sono conservati per 10 anni ai sensi di legge; i dati delle
              richieste di assistenza per il tempo necessario a evadere la
              richiesta.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold uppercase text-[#082839]">
              4. Diritti dell&apos;Interessato
            </h2>
            <p className="mt-2">
              Ai sensi degli artt. 15–22 del GDPR hai diritto di chiedere
              accesso, rettifica, cancellazione, limitazione, portabilità e di
              opporti al trattamento scrivendo a{" "}
              <strong>info@pneustore101.eu</strong>, nonché di proporre reclamo
              al Garante per la protezione dei dati personali
              (www.garanteprivacy.it).
            </p>
          </section>
        </div>

        <div className="mt-8 flex flex-wrap gap-3 border-t border-[#DCE3E6] pt-6">
          <Link
            href="/cookie-policy"
            className="inline-flex min-h-[44px] items-center rounded-lg border border-[#DCE3E6] px-4 text-sm font-bold text-[#082839] hover:bg-[#F3F5F4]"
          >
            Consulta la Cookie Policy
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
