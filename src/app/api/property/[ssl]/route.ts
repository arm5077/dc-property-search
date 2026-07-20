import { ArcGisError } from "@/lib/arcgis";
import { NextResponse } from "next/server";
import { getPropertyBySsl } from "@/lib/itspe";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ ssl: string }> },
) {
  const { ssl } = await params;
  const decoded = decodeURIComponent(ssl);

  try {
    const property = await getPropertyBySsl(decoded);
    if (!property) {
      return NextResponse.json(
        { error: `No property found with SSL ${decoded}.` },
        { status: 404 },
      );
    }
    return NextResponse.json({ property });
  } catch (error) {
    if (error instanceof ArcGisError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Unexpected error loading the property." }, { status: 500 });
  }
}
