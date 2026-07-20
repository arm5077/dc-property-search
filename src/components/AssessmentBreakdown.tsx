import { formatValue } from "@/lib/fields";
import type { FullRecord } from "@/lib/itspe";

/**
 * Land vs improvement as a single stacked bar — a two-part share of one total,
 * which is what a stacked bar is for. Both segments carry a legend swatch *and*
 * a value label, so identity never rests on color alone.
 */
export default function AssessmentBreakdown({ property }: { property: FullRecord }) {
  const land = typeof property.NEWLAND === "number" ? property.NEWLAND : 0;
  const improvement = typeof property.NEWIMPR === "number" ? property.NEWIMPR : 0;
  const total = land + improvement;

  if (total <= 0) return null;

  const landPct = (land / total) * 100;
  const parts = [
    { label: "Land", value: land, color: "var(--series-1)", pct: landPct },
    {
      label: "Improvement",
      value: improvement,
      color: "var(--series-2)",
      pct: 100 - landPct,
    },
  ];

  return (
    <figure className="m-0">
      <figcaption className="text-base font-semibold">Assessed value breakdown</figcaption>
      <p className="mt-1 mb-4 text-sm text-muted">
        How the {formatValue(total, "currency")} assessment splits between the land
        and what is built on it.
      </p>

      {/* 2px gap between segments so the boundary reads without a border. */}
      <div className="flex h-7 w-full gap-[2px] overflow-hidden">
        {parts
          .filter((part) => part.value > 0)
          .map((part) => (
            <div
              key={part.label}
              title={`${part.label}: ${formatValue(part.value, "currency")}`}
              style={{ width: `${part.pct}%`, background: part.color }}
              className="h-full first:rounded-l-md last:rounded-r-md"
            />
          ))}
      </div>

      <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
        {parts.map((part) => (
          <div key={part.label} className="flex items-baseline gap-2">
            <span
              aria-hidden
              className="size-2.5 shrink-0 translate-y-px rounded-sm"
              style={{ background: part.color }}
            />
            <div>
              <dt className="text-xs text-muted">
                {part.label} · {Math.round(part.pct)}%
              </dt>
              <dd className="text-sm font-medium tabular-nums">
                {formatValue(part.value, "currency")}
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </figure>
  );
}
