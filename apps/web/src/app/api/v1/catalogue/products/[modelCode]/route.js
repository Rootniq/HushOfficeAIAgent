import { NextResponse } from "next/server";
import { getCatalogueSnapshot } from "../../../../../../lib/server/catalogue.js";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export async function GET(_request, { params }) {
  const { modelCode } = await params;
  const snapshot = await getCatalogueSnapshot();
  if (!snapshot.available) return NextResponse.json({ status: "catalogue_unavailable" }, { status: 503, headers: { "Cache-Control": "no-store" } });
  const product = snapshot.products.find((item) => item.model_code === modelCode);
  if (!product) return NextResponse.json({ status: "not_found" }, { status: 404, headers: { "Cache-Control": "no-store" } });
  return NextResponse.json({ product, details: product.model_code === snapshot.product?.model_code ? snapshot.details : null }, { headers: { "Cache-Control": "no-store" } });
}
