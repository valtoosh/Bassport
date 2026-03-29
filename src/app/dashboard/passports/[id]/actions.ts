"use server";

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { revokePassport, renewPassport } from "@/services/passport";

export async function revokePassportAction(passportNumber: string) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/signin");
  }

  await revokePassport(passportNumber, session.user.id);
  redirect("/dashboard");
}

export async function renewPassportAction(passportNumber: string) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/signin");
  }

  await renewPassport(passportNumber, session.user.id);
  redirect(`/dashboard/passports/${passportNumber}`);
}
