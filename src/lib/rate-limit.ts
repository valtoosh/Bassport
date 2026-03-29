import { redis } from "./redis";
import { NextResponse } from "next/server";

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
}

/**
 * Check rate limit for an API key.
 * Uses a sliding window counter in Redis.
 * Window = 1 day (86400 seconds).
 */
export async function checkRateLimit(
  apiKeyId: string,
  limit: number
): Promise<RateLimitResult> {
  const now = Math.floor(Date.now() / 1000);
  const windowStart = now - 86400; // 24 hours ago
  const key = `ratelimit:${apiKeyId}`;

  try {
    // Remove old entries outside the window
    await redis.zremrangebyscore(key, 0, windowStart);

    // Count requests in current window
    const count = await redis.zcard(key);

    if (count >= limit) {
      const oldestEntry = await redis.zrange(key, 0, 0, "WITHSCORES");
      const resetTimestamp = oldestEntry.length >= 2
        ? parseInt(oldestEntry[1]) + 86400
        : now + 86400;

      return {
        allowed: false,
        remaining: 0,
        resetAt: new Date(resetTimestamp * 1000),
      };
    }

    // Add this request
    const requestId = `${now}:${Math.random().toString(36).slice(2, 8)}`;
    await redis.zadd(key, now, requestId);
    await redis.expire(key, 86400);

    return {
      allowed: true,
      remaining: limit - count - 1,
      resetAt: new Date((now + 86400) * 1000),
    };
  } catch {
    // If Redis is down, allow the request but log it
    console.warn("Rate limiting unavailable — Redis connection failed");
    return { allowed: true, remaining: limit, resetAt: new Date() };
  }
}

export function rateLimitResponse(resetAt: Date, remaining: number) {
  return NextResponse.json(
    { error: "Rate limit exceeded. Try again later." },
    {
      status: 429,
      headers: {
        "Retry-After": Math.ceil((resetAt.getTime() - Date.now()) / 1000).toString(),
        "X-RateLimit-Remaining": remaining.toString(),
        "X-RateLimit-Reset": resetAt.toISOString(),
      },
    }
  );
}
