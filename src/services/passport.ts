import { prisma } from "@/lib/prisma";
import { PassportStatus, PassportTier } from "@/generated/prisma/enums";
import { nanoid } from "nanoid";

function generatePassportNumber(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // No 0/O/1/I to avoid confusion
  let id = "";
  for (let i = 0; i < 8; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return `BP-${id}`;
}

export interface CreatePassportInput {
  agentName: string;
  dateOfCreation: Date;
  frameworkOriginCode: string;
  modelBase: string;
  secondaryOriginCode?: string;
  deployerName: string;
  deployerEmail: string;
  deployerGithub?: string;
  organizationName?: string;
  capabilities: string[];
  description: string;
  avatarUrl?: string;
  websiteUrl?: string;
  tier: PassportTier;
  userId: string;
}

export async function createPassport(input: CreatePassportInput) {
  // Validate framework origin exists
  const origin = await prisma.frameworkOrigin.findUnique({
    where: { code: input.frameworkOriginCode },
  });
  if (!origin) {
    throw new Error(`Unknown framework origin: ${input.frameworkOriginCode}`);
  }

  // Enforce one passport per agent per deployer
  const existing = await prisma.passport.findUnique({
    where: {
      userId_agentName: {
        userId: input.userId,
        agentName: input.agentName,
      },
    },
  });

  if (existing && existing.status !== "REVOKED") {
    throw new Error(
      `Agent "${input.agentName}" already has an active passport (${existing.passportNumber}). Revoke it first to issue a new one.`
    );
  }

  // Generate unique passport number
  let passportNumber: string;
  let attempts = 0;
  do {
    passportNumber = generatePassportNumber();
    const exists = await prisma.passport.findUnique({
      where: { passportNumber },
    });
    if (!exists) break;
    attempts++;
  } while (attempts < 10);

  if (attempts >= 10) {
    throw new Error("Failed to generate unique passport number");
  }

  const now = new Date();
  const expiryDate = new Date(now);
  expiryDate.setFullYear(expiryDate.getFullYear() + 1);

  return prisma.passport.create({
    data: {
      passportNumber,
      agentName: input.agentName,
      dateOfCreation: input.dateOfCreation,
      dateOfIssuance: now,
      expiryDate,
      frameworkOriginCode: input.frameworkOriginCode,
      modelBase: input.modelBase,
      secondaryOriginCode: input.secondaryOriginCode,
      deployerName: input.deployerName,
      deployerEmail: input.deployerEmail,
      deployerGithub: input.deployerGithub,
      organizationName: input.organizationName,
      capabilities: input.capabilities,
      description: input.description,
      avatarUrl: input.avatarUrl,
      websiteUrl: input.websiteUrl,
      tier: input.tier,
      userId: input.userId,
    },
    include: {
      frameworkOrigin: true,
    },
  });
}

export async function getPassport(passportNumber: string) {
  return prisma.passport.findUnique({
    where: { passportNumber },
    include: { frameworkOrigin: true },
  });
}

export async function listPassports(userId: string) {
  return prisma.passport.findMany({
    where: { userId },
    include: { frameworkOrigin: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function revokePassport(passportNumber: string, userId: string) {
  const passport = await prisma.passport.findUnique({
    where: { passportNumber },
  });

  if (!passport) throw new Error("Passport not found");
  if (passport.userId !== userId) throw new Error("Unauthorized");
  if (passport.status === "REVOKED") throw new Error("Passport already revoked");

  return prisma.passport.update({
    where: { passportNumber },
    data: { status: PassportStatus.REVOKED },
    include: { frameworkOrigin: true },
  });
}

export async function renewPassport(passportNumber: string, userId: string) {
  const passport = await prisma.passport.findUnique({
    where: { passportNumber },
  });

  if (!passport) throw new Error("Passport not found");
  if (passport.userId !== userId) throw new Error("Unauthorized");
  if (passport.status === "REVOKED") throw new Error("Cannot renew a revoked passport");

  const newExpiry = new Date(passport.expiryDate);
  newExpiry.setFullYear(newExpiry.getFullYear() + 1);

  return prisma.passport.update({
    where: { passportNumber },
    data: {
      expiryDate: newExpiry,
      status: PassportStatus.ACTIVE,
    },
    include: { frameworkOrigin: true },
  });
}

export async function checkExpiredPassports() {
  const now = new Date();
  return prisma.passport.updateMany({
    where: {
      status: PassportStatus.ACTIVE,
      expiryDate: { lt: now },
    },
    data: { status: PassportStatus.EXPIRED },
  });
}
