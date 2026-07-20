import { formatValue, type TaxYearPoint } from "@/lib/fields";

const PLOT_HEIGHT = 150;

/**
 * Annual property tax by year. Bars rather than a line: these are discrete
 * yearly billings, not a continuous measure.
 *
 * Built from HTML boxes rather than SVG on purpose. A full-width SVG needs
 * preserveAspectRatio="none", which scales x and y unequally and turns a 4px
 * corner radius into a stretched ellipse. HTML bars keep the radius, the 2px
 * gaps, and the label type geometrically correct at every width.
 */
export default function TaxHistoryChart({ series }: { series: TaxYearPoint[] }) {
  const max = Math.max(...series.map((p) => p.tax));
  if (!Number.isFinite(max) || max <= 0) return null;

  const peakIndex = series.findIndex((p) => p.tax === max);
  const lastIndex = series.length - 1;

  return (
    <figure className="m-0">
      <figcaption className="text-base font-semibold">Annual tax by year</figcaption>
      <p className="mt-1 mb-4 text-sm text-muted">
        Tax billed each year, oldest to most recent. The most recent year is
        often only partly billed, so a lower final bar is not necessarily a
        decrease. A $0 year means no tax was billed in the extract, not missing
        data.
      </p>

      <div
        role="img"
        aria-label={`Annual tax from ${series[0].year} to ${series[lastIndex].year}, peaking at ${formatValue(max, "currency")} in ${series[peakIndex].year}`}
        className="flex items-end gap-[2px] border-b border-[var(--viz-axis)]"
        style={{ height: PLOT_HEIGHT }}
      >
        {series.map((point) => (
          <div
            key={point.year}
            title={`${point.year}: ${formatValue(point.tax, "currency")}`}
            className="flex-1"
            style={{
              // A nonzero-but-tiny year still gets a visible sliver rather than
              // rounding away to nothing.
              height: point.tax > 0 ? `max(3px, ${(point.tax / max) * 100}%)` : 0,
              background: "var(--series-1)",
              borderRadius: "4px 4px 0 0",
            }}
          />
        ))}
      </div>

      <div className="flex gap-[2px]">
        {series.map((point, index) => (
          <div key={point.year} className="flex-1 px-0.5 text-center">
            <div className="truncate text-[11px] tabular-nums text-muted">{point.year}</div>
            {/* Selective direct labels — peak and most recent only, never every bar. */}
            {index === peakIndex || index === lastIndex ? (
              <div className="truncate text-[11px] font-medium tabular-nums">
                {formatValue(point.tax, "currency")}
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </figure>
  );
}
