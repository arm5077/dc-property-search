import { arcgisQuery, sqlLiteral } from "@/lib/arcgis";

/**
 * Tax System Property Sales (CAMA) — the actual sale *history* for a parcel.
 *
 * This is a different service from ITSPE and exists precisely because ITSPE
 * keeps only one transfer per parcel. Joined on SSL.
 *
 * ArcGIS item ee35b5aa5ca643679fb37c141c532a92.
 */
const SALES_QUERY_URL =
  "https://maps2.dcgis.dc.gov/dcgis/rest/services/DCGIS_DATA/Property_and_Land_WebMercator/FeatureServer/57/query";

const MAX_RECORD_COUNT = 2000;

export type SaleRecord = {
  SSL: string | null;
  SALE_DATE: number | null;
  SALE_PRICE: number | null;
  /**
   * "Q" = qualified, "U" = unqualified. A qualified sale is an arms-length
   * transaction the assessor considers usable as market evidence; unqualified
   * covers trust transfers, family sales, foreclosures and the like.
   */
  QUALIFIED: string | null;
  /** Undocumented code set — shown verbatim, never guessed at. */
  SALE_CODE: string | null;
};

/** Sale history for one SSL, most recent first. */
export async function getSaleHistory(ssl: string): Promise<SaleRecord[]> {
  const body = await arcgisQuery<SaleRecord>(
    SALES_QUERY_URL,
    {
      where: `SSL = '${sqlLiteral(ssl.trim().toUpperCase())}'`,
      outFields: ["SSL", "SALE_DATE", "SALE_PRICE", "QUALIFIED", "SALE_CODE"],
      orderByFields: "SALE_DATE DESC",
      limit: 100,
    },
    MAX_RECORD_COUNT,
  );

  return body.features.map((f) => f.attributes);
}

export function isQualifiedSale(record: SaleRecord): boolean {
  return record.QUALIFIED?.trim().toUpperCase() === "Q";
}

/**
 * The most recent qualified (arms-length) sale — the number a reader means when
 * they ask "what did it sell for". Returns null when the parcel has no
 * qualified sale on record.
 */
export function latestQualifiedSale(history: SaleRecord[]): SaleRecord | null {
  return history.find((record) => isQualifiedSale(record) && (record.SALE_PRICE ?? 0) > 0) ?? null;
}
