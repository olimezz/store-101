"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Calculator,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  History,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Ship,
  SlidersHorizontal,
  UploadCloud,
  Warehouse,
} from "lucide-react";
import type { CsvDryRunResult, CsvImportOptions } from "@/lib/admin-types";
import { useCatalogFilter } from "@/context/CatalogFilterContext";
import { cn, formatEur } from "@/lib/utils";

interface CsvHistoryEntry {
  id: string;
  filename: string;
  uploadedBy: string;
  uploadedAt: string;
  rowsProcessed: number;
  updatedCount: number;
  createdCount: number;
  errorCount: number;
  detectedUnitsSold: number;
  rolledBack: boolean;
  rolledBackAt: string | null;
}

const SEASON_LABELS: Record<"estivi" | "invernali" | "4-stagioni", string> = {
  estivi: "Estivo",
  invernali: "Invernale",
  "4-stagioni": "4 Stagioni",
};

export function CsvImportConsole() {
  const { refreshProducts } = useCatalogFilter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<CsvDryRunResult | null>(null);
  const [history, setHistory] = useState<CsvHistoryEntry[]>([]);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [applying, setApplying] = useState(false);
  const [rollingBackId, setRollingBackId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Opzioni di importazione compatibili con listino fornitore (;) e dual-source (,)
  const [syncMode, setSyncMode] =
    useState<NonNullable<CsvImportOptions["syncMode"]>>("merge");
  const [stockTarget, setStockTarget] =
    useState<NonNullable<CsvImportOptions["stockTarget"]>>("italia");
  const [vatMode, setVatMode] =
    useState<NonNullable<CsvImportOptions["vatMode"]>>("auto");
  const [markupPercentInput, setMarkupPercentInput] = useState("0");
  const [markupFixedInput, setMarkupFixedInput] = useState("0");

  const [showOnlyErrors, setShowOnlyErrors] = useState(false);
  const [showAllRows, setShowAllRows] = useState(false);

  const loadHistory = useCallback(async () => {
    const res = await fetch("/api/admin/csv/history", { cache: "no-store" });
    if (!res.ok) return;
    const json = (await res.json()) as { history?: CsvHistoryEntry[] };
    setHistory(json.history ?? []);
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const appendOptionsToFormData = useCallback(
    (fd: FormData) => {
      fd.append("syncMode", syncMode);
      fd.append("stockTarget", stockTarget);
      fd.append("vatMode", vatMode);
      fd.append("markupPercent", markupPercentInput.trim() || "0");
      fd.append("markupFixedEur", markupFixedInput.trim() || "0");
    },
    [syncMode, stockTarget, vatMode, markupPercentInput, markupFixedInput]
  );

  const runPreviewRequest = useCallback(
    async (file: File, signal?: AbortSignal) => {
      setError(null);
      setLoadingPreview(true);
      try {
        const fd = new FormData();
        fd.append("file", file);
        appendOptionsToFormData(fd);
        const res = await fetch("/api/admin/csv/preview", {
          method: "POST",
          body: fd,
          signal,
        });
        const json = (await res.json()) as {
          preview?: CsvDryRunResult;
          error?: string;
        };
        if (!res.ok || !json.preview) {
          setPreview(null);
          setError(json.error ?? "Impossibile analizzare il file CSV.");
          return;
        }
        setPreview(json.preview);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setError("Errore di rete durante la verifica del file CSV.");
      } finally {
        setLoadingPreview(false);
      }
    },
    [appendOptionsToFormData]
  );

  // Ricalcola automaticamente l'anteprima dry-run quando cambiano il file o le opzioni IVA / ricarico / magazzino
  useEffect(() => {
    if (!selectedFile) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void runPreviewRequest(selectedFile, controller.signal);
    }, 220);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [selectedFile, runPreviewRequest]);

  const handleFileSelect = (file: File) => {
    setError(null);
    setSuccessMsg(null);
    setShowOnlyErrors(false);
    setShowAllRows(false);
    setSelectedFile(file);
  };

  const handleApply = async () => {
    if (!selectedFile) return;
    setApplying(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", selectedFile);
      appendOptionsToFormData(fd);
      const res = await fetch("/api/admin/csv/apply", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        preview?: CsvDryRunResult;
      };
      if (!res.ok) {
        setError(json.error ?? "Errore durante l'applicazione del CSV.");
        return;
      }
      const removedNote =
        json.preview?.removedCount && json.preview.removedCount > 0
          ? `, ${json.preview.removedCount} SKU obsoleti rimossi`
          : "";
      setSuccessMsg(
        `Sincronizzazione completata! ${json.preview?.createdCount ?? 0} nuovi SKU aggiunti, ${json.preview?.updatedCount ?? 0} SKU aggiornati${removedNote}. Il catalogo pubblico B2C è ora aggiornato.`
      );
      setPreview(null);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      await Promise.all([loadHistory(), refreshProducts()]);
    } catch {
      setError("Errore di connessione durante il salvataggio.");
    } finally {
      setApplying(false);
    }
  };

  const handleRollback = async (importId: string) => {
    setRollingBackId(importId);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch("/api/admin/csv/rollback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ importId }),
      });
      const json = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Impossibile eseguire il rollback.");
        return;
      }
      setSuccessMsg(json.message ?? "Versione precedente ripristinata!");
      await Promise.all([loadHistory(), refreshProducts()]);
    } catch {
      setError("Errore di rete durante il rollback.");
    } finally {
      setRollingBackId(null);
    }
  };

  const filteredPreviewRows = useMemo(() => {
    if (!preview) return [];
    const base = showOnlyErrors
      ? preview.rows.filter((r) => r.action === "error")
      : preview.rows;
    return showAllRows ? base : base.slice(0, 100);
  }, [preview, showOnlyErrors, showAllRows]);

  const totalFilteredCount = useMemo(() => {
    if (!preview) return 0;
    return showOnlyErrors
      ? preview.rows.filter((r) => r.action === "error").length
      : preview.rows.length;
  }, [preview, showOnlyErrors]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#0F172A]">
            Sincronizzazione Listino CSV
          </h1>
          <p className="mt-1 text-xs text-[#475569]">
            Compatibile con listini magazzino a punto e virgola (
            <code className="font-mono font-semibold text-[#0F172A]">;</code>) e
            file CSV standard (
            <code className="font-mono font-semibold text-[#0F172A]">,</code>),
            con calcolo automatico IVA 22%, misure su 3 colonne, foto esterne e
            anteprima dry-run.
          </p>
        </div>

        <a
          href="/api/admin/csv/template"
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#0052FF] bg-[#0052FF]/10 px-4 text-xs font-extrabold uppercase tracking-wide text-[#0052FF] transition-colors hover:bg-[#0052FF] hover:text-white"
        >
          <Download className="h-4 w-4" />
          Scarica Template CSV Listino
        </a>
      </div>

      {/* Parametri di Importazione (IVA, Ricarico, Magazzino, Modalità Sync) */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-card sm:p-6">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#0052FF]" />
          <h2 className="font-display text-base font-extrabold text-[#0F172A]">
            Regole di Importazione &amp; Prezzo B2C
          </h2>
        </div>
        <p className="mt-1 text-xs text-[#475569]">
          Configura come convertire{" "}
          <code className="rounded bg-[#F8FAFC] px-1 py-0.5 font-mono text-[11px] ring-1 ring-[#E2E8F0]">
            prezzo_netto_iva_esclusa
          </code>{" "}
          e{" "}
          <code className="rounded bg-[#F8FAFC] px-1 py-0.5 font-mono text-[11px] ring-1 ring-[#E2E8F0]">
            giacenza
          </code>{" "}
          nel prezzo finale al pubblico sul sito.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
          {/* Modalità Sync */}
          <label className="block text-xs font-bold text-[#0F172A]">
            Modalità Catalogo
            <select
              value={syncMode}
              onChange={(e) =>
                setSyncMode(e.target.value as "merge" | "replace")
              }
              className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-semibold text-[#0F172A] focus:border-[#0052FF] focus:bg-white focus:outline-none"
            >
              <option value="merge">Aggiorna &amp; Unisci SKU</option>
              <option value="replace">Sostituisci intero catalogo</option>
            </select>
          </label>

          {/* Destinazione Giacenza */}
          <label className="block text-xs font-bold text-[#0F172A]">
            Destinazione &ldquo;giacenza&rdquo;
            <select
              value={stockTarget}
              onChange={(e) =>
                setStockTarget(e.target.value as "italia" | "cina")
              }
              className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-semibold text-[#0F172A] focus:border-[#0052FF] focus:bg-white focus:outline-none"
            >
              <option value="italia">Magazzino Italia (4-7 gg)</option>
              <option value="cina">Su Ordinazione / Import (5-15 gg)</option>
            </select>
          </label>

          {/* Gestione IVA */}
          <label className="block text-xs font-bold text-[#0F172A]">
            Calcolo IVA (22%)
            <select
              value={vatMode}
              onChange={(e) =>
                setVatMode(
                  e.target.value as "auto" | "add_22" | "already_included"
                )
              }
              className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 text-xs font-semibold text-[#0F172A] focus:border-[#0052FF] focus:bg-white focus:outline-none"
            >
              <option value="auto">
                Auto (+22% su prezzo_netto_iva_esclusa)
              </option>
              <option value="add_22">Aggiungi sempre IVA +22%</option>
              <option value="already_included">
                Prezzi già IVA inclusa
              </option>
            </select>
          </label>

          {/* Ricarico % */}
          <label className="block text-xs font-bold text-[#0F172A]">
            Ricarico Extra (%)
            <div className="relative mt-1.5">
              <input
                type="text"
                inputMode="decimal"
                value={markupPercentInput}
                onChange={(e) => setMarkupPercentInput(e.target.value)}
                placeholder="0"
                className="min-h-[42px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pl-3 pr-8 font-mono text-xs font-bold text-[#0F172A] focus:border-[#0052FF] focus:bg-white focus:outline-none"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs font-bold text-[#475569]">
                %
              </span>
            </div>
          </label>

          {/* Ricarico Fisso € */}
          <label className="block text-xs font-bold text-[#0F172A]">
            Margine Fisso (€ / gomma)
            <div className="relative mt-1.5">
              <input
                type="text"
                inputMode="decimal"
                value={markupFixedInput}
                onChange={(e) => setMarkupFixedInput(e.target.value)}
                placeholder="0"
                className="min-h-[42px] w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pl-3 pr-8 font-mono text-xs font-bold text-[#0F172A] focus:border-[#0052FF] focus:bg-white focus:outline-none"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs font-bold text-[#475569]">
                €
              </span>
            </div>
          </label>
        </div>

        {/* Dropzone Full-Width */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files[0];
            if (f) handleFileSelect(f);
          }}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              fileInputRef.current?.click();
            }
          }}
          className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#0052FF]/40 bg-[#F8FAFC] px-6 py-9 text-center transition-colors hover:border-[#0052FF] hover:bg-[#0052FF]/5"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleFileSelect(f);
            }}
          />
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0052FF]/10 text-[#0052FF]">
            {loadingPreview ? (
              <Loader2 className="h-7 w-7 animate-spin" />
            ) : (
              <UploadCloud className="h-7 w-7" />
            )}
          </div>
          <p className="mt-4 font-display text-base font-extrabold text-[#0F172A]">
            {selectedFile
              ? `File selezionato: ${selectedFile.name}`
              : "Trascina qui il file CSV del magazzino oppure clicca per selezionarlo"}
          </p>
          <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-[#475569]">
            Formato listino supportato:{" "}
            <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] ring-1 ring-[#E2E8F0]">
              sku; ean; marca; modello; larghezza; altezza; cerchio; indice;
              rinforzato; stagione; categoria; giacenza;
              prezzo_netto_iva_esclusa; immagine_url; descrizione
            </code>
          </p>
          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" />
              Separatore ; o , automatico &bull; SKU furgoni (es. 110/108R) &bull;
              Summer / Winter / All Season
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold text-[#0052FF]">
              <Calculator className="h-3.5 w-3.5" />
              Anti Formula Injection &bull; Validazione riga per riga
            </span>
          </div>
        </div>

        {error ? (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-[#FEE2E2] p-3.5 text-xs font-bold text-[#B91C1C]"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        ) : null}

        {successMsg ? (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-[#D1FAE5] p-3.5 text-xs font-bold text-[#065F46]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {successMsg}
          </div>
        ) : null}
      </div>

      {/* Dry-Run Preview & Diff Table */}
      {preview ? (
        <div className="space-y-4 rounded-2xl border-2 border-[#0052FF]/35 bg-white p-5 shadow-card sm:p-6">
          <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FF5A1F]/15 px-2.5 py-0.5 text-[11px] font-extrabold uppercase text-[#FF5A1F]">
                  Anteprima Dry-Run (Database non ancora modificato)
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#0052FF]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#0052FF]">
                  {preview.detectedFormat === "listino_fornitore"
                    ? "Listino Fornitore Rilevato"
                    : "Formato Dual-Source IT/CN"}
                </span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                    preview.vatApplied
                      ? "bg-[#D1FAE5] text-[#065F46]"
                      : "bg-slate-100 text-[#475569]"
                  )}
                >
                  {preview.vatApplied
                    ? "IVA +22% applicata al netto"
                    : "Prezzo letto come IVA inclusa"}
                </span>
                {(preview.markupPercent ?? 0) !== 0 ||
                (preview.markupFixedEur ?? 0) > 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                    Ricarico:{" "}
                    {(preview.markupPercent ?? 0) !== 0
                      ? `${(preview.markupPercent ?? 0) > 0 ? "+" : ""}${preview.markupPercent}%`
                      : ""}
                    {(preview.markupPercent ?? 0) !== 0 &&
                    (preview.markupFixedEur ?? 0) > 0
                      ? " + "
                      : ""}
                    {(preview.markupFixedEur ?? 0) > 0
                      ? `+${formatEur(preview.markupFixedEur ?? 0)}`
                      : ""}
                  </span>
                ) : null}
              </div>

              <h2 className="mt-2 font-display text-lg font-extrabold text-[#0F172A]">
                {preview.filename} ({preview.totalRows} righe elaborate)
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {selectedFile ? (
                <button
                  type="button"
                  disabled={loadingPreview}
                  onClick={() => void runPreviewRequest(selectedFile)}
                  className="inline-flex min-h-[46px] items-center gap-1.5 rounded-xl border border-[#E2E8F0] px-3.5 text-xs font-bold text-[#0F172A] hover:bg-slate-50 disabled:opacity-60"
                >
                  <RefreshCw
                    className={cn(
                      "h-3.5 w-3.5",
                      loadingPreview && "animate-spin"
                    )}
                  />
                  Ricalcola
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  setPreview(null);
                  setSelectedFile(null);
                  if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                  }
                }}
                className="min-h-[46px] rounded-xl border border-[#E2E8F0] px-4 text-xs font-bold text-[#475569] hover:bg-slate-50"
              >
                Annulla
              </button>
              <button
                type="button"
                disabled={
                  applying ||
                  loadingPreview ||
                  preview.updatedCount + preview.createdCount === 0
                }
                onClick={handleApply}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#0052FF] px-5 text-xs font-extrabold uppercase tracking-wide text-white shadow-md hover:bg-[#003ECC] disabled:opacity-60"
              >
                {applying ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Applicazione in corso...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Applica Aggiornamento al Sito
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 4 Diff Summary Cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-[#F8FAFC] p-3.5 ring-1 ring-[#E2E8F0]">
              <p className="text-[11px] font-bold uppercase text-[#475569]">
                Nuovi SKU da creare
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold tabular-nums text-[#10B981]">
                +{preview.createdCount}
              </p>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] p-3.5 ring-1 ring-[#E2E8F0]">
              <p className="text-[11px] font-bold uppercase text-[#475569]">
                Prodotti aggiornati
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold tabular-nums text-[#0052FF]">
                {preview.updatedCount}
              </p>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] p-3.5 ring-1 ring-[#E2E8F0]">
              <p className="text-[11px] font-bold uppercase text-[#475569]">
                {preview.syncMode === "replace"
                  ? "SKU rimossi dal catalogo"
                  : "Unità vendute rilevate"}
              </p>
              <p className="mt-1 font-display text-2xl font-extrabold tabular-nums text-[#0F172A]">
                {preview.syncMode === "replace"
                  ? `${preview.removedCount ?? 0}`
                  : `${preview.totalDetectedUnitsSold} pz`}
              </p>
            </div>
            <div className="rounded-xl bg-[#F8FAFC] p-3.5 ring-1 ring-[#E2E8F0]">
              <p className="text-[11px] font-bold uppercase text-[#475569]">
                Righe con errori
              </p>
              <p
                className={cn(
                  "mt-1 font-display text-2xl font-extrabold tabular-nums",
                  preview.errorCount > 0 ? "text-[#EF4444]" : "text-[#10B981]"
                )}
              >
                {preview.errorCount}
              </p>
            </div>
          </div>

          {/* Filter bar if errors exist */}
          {preview.errorCount > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowOnlyErrors(false)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-bold",
                  !showOnlyErrors
                    ? "border-[#0052FF] bg-[#0052FF] text-white"
                    : "border-[#E2E8F0] bg-white text-[#475569]"
                )}
              >
                Tutte le righe ({preview.rows.length})
              </button>
              <button
                type="button"
                onClick={() => setShowOnlyErrors(true)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-bold",
                  showOnlyErrors
                    ? "border-[#EF4444] bg-[#EF4444] text-white"
                    : "border-red-200 bg-red-50 text-[#B91C1C]"
                )}
              >
                Solo errori ({preview.errorCount})
              </button>
            </div>
          ) : null}

          {/* Desktop Diff Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                  <th className="py-3 pr-3">Riga</th>
                  <th className="py-3 pr-3">SKU, EAN &amp; Pneumatico</th>
                  <th className="py-3 pr-3">Misura &amp; Categoria</th>
                  <th className="py-3 pr-3">Giacenza</th>
                  <th className="py-3 pr-3">Netto / Costo</th>
                  <th className="py-3 pr-3">Prezzo Sito (IVA incl.)</th>
                  <th className="py-3">Esito / Logistica</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] tabular-nums">
                {filteredPreviewRows.map((row) => (
                  <tr
                    key={`${row.rowNumber}-${row.sku}`}
                    className={row.action === "error" ? "bg-[#FEE2E2]/40" : ""}
                  >
                    <td className="py-3 pr-3 font-mono font-bold text-[#475569]">
                      #{row.rowNumber}
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[11px] font-bold text-[#0052FF]">
                          {row.sku}
                        </span>
                        {row.ean ? (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-[#475569]">
                            EAN {row.ean}
                          </span>
                        ) : null}
                        {row.imageUrl ? (
                          <span
                            title={row.imageUrl}
                            className="inline-flex items-center gap-0.5 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700"
                          >
                            <ImageIcon className="h-2.5 w-2.5" />
                            Foto
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 font-bold text-[#0F172A]">
                        {row.brand} {row.model}
                      </p>
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded bg-[#F8FAFC] px-2 py-0.5 font-mono font-bold text-[#0F172A] ring-1 ring-[#E2E8F0]">
                          {row.sizeLabel}
                        </span>
                        {row.loadSpeedIndex ? (
                          <span className="font-mono text-[11px] font-bold text-[#475569]">
                            {row.loadSpeedIndex}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-[11px] font-semibold text-[#475569]">
                        {row.vehicleLabel || "Autovettura"} &bull;{" "}
                        {SEASON_LABELS[row.season] ?? row.season}
                      </p>
                    </td>
                    <td className="py-3 pr-3 font-bold">
                      {row.newStockItalia > 0 || row.newStockCina === 0 ? (
                        <div>
                          <span className="text-[#065F46]">
                            IT:{" "}
                            {row.oldStockItalia !== null
                              ? `${row.oldStockItalia} → ${row.newStockItalia}`
                              : `${row.newStockItalia} pz`}
                          </span>
                          {row.newStockCina > 0 ? (
                            <span className="ml-2 text-[#92400E]">
                              CN: {row.newStockCina} pz
                            </span>
                          ) : null}
                        </div>
                      ) : (
                        <span className="text-[#92400E]">
                          Import:{" "}
                          {row.oldStockCina !== null
                            ? `${row.oldStockCina} → ${row.newStockCina}`
                            : `${row.newStockCina} pz`}
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-3 font-mono text-[#475569]">
                      {row.newCostEur !== null
                        ? formatEur(row.newCostEur)
                        : "—"}
                    </td>
                    <td className="py-3 pr-3">
                      <span className="font-extrabold text-[#0F172A]">
                        {formatEur(row.newPriceEur)}
                      </span>
                      {row.oldPriceEur !== null &&
                      row.oldPriceEur !== row.newPriceEur ? (
                        <span className="block text-[10px] text-[#475569]">
                          era {formatEur(row.oldPriceEur)}
                        </span>
                      ) : null}
                    </td>
                    <td className="py-3">
                      {row.action === "error" ? (
                        <span className="font-bold text-[#B91C1C]">
                          {row.errors.join(" • ")}
                        </span>
                      ) : row.logisticsAfter === "italia" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#D1FAE5] px-2.5 py-0.5 text-[11px] font-bold text-[#065F46]">
                          <Warehouse className="h-3 w-3" />
                          Italia 4-7 gg
                        </span>
                      ) : row.logisticsAfter === "cina" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-bold text-[#92400E]">
                          <Ship className="h-3 w-3" />
                          Import 5-15 gg
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#FEE2E2] px-2.5 py-0.5 text-[11px] font-bold text-[#B91C1C]">
                          Esaurito
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Responsive Diff Cards */}
          <div className="space-y-3 md:hidden">
            {filteredPreviewRows.map((row) => (
              <div
                key={`${row.rowNumber}-${row.sku}-m`}
                className={cn(
                  "rounded-xl border p-3.5 text-xs tabular-nums",
                  row.action === "error"
                    ? "border-red-300 bg-[#FEE2E2]/40"
                    : "border-[#E2E8F0] bg-[#F8FAFC]"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-mono font-bold text-[#0052FF]">
                    #{row.rowNumber} &bull; {row.sku}
                  </span>
                  <span className="shrink-0 font-extrabold text-[#0F172A]">
                    {formatEur(row.newPriceEur)}
                  </span>
                </div>
                <p className="mt-1 font-bold text-[#0F172A]">
                  {row.brand} {row.model} ({row.sizeLabel}
                  {row.loadSpeedIndex ? ` ${row.loadSpeedIndex}` : ""})
                </p>
                <p className="mt-0.5 text-[11px] text-[#475569]">
                  {row.vehicleLabel || "Autovettura"} &bull;{" "}
                  {SEASON_LABELS[row.season] ?? row.season}
                  {row.newCostEur !== null
                    ? ` • Netto ${formatEur(row.newCostEur)}`
                    : ""}
                </p>
                {row.action === "error" ? (
                  <p className="mt-2 font-bold text-[#B91C1C]">
                    {row.errors.join(" • ")}
                  </p>
                ) : (
                  <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-bold">
                    <span className="rounded bg-[#D1FAE5] px-2 py-0.5 text-[#065F46]">
                      IT: {row.oldStockItalia ?? "-"} → {row.newStockItalia}
                    </span>
                    {row.newStockCina > 0 || row.oldStockCina ? (
                      <span className="rounded bg-[#FEF3C7] px-2 py-0.5 text-[#92400E]">
                        Import: {row.oldStockCina ?? "-"} → {row.newStockCina}
                      </span>
                    ) : null}
                  </div>
                )}
              </div>
            ))}
          </div>

          {totalFilteredCount > 100 ? (
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => setShowAllRows((prev) => !prev)}
                className="min-h-[42px] rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 text-xs font-bold text-[#0F172A] hover:border-[#0052FF] hover:text-[#0052FF]"
              >
                {showAllRows
                  ? "Mostra solo le prime 100 righe"
                  : `Mostra tutte le ${totalFilteredCount} righe`}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Storico Upload CSV (Audit Log + Rollback) */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-card sm:p-6">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-[#0052FF]" />
          <h2 className="font-display text-lg font-extrabold text-[#0F172A]">
            Storico Upload CSV &amp; Rollback
          </h2>
        </div>
        <p className="mt-1 text-xs text-[#475569]">
          Ogni sincronizzazione salva uno snapshot completo del catalogo per
          ripristinare istantaneamente la versione precedente in caso di errore.
        </p>

        <div className="mt-4 space-y-3">
          {history.length === 0 ? (
            <p className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 text-center text-xs font-semibold text-[#475569]">
              Nessun file CSV caricato finora. Trascina il tuo primo listino CSV
              qui sopra per pubblicare i prodotti reali sul sito.
            </p>
          ) : (
            history.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0052FF]/10 text-[#0052FF]">
                    <FileSpreadsheet className="h-5 w-5" />
                  </div>
                  <div className="text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-[#0F172A]">
                        {entry.filename}
                      </p>
                      {entry.rolledBack ? (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                          Ripristinato
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#D1FAE5] px-2 py-0.5 text-[10px] font-bold text-[#065F46]">
                          Applicato
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[#475569]">
                      {new Date(entry.uploadedAt).toLocaleString("it-IT")}{" "}
                      &bull; {entry.uploadedBy}
                    </p>
                    <p className="mt-1 font-semibold tabular-nums text-[#0F172A]">
                      {entry.rowsProcessed} righe &bull; {entry.updatedCount}{" "}
                      aggiornati &bull; +{entry.createdCount} nuovi &bull;{" "}
                      {entry.detectedUnitsSold} vendite rilevate
                    </p>
                  </div>
                </div>

                {!entry.rolledBack ? (
                  <button
                    type="button"
                    disabled={rollingBackId === entry.id}
                    onClick={() => handleRollback(entry.id)}
                    className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-4 text-xs font-bold text-[#0F172A] transition-colors hover:border-[#FF5A1F] hover:text-[#FF5A1F] disabled:opacity-60"
                  >
                    {rollingBackId === entry.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <RotateCcw className="h-4 w-4" />
                    )}
                    Ripristina versione precedente
                  </button>
                ) : null}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
