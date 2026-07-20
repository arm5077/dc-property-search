import { ArcGisError } from "@/lib/arcgis";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import PropertyDetail from "@/components/PropertyDetail";
import { getPropertyBySsl } from "@/lib/itspe";
import { getSaleHistory, type SaleRecord } from "@/lib/sales";
import { parseSearchParams, toQueryString } from "@/lib/search-params";

type Props = {
  params: Promise<{ ssl: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { ssl } = await params;
  return { title: `SSL ${decodeURIComponent(ssl)} — DC Property Records` };
}

export default async function PropertyPage({ params, searchParams }: Props) {
  const { ssl } = await params;
  const decoded = decodeURIComponent(ssl);
  const state = parseSearchParams(await searchParams);

  // Preserve the originating search so "Back to results" returns to the exact
  // page the user came from rather than a blank search.
  const backHref = state.q ? `/?${toQueryString(state)}` : "/";

  let property;
  let saleHistory: SaleRecord[] = [];
  let salesFailed = false;

  try {
    // The two services are independent: sale history is supplementary, so a
    // CAMA outage degrades that one section rather than failing the page.
    const [propertyResult, salesResult] = await Promise.allSettled([
      getPropertyBySsl(decoded),
      getSaleHistory(decoded),
    ]);

    if (propertyResult.status === "rejected") throw propertyResult.reason;
    property = propertyResult.value;

    if (salesResult.status === "fulfilled") {
      saleHistory = salesResult.value;
    } else {
      salesFailed = true;
    }
  } catch (error) {
    const message =
      error instanceof ArcGisError ? error.message : "Unexpected error loading the property.";
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
        <Link href={backHref} className="text-sm text-accent hover:underline">
          ← Back to results
        </Link>
        <p className="mt-4 rounded-xl border border-border bg-surface px-4 py-3 text-sm text-red-600 dark:text-red-400">
          {message}
        </p>
      </div>
    );
  }

  if (!property) notFound();

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-8 sm:px-6">
      <Link href={backHref} className="text-sm text-accent hover:underline">
        ← Back to results
      </Link>
      <PropertyDetail
        property={property}
        saleHistory={saleHistory}
        salesFailed={salesFailed}
      />
      <footer className="border-t border-border pt-4 text-xs text-muted">
        Data: DC Office of the Chief Financial Officer, Integrated Tax System Public
        Extract, served via ArcGIS. The extract is refreshed weekly and is not a
        substitute for official records.
      </footer>
    </div>
  );
}
