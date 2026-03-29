"use server";

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { createApiKey } from "@/services/apikey";
import { ApiKeyType } from "@/generated/prisma/enums";

export async function createKeyAction(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/signin");
  }

  const name = formData.get("name") as string;
  const type = formData.get("type") as string;

  if (!name || !type) {
    throw new Error("Name and type are required");
  }

  const keyType = type === "SECRET" ? ApiKeyType.SECRET : ApiKeyType.PUBLIC;
  const result = await createApiKey(session.user.id, name, keyType);

  return result;
}
