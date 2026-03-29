import { NextRequest, NextResponse } from "next/server";
import { authenticateApiKey } from "@/lib/api-auth";
import { createPassport, listPassports } from "@/services/passport";
import { createPassportSchema } from "@/lib/validations";

// POST /api/v1/passports — Issue a new passport
export async function POST(req: NextRequest) {
  const { apiKey, error } = await authenticateApiKey(req, "SECRET");
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = createPassportSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const passport = await createPassport({
      ...parsed.data,
      userId: apiKey!.userId,
    });

    return NextResponse.json({ passport }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    if (message.includes("already has an active passport")) {
      return NextResponse.json(
        { error: "This agent already has an active passport. Revoke it first to issue a new one." },
        { status: 409 }
      );
    }
    console.error("Passport creation error:", err);
    return NextResponse.json(
      { error: "Failed to create passport" },
      { status: 500 }
    );
  }
}

// GET /api/v1/passports — List deployer's passports
export async function GET(req: NextRequest) {
  const { apiKey, error } = await authenticateApiKey(req, "SECRET");
  if (error) return error;

  const passports = await listPassports(apiKey!.userId);
  return NextResponse.json({ passports });
}
