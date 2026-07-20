import { formatValue } from "@/lib/fields";
import { isQualifiedSale, type SaleRecord } from "@/lib/sales";

/**
 * Full sale history from the CAMA sales table.
 *
 * This exists because ITSPE stores only the most recent transfer, so a parcel
 * bought at market and later moved into a trust shows $0 there with the real
 * purchase price nowhere in that dataset. Qualified sales are marked, since
 * those are the arms-length ones a reader actually means by "sold for".
 */
export default function SaleHistory({ history }: { history: SaleRecord[] }) {
  if (history.length === 0) {
    return (
      <>
        <h2 className="text-base font-semibold">Sale history</h2>
        <p className="mt-1 text-sm text-muted">
          No sales recorded for this parcel in the CAMA sales table.
        </p>
      </>
    );
  }

  return (
    <>
      <h2 className="text-base font-semibold">Sale history</h2>
      <p className="mt-1 mb-4 text-sm text-muted">
        Every recorded transfer, newest first — from DC&apos;s CAMA sales table
        rather than the tax roll, which keeps only the latest one.{" "}
        <strong className="font-medium text-foreground">Qualified</strong> marks
        an arms-length sale the assessor treats as market evidence; unqualified
        covers trust transfers, family sales and foreclosures.
      </p>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[30rem] border-collapse text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="py-2 pr-4 font-medium text-muted">Date</th>
              <th className="py-2 pr-4 text-right font-medium text-muted">Price</th>
              <th className="py-2 pr-4 font-medium text-muted">Type</th>
              <th className="py-2 font-medium text-muted">Code</th>
            </tr>
          </thead>
          <tbody>
            {history.map((sale, index) => {
              const qualified = isQualifiedSale(sale);
              return (
                <tr
                  key={`${sale.SALE_DATE}-${index}`}
                  className="border-b border-border last:border-0"
                >
                  <td className="py-2 pr-4 whitespace-nowrap">
                    {formatValue(sale.SALE_DATE, "date") ?? "—"}
                  </td>
                  <td
                    className={`py-2 pr-4 text-right tabular-nums ${
                      qualified ? "font-semibold" : ""
                    }`}
                  >
                    {formatValue(sale.SALE_PRICE, "currency") ?? "—"}
                  </td>
                  <td className="py-2 pr-4">
                    {/* Label + text, never a color swatch alone. */}
                    <span
                      className={
                        qualified
                          ? "rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent"
                          : "text-xs text-muted"
                      }
                    >
                      {qualified ? "Qualified" : "Unqualified"}
                    </span>
                  </td>
                  <td className="py-2 font-mono text-xs text-muted">
                    {sale.SALE_CODE?.trim() || "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
