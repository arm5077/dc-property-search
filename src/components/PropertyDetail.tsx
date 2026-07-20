import AssessmentBreakdown from "@/components/AssessmentBreakdown";
import StatTiles from "@/components/StatTiles";
import TaxHistoryChart from "@/components/TaxHistoryChart";
import {
  DETAIL_GROUPS,
  TAX_YEAR_COLUMNS,
  TAX_YEAR_PREFIXES,
  addressLine,
  formatValue,
  taxHistorySeries,
} from "@/lib/fields";
import type { FullRecord } from "@/lib/itspe";
import SaleHistory from "@/components/SaleHistory";
import { latestQualifiedSale, type SaleRecord } from "@/lib/sales";

function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-xl border border-border bg-surface p-5 ${className}`}>
      {children}
    </section>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-border px-2.5 py-0.5 text-xs font-medium">
      {children}
    </span>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-border py-2 last:border-0 sm:flex-row sm:gap-4">
      <dt className="text-sm text-muted sm:w-52 sm:shrink-0">{label}</dt>
      <dd className="text-sm font-medium break-words">{value}</dd>
    </div>
  );
}

/**
 * The tax table stays alongside the chart rather than being replaced by it —
 * a chart needs a table view for the values it only encodes as length.
 */
function TaxHistoryTable({ property }: { property: FullRecord }) {
  const rows = TAX_YEAR_PREFIXES.map((prefix) => {
    const year = property[`${prefix}YEAR`];
    const cells = TAX_YEAR_COLUMNS.map(({ suffix }) => property[`${prefix}${suffix}`]);
    const hasData = cells.some((c) => typeof c === "number" && c !== 0);
    return { prefix, year, cells, hasData };
  }).filter((r) => r.year || r.hasData);

  if (rows.length === 0) return null;

  return (
    <details className="mt-6 border-t border-border pt-4">
      <summary className="cursor-pointer text-sm font-medium text-muted hover:text-foreground">
        Full tax table — penalties, interest, fees, balances
      </summary>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[44rem] border-collapse text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="py-2 pr-4 font-medium text-muted">Period</th>
              <th className="py-2 pr-4 font-medium text-muted">Year</th>
              {TAX_YEAR_COLUMNS.map((c) => (
                <th key={c.suffix} className="py-2 pr-4 text-right font-medium text-muted">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.prefix} className="border-b border-border last:border-0">
                <td className="py-2 pr-4 font-mono text-xs text-muted">{row.prefix}</td>
                <td className="py-2 pr-4 font-medium">{formatValue(row.year) ?? "—"}</td>
                {row.cells.map((cell, i) => (
                  <td key={i} className="py-2 pr-4 text-right tabular-nums">
                    {formatValue(cell, "currency") ?? "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export default function PropertyDetail({
  property,
  saleHistory,
  salesFailed,
}: {
  property: FullRecord;
  saleHistory: SaleRecord[];
  salesFailed: boolean;
}) {
  const headline = addressLine(
    property.PREMISEADD as string | null,
    property.UNITNUMBER as string | null,
  );
  const series = taxHistorySeries(property);
  const marketSale = latestQualifiedSale(saleHistory);

  const pills = [
    property.PRMS_WARD ? `Ward ${formatValue(property.PRMS_WARD)}` : null,
    formatValue(property.NBHDNAME),
    property.CLASSTYPE ? `Class ${formatValue(property.CLASSTYPE)}` : null,
    property.HSTDCODE ? `Homestead ${formatValue(property.HSTDCODE)}` : null,
  ].filter((pill): pill is string => Boolean(pill));

  return (
    <div className="flex flex-col gap-4">
      <header className="rounded-xl border border-border bg-gradient-to-b from-accent-soft to-surface p-6">
        <p className="font-mono text-xs tracking-wide text-muted uppercase">
          SSL {formatValue(property.SSL) ?? "—"}
        </p>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-balance">
          {headline}
        </h1>
        {property.OWNERNAME ? (
          <p className="mt-2 text-sm text-muted">
            {formatValue(property.OWNERNAME)}
            {property.OWNNAME2 ? ` • ${formatValue(property.OWNNAME2)}` : ""}
          </p>
        ) : null}
        {pills.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {pills.map((pill) => (
              <Pill key={pill}>{pill}</Pill>
            ))}
          </div>
        ) : null}
      </header>

      <StatTiles property={property} marketSale={marketSale} />

      <Card>
        <AssessmentBreakdown property={property} />
      </Card>

      <Card>
        {salesFailed ? (
          <>
            <h2 className="text-base font-semibold">Sale history</h2>
            <p className="mt-1 text-sm text-muted">
              The CAMA sales service could not be reached, so sale history is
              unavailable. The tax-roll transfer below is still shown.
            </p>
          </>
        ) : (
          <SaleHistory history={saleHistory} />
        )}
      </Card>

      {series.length > 1 ? (
        <Card>
          <TaxHistoryChart series={series} />
          <TaxHistoryTable property={property} />
        </Card>
      ) : (
        <Card>
          <TaxHistoryTable property={property} />
        </Card>
      )}

      {/* Field groups sit two-up on wide screens so the page stops being one
          long column of label/value pairs. */}
      <div className="grid gap-4 lg:grid-cols-2">
        {DETAIL_GROUPS.map((group) => {
          const rows = group.fields
            .map((field) => ({
              label: field.label,
              value: formatValue(property[field.key], field.format),
            }))
            .filter((r): r is { label: string; value: string } => r.value !== null);

          if (rows.length === 0) return null;

          return (
            <Card key={group.title}>
              <h2 className="text-base font-semibold">{group.title}</h2>
              {group.description ? (
                <p className="mt-1 text-sm text-muted">{group.description}</p>
              ) : null}
              <dl className="mt-3">
                {rows.map((row) => (
                  <Row key={row.label} label={row.label} value={row.value} />
                ))}
              </dl>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
