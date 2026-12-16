import Papa from "papaparse";
import { z } from "zod";
import type { EuGrade, Product, VehicleType } from "@/data/products";
import type {
  CsvDryRunResult,
  CsvImportOptions,
  CsvPreviewRowDiff,
} from "@/lib/admin-types";
import { sanitizeText } from "@/lib/sanitize";

export const MAX_CSV_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const ITALIAN_VAT_MULTIPLIER = 1.22;

const ALLOWED_MIME_TYPES = new Set([
  "text/csv",
  "application/csv",
  "application/vnd.ms-excel",
  "text/plain",
  "application/octet-stream",
  "",
]);

/**
 * Protezione contro CSV Formula Injection (OWASP):
 * rimuove/neutralizza caratteri iniziali pericolosi (=, +, -, @, tab, CR)
 * e tag HTML prima del salvataggio o della riesportazione.
 */
export function sanitizeCsvCell(raw: unknown, maxLength = 160): string {
  const str = String(raw ?? "").trim();
  const cleaned = sanitizeText(str, maxLength);
  return cleaned.replace(/^[=+\-@\t\r]+/, "").trim();
}

/**
 * Sanitizza e valida un URL immagine proveniente da CSV.
 * Accetta solo URL HTTPS validi o percorsi locali `/images/...`.
 */
export function sanitizeCsvImageUrl(raw: unknown): string | null {
  const str = String(raw ?? "")
    .trim()
    .replace(/^[=+\-@\t\r]+/, "");
  if (!str) return null;
  if (str.startsWith("/images/") && !str.includes("..")) {
    return str.slice(0, 300);
  }
  try {
    const parsed = new URL(str);
    if (parsed.protocol === "https:") {
      return parsed.toString().slice(0, 500);
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Escape sicuro per celle in esportazione CSV (previene formula injection in Excel/Sheets).
 */
export function escapeCsvExportCell(raw: unknown): string {
  const value = String(raw ?? "").replace(/\r?\n/g, " ");
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  if (safe.includes('"') || safe.includes(",") || safe.includes(";")) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function validateCsvFileMeta(file: {
  name: string;
  size: number;
  type: string;
}): string | null {
  if (!file.name.toLowerCase().endsWith(".csv")) {
    return "Sono consentiti esclusivamente file con estensione .csv";
  }
  if (file.size <= 0) {
    return "Il file CSV è vuoto.";
  }
  if (file.size > MAX_CSV_SIZE_BYTES) {
    return "Il file supera il limite massimo di 10 MB.";
  }
  if (!ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
    return `Tipo MIME non consentito (${file.type}). Carica un file CSV valido.`;
  }
  return null;
}

const HEADER_ALIASES: Record<string, string> = {
  // Identificativi (sku separato da ean per evitare collisioni quando presenti entrambi)
  sku: "sku",
  codice: "sku",
  article: "sku",
  articolo: "sku",
  product_sku: "sku",
  ref: "sku",

  ean: "ean",
  codice_ean: "ean",
  barcode: "ean",

  // Marca & Modello
  brand: "brand",
  marca: "brand",
  produttore: "brand",

  modello: "modello",
  model: "modello",
  nome: "modello",
  pattern: "modello",
  disegno: "modello",
  battistrada: "modello",

  // Misura singola oppure su 3 colonne (larghezza / altezza / cerchio)
  misura: "misura",
  size: "misura",
  dimensione: "misura",

  larghezza: "larghezza",
  width: "larghezza",
  sezione: "larghezza",

  altezza: "altezza",
  height: "altezza",
  profilo: "altezza",
  spalla: "altezza",

  cerchio: "cerchio",
  rim: "cerchio",
  diametro: "cerchio",

  // Indice carico/velocità e rinforzo (XL / RF / 8PR / C)
  indice: "indice",
  load_speed: "indice",
  indice_carico_velocita: "indice",
  carico: "indice_carico",
  loadindex: "indice_carico",
  load_index: "indice_carico",
  velocita: "codice_velocita",
  speed: "codice_velocita",

  rinforzato: "rinforzato",
  xl: "rinforzato",
  extra_load: "rinforzato",
  pr_rf: "rinforzato",

  // Stagione & Categoria veicolo
  stagione: "stagione",
  season: "stagione",
  quality: "stagione",
  stagionalita: "stagione",

  categoria: "categoria",
  vehicle: "categoria",
  veicolo: "categoria",
  tipologia: "categoria",

  // Giacenze (singola `giacenza` oppure dual-source `stock_italia` / `stock_cina`)
  giacenza: "giacenza",
  stock: "giacenza",
  qta: "giacenza",
  quantita: "giacenza",
  disponibilita: "giacenza",

  stock_italia: "stock_italia",
  giacenza_italia: "stock_italia",
  stock_it: "stock_italia",
  italia: "stock_italia",

  stock_cina: "stock_cina",
  giacenza_cina: "stock_cina",
  stock_cn: "stock_cina",
  cina: "stock_cina",

  // Prezzi (netto IVA esclusa vs vendita IVA inclusa vs costo)
  prezzo_netto_iva_esclusa: "prezzo_netto_iva_esclusa",
  prezzo_netto: "prezzo_netto_iva_esclusa",
  prezzo_iva_esclusa: "prezzo_netto_iva_esclusa",
  net_price: "prezzo_netto_iva_esclusa",

  prezzo_vendita: "prezzo_vendita",
  prezzo_iva_inclusa: "prezzo_vendita",
  prezzo_pubblico: "prezzo_vendita",
  prezzo: "prezzo_vendita",
  price: "prezzo_vendita",

  costo_acquisto: "costo_acquisto",
  costo: "costo_acquisto",
  cost: "costo_acquisto",

  // Media, descrizione, etichetta UE opzionale e vendite
  immagine_url: "immagine_url",
  url_immagine: "immagine_url",
  image_url: "immagine_url",
  url_pattern: "immagine_url",
  immagine: "immagine_url",
  image: "immagine_url",
  foto: "immagine_url",
  picture: "immagine_url",

  descrizione: "descrizione",
  description: "descrizione",
  denominazione: "descrizione",
  desc: "descrizione",

  fuel: "fuel",
  carburante: "fuel",
  wet: "wet",
  bagnato: "wet",
  noise: "noise",
  rumore: "noise",
  decibel: "decibel",
  db: "decibel",
  dot: "dot",
  anno_produzione: "dot",

  unita_vendute_oggi: "unita_vendute_oggi",
  vendute_oggi: "unita_vendute_oggi",
  units_sold: "unita_vendute_oggi",
};

function normalizeHeader(header: string): string {
  const key = header
    .replace(/^\uFEFF/, "")
    .trim()
    .toLowerCase()
    .replace(/[\/]+/g, "_")
    .replace(/[\s\-]+/g, "_");
  return HEADER_ALIASES[key] ?? key;
}

function roundMoney(val: number): number {
  return Math.round(val * 100) / 100;
}

function parseLocaleNumber(val: unknown): number {
  const raw = String(val ?? "")
    .trim()
    .replace(/€/g, "")
    .replace(/\s+/g, "");
  if (!raw) return Number.NaN;
  const normalized =
    raw.includes(",") && !raw.includes(".")
      ? raw.replace(",", ".")
      : raw.includes(",") && raw.includes(".")
        ? raw.replace(/\./g, "").replace(",", ".")
        : raw;
  return Number(normalized);
}

function cleanBrandName(rawBrand: string): string {
  const b = rawBrand.trim().toUpperCase();
  if (!b) return "";
  if (/^DELMAX\b/i.test(b)) return "DELMAX";
  const noiseTokens = new Set(["ZO", "WI", "ALL", "FS"]);
  const words = b.split(/\s+/);
  while (
    words.length > 1 &&
    noiseTokens.has((words[words.length - 1] ?? "").toUpperCase())
  ) {
    words.pop();
  }
  return words.join(" ");
}

function normalizeSeason(
  raw: string,
  fallbackText = ""
): "estivi" | "invernali" | "4-stagioni" | null {
  const check = (input: string): "estivi" | "invernali" | "4-stagioni" | null => {
    const s = input.toLowerCase().replace(/[\s\-_/]+/g, "");
    if (
      s === "estivo" ||
      s === "estivi" ||
      s === "estiva" ||
      s === "estive" ||
      s === "summer" ||
      s === "zo"
    ) {
      return "estivi";
    }
    if (
      s === "invernale" ||
      s === "invernali" ||
      s === "winter" ||
      s === "wi" ||
      s === "3pmsf"
    ) {
      return "invernali";
    }
    if (
      s === "4stagioni" ||
      s === "quattrostagioni" ||
      s === "allseason" ||
      s === "allseasons" ||
      s === "allweather" ||
      s === "4s" ||
      s === "all" ||
      s === "fs"
    ) {
      return "4-stagioni";
    }
    return null;
  };

  const direct = check(raw);
  if (direct) return direct;
  if (fallbackText) {
    if (/4\s*stagion|all[\s\-]?season|\b4s\b|\ba\/s\b/i.test(fallbackText))
      return "4-stagioni";
    if (/invernal|winter|snow|alpin/i.test(fallbackText)) return "invernali";
    if (/estiv|summer/i.test(fallbackText)) return "estivi";
  }
  return null;
}

function normalizeVehicleCategory(raw: string): {
  vehicle: VehicleType;
  vehicleLabel: string;
} {
  const clean = raw.trim();
  const s = clean.toLowerCase();
  if (!s || /autovettur|^auto$|^car$|vettur|berlina|city/i.test(s)) {
    return { vehicle: "auto", vehicleLabel: "Autovettura" };
  }
  if (/furgon|van|commercial|legger|light\s*truck|trasporto|camion|autocarro/i.test(s)) {
    return { vehicle: "suv-furgo", vehicleLabel: "Furgone" };
  }
  if (/suv|4x4|4×4|fuoristrada|crossover|off[\s\-]?road/i.test(s)) {
    return { vehicle: "suv-furgo", vehicleLabel: "SUV / 4×4" };
  }
  return { vehicle: "auto", vehicleLabel: clean.slice(0, 32) || "Autovettura" };
}

function buildMeasureString(rawRow: Record<string, unknown>): string {
  const direct = sanitizeCsvCell(rawRow.misura, 30);
  if (direct) {
    const m = /(\d{3})\s*[/\s]\s*(\d{2})\s*-?\s*R?\s*(\d{2}C?)/i.exec(direct);
    if (m && m[1] && m[2] && m[3]) {
      return `${m[1]}/${m[2]}R${m[3].toUpperCase()}`;
    }
    return direct.toUpperCase().replace(/\s+/g, "");
  }

  const w = sanitizeCsvCell(rawRow.larghezza, 10).replace(/\D/g, "");
  const h = sanitizeCsvCell(rawRow.altezza, 10).replace(/\D/g, "");
  const rRaw = sanitizeCsvCell(rawRow.cerchio, 10)
    .toUpperCase()
    .replace(/^R/i, "")
    .replace(/[^0-9C]/g, "");

  if (w && h && rRaw) {
    return `${w}/${h}R${rRaw}`;
  }

  const desc = sanitizeCsvCell(rawRow.descrizione, 200);
  if (desc) {
    const m = /(\d{3})\s*[/\s]\s*(\d{2})\s*-?\s*R?\s*(\d{2}C?)/i.exec(desc);
    if (m && m[1] && m[2] && m[3]) {
      return `${m[1]}/${m[2]}R${m[3].toUpperCase()}`;
    }
  }

  return "";
}

function buildLoadSpeedIndex(rawRow: Record<string, unknown>): string | null {
  let idx = sanitizeCsvCell(rawRow.indice, 24).toUpperCase();
  if (!idx) {
    const li = sanitizeCsvCell(rawRow.indice_carico, 12).toUpperCase();
    const sp = sanitizeCsvCell(rawRow.codice_velocita, 8).toUpperCase();
    idx = `${li}${sp}`.trim();
  }

  const rinfRaw = sanitizeCsvCell(rawRow.rinforzato, 16).toUpperCase();
  let rinf = "";
  if (rinfRaw === "XL" || rinfRaw === "1" || rinfRaw === "SI" || rinfRaw === "SÌ" || rinfRaw === "TRUE") {
    rinf = "XL";
  } else if (rinfRaw === "RF" || /^\d+PR$/.test(rinfRaw) || rinfRaw === "C") {
    rinf = rinfRaw;
  }

  if (idx && rinf && !idx.endsWith(rinf)) {
    return `${idx} ${rinf}`;
  }
  if (idx) return idx;
  if (rinf) return rinf;
  return null;
}

function parseOptionalEuGrade(raw: unknown): EuGrade | null {
  const s = sanitizeCsvCell(raw, 4).toUpperCase();
  if (s === "A" || s === "B" || s === "C" || s === "D" || s === "E") {
    return s;
  }
  return null;
}

export const TIRE_SIZE_REGEX = /^(\d{3})\/(\d{2})\s*R(\d{2}C?)$/i;

export const csvNormalizedRowSchema = z.object({
  sku: z
    .string()
    .min(2, "SKU troppo corto (min 2 caratteri)")
    .max(80, "SKU troppo lungo (max 80 caratteri)")
    .regex(
      /^[A-Za-z0-9_./-]+$/,
      "SKU contiene caratteri non validi (ammessi lettere, numeri, -, _, /, .)"
    ),
  ean: z.string().max(32).nullable(),
  brand: z.string().min(2, "Marca mancante").max(60),
  modello: z.string().min(1, "Modello mancante").max(100),
  misura: z
    .string()
    .regex(
      TIRE_SIZE_REGEX,
      "Misura non valida (usa colonne larghezza/altezza/cerchio o formato 205/55R16)"
    ),
  indice_carico_velocita: z.string().max(32).nullable(),
  stagione: z.enum(["estivi", "invernali", "4-stagioni"]),
  vehicle: z.enum(["auto", "suv-furgo"]),
  vehicle_label: z.string().min(2).max(40),
  stock_italia: z
    .number({ invalid_type_error: "Giacenza Italia deve essere un numero" })
    .int("Giacenza Italia deve essere un numero intero")
    .min(0, "Giacenza non può essere negativa")
    .max(100000),
  stock_cina: z
    .number({ invalid_type_error: "Giacenza Import deve essere un numero" })
    .int("Giacenza Import deve essere un numero intero")
    .min(0, "Giacenza non può essere negativa")
    .max(100000),
  prezzo_vendita: z
    .number({ invalid_type_error: "Prezzo non valido" })
    .positive("Il prezzo deve essere maggiore di 0")
    .max(10000),
  costo_acquisto: z
    .number()
    .min(0, "Il costo netto non può essere negativo")
    .max(10000)
    .nullable(),
  immagine_url: z.string().max(500).nullable(),
  descrizione: z.string().max(300).nullable(),
  eu_fuel: z.enum(["A", "B", "C", "D", "E"]).nullable(),
  eu_wet: z.enum(["A", "B", "C", "D", "E"]).nullable(),
  eu_noise_db: z.number().int().min(55).max(90).nullable(),
  eu_noise_class: z.enum(["A", "B", "C"]).nullable(),
  dot: z.string().max(24).nullable(),
  unita_vendute_oggi: z.number().int().min(0).max(10000).nullable(),
});

export type ValidatedCsvRow = z.infer<typeof csvNormalizedRowSchema>;

export function parseCsvImportOptionsFromFormData(
  formData: FormData
): CsvImportOptions {
  const rawVat = String(formData.get("vatMode") ?? "auto").trim();
  const vatMode: CsvImportOptions["vatMode"] =
    rawVat === "add_22" || rawVat === "already_included" ? rawVat : "auto";

  const rawStockTarget = String(formData.get("stockTarget") ?? "italia").trim();
  const stockTarget: CsvImportOptions["stockTarget"] =
    rawStockTarget === "cina" ? "cina" : "italia";

  const rawSyncMode = String(formData.get("syncMode") ?? "merge").trim();
  const syncMode: CsvImportOptions["syncMode"] =
    rawSyncMode === "replace" ? "replace" : "merge";

  const parsedPct = parseLocaleNumber(formData.get("markupPercent"));
  const markupPercent = Number.isFinite(parsedPct) ? parsedPct : 0;

  const parsedFixed = parseLocaleNumber(formData.get("markupFixedEur"));
  const markupFixedEur = Number.isFinite(parsedFixed) ? parsedFixed : 0;

  return {
    vatMode,
    markupPercent,
    markupFixedEur,
    stockTarget,
    syncMode,
  };
}

export function parseAndPreviewCsv(
  csvText: string,
  filename: string,
  existingProducts: Product[],
  options: CsvImportOptions = {}
): { preview: CsvDryRunResult; validRows: ValidatedCsvRow[] } {
  const cleanText = csvText.replace(/^\uFEFF/, "");
  const parsed = Papa.parse<Record<string, unknown>>(cleanText, {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: normalizeHeader,
  });

  const fields = new Set(parsed.meta.fields ?? []);
  const hasNetPriceCol = fields.has("prezzo_netto_iva_esclusa");
  const hasSingleStockCol =
    fields.has("giacenza") &&
    !fields.has("stock_italia") &&
    !fields.has("stock_cina");
  const isSupplierListFormat =
    hasNetPriceCol ||
    hasSingleStockCol ||
    (fields.has("larghezza") && fields.has("altezza") && fields.has("cerchio"));

  const vatMode = options.vatMode ?? "auto";
  const shouldApplyVat =
    vatMode === "add_22" || (vatMode === "auto" && hasNetPriceCol);
  const markupPercent = Number.isFinite(options.markupPercent)
    ? Math.max(-50, Math.min(300, Number(options.markupPercent)))
    : 0;
  const markupFixedEur = Number.isFinite(options.markupFixedEur)
    ? Math.max(0, Math.min(500, Number(options.markupFixedEur)))
    : 0;
  const stockTarget = options.stockTarget ?? "italia";
  const syncMode = options.syncMode ?? "merge";

  const bySku = new Map<string, Product>();
  for (const p of existingProducts) {
    bySku.set(p.sku.toUpperCase(), p);
  }

  const seenIncomingSkus = new Set<string>();
  const rows: CsvPreviewRowDiff[] = [];
  const validRows: ValidatedCsvRow[] = [];

  let updatedCount = 0;
  let createdCount = 0;
  let errorCount = 0;
  let totalDetectedUnitsSold = 0;

  parsed.data.forEach((rawRow, idx) => {
    const rowNumber = idx + 2;

    const rawSku =
      sanitizeCsvCell(rawRow.sku, 80) || sanitizeCsvCell(rawRow.ean, 80);
    const sku = rawSku.toUpperCase().replace(/\s+/g, "-");
    const eanRaw = sanitizeCsvCell(rawRow.ean, 32).replace(/\s+/g, "");
    const ean = eanRaw.length > 0 ? eanRaw : null;

    const rawBrandStr = sanitizeCsvCell(rawRow.brand, 60);
    const brand = cleanBrandName(rawBrandStr);
    let modello = sanitizeCsvCell(rawRow.modello, 100);
    if (!modello && /^DELMAX\s+/i.test(rawBrandStr)) {
      modello = rawBrandStr.replace(/^DELMAX\s+/i, "").trim();
    }

    const misuraClean = buildMeasureString(rawRow);
    const descrizioneRaw = sanitizeCsvCell(rawRow.descrizione, 300);
    const descrizione = descrizioneRaw.length > 0 ? descrizioneRaw : null;
    const stagioneNorm = normalizeSeason(
      sanitizeCsvCell(rawRow.stagione, 30),
      `${modello} ${descrizioneRaw}`
    );
    const { vehicle, vehicleLabel } = normalizeVehicleCategory(
      sanitizeCsvCell(rawRow.categoria, 40)
    );
    const loadSpeedIndex = buildLoadSpeedIndex(rawRow);
    const imageUrl = sanitizeCsvImageUrl(rawRow.immagine_url);

    // Giacenza: supporta sia colonna unica `giacenza` sia `stock_italia` + `stock_cina`
    let stockIt = 0;
    let stockCn = 0;
    if (hasSingleStockCol) {
      const singleQty = parseLocaleNumber(rawRow.giacenza);
      if (stockTarget === "cina") {
        stockIt = 0;
        stockCn = singleQty;
      } else {
        stockIt = singleQty;
        stockCn = 0;
      }
    } else {
      const hasIt = String(rawRow.stock_italia ?? "").trim().length > 0;
      const hasCn = String(rawRow.stock_cina ?? "").trim().length > 0;
      const hasGeneric = String(rawRow.giacenza ?? "").trim().length > 0;
      stockIt = hasIt
        ? parseLocaleNumber(rawRow.stock_italia)
        : hasGeneric
          ? parseLocaleNumber(rawRow.giacenza)
          : 0;
      stockCn = hasCn ? parseLocaleNumber(rawRow.stock_cina) : 0;
    }

    // Prezzo: supporta `prezzo_netto_iva_esclusa` (con IVA +22% e ricarico configurabile) oppure `prezzo_vendita`
    const hasNetVal =
      String(rawRow.prezzo_netto_iva_esclusa ?? "").trim().length > 0;
    const hasGrossVal = String(rawRow.prezzo_vendita ?? "").trim().length > 0;
    const rawBasePrice = hasNetVal
      ? parseLocaleNumber(rawRow.prezzo_netto_iva_esclusa)
      : hasGrossVal
        ? parseLocaleNumber(rawRow.prezzo_vendita)
        : Number.NaN;

    let computedPrice = Number.NaN;
    if (Number.isFinite(rawBasePrice) && rawBasePrice > 0) {
      const withMarkup =
        rawBasePrice * (1 + markupPercent / 100) + markupFixedEur;
      computedPrice = roundMoney(
        shouldApplyVat ? withMarkup * ITALIAN_VAT_MULTIPLIER : withMarkup
      );
    }

    const hasExplicitCost =
      String(rawRow.costo_acquisto ?? "").trim().length > 0;
    const costo = hasExplicitCost
      ? roundMoney(parseLocaleNumber(rawRow.costo_acquisto))
      : hasNetVal && Number.isFinite(rawBasePrice)
        ? roundMoney(rawBasePrice)
        : null;

    const hasSold = String(rawRow.unita_vendute_oggi ?? "").trim().length > 0;
    const venduteOggi = hasSold
      ? parseLocaleNumber(rawRow.unita_vendute_oggi)
      : null;

    const euFuel = parseOptionalEuGrade(rawRow.fuel);
    const euWet = parseOptionalEuGrade(rawRow.wet);
    const rawNoiseDb = parseLocaleNumber(rawRow.decibel);
    const euNoiseDb =
      Number.isFinite(rawNoiseDb) && rawNoiseDb >= 55 && rawNoiseDb <= 90
        ? Math.round(rawNoiseDb)
        : null;
    const rawNoiseClass = sanitizeCsvCell(rawRow.noise, 4).toUpperCase();
    const euNoiseClass =
      rawNoiseClass === "A" || rawNoiseClass === "B" || rawNoiseClass === "C"
        ? rawNoiseClass
        : euNoiseDb !== null
          ? ("B" as const)
          : null;
    const dotRaw = sanitizeCsvCell(rawRow.dot, 24);

    const candidate = {
      sku,
      ean,
      brand,
      modello,
      misura: misuraClean,
      indice_carico_velocita: loadSpeedIndex,
      stagione: stagioneNorm ?? "invalid",
      vehicle,
      vehicle_label: vehicleLabel,
      stock_italia: stockIt,
      stock_cina: stockCn,
      prezzo_vendita: computedPrice,
      costo_acquisto: costo,
      immagine_url: imageUrl,
      descrizione,
      eu_fuel: euFuel,
      eu_wet: euWet,
      eu_noise_db: euNoiseDb,
      eu_noise_class: euNoiseClass,
      dot: dotRaw || null,
      unita_vendute_oggi: venduteOggi,
    };

    const result = csvNormalizedRowSchema.safeParse(candidate);
    const existing = bySku.get(sku);

    if (!result.success) {
      errorCount += 1;
      const errors = result.error.issues.map((issue) => {
        if (issue.path[0] === "stagione") {
          return "Stagione non valida (usa: Summer/Estivo, Winter/Invernale o All Season/4 Stagioni)";
        }
        return issue.message;
      });
      rows.push({
        rowNumber,
        sku: sku || "(mancante)",
        ean,
        brand: brand || "-",
        model: modello || "-",
        sizeLabel: misuraClean || "-",
        loadSpeedIndex,
        vehicleLabel,
        season: stagioneNorm ?? "estivi",
        action: "error",
        errors,
        oldStockItalia: existing?.stockItalia ?? null,
        newStockItalia: Number.isFinite(stockIt) ? stockIt : 0,
        oldStockCina: existing?.stockCina ?? null,
        newStockCina: Number.isFinite(stockCn) ? stockCn : 0,
        oldPriceEur: existing?.priceEur ?? null,
        newPriceEur: Number.isFinite(computedPrice) ? computedPrice : 0,
        newCostEur: costo !== null && Number.isFinite(costo) ? costo : null,
        imageUrl,
        detectedUnitsSold: 0,
        logisticsAfter: "out_of_stock",
      });
      return;
    }

    const valid = result.data;
    const alreadyInBatch = seenIncomingSkus.has(valid.sku.toUpperCase());
    validRows.push(valid);
    seenIncomingSkus.add(valid.sku.toUpperCase());

    let detectedSold = 0;
    if (valid.unita_vendute_oggi !== null) {
      detectedSold = valid.unita_vendute_oggi;
    } else if (existing && !alreadyInBatch) {
      const oldTotal = existing.stockItalia + existing.stockCina;
      const newTotal = valid.stock_italia + valid.stock_cina;
      if (oldTotal > newTotal) {
        detectedSold = oldTotal - newTotal;
      }
    }

    totalDetectedUnitsSold += detectedSold;

    const action = existing || alreadyInBatch ? "update" : "create";
    if (action === "update") updatedCount += 1;
    else createdCount += 1;

    const logisticsAfter =
      valid.stock_italia > 0
        ? "italia"
        : valid.stock_cina > 0
          ? "cina"
          : "out_of_stock";

    rows.push({
      rowNumber,
      sku: valid.sku,
      ean: valid.ean,
      brand: valid.brand,
      model: valid.modello,
      sizeLabel: valid.misura,
      loadSpeedIndex: valid.indice_carico_velocita,
      vehicleLabel: valid.vehicle_label,
      season: valid.stagione,
      action,
      errors: [],
      oldStockItalia: existing?.stockItalia ?? null,
      newStockItalia: valid.stock_italia,
      oldStockCina: existing?.stockCina ?? null,
      newStockCina: valid.stock_cina,
      oldPriceEur: existing?.priceEur ?? null,
      newPriceEur: valid.prezzo_vendita,
      newCostEur: valid.costo_acquisto,
      imageUrl: valid.immagine_url,
      detectedUnitsSold: detectedSold,
      logisticsAfter,
    });
  });

  const removedCount =
    syncMode === "replace"
      ? existingProducts.filter(
          (p) => !seenIncomingSkus.has(p.sku.toUpperCase())
        ).length
      : 0;

  return {
    preview: {
      filename: sanitizeCsvCell(filename, 140),
      totalRows: parsed.data.length,
      updatedCount,
      createdCount,
      removedCount,
      errorCount,
      totalDetectedUnitsSold,
      detectedFormat: isSupplierListFormat
        ? "listino_fornitore"
        : "dual_source",
      vatApplied: shouldApplyVat,
      markupPercent,
      markupFixedEur,
      stockTarget,
      syncMode,
      rows,
    },
    validRows,
  };
}

export function buildSampleCsvTemplate(products: Product[]): string {
  const headers = [
    "sku",
    "ean",
    "marca",
    "modello",
    "larghezza",
    "altezza",
    "cerchio",
    "indice",
    "rinforzato",
    "stagione",
    "categoria",
    "giacenza",
    "prezzo_netto_iva_esclusa",
    "immagine_url",
    "descrizione",
  ];

  const sampleTires = products.filter((p) => p.isTire).slice(0, 6);
  const dataRows =
    sampleTires.length > 0
      ? sampleTires.map((p) => {
          const seasonCsv =
            p.season === "estivi"
              ? "Summer"
              : p.season === "invernali"
                ? "Winter"
                : "All Season";
          const rawIdx = (p.loadSpeedIndex ?? "").replace(/\s*XL$/i, "").trim();
          const hasXl = /\bXL\b/i.test(p.loadSpeedIndex ?? "");
          const rim = (p.diameter ?? "").replace(/^R/i, "");
          const netPrice =
            p.costEur > 0
              ? p.costEur.toFixed(2)
              : (p.priceEur / ITALIAN_VAT_MULTIPLIER).toFixed(2);
          return [
            p.sku,
            p.ean ?? "",
            p.brand,
            p.model,
            String(p.width ?? ""),
            String(p.aspectRatio ?? ""),
            rim,
            rawIdx,
            hasXl ? "XL" : "",
            seasonCsv,
            p.vehicleLabel || "Autovettura",
            String(p.stockItalia + p.stockCina),
            netPrice,
            p.image.startsWith("https://") ? p.image : "",
            p.shortDescription,
          ];
        })
      : [
          [
            "DEL-2055516-91V-TOURING-C3",
            "6924590252783",
            "DELMAX",
            "TOURING C3",
            "205",
            "55",
            "16",
            "91V",
            "",
            "Summer",
            "Autovettura",
            "80",
            "45.50",
            "https://www.pneumaticistore.net/foto-delmax-touring-c3.jpg",
            "DELMAX TOURING C3 205/55 R16 91V",
          ],
          [
            "DEL-1957516-107/105R-EXPRESSPRO-C3",
            "6924590252936",
            "DELMAX",
            "EXPRESSPRO C3",
            "195",
            "75",
            "16",
            "107/105R",
            "",
            "Summer",
            "Furgone",
            "74",
            "64.62",
            "https://www.pneumaticistore.net/foto-delmax-expresspro-c3.jpg",
            "DELMAX EXPRESSPRO C3 195/75 R16 107/105R",
          ],
          [
            "DEL-2255517-101W-X-WEATHER-II-4S",
            "",
            "DELMAX",
            "X-WEATHER II 4S",
            "225",
            "55",
            "17",
            "101W",
            "",
            "All Season",
            "Autovettura",
            "26",
            "58.72",
            "https://www.pneumaticistore.net/foto-delmax-x-weather-ii-4s.jpg",
            "DELMAX X-WEATHER II 4S 225/55 R17 101W",
          ],
        ];

  return [
    headers.join(";"),
    ...dataRows.map((row) => row.map(escapeCsvExportCell).join(";")),
  ].join("\n");
}
