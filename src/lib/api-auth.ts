import { NextRequest, NextResponse } from "next/server";
import { validateApiKey } from "@/services/apikey";
import { ApiKeyType } from "@/generated/prisma/enums";
import { checkRateLimit, rateLimitResponse } from "./rate-limit";

export async function authenticateApiKey(
  req: NextRequest,
  requiredType?: ApiKeyType
) {
  const apiKeyHeader = req.headers.get("x-api-key");

  if (!apiKeyHeader) {
    return {
      error: NextResponse.json(
        { error: "Missing X-API-Key header" },
        { status: 401 }
      ),
    };
  }

  const apiKey = await validateApiKey(apiKeyHeader);

  if (!apiKey) {
    return {
      error: NextResponse.json(
        { error: "Invalid or revoked API key" },
        { status: 401 }
      ),
    };
  }

  if (requiredType && apiKey.type !== requiredType) {
    return {
      error: NextResponse.json(
        {
          error: `This endpoint requires a ${requiredType === "SECRET" ? "secret (bp_sk_*)" : "public (bp_pk_*)"} API key`,
        },
        { status: 403 }
      ),
    };
  }

  // Enforce rate limiting
  const { allowed, remaining, resetAt } = await checkRateLimit(
    apiKey.id,
    apiKey.rateLimit
  );

  if (!allowed) {
    return { error: rateLimitResponse(resetAt, remaining) };
  }

  return { apiKey, rateLimit: { remaining, resetAt } };
}
