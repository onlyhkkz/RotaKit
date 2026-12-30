import { minor, type MinorUnits } from "./money.js";

/** A single non-overlapping earning entry, expressed in integer currency minor units. */
export interface EarningsRecord {
  id: string;
  date: string;
  platform: string;
  currency: string;
  grossRevenue: MinorUnits;
  tips: MinorUnits;
  bonuses: MinorUnits;
  platformFees: MinorUnits;
  operatingCosts: MinorUnits;
}
export interface EarningsCsvColumns {
  id: string;
  date: string;
  grossRevenue: string;
  platform?: string;
  currency?: string;
  tips?: string;
  bonuses?: string;
  platformFees?: string;
  operatingCosts?: string;
}
export interface EarningsCsvOptions {
  /** Default: comma. Explicitly choose semicolon or tab for other formats. */
  delimiter?: "," | ";" | "\t";
  /** Default: period. Thousands separators are not accepted. */
  decimalSeparator?: "." | ",";
  /** Default: 2. Set explicitly for currencies with other minor-unit scales. */
  minorDigits?: 0 | 1 | 2 | 3;
  /** Exact, case-sensitive header names after trimming header whitespace. */
  columns?: EarningsCsvColumns;
  /** Used when the mapping does not include a platform/currency column. */
  defaultPlatform?: string;
  defaultCurrency?: string;
}

const moneyFields = ["grossRevenue", "tips", "bonuses", "platformFees", "operatingCosts"] as const;
const fieldNames = ["id", "date", "platform", "currency", ...moneyFields] as const;
const MAX_CSV = 5_000_000;

function csvRows(csv: string, delim: string): string[][] {
  if (typeof csv !== "string" || csv.length > MAX_CSV) throw new RangeError("CSV must be a string of at most 5 million characters");
  const input = csv.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [], cell = "", state: "start" | "plain" | "quoted" | "closed" = "start";
  function finishCell() { row.push(cell); cell = ""; state = "start"; }
  function finishRow() { finishCell(); if (row.length !== 1 || row[0]!.trim() !== "") rows.push(row); row = []; }
  for (let i=0; i<input.length; i++) {
    const ch=input[i]!;
    if (state === "quoted") {
      if (ch === '"') {
        if (input[i+1] === '"') { cell += '"'; i++; }
        else state = "closed";
      } else cell += ch;
      continue;
    }
    if (ch === delim) { finishCell(); continue; }
    if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && input[i+1] === "\n") i++;
      finishRow(); continue;
    }
    if (state === "closed") throw new RangeError("CSV has unexpected characters after a closing quote");
    if (ch === '"') {
      if (state !== "start") throw new RangeError("CSV has a quote inside an unquoted field");
      state = "quoted";
    } else { cell += ch; state = "plain"; }
  }
  if (state === "quoted") throw new RangeError("CSV contains an unclosed quoted field");
  if (row.length || cell.length || state !== "start") finishRow();
  return rows;
}

function nonempty(value: unknown, name: string): string {
  if (typeof value !== "string" || !value.trim() || value !== value.trim()) throw new RangeError(name + " must be nonempty with no surrounding whitespace");
  return value;
}
function currency(value: unknown): string {
  if (typeof value !== "string" || !/^[A-Z]{3}$/.test(value)) throw new RangeError("currency must be a three-letter uppercase code");
  return value;
}
function calendarDate(value: unknown): string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) throw new RangeError("date must be a real YYYY-MM-DD calendar date");
  const d = new Date(value + "T00:00:00Z");
  if (!Number.isFinite(d.getTime()) || d.toISOString().slice(0,10) !== value) throw new RangeError("date must be a real YYYY-MM-DD calendar date");
  return value;
}
function decimalMinor(value: string, sep: string, digits: number): MinorUnits {
  const pattern = sep === "." ? /^(\d+)(?:\.(\d+))?$/ : /^(\d+)(?:,(\d+))?$/;
  const match = pattern.exec(value.trim());
  if (!match || (match[2]?.length ?? 0) > digits) throw new RangeError("invalid non-negative decimal amount or too many decimal places");
  const n = BigInt(match[1]!) * 10n ** BigInt(digits) + BigInt((match[2] ?? "").padEnd(digits,"0") || "0");
  return minor(Number(n), "amount");
}
function recordKey(record: EarningsRecord): string {
  return JSON.stringify([record.platform, record.id]);
}
function validateRecord(record: EarningsRecord): void {
  nonempty(record.id, "id"); calendarDate(record.date); nonempty(record.platform,"platform"); currency(record.currency);
  for (const field of moneyFields) minor(record[field],field);
}

/** Parse normalized or explicitly mapped platform CSV files. No provider-specific format is assumed. */
export function parseEarningsCsv(csv: string, options: EarningsCsvOptions = {}): EarningsRecord[] {
  const delimiter=options.delimiter ?? ",";
  const separator=options.decimalSeparator ?? ".";
  const digits=options.minorDigits ?? 2;
  if (![",",";","\t"].includes(delimiter)) throw new RangeError("unsupported delimiter");
  if (separator !== "." && separator !== ",") throw new RangeError("unsupported decimal separator");
  if (![0,1,2,3].includes(digits)) throw new RangeError("minorDigits must be 0 to 3");
  const [header, ...rows] = csvRows(csv, delimiter);
  if (!header) throw new RangeError("CSV requires a header");
  const headers = header.map(s => s.trim());
  if (headers.some(s=>!s) || new Set(headers).size !== headers.length) throw new RangeError("CSV has blank or duplicate headers");
  const columns = options.columns ?? Object.fromEntries(fieldNames.filter(f=>headers.includes(f)).map(f=>[f,f])) as unknown as EarningsCsvColumns;
  const used = new Set<string>();
  const indices = new Map<string,number>();
  for (const field of fieldNames) {
    const name=columns[field];
    if (name === undefined) continue;
    if (typeof name !== "string" || !name || used.has(name)) throw new RangeError("column mapping must use distinct header names");
    used.add(name);
    const idx=headers.indexOf(name);
    if (idx<0) throw new RangeError("missing CSV column: " + name);
    indices.set(field,idx);
  }
  for (const field of ["id","date","grossRevenue"]) if (!indices.has(field)) throw new RangeError("missing required column: " + field);
  if (!indices.has("platform")) nonempty(options.defaultPlatform,"defaultPlatform");
  if (!indices.has("currency")) currency(options.defaultCurrency);
  const seen=new Set<string>();
  const records:EarningsRecord[]=[];
  for (let i=0;i<rows.length;i++) {
    try {
      const row=rows[i]!;
      if (row.length!==headers.length) throw new RangeError("CSV row width does not match header");
      const get=(field:string) => indices.has(field) ? row[indices.get(field)!]!.trim() : undefined;
      const amount=(field:string) => {
        const value=get(field);
        return value===undefined ? 0 : decimalMinor(value,separator,digits);
      };
      const rec:EarningsRecord={
        id:nonempty(get("id"),"id"), date:calendarDate(get("date")),
        platform:nonempty(get("platform") ?? options.defaultPlatform,"platform"),
        currency:currency(get("currency") ?? options.defaultCurrency),
        grossRevenue:amount("grossRevenue"), tips:amount("tips"), bonuses:amount("bonuses"),
        platformFees:amount("platformFees"), operatingCosts:amount("operatingCosts")
      };
      validateRecord(rec);
      const key=recordKey(rec);
      if (seen.has(key)) throw new RangeError("duplicate platform and record ID");
      seen.add(key); records.push(rec);
    } catch (error) {
      throw new RangeError("CSV data record " + (i+1) + ": " + (error instanceof Error ? error.message : "invalid record"));
    }
  }
  return records;
}

export type EarningsPeriod = "day" | "week" | "month";
export interface EarningsTotals {
  entries: number;
  grossRevenue: MinorUnits;
  tips: MinorUnits;
  bonuses: MinorUnits;
  totalRevenue: MinorUnits;
  platformFees: MinorUnits;
  operatingCosts: MinorUnits;
  netEarnings: number;
}
export interface EarningsReport {
  currency: string;
  period: EarningsPeriod;
  totals: EarningsTotals;
  /** Sorted chronologically. Weekly keys use the Monday calendar date in UTC. */
  periods: Array<EarningsTotals & { periodStart: string }>;
  /** Sorted by platform name, case-sensitive. */
  platforms: Array<EarningsTotals & { platform: string }>;
}
export interface EarningsReportOptions {
  currency: string;
  period?: EarningsPeriod;
  /** Inclusive YYYY-MM-DD bounds. */
  from?: string;
  to?: string;
}

function blank(): EarningsTotals {
  return { entries:0,grossRevenue:0,tips:0,bonuses:0,totalRevenue:0,platformFees:0,operatingCosts:0,netEarnings:0 };
}
function add(t:EarningsTotals,r:EarningsRecord): void {
  t.entries++;
  for (const field of moneyFields) t[field]=minor(t[field]+r[field],field);
}
function finalize(t:EarningsTotals): EarningsTotals {
  t.totalRevenue=minor(t.grossRevenue+t.tips+t.bonuses,"totalRevenue");
  const net=BigInt(t.totalRevenue)-BigInt(t.platformFees)-BigInt(t.operatingCosts);
  const n=Number(net);
  if (!Number.isSafeInteger(n)) throw new RangeError("net earnings exceed safe integer range");
  return {...t, netEarnings:n};
}
function periodStart(date:string,period:EarningsPeriod):string {
  if (period==="day") return date;
  if (period==="month") return date.slice(0,7)+"-01";
  const day=new Date(date+"T00:00:00Z");
  day.setUTCDate(day.getUTCDate()-((day.getUTCDay()+6)%7));
  return day.toISOString().slice(0,10);
}

/** Summarize non-overlapping entries; never convert currency or infer fees. */
export function summarizeEarnings(records:readonly EarningsRecord[],options:EarningsReportOptions):EarningsReport {
  const c=currency(options.currency);
  const period=options.period ?? "day";
  if (!["day","week","month"].includes(period)) throw new RangeError("unsupported earnings period");
  const from=options.from===undefined ? undefined : calendarDate(options.from);
  const to=options.to===undefined ? undefined : calendarDate(options.to);
  if (from && to && from>to) throw new RangeError("from must not be later than to");
  const total=blank(), byDate=new Map<string,EarningsTotals>(), byPlatform=new Map<string,EarningsTotals>(), seen=new Set<string>();
  for (const r of records) {
    validateRecord(r);
    if (r.currency!==c) throw new RangeError("mixed or unexpected currency");
    const id=recordKey(r);
    if (seen.has(id)) throw new RangeError("duplicate platform and record ID");
    seen.add(id);
    if ((from&&r.date<from)||(to&&r.date>to)) continue;
    const date=periodStart(r.date,period);
    if (!byDate.has(date)) byDate.set(date,blank());
    if (!byPlatform.has(r.platform)) byPlatform.set(r.platform,blank());
    add(total,r); add(byDate.get(date)!,r); add(byPlatform.get(r.platform)!,r);
  }
  return {currency:c,period,totals:finalize(total),
    periods:[...byDate.keys()].sort().map(periodStart=>({periodStart,...finalize(byDate.get(periodStart)!)})),
    platforms:[...byPlatform.keys()].sort().map(platform=>({platform,...finalize(byPlatform.get(platform)!)}))};
}
