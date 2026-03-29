import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { SubmitForm } from "@/components/gitvisa/SubmitForm";

export default async function SubmitPage() {
  const session = await auth();
  if (!session?.user) redirect("/signin");

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
  });

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-50 font-[family-name:var(--font-geist-sans)]">
      {/* Nav */}
      <nav className="border-b border-zinc-800 bg-[#09090B]/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/library" className="text-xl font-bold tracking-tight">
            <span className="text-violet-500">Git</span>
            <span className="text-zinc-50">Visa</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/library"
              className="text-sm text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
            >
              Browse
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-6 py-16">
        <h1 className="text-3xl font-bold mb-2">Submit Your Repository</h1>
        <p className="text-zinc-400 mb-10">
          Get your GitHub repo verified and earn a GitVisa passport with an
          automated tier based on stars, activity, community, and uniqueness.
        </p>

        <SubmitForm categories={categories} />
      </div>
    </div>
  );
}
