import { NextRequest, NextResponse } from "next/server";
import { checkExpiredPassports } from "@/services/passport";

// GET /api/cron/expire-passports
// Called by external cron (Vercel Cron, Railway, etc.)
// Protected by a shared secret in the Authorization header.
export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await checkExpiredPassports();

  return NextResponse.json({
    expired: result.count,
    timestamp: new Date().toISOString(),
  });
}
