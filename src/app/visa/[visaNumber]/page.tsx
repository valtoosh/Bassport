import { notFound } from "next/navigation";
import Link from "next/link";
import { getVisaByNumber } from "@/services/visa";
import { VisaCard } from "@/components/gitvisa/VisaCard";

export default async function VisaPage({
  params,
}: {
  params: Promise<{ visaNumber: string }>;
}) {
  const { visaNumber } = await params;
  const visa = await getVisaByNumber(visaNumber);

  if (!visa) notFound();

  const repo = visa.repo;
  const categories = repo.categories.map((rc) => rc.category);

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
            <Link
              href="/library/submit"
              className="px-4 py-2 bg-violet-600 hover:bg-violet-500 rounded-lg text-sm font-medium transition-colors cursor-pointer"
            >
              Submit Repo
            </Link>
          </div>
        </div>
      </nav>

      {/* Visa Card */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-center mb-12">
            <VisaCard
              visaNumber={visa.visaNumber}
              tier={visa.tier}
              repoFullName={repo.fullName}
              owner={repo.owner}
              language={repo.language}
              stars={repo.stars}
              totalScore={visa.totalScore}
              issuedAt={visa.issuedAt.toISOString().split("T")[0]}
            />
          </div>

          {/* Score Breakdown */}
          <div className="max-w-lg mx-auto mb-12">
            <h2 className="text-lg font-semibold mb-4 text-center">
              Score Breakdown
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <ScoreCard
                label="Stars"
                score={visa.starsScore}
                max={25}
                desc={`${repo.stars.toLocaleString()} stars`}
              />
              <ScoreCard
                label="Activity"
                score={visa.activityScore}
                max={25}
                desc={`${repo.commitFrequency.toFixed(1)} commits/week`}
              />
              <ScoreCard
                label="Community"
                score={visa.communityScore}
                max={25}
                desc={`${repo.forks.toLocaleString()} forks, ${repo.contributors} contributors`}
              />
              <ScoreCard
                label="Uniqueness"
                score={visa.uniquenessScore}
                max={25}
                desc="Topic novelty within category"
              />
            </div>
          </div>

          {/* Repo Info */}
          <div className="max-w-lg mx-auto space-y-4">
            <div className="p-5 rounded-xl border border-zinc-800 bg-zinc-900">
              <h3 className="font-semibold mb-2">{repo.fullName}</h3>
              {repo.description && (
                <p className="text-sm text-zinc-400 mb-3">
                  {repo.description}
                </p>
              )}
              <div className="flex flex-wrap gap-2 mb-3">
                {categories.map((cat) => (
                  <span
                    key={cat.id}
                    className="px-2 py-0.5 rounded-full text-xs border border-zinc-700 text-zinc-400"
                  >
                    {cat.name}
                  </span>
                ))}
              </div>
              <a
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-violet-400 hover:text-violet-300 cursor-pointer"
              >
                View on GitHub
              </a>
            </div>

            {/* Embed */}
            <div className="p-5 rounded-xl border border-zinc-800 bg-zinc-900">
              <h3 className="font-semibold mb-2">Add to your README</h3>
              <code className="block p-3 bg-zinc-950 rounded-lg text-xs text-zinc-400 overflow-x-auto">
                {`[![GitVisa](${process.env.NEXT_PUBLIC_APP_URL || ""}/api/gitvisa/badge/${visa.visaNumber})](${process.env.NEXT_PUBLIC_APP_URL || ""}/visa/${visa.visaNumber})`}
              </code>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 px-6 text-center">
        <p className="text-zinc-400 mb-4">
          Get your own repo verified and earn a GitVisa passport
        </p>
        <Link
          href="/library/submit"
          className="inline-block px-6 py-3 bg-violet-600 hover:bg-violet-500 rounded-lg text-sm font-medium transition-colors cursor-pointer"
        >
          Submit Your Repo
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800 py-8 px-6">
        <div className="max-w-6xl mx-auto text-center text-sm text-zinc-500">
          Verified by GitVisa — powered by{" "}
          <Link
            href="/"
            className="text-violet-400 hover:text-violet-300 cursor-pointer"
          >
            Bassport
          </Link>
        </div>
      </footer>
    </div>
  );
}

function ScoreCard({
  label,
  score,
  max,
  desc,
}: {
  label: string;
  score: number;
  max: number;
  desc: string;
}) {
  const pct = (score / max) * 100;
  return (
    <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium text-zinc-300">{label}</span>
        <span className="text-sm font-semibold text-violet-400">
          {score}/{max}
        </span>
      </div>
      <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden mb-2">
        <div
          className="h-full bg-violet-500 rounded-full"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-xs text-zinc-500">{desc}</p>
    </div>
  );
}
