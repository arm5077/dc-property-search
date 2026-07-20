import Link from "next/link";
import Highlight from "@/components/Highlight";
import { addressLine, formatValue, saleCaveat } from "@/lib/fields";
import type { SummaryRecord } from "@/lib/itspe";
import { toQueryString, type SearchState } from "@/lib/search-params";

/**
 * Shared grid template so the header and every row line up. Four columns:
 * address, owner, second owner, assessed value.
 */
const COLUMNS = "grid grid-cols-[minmax(0,2.2fr)_minmax(0,1.3fr)_minmax(0,1.3fr)_minmax(0,8rem)]";

export default function ResultsTable({
  results,
  state,
}: {
  results: SummaryRecord[];
  state: SearchState;
}) {
  const back = toQueryString(state);

  // Highlight the terms the query actually matched on. Owner search sends the
  // whole phrase as one LIKE, so it highlights as one phrase; address search
  // matches house number and street separately, so its terms highlight
  // individually.
  const ownerTerms = state.mode === "owner" ? [state.q] : [];
  const addressTerms = state.mode === "address" ? state.q.split(/\s+/) : [];

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface">
      {/* Header is hidden on narrow screens, where rows stack instead. */}
      <div
        className={`${COLUMNS} hidden border-b border-border px-4 py-2 text-xs font-medium tracking-wide text-muted uppercase sm:grid`}
      >
        <span>Address</span>
        <span>Owner</span>
        <span>Second owner</span>
        <span className="text-right">Last sale</span>
      </div>

      <ul>
        {results.map((row) => (
          <li key={row.OBJECTID} className="border-b border-border last:border-0">
            <Link
              href={
                row.SSL
                  ? `/property/${encodeURIComponent(row.SSL)}?${back}`
                  : "#"
              }
              className={`${COLUMNS} items-baseline gap-x-4 gap-y-1 px-4 py-2.5 text-sm transition hover:bg-accent-soft max-sm:flex max-sm:flex-col`}
            >
              <span className="truncate font-medium" title={addressLine(row.PREMISEADD, row.UNITNUMBER)}>
                <Highlight
                  text={addressLine(row.PREMISEADD, row.UNITNUMBER)}
                  terms={addressTerms}
                />
              </span>
              <span className="truncate text-muted" title={row.OWNERNAME ?? ""}>
                {row.OWNERNAME?.trim() ? (
                  <Highlight text={row.OWNERNAME.trim()} terms={ownerTerms} />
                ) : (
                  "—"
                )}
              </span>
              <span className="truncate text-muted" title={row.OWNNAME2 ?? ""}>
                {row.OWNNAME2?.trim() ? (
                  <Highlight text={row.OWNNAME2.trim()} terms={ownerTerms} />
                ) : (
                  "—"
                )}
              </span>
              {/*
                A $0 sale price is accurate, not missing — it marks a transfer
                that moved no money. Showing the ACCEPTCODE beneath it says
                *why*, so a bare "$0.00" is never mistaken for a data gap or for
                the property's real market value.
              */}
              <span className="sm:text-right">
                <span className="block tabular-nums">
                  {formatValue(row.SALEPRICE, "currency") ?? "—"}
                </span>
                {saleCaveat(row.SALEPRICE, row.ACCEPTCODE) ? (
                  <span className="block text-xs text-muted">
                    {saleCaveat(row.SALEPRICE, row.ACCEPTCODE)}
                  </span>
                ) : null}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
