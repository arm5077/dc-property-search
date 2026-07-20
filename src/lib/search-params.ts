export type Mode = "owner" | "address";

export type SearchState = { q: string; mode: Mode; page: number };

/** Normalize raw Next.js searchParams into typed search state. */
export function parseSearchParams(
  raw: Record<string, string | string[] | undefined>,
): SearchState {
  const first = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] : value;

  const page = Number.parseInt(first(raw.page) ?? "1", 10);

  return {
    q: (first(raw.q) ?? "").trim(),
    mode: first(raw.mode) === "address" ? "address" : "owner",
    page: Number.isFinite(page) && page > 0 ? page : 1,
  };
}

/** Serialize search state back to a query string, for links that return to results. */
export function toQueryString({ q, mode, page }: SearchState): string {
  const params = new URLSearchParams({ q, mode });
  if (page > 1) params.set("page", String(page));
  return params.toString();
}
