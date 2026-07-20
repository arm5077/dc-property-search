/**
 * Human-readable labels and grouping for ITSPE columns.
 *
 * Labels come from the dataset's published data dictionary. Codes whose meaning
 * is not documented (USECODE, PROPTYPE, DELCODE, …) are shown verbatim rather
 * than guessed at — a wrong expansion is worse than a raw code.
 */

export type FieldFormat = "text" | "currency" | "date" | "number" | "area";

export type FieldSpec = {
  key: string;
  label: string;
  format?: FieldFormat;
};

export type FieldGroup = {
  title: string;
  description?: string;
  fields: FieldSpec[];
};

export const DETAIL_GROUPS: FieldGroup[] = [
  {
    title: "Property",
    fields: [
      { key: "SSL", label: "SSL (square / suffix / lot)" },
      { key: "SQUARE", label: "Square" },
      { key: "SUFFIX", label: "Suffix" },
      { key: "LOT", label: "Lot" },
      { key: "PREMISEADD", label: "Premise address" },
      { key: "UNITNUMBER", label: "Unit" },
      { key: "PRMS_WARD", label: "Ward" },
      { key: "NBHDNAME", label: "Neighborhood" },
      { key: "NBHD", label: "Neighborhood code" },
      { key: "SUBNBHD", label: "Sub-neighborhood" },
      { key: "LANDAREA", label: "Land area", format: "area" },
      { key: "USECODE", label: "Use code" },
      { key: "PROPTYPE", label: "Property type" },
      { key: "CLASSTYPE", label: "Class" },
      { key: "TRIGROUP", label: "Triennial group" },
      { key: "ARN", label: "ARN" },
      { key: "VACLNDUSE", label: "Vacant land use" },
    ],
  },
  {
    title: "Ownership",
    fields: [
      { key: "OWNERNAME", label: "Owner" },
      { key: "OWNNAME2", label: "Second owner" },
      { key: "CAREOFNAME", label: "Care of" },
      { key: "ADDRESS1", label: "Mailing address 1" },
      { key: "ADDRESS2", label: "Mailing address 2" },
      { key: "CITYSTZIP", label: "Mailing city / state / ZIP" },
      { key: "OWNOCCT", label: "Owner-occupied count", format: "number" },
      { key: "HSTDCODE", label: "Homestead code" },
      { key: "MORTGAGECO", label: "Mortgage company" },
    ],
  },
  {
    title: "Assessment",
    description: "Current and prior assessed values from the tax roll.",
    fields: [
      { key: "NEWTOTAL", label: "New total value", format: "currency" },
      { key: "NEWLAND", label: "New land value", format: "currency" },
      { key: "NEWIMPR", label: "New improvement value", format: "currency" },
      { key: "OLDTOTAL", label: "Prior total value", format: "currency" },
      { key: "OLDLAND", label: "Prior land value", format: "currency" },
      { key: "OLDIMPR", label: "Prior improvement value", format: "currency" },
      { key: "PHASELAND", label: "Phase-in land", format: "currency" },
      { key: "PHASEBUILD", label: "Phase-in building", format: "currency" },
      { key: "ASSESSMENT", label: "Assessment", format: "currency" },
      { key: "CAPCURR", label: "Cap (current)", format: "currency" },
      { key: "CAPPROP", label: "Cap (proposed)", format: "currency" },
    ],
  },
  {
    title: "Last transfer",
    description:
      "The extract stores only the most recent transfer, not a sale history. A transfer that moved no money (trust, inheritance, deed correction) records $0 and overwrites the prior purchase price — check the sale type below before reading this as market value.",
    fields: [
      { key: "SALEPRICE", label: "Sale price", format: "currency" },
      { key: "ACCEPTCODE", label: "Sale type" },
      { key: "SALEDATE", label: "Sale date", format: "date" },
      { key: "DEEDDATE", label: "Deed date", format: "date" },
      { key: "SALETYPE", label: "Property state at sale" },
      { key: "INST_NO", label: "Instrument number" },
    ],
  },
  {
    title: "Taxes",
    fields: [
      { key: "TAXRATE", label: "Tax rate", format: "number" },
      { key: "ANNUALTAX", label: "Annual tax", format: "currency" },
      { key: "TOTDUEAMT", label: "Total due", format: "currency" },
      { key: "TOTCOLAMT", label: "Total collected", format: "currency" },
      { key: "TOTBALAMT", label: "Balance", format: "currency" },
      { key: "AMTDUE1", label: "Installment 1", format: "currency" },
      { key: "DUEDATE1", label: "Installment 1 due" },
      { key: "AMTDUE2", label: "Installment 2", format: "currency" },
      { key: "DUEDATE2", label: "Installment 2 due" },
      { key: "AMTDUE3", label: "Installment 3", format: "currency" },
      { key: "DUEDATE3", label: "Installment 3 due" },
      { key: "LASTPAYDT", label: "Last payment", format: "date" },
      { key: "DELCODE", label: "Delinquency code" },
    ],
  },
  {
    title: "Special assessments",
    description: "BID, sewer, PACE and solid-waste assessments.",
    fields: [
      { key: "BIDNAME", label: "BID" },
      { key: "BIDTOTALDUE", label: "BID due", format: "currency" },
      { key: "BIDBALANCE", label: "BID balance", format: "currency" },
      { key: "SEWSTOTALDUE", label: "Sewer due", format: "currency" },
      { key: "SEWSBALANCE", label: "Sewer balance", format: "currency" },
      { key: "PACETOTALDUE", label: "PACE due", format: "currency" },
      { key: "PACEBALANCE", label: "PACE balance", format: "currency" },
      { key: "SWWSADTOTALDUE", label: "Solid waste due", format: "currency" },
      { key: "SWWSADBALANCE", label: "Solid waste balance", format: "currency" },
    ],
  },
  {
    title: "Mixed use",
    description: "Populated only for properties with a split tax classification.",
    fields: [
      { key: "MIXEDUSE", label: "Mixed use" },
      { key: "MIX1CLASS", label: "Portion 1 class" },
      { key: "MIX1RATE", label: "Portion 1 rate", format: "number" },
      { key: "MIX1LNDVAL", label: "Portion 1 land value", format: "currency" },
      { key: "MIX1BLDVAL", label: "Portion 1 building value", format: "currency" },
      { key: "MIX2CLASS", label: "Portion 2 class" },
      { key: "MIX2RATE", label: "Portion 2 rate", format: "number" },
      { key: "MIX2LNDVAL", label: "Portion 2 land value", format: "currency" },
      { key: "MIX2BLDVAL", label: "Portion 2 building value", format: "currency" },
    ],
  },
];

/** Tax-year history rows, rendered as a table rather than label/value pairs. */
export const TAX_YEAR_PREFIXES = [
  "CY1",
  "CY2",
  "PY1",
  "PY2",
  "PY3",
  "PY4",
  "PY5",
  "PY6",
  "PY7",
  "PY8",
  "PY9",
  "PY10",
] as const;

export const TAX_YEAR_COLUMNS = [
  { suffix: "TAX", label: "Tax" },
  { suffix: "PEN", label: "Penalty" },
  { suffix: "INT", label: "Interest" },
  { suffix: "FEE", label: "Fees" },
  { suffix: "TOTDUE", label: "Total due" },
  { suffix: "COLL", label: "Collected" },
  { suffix: "BAL", label: "Balance" },
] as const;

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 4 });
const integer = new Intl.NumberFormat("en-US");

export function formatValue(
  value: string | number | null | undefined,
  format: FieldFormat = "text",
): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "string" && value.trim() === "") return null;

  switch (format) {
    case "currency":
      return typeof value === "number" ? currency.format(value) : String(value);
    case "number":
      return typeof value === "number" ? number.format(value) : String(value);
    case "area":
      return typeof value === "number" ? `${integer.format(value)} sq ft` : String(value);
    case "date": {
      // ArcGIS returns dates as epoch milliseconds.
      if (typeof value !== "number") return String(value);
      // The extract uses 0 / negative sentinels for "no date on record".
      if (value <= 0) return null;
      return new Date(value).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      });
    }
    default:
      return String(value).trim();
  }
}

const compact = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});

/** Compact currency for stat tiles, e.g. $1.2M. */
export function compactCurrency(value: unknown): string | null {
  return typeof value === "number" ? compact.format(value) : null;
}

/**
 * ITSPE carries exactly one transfer per parcel — a single SALEDATE/SALEPRICE
 * pair, not a sale history. Any earlier transaction is overwritten by the most
 * recent recorded transfer, including transfers that moved no money.
 *
 * ACCEPTCODE says which kind of transfer it was. Only the "Market Sale" codes
 * are arms-length; the rest routinely record $0, which is accurate rather than
 * missing. A property bought for $1.5M and then deeded into the owners' living
 * trust shows the trust transfer at $0 and no trace of the purchase price.
 */
const MARKET_SALE_CODES = new Set(["Market Sale", "Multi-Market Sale"]);

export function isMarketSale(acceptCode: unknown): boolean {
  return typeof acceptCode === "string" && MARKET_SALE_CODES.has(acceptCode.trim());
}

/**
 * A short reason to show beside a sale price when it is not an arms-length
 * market sale. Returns null when the sale needs no caveat.
 */
export function saleCaveat(
  price: unknown,
  acceptCode: unknown,
): string | null {
  if (isMarketSale(acceptCode)) return null;
  const code = typeof acceptCode === "string" ? acceptCode.trim() : "";
  if (code) return code;
  return typeof price === "number" && price === 0 ? "No sale type recorded" : null;
}

export type TaxYearPoint = { year: string; tax: number };

/**
 * Flatten the CY/PY tax columns into one chronological series.
 *
 * CY1 and CY2 both carry the *current* tax year (they are separate billings
 * within it), so keying by year and summing is what makes the series correct —
 * treating each prefix as its own period would render the current year twice.
 */
export function taxHistorySeries(
  property: Record<string, string | number | null>,
): TaxYearPoint[] {
  const byYear = new Map<string, number>();

  for (const prefix of TAX_YEAR_PREFIXES) {
    const year = property[`${prefix}YEAR`];
    const tax = property[`${prefix}TAX`];
    if (typeof year !== "string" || year.trim() === "") continue;
    const key = year.trim();
    byYear.set(key, (byYear.get(key) ?? 0) + (typeof tax === "number" ? tax : 0));
  }

  return [...byYear.entries()]
    .map(([year, tax]) => ({ year, tax }))
    .sort((a, b) => a.year.localeCompare(b.year));
}

/** Combine the two owner columns for display in result lists. */
export function ownerLine(primary?: string | null, secondary?: string | null): string {
  const names = [primary, secondary]
    .map((n) => n?.trim())
    .filter((n): n is string => Boolean(n));
  return names.length > 0 ? names.join(" • ") : "—";
}

export function addressLine(
  premise?: string | null,
  unit?: string | null,
): string {
  const base = premise?.trim() || "Address not on record";
  const u = unit?.trim();
  return u ? `${base} — Unit ${u}` : base;
}
