import { NextRequest, NextResponse } from "next/server";
import { authenticateApiKey } from "@/lib/api-auth";
import { verifyPassport } from "@/services/verify";

// GET /api/v1/verify/:passportNumber — Verify a passport
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ passportNumber: string }> }
) {
  const { apiKey, error } = await authenticateApiKey(req, "PUBLIC");
  if (error) return error;

  const { passportNumber } = await params;
  const ip = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || undefined;

  const result = await verifyPassport(passportNumber, apiKey!.id, ip);

  return NextResponse.json(result);
}
