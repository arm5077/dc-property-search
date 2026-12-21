import { arcgisQuery, sqlLiteral } from "@/lib/arcgis";

/**
 * Client for the DC Integrated Tax System Public Extract (ITSPE).
 *
 * The dataset is published as a query-only ArcGIS feature service. Note it is a
 * *table* (id 0), not a layer — there is no geometry, so every query sends
 * returnGeometry=false and the service rejects spatial parameters.
 *
 * DC republishes the extract under a new dated service name from time to time,
 * and the old one then answers every query with 400 "Invalid URL". The current
 * service is listed on ArcGIS item 7d5e6cabd2304e779c719a4d5515af77
 * (https://opendata.dc.gov/maps/7d5e6cabd2304e779c719a4d5515af77_0).
 */

const SERVICE =
  "https://services.arcgis.com/neT9SoYxizqTHZPH/arcgis/rest/services/ITSPE_08172026/FeatureServer";
const TABLE_ID = 0;
const QUERY_URL = `${SERVICE}/${TABLE_ID}/query`;

/** Service-declared maxRecordCount. Asking for more is silently truncated. */
export const MAX_RECORD_COUNT = 2000;
export const PAGE_SIZE = 50;

/** Fields returned for result lists — keeps payloads small. */
const SUMMARY_FIELDS = [
  "OBJECTID",
  "SSL",
  "PREMISEADD",
  "UNITNUMBER",
  "OWNERNAME",
  "OWNNAME2",
  "USECODE",
  "PRMS_WARD",
  "NBHDNAME",
  "NEWTOTAL",
  "SALEPRICE",
  "SALEDATE",
  // Needed to explain a $0 sale price in the results list — see isMarketSale().
  "ACCEPTCODE",
] as const;

export type SummaryRecord = {
  OBJECTID: number;
  SSL: string | null;
  PREMISEADD: string | null;
  UNITNUMBER: string | null;
  OWNERNAME: string | null;
  OWNNAME2: string | null;
  USECODE: string | null;
  PRMS_WARD: string | null;
  NBHDNAME: string | null;
  NEWTOTAL: number | null;
  SALEPRICE: number | null;
  SALEDATE: number | null;
  ACCEPTCODE: string | null;
};

/** A full ITSPE row — 200+ columns, so this stays loosely typed. */
export type FullRecord = Record<string, string | number | null>;

/**
 * Normalize user input for LIKE matching: collapse whitespace and uppercase.
 * The data itself is stored uppercase, so we compare UPPER(field) to an
 * uppercased needle rather than relying on collation.
 */
function normalize(value: string): string {
  return value.trim().replace(/\s+/g, " ").toUpperCase();
}

function likeClause(field: string, needle: string): string {
  return `UPPER(${field}) LIKE '%${sqlLiteral(needle)}%'`;
}

/**
 * Owner search spans both owner-name columns. A property's second owner lives
 * in OWNNAME2 (spouse, co-trustee, LLC co-member), so searching OWNERNAME alone
 * silently misses properties where the queried person is the second owner.
 */
export function ownerWhere(query: string): string {
  const needle = normalize(query);
  return `(${likeClause("OWNERNAME", needle)} OR ${likeClause("OWNNAME2", needle)})`;
}

/**
 * Address search matches the premise address. We also match the SSL directly so
 * a pasted square-suffix-lot ("0123    0456") resolves, and match the
 * street-number + street-name pair so "1600 Pennsylvania" works even when
 * PREMISEADD stores a differently-spaced form.
 */
export function addressWhere(query: string): string {
  const needle = normalize(query);
  const clauses = [likeClause("PREMISEADD", needle)];

  // A leading house number followed by a street fragment: match the components
  // separately, which is more forgiving than matching the concatenated string.
  const parts = needle.match(/^(\d+)\s+(.*)$/);
  if (parts) {
    const [, number, street] = parts;
    if (street.length > 0) {
      clauses.push(
        `(LOWNUMBER = '${sqlLiteral(number)}' AND ${likeClause("STREETNAME", street)})`,
      );
    }
  }

  // Bare SSL lookup, e.g. "0123 0456".
  if (/^[\dA-Z]+\s*[\dA-Z]*$/.test(needle) && needle.length >= 4) {
    clauses.push(likeClause("SSL", needle));
  }

  return `(${clauses.join(" OR ")})`;
}

const query = <T,>(options: Parameters<typeof arcgisQuery<T>>[1]) =>
  arcgisQuery<T>(QUERY_URL, options, MAX_RECORD_COUNT);

export async function countMatches(where: string): Promise<number> {
  const body = await query<never>({ where, countOnly: true });
  return body.count ?? 0;
}

export async function searchSummaries(
  where: string,
  offset: number,
  limit: number,
): Promise<SummaryRecord[]> {
  const body = await query<SummaryRecord>({
    where,
    outFields: SUMMARY_FIELDS,
    // Stable ordering is required for correct pagination — without it ArcGIS
    // may return overlapping or missing rows across offsets.
    orderByFields: "SSL ASC",
    offset,
    limit,
  });
  return body.features.map((f) => f.attributes);
}

export async function getPropertyBySsl(ssl: string): Promise<FullRecord | null> {
  const body = await query<FullRecord>({
    where: `SSL = '${sqlLiteral(ssl.trim().toUpperCase())}'`,
    limit: 1,
  });
  return body.features[0]?.attributes ?? null;
}
