import { openApiDocument } from "@/lib/openapi";
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(openApiDocument, {
    headers: {
      "Cache-Control": "public, max-age=300",
    },
  });
}
