import { ArcGisError } from "@/lib/arcgis";
import { NextRequest, NextResponse } from "next/server";
import {
  PAGE_SIZE,
  addressWhere,
  countMatches,
  ownerWhere,
  searchSummaries,
} from "@/lib/itspe";

/** Guard against a bare "%" style query scanning the whole 200k-row table. */
const MIN_QUERY_LENGTH = 3;

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const query = (params.get("q") ?? "").trim();
  const mode = params.get("mode") === "address" ? "address" : "owner";
  const page = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);

  if (query.length < MIN_QUERY_LENGTH) {
    return NextResponse.json(
      { error: `Enter at least ${MIN_QUERY_LENGTH} characters.` },
      { status: 400 },
    );
  }

  const where = mode === "address" ? addressWhere(query) : ownerWhere(query);
  const offset = (page - 1) * PAGE_SIZE;

  try {
    const [total, results] = await Promise.all([
      countMatches(where),
      searchSummaries(where, offset, PAGE_SIZE),
    ]);

    return NextResponse.json({
      query,
      mode,
      page,
      pageSize: PAGE_SIZE,
      total,
      totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
      results,
    });
  } catch (error) {
    if (error instanceof ArcGisError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Unexpected error running the search." }, { status: 500 });
  }
}
