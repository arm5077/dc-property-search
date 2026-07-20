import { compactCurrency, formatValue, saleCaveat } from "@/lib/fields";
import type { FullRecord } from "@/lib/itspe";
import type { SaleRecord } from "@/lib/sales";

const percent = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });

function Tile({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string | null;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface px-4 py-3">
      <p className="text-xs tracking-wide text-muted uppercase">{label}</p>
      <p className="mt-1 text-xl font-semibold">{value}</p>
      {sub ? <p className="mt-0.5 text-xs text-muted">{sub}</p> : null}
    </div>
  );
}

export default function StatTiles({
  property,
  marketSale,
}: {
  property: FullRecord;
  marketSale: SaleRecord | null;
}) {
  const newTotal = property.NEWTOTAL;
  const oldTotal = property.OLDTOTAL;

  // Change vs the prior assessment. Deliberately rendered in neutral ink with a
  // direction arrow rather than green/red: a rising assessment is not
  // inherently good or bad, and status colors are reserved for real status.
  let change: string | null = null;
  if (typeof newTotal === "number" && typeof oldTotal === "number" && oldTotal > 0) {
    const delta = ((newTotal - oldTotal) / oldTotal) * 100;
    const arrow = delta > 0 ? "↑" : delta < 0 ? "↓" : "→";
    change = `${arrow} ${percent.format(Math.abs(delta))}% vs prior`;
  }

  const saleDate = formatValue(property.SALEDATE, "date");

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <Tile
        label="Assessed value"
        value={compactCurrency(newTotal) ?? "—"}
        sub={change}
      />
      <Tile
        label="Annual tax"
        value={compactCurrency(property.ANNUALTAX) ?? "—"}
        sub={
          typeof property.TAXRATE === "number" && property.TAXRATE > 0
            ? `Rate ${property.TAXRATE}`
            : null
        }
      />
      <Tile
        label="Land area"
        value={formatValue(property.LANDAREA, "area") ?? "—"}
      />
      {/*
        Prefer the last *qualified* sale from CAMA — that is the number a reader
        means by "what did it sell for". The tax roll's own transfer is often a
        $0 trust re-titling that overwrote the real purchase, so it is only the
        fallback, and then always with its caveat attached.
      */}
      {marketSale ? (
        <Tile
          label="Last market sale"
          value={compactCurrency(marketSale.SALE_PRICE) ?? "—"}
          sub={
            [formatValue(marketSale.SALE_DATE, "date"), "Arms-length"]
              .filter(Boolean)
              .join(" · ") || null
          }
        />
      ) : (
        <Tile
          label="Last transfer"
          value={compactCurrency(property.SALEPRICE) ?? "—"}
          sub={
            [saleCaveat(property.SALEPRICE, property.ACCEPTCODE), saleDate]
              .filter(Boolean)
              .join(" · ") || null
          }
        />
      )}
    </div>
  );
}
