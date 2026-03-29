"use server";

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { createPassport } from "@/services/passport";
import { PassportTier } from "@/generated/prisma/enums";

export async function issuePassport(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/signin");
  }

  const agentName = formData.get("agentName") as string;
  const dateOfCreation = formData.get("dateOfCreation") as string;
  const frameworkOriginCode = formData.get("frameworkOriginCode") as string;
  const modelBase = formData.get("modelBase") as string;
  const secondaryOriginCode = formData.get("secondaryOriginCode") as string | null;
  const deployerName = formData.get("deployerName") as string;
  const deployerEmail = formData.get("deployerEmail") as string;
  const deployerGithub = formData.get("deployerGithub") as string | null;
  const organizationName = formData.get("organizationName") as string | null;
  const capabilitiesRaw = formData.get("capabilities") as string;
  const description = formData.get("description") as string;
  const avatarUrl = formData.get("avatarUrl") as string | null;
  const websiteUrl = formData.get("websiteUrl") as string | null;
  const tier = formData.get("tier") as string;

  const capabilities = capabilitiesRaw
    ? capabilitiesRaw
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean)
    : [];

  await createPassport({
    agentName,
    dateOfCreation: new Date(dateOfCreation),
    frameworkOriginCode,
    modelBase,
    secondaryOriginCode: secondaryOriginCode || undefined,
    deployerName,
    deployerEmail,
    deployerGithub: deployerGithub || undefined,
    organizationName: organizationName || undefined,
    capabilities,
    description,
    avatarUrl: avatarUrl || undefined,
    websiteUrl: websiteUrl || undefined,
    tier: tier === "PREMIUM" ? PassportTier.PREMIUM : PassportTier.BASIC,
    userId: session.user.id,
  });

  redirect("/dashboard");
}
