"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

interface Category {
  id: string;
  name: string;
  slug: string;
  color: string;
}

interface VisaResult {
  visaNumber: string;
  tier: string;
  totalScore: number;
  starsScore: number;
  activityScore: number;
  communityScore: number;
  uniquenessScore: number;
  repoName: string;
}

export function SubmitForm({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [repoUrl, setRepoUrl] = useState(searchParams.get("repo") || "");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<VisaResult | null>(null);

  function toggleCategory(slug: string) {
    setSelectedCategories((prev) =>
      prev.includes(slug)
        ? prev.filter((s) => s !== slug)
        : prev.length < 3
          ? [...prev, slug]
          : prev
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!repoUrl.trim()) return;
    if (selectedCategories.length === 0) {
      setError("Select at least one category");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/gitvisa/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          repoUrl: repoUrl.trim(),
          categories: selectedCategories,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to verify repository");
      }

      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  if (result) {
    return (
      <div className="space-y-8">
        {/* Success card */}
        <div className="p-8 rounded-2xl border border-zinc-800 bg-zinc-900 text-center">
          <div className="mb-4">
            <TierIcon tier={result.tier} />
          </div>
          <h2 className="text-2xl font-bold mb-1">{result.tier} Visa</h2>
          <p className="text-zinc-400 mb-1 font-mono text-sm">
            {result.visaNumber}
          </p>
          <p className="text-zinc-300 mb-6">{result.repoName}</p>

          {/* Score breakdown */}
          <div className="grid grid-cols-2 gap-3 mb-8 max-w-sm mx-auto text-left">
            <ScoreRow label="Stars" score={result.starsScore} max={25} />
            <ScoreRow label="Activity" score={result.activityScore} max={25} />
            <ScoreRow label="Community" score={result.communityScore} max={25} />
            <ScoreRow
              label="Uniqueness"
              score={result.uniquenessScore}
              max={25}
            />
          </div>

          <p className="text-3xl font-bold text-violet-400 mb-6">
            {result.totalScore}
            <span className="text-lg text-zinc-500">/100</span>
          </p>

          <div className="flex gap-3 justify-center">
            <Link
              href={`/visa/${result.visaNumber}`}
              className="px-6 py-3 bg-violet-600 hover:bg-violet-500 rounded-lg text-sm font-medium transition-colors cursor-pointer"
            >
              View Visa
            </Link>
            <button
              onClick={() => {
                setResult(null);
                setRepoUrl("");
                setSelectedCategories([]);
              }}
              className="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm font-medium transition-colors cursor-pointer"
            >
              Submit Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Repo URL */}
      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-2">
          GitHub Repository URL
        </label>
        <input
          type="url"
          placeholder="https://github.com/owner/repo"
          value={repoUrl}
          onChange={(e) => setRepoUrl(e.target.value)}
          required
          className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition-colors"
        />
      </div>

      {/* Categories */}
      <div>
        <label className="block text-sm font-medium text-zinc-300 mb-2">
          Categories{" "}
          <span className="text-zinc-500">(select up to 3)</span>
        </label>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => toggleCategory(cat.slug)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                selectedCategories.includes(cat.slug)
                  ? "border-violet-500 bg-violet-500/10 text-violet-300"
                  : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading || !repoUrl.trim() || selectedCategories.length === 0}
        className="w-full px-6 py-3 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-sm font-medium transition-colors cursor-pointer"
      >
        {loading ? "Verifying..." : "Submit for Verification"}
      </button>
    </form>
  );
}

function ScoreRow({
  label,
  score,
  max,
}: {
  label: string;
  score: number;
  max: number;
}) {
  const pct = (score / max) * 100;
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-zinc-400">{label}</span>
        <span className="text-zinc-300">
          {score}/{max}
        </span>
      </div>
      <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-violet-500 rounded-full transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function TierIcon({ tier }: { tier: string }) {
  const colors: Record<string, string> = {
    PLATINUM: "text-cyan-400",
    GOLD: "text-yellow-400",
    SILVER: "text-zinc-300",
    BRONZE: "text-orange-400",
  };
  return (
    <div className={`text-5xl ${colors[tier] || colors.BRONZE}`}>
      <svg
        className="w-16 h-16 mx-auto"
        fill="currentColor"
        viewBox="0 0 24 24"
      >
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    </div>
  );
}
