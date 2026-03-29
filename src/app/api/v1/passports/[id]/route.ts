import { NextRequest, NextResponse } from "next/server";
import { authenticateApiKey } from "@/lib/api-auth";
import { getPassport } from "@/services/passport";

// GET /api/v1/passports/:id — Get passport details
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { apiKey, error } = await authenticateApiKey(req, "SECRET");
  if (error) return error;

  const { id } = await params;
  const passport = await getPassport(id);

  if (!passport) {
    return NextResponse.json({ error: "Passport not found" }, { status: 404 });
  }

  if (passport.userId !== apiKey!.userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  return NextResponse.json({ passport });
}
