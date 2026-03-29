import { prisma } from "@/lib/prisma";
import { ApiKeyType } from "@/generated/prisma/enums";
import { randomBytes, createHash } from "crypto";

function hashKey(key: string): string {
  return createHash("sha256").update(key).digest("hex");
}

function generateRawKey(type: ApiKeyType): string {
  const prefix = type === "SECRET" ? "bp_sk_" : "bp_pk_";
  const random = randomBytes(24).toString("base64url");
  return `${prefix}${random}`;
}

export async function createApiKey(
  userId: string,
  name: string,
  type: ApiKeyType,
  rateLimit: number = type === "SECRET" ? 1000 : 100
) {
  const rawKey = generateRawKey(type);
  const keyHash = hashKey(rawKey);
  const prefix = rawKey.slice(0, 10);

  await prisma.apiKey.create({
    data: {
      keyHash,
      prefix,
      type,
      name,
      userId,
      rateLimit,
    },
  });

  // Return the raw key — it can never be retrieved again
  return { key: rawKey, prefix };
}

export async function validateApiKey(rawKey: string) {
  const keyHash = hashKey(rawKey);

  const apiKey = await prisma.apiKey.findUnique({
    where: { keyHash },
    include: { user: true },
  });

  if (!apiKey) return null;
  if (apiKey.revokedAt) return null;

  // Update last used timestamp
  await prisma.apiKey.update({
    where: { id: apiKey.id },
    data: { lastUsedAt: new Date() },
  });

  return apiKey;
}

export async function listApiKeys(userId: string) {
  return prisma.apiKey.findMany({
    where: { userId, revokedAt: null },
    select: {
      id: true,
      prefix: true,
      type: true,
      name: true,
      rateLimit: true,
      lastUsedAt: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function revokeApiKey(id: string, userId: string) {
  const key = await prisma.apiKey.findUnique({ where: { id } });
  if (!key) throw new Error("API key not found");
  if (key.userId !== userId) throw new Error("Unauthorized");

  return prisma.apiKey.update({
    where: { id },
    data: { revokedAt: new Date() },
  });
}
