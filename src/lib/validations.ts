import { z } from "zod/v4";

export const createPassportSchema = z.object({
  agentName: z.string().min(1).max(100),
  dateOfCreation: z.coerce.date(),
  frameworkOriginCode: z.string().min(2).max(5),
  modelBase: z.string().min(1).max(100),
  secondaryOriginCode: z.string().min(2).max(5).optional(),
  deployerName: z.string().min(1).max(200),
  deployerEmail: z.email(),
  deployerGithub: z.string().max(200).optional(),
  organizationName: z.string().max(200).optional(),
  capabilities: z.array(z.string().max(50)).min(1).max(20),
  description: z.string().min(1).max(500),
  avatarUrl: z.url().optional(),
  websiteUrl: z.url().optional(),
  tier: z.enum(["BASIC", "PREMIUM"]),
  walletAddress: z.string().optional(), // For Solana NFT minting
});

export const renewPassportSchema = z.object({
  passportNumber: z.string().regex(/^BP-[A-Z0-9]{8}$/),
});

export type CreatePassportInput = z.infer<typeof createPassportSchema>;
