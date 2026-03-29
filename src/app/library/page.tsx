import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { BrowseClient } from "@/components/gitvisa/BrowseClient";

export default async function LibraryPage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
  });

  const recentVisas = await prisma.visa.findMany({
    include: {
      repo: {
        include: { categories: { include: { category: true } } },
      },
    },
    orderBy: { issuedAt: "desc" },
    take: 6,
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
              href="/library/submit"
              className="px-4 py-2 bg-violet-600 hover:bg-violet-500 rounded-lg text-sm font-medium transition-colors cursor-pointer"
            >
              Submit Repo
            </Link>
            <Link
              href="/"
              className="text-sm text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
            >
              Bassport
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl font-bold tracking-tight mb-4">
            Discover the best{" "}
            <span className="text-violet-400">open-source</span> repos
          </h1>
          <p className="text-lg text-zinc-400 mb-8 max-w-2xl mx-auto">
            Browse top GitHub repositories by category. Submit your project to
            get verified and earn a GitVisa passport.
          </p>
        </div>
      </section>

      {/* Categories */}
      <section className="px-6 pb-12">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-xl font-semibold mb-6">Browse by Category</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/library?category=${cat.slug}`}
                className="group flex items-center gap-3 p-4 rounded-xl border border-zinc-800 bg-zinc-900 hover:border-zinc-700 transition-all cursor-pointer"
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-lg font-bold"
                  style={{ backgroundColor: cat.color + "20", color: cat.color }}
                >
                  {cat.name[0]}
                </div>
                <div>
                  <p className="text-sm font-medium text-zinc-100 group-hover:text-white">
                    {cat.name}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Search & Browse */}
      <section className="px-6 pb-12">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-xl font-semibold mb-6">Search Repositories</h2>
          <BrowseClient categories={categories} />
        </div>
      </section>

      {/* Recent Visas */}
      {recentVisas.length > 0 && (
        <section className="px-6 pb-20">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-xl font-semibold mb-6">Recently Verified</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentVisas.map((visa) => (
                <Link
                  key={visa.id}
                  href={`/visa/${visa.visaNumber}`}
                  className="group p-5 rounded-xl border border-zinc-800 bg-zinc-900 hover:border-zinc-700 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-mono text-zinc-500">
                      {visa.visaNumber}
                    </span>
                    <TierBadge tier={visa.tier} />
                  </div>
                  <p className="font-semibold text-zinc-100 group-hover:text-white mb-1">
                    {visa.repo.fullName}
                  </p>
                  <p className="text-sm text-zinc-400 line-clamp-2">
                    {visa.repo.description}
                  </p>
                  <div className="flex items-center gap-3 mt-3 text-xs text-zinc-500">
                    <span>
                      {visa.repo.stars.toLocaleString()} stars
                    </span>
                    <span>Score: {visa.totalScore}/100</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-zinc-800 py-8 px-6">
        <div className="max-w-6xl mx-auto text-center text-sm text-zinc-500">
          GitVisa is an open-source project by{" "}
          <Link href="/" className="text-violet-400 hover:text-violet-300 cursor-pointer">
            Bassport
          </Link>{" "}
          — Identity for AI Agents
        </div>
      </footer>
    </div>
  );
}

function TierBadge({ tier }: { tier: string }) {
  const colors: Record<string, string> = {
    PLATINUM: "bg-cyan-500/10 text-cyan-400 border-cyan-500/30",
    GOLD: "bg-yellow-500/10 text-yellow-400 border-yellow-500/30",
    SILVER: "bg-zinc-400/10 text-zinc-300 border-zinc-400/30",
    BRONZE: "bg-orange-500/10 text-orange-400 border-orange-500/30",
  };
  return (
    <span
      className={`px-2 py-0.5 rounded-full text-xs font-semibold border ${colors[tier] || colors.BRONZE}`}
    >
      {tier}
    </span>
  );
}
