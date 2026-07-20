/**
 * Shared plumbing for querying DC's public ArcGIS feature services.
 *
 * Two separate services back this app (ITSPE for assessment/tax, CAMA for sale
 * history), so escaping, retry and error handling live here rather than being
 * duplicated — and so a fix to the injection escaping can never apply to only
 * one of them.
 */

export class ArcGisError extends Error {
  constructor(
    message: string,
    readonly status: number = 502,
  ) {
    super(message);
    this.name = "ArcGisError";
  }
}

/**
 * Escape a value for interpolation into an ArcGIS `where` clause.
 *
 * ArcGIS where clauses are SQL and these services are public and
 * unauthenticated, so unescaped input is a live injection surface. Doubling
 * single quotes is the SQL-standard escape; we additionally strip characters
 * that can terminate or comment out a clause, since no legitimate owner name,
 * address or SSL needs them.
 */
export function sqlLiteral(value: string): string {
  return value.replace(/[;\\]/g, "").replace(/--/g, "").replace(/'/g, "''");
}

export type QueryOptions = {
  where: string;
  outFields?: readonly string[];
  orderByFields?: string;
  offset?: number;
  limit?: number;
  countOnly?: boolean;
};

export type QueryResult<T> = {
  features: { attributes: T }[];
  count?: number;
};

export async function arcgisQuery<T>(
  queryUrl: string,
  options: QueryOptions,
  maxRecordCount: number,
): Promise<QueryResult<T>> {
  const params = new URLSearchParams({
    f: "json",
    where: options.where,
    returnGeometry: "false",
  });

  if (options.countOnly) {
    params.set("returnCountOnly", "true");
  } else {
    params.set("outFields", (options.outFields ?? ["*"]).join(","));
    params.set("resultOffset", String(options.offset ?? 0));
    params.set(
      "resultRecordCount",
      String(Math.min(options.limit ?? 50, maxRecordCount)),
    );
    if (options.orderByFields) params.set("orderByFields", options.orderByFields);
  }

  // These services intermittently drop a connection. One retry turns that blip
  // into a slow request instead of a user-visible error.
  let response: Response | null = null;
  let lastFailure: unknown = null;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      response = await fetch(queryUrl, {
        method: "POST", // POST keeps long where-clauses off the URL length limit.
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: params.toString(),
        signal: AbortSignal.timeout(20_000),
        // Both extracts refresh weekly; a day of caching is safe and keeps us
        // well clear of any upstream rate limiting.
        next: { revalidate: 86400 },
      });
      break;
    } catch (error) {
      lastFailure = error;
      if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 300));
    }
  }

  if (!response) {
    throw new ArcGisError(
      lastFailure instanceof Error && lastFailure.name === "TimeoutError"
        ? "The DC records service timed out. Try again."
        : "Could not reach the DC records service.",
      504,
    );
  }

  if (!response.ok) {
    throw new ArcGisError(`DC records service returned ${response.status}.`, 502);
  }

  const body = await response.json();

  // ArcGIS reports query errors inside a 200 response, so status alone is not
  // enough to know the query succeeded.
  if (body?.error) {
    const detail = body.error.details?.join(" ") || body.error.message || "Unknown error";
    throw new ArcGisError(`Query rejected by the records service: ${detail}`, 502);
  }

  return body;
}
