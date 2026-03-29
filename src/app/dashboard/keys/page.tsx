import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { listApiKeys } from "@/services/apikey";
import KeysClient from "./KeysClient";

export default async function ApiKeysPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/signin");
  }

  const keys = await listApiKeys(session.user.id);

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-stone-50">API Keys</h1>
        <p className="mt-2 text-sm text-stone-400">
          Manage your API keys for programmatic access to the Bassport API.
        </p>
      </div>

      <KeysClient initialKeys={keys} />
    </div>
  );
}
