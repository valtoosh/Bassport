import { prisma } from "@/lib/prisma";

export interface VerificationResult {
  valid: boolean;
  passport: {
    passportNumber: string;
    agentName: string;
    frameworkOrigin: string;
    modelBase: string;
    status: string;
    expiryDate: string;
    deployerName: string;
    organizationName: string | null;
    capabilities: string[];
    description: string;
    tier: string;
  } | null;
  verification: {
    timestamp: string;
    onChainVerified: boolean;
  };
  error?: string;
}

export async function verifyPassport(
  passportNumber: string,
  apiKeyId: string,
  ipAddress?: string
): Promise<VerificationResult> {
  const passport = await prisma.passport.findUnique({
    where: { passportNumber },
    include: { frameworkOrigin: true },
  });

  const timestamp = new Date().toISOString();

  if (!passport) {
    // Can't log without a passport ID — skip logging for not-found
    return {
      valid: false,
      passport: null,
      verification: { timestamp, onChainVerified: false },
      error: "Passport not found",
    };
  }

  // Auto-expire if past expiry date
  if (passport.status === "ACTIVE" && passport.expiryDate < new Date()) {
    await prisma.passport.update({
      where: { passportNumber },
      data: { status: "EXPIRED" },
    });
    passport.status = "EXPIRED";
  }

  const valid = passport.status === "ACTIVE";

  // Log verification using the passport ID we already have (no second query)
  await prisma.verificationLog.create({
    data: {
      passportId: passport.id,
      apiKeyId,
      responseStatus: 200,
      onChainVerified: false,
      ipAddress,
    },
  });

  return {
    valid,
    passport: {
      passportNumber: passport.passportNumber,
      agentName: passport.agentName,
      frameworkOrigin: passport.frameworkOrigin.name,
      modelBase: passport.modelBase,
      status: passport.status,
      expiryDate: passport.expiryDate.toISOString(),
      deployerName: passport.deployerName,
      organizationName: passport.organizationName,
      capabilities: passport.capabilities,
      description: passport.description,
      tier: passport.tier,
    },
    verification: {
      timestamp,
      onChainVerified: false, // TODO: implement on-chain cross-check for Premium
    },
  };
}
