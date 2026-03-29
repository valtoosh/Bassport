import { NextRequest, NextResponse } from "next/server";
import { authenticateApiKey } from "@/lib/api-auth";
import { revokePassport } from "@/services/passport";

// POST /api/v1/passports/:id/revoke — Revoke a passport
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { apiKey, error } = await authenticateApiKey(req, "SECRET");
  if (error) return error;

  try {
    const { id } = await params;
    const passport = await revokePassport(id, apiKey!.userId);
    return NextResponse.json({ passport });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    const status = message.includes("not found") ? 404 : message.includes("Unauthorized") ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
