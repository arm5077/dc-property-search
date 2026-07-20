import { ArcGisError } from "@/lib/arcgis";
import Link from "next/link";
import ResultsTable from "@/components/ResultsTable";
import SearchForm from "@/components/SearchForm";
import { PAGE_SIZE, addressWhere, countMatches, ownerWhere, searchSummaries } from "@/lib/itspe";
import { parseSearchParams, toQueryString } from "@/lib/search-params";

const MIN_QUERY_LENGTH = 3;
const integer = new Intl.NumberFormat("en-US");

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const state = parseSearchParams(await searchParams);
  const { q, mode } = state;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">DC Property Records</h1>
        <p className="mt-1 text-sm text-muted">
          Search the DC Office of Tax and Revenue Integrated Tax System Public Extract.
        </p>
      </header>

      <SearchForm q={q} mode={mode} />

      {q.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted">
          Search by owner name or address to see results.
        </p>
      ) : q.length < MIN_QUERY_LENGTH ? (
        <p className="rounded-xl border border-border bg-surface px-4 py-3 text-sm text-muted">
          Enter at least {MIN_QUERY_LENGTH} characters.
        </p>
      ) : (
        <Results state={state} />
      )}

      <footer className="border-t border-border pt-4 text-xs text-muted">
        Data: DC Office of the Chief Financial Officer, Integrated Tax System Public
        Extract, served via ArcGIS. The extract is refreshed weekly and is not a
        substitute for official records.
      </footer>
    </div>
  );
}

async function Results({ state }: { state: ReturnType<typeof parseSearchParams> }) {
  const { q, mode, page } = state;
  const where = mode === "address" ? addressWhere(q) : ownerWhere(q);

  let total: number;
  let results: Awaited<ReturnType<typeof searchSummaries>>;

  try {
    [total, results] = await Promise.all([
      countMatches(where),
      searchSummaries(where, (page - 1) * PAGE_SIZE, PAGE_SIZE),
    ]);
  } catch (error) {
    const message =
      error instanceof ArcGisError ? error.message : "Unexpected error running the search.";
    return (
      <p className="rounded-xl border border-border bg-surface px-4 py-3 text-sm text-red-600 dark:text-red-400">
        {message}
      </p>
    );
  }

  if (total === 0) {
    return (
      <p className="rounded-xl border border-border bg-surface px-4 py-10 text-center text-sm text-muted">
        No properties matched that search.
      </p>
    );
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between">
        <p className="text-sm text-muted">
          {integer.format(total)} {total === 1 ? "match" : "matches"}
        </p>
        {totalPages > 1 ? (
          <p className="text-sm text-muted">
            Page {integer.format(page)} of {integer.format(totalPages)}
          </p>
        ) : null}
      </div>

      <ResultsTable results={results} state={state} />

      {totalPages > 1 ? (
        <nav className="flex gap-2">
          <PageLink state={state} to={page - 1} disabled={page <= 1}>
            Previous
          </PageLink>
          <PageLink state={state} to={page + 1} disabled={page >= totalPages}>
            Next
          </PageLink>
        </nav>
      ) : null}
    </section>
  );
}

function PageLink({
  state,
  to,
  disabled,
  children,
}: {
  state: ReturnType<typeof parseSearchParams>;
  to: number;
  disabled: boolean;
  children: React.ReactNode;
}) {
  const className =
    "flex-1 rounded-lg border border-border bg-surface px-4 py-2 text-center text-sm font-medium transition";

  if (disabled) {
    return <span className={`${className} opacity-40`}>{children}</span>;
  }

  return (
    <Link href={`/?${toQueryString({ ...state, page: to })}`} className={`${className} hover:border-accent`}>
      {children}
    </Link>
  );
}
