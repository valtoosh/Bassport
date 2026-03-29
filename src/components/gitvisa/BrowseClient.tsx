"use client";

import { useState } from "react";
import Link from "next/link";

interface Category {
  id: string;
  name: string;
  slug: string;
  color: string;
}

interface RepoResult {
  githubId: number;
  fullName: string;
  name: string;
  owner: string;
  ownerAvatar: string;
  description: string | null;
  url: string;
  language: string | null;
  stars: number;
  forks: number;
  updatedAt: string;
  topics: string[];
}

export function BrowseClient({ categories }: { categories: Category[] }) {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [sort, setSort] = useState<"stars" | "updated" | "best-match">("stars");
  const [results, setResults] = useState<RepoResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  async function handleSearch(e?: React.FormEvent) {
    e?.preventDefault();
    if (!query.trim() && !activeCategory) return;

    setLoading(true);
    setSearched(true);
    try {
      const searchQuery = [
        query.trim(),
        activeCategory ? `topic:${activeCategory}` : "",
      ]
        .filter(Boolean)
        .join(" ");

      const params = new URLSearchParams({
        q: searchQuery || "stars:>100",
        sort,
        page: "1",
      });

      const res = await fetch(`/api/gitvisa/search?${params}`);
      const data = await res.json();
      setResults(data.repos || []);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      {/* Search bar */}
      <form onSubmit={handleSearch} className="flex gap-3 mb-4">
        <input
          type="text"
          placeholder="Search repositories..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-violet-500 transition-colors"
        />
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as typeof sort)}
          className="px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-300 focus:outline-none focus:border-violet-500 cursor-pointer"
        >
          <option value="stars">Most Stars</option>
          <option value="updated">Recently Updated</option>
          <option value="best-match">Best Match</option>
        </select>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 rounded-lg text-sm font-medium transition-colors cursor-pointer"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {/* Category chips */}
      <div className="flex flex-wrap gap-2 mb-6">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => {
              setActiveCategory(activeCategory === cat.slug ? null : cat.slug);
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
              activeCategory === cat.slug
                ? "border-violet-500 bg-violet-500/10 text-violet-300"
                : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Results */}
      {loading && (
        <div className="text-center py-12 text-zinc-500">Searching GitHub...</div>
      )}

      {!loading && searched && results.length === 0 && (
        <div className="text-center py-12 text-zinc-500">
          No repositories found. Try a different search.
        </div>
      )}

      {!loading && results.length > 0 && (
        <div className="space-y-3">
          {results.map((repo) => (
            <a
              key={repo.githubId}
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start gap-4 p-5 rounded-xl border border-zinc-800 bg-zinc-900 hover:border-zinc-700 transition-all cursor-pointer"
            >
              {repo.ownerAvatar && (
                <img
                  src={repo.ownerAvatar}
                  alt={repo.owner}
                  className="w-10 h-10 rounded-lg"
                />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-zinc-100 group-hover:text-white">
                    {repo.fullName}
                  </span>
                  {repo.language && (
                    <span className="px-2 py-0.5 rounded-full text-xs bg-zinc-800 text-zinc-400">
                      {repo.language}
                    </span>
                  )}
                </div>
                <p className="text-sm text-zinc-400 line-clamp-2 mb-2">
                  {repo.description}
                </p>
                <div className="flex items-center gap-4 text-xs text-zinc-500">
                  <span>{repo.stars.toLocaleString()} stars</span>
                  <span>{repo.forks.toLocaleString()} forks</span>
                </div>
              </div>
              <Link
                href={`/library/submit?repo=${encodeURIComponent(repo.url)}`}
                onClick={(e) => e.stopPropagation()}
                className="shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium border border-violet-500/30 text-violet-400 hover:bg-violet-500/10 transition-colors cursor-pointer"
              >
                Get Visa
              </Link>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
