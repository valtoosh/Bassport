"use client";

interface VisaCardProps {
  visaNumber: string;
  tier: string;
  repoFullName: string;
  owner: string;
  language: string | null;
  stars: number;
  totalScore: number;
  issuedAt: string;
}

const TIER_STYLES: Record<
  string,
  {
    bg: string;
    border: string;
    accent: string;
    badge: string;
    glow: string;
    shimmer?: boolean;
  }
> = {
  PLATINUM: {
    bg: "bg-[#0A0A0F]",
    border: "border-transparent",
    accent: "text-cyan-400",
    badge: "from-cyan-400 via-purple-400 to-pink-400",
    glow: "shadow-[0_0_60px_-15px_rgba(6,182,212,0.4)]",
    shimmer: true,
  },
  GOLD: {
    bg: "bg-[#0F0D07]",
    border: "border-yellow-600/40",
    accent: "text-yellow-400",
    badge: "from-yellow-400 to-yellow-600",
    glow: "shadow-[0_0_60px_-15px_rgba(234,179,8,0.3)]",
  },
  SILVER: {
    bg: "bg-[#0E0F13]",
    border: "border-zinc-500/30",
    accent: "text-zinc-300",
    badge: "from-zinc-300 to-zinc-500",
    glow: "shadow-[0_0_60px_-15px_rgba(161,161,170,0.2)]",
  },
  BRONZE: {
    bg: "bg-[#110E0B]",
    border: "border-orange-700/30",
    accent: "text-orange-400",
    badge: "from-orange-400 to-orange-600",
    glow: "shadow-[0_0_60px_-15px_rgba(205,127,50,0.2)]",
  },
};

export function VisaCard({
  visaNumber,
  tier,
  repoFullName,
  owner,
  language,
  stars,
  totalScore,
  issuedAt,
}: VisaCardProps) {
  const style = TIER_STYLES[tier] || TIER_STYLES.BRONZE;

  return (
    <div className="relative">
      {/* Gradient border for PLATINUM */}
      {style.shimmer && (
        <div className="absolute -inset-[2px] rounded-2xl bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 opacity-60 animate-pulse" />
      )}

      <div
        className={`relative w-[800px] h-[500px] rounded-2xl border-2 ${style.border} ${style.bg} ${style.glow} p-10 flex flex-col justify-between overflow-hidden`}
      >
        {/* Grid background pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        {/* Shimmer lines for Platinum */}
        {style.shimmer && (
          <div className="absolute inset-0 overflow-hidden opacity-5">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="absolute h-[1px] w-full bg-gradient-to-r from-transparent via-white to-transparent"
                style={{
                  top: `${20 + i * 20}%`,
                  transform: `rotate(-15deg) translateX(-10%)`,
                }}
              />
            ))}
          </div>
        )}

        {/* Top row */}
        <div className="relative flex items-start justify-between">
          <div className="flex items-center gap-3">
            {/* Tier badge */}
            <div
              className={`w-12 h-12 rounded-xl bg-gradient-to-br ${style.badge} flex items-center justify-center`}
            >
              <svg
                className="w-7 h-7 text-black"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            </div>
            <div>
              <p className={`text-sm font-bold ${style.accent}`}>{tier}</p>
              <p className="text-xs text-zinc-600">Verified Repository</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xl font-bold tracking-wider text-zinc-200">
              GITVISA
            </p>
            <p className="text-xs text-zinc-600">Repository Passport</p>
          </div>
        </div>

        {/* Middle */}
        <div className="relative">
          <p className="text-xs text-zinc-600 uppercase tracking-wider mb-1">
            Repository
          </p>
          <p
            className={`text-2xl font-bold ${style.shimmer ? "bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent" : style.accent}`}
          >
            {repoFullName}
          </p>
        </div>

        {/* Details grid */}
        <div className="relative grid grid-cols-4 gap-6">
          <div>
            <p className="text-xs text-zinc-600 uppercase tracking-wider mb-1">
              Owner
            </p>
            <p className="text-sm font-medium text-zinc-300">{owner}</p>
          </div>
          <div>
            <p className="text-xs text-zinc-600 uppercase tracking-wider mb-1">
              Language
            </p>
            <p className="text-sm font-medium text-zinc-300">
              {language || "—"}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-600 uppercase tracking-wider mb-1">
              Stars
            </p>
            <p className="text-sm font-medium text-zinc-300">
              {stars.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-600 uppercase tracking-wider mb-1">
              Issued
            </p>
            <p className="text-sm font-medium text-zinc-300">{issuedAt}</p>
          </div>
        </div>

        {/* Bottom row */}
        <div className="relative flex items-end justify-between">
          <div>
            <p className="text-xs text-zinc-600 uppercase tracking-wider mb-1">
              Score
            </p>
            <p className={`text-3xl font-bold ${style.accent}`}>
              {totalScore}
              <span className="text-sm text-zinc-600">/100</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-zinc-600 uppercase tracking-wider mb-1">
              Visa No.
            </p>
            <p className="text-lg font-mono font-semibold text-zinc-400">
              {visaNumber}
            </p>
          </div>
        </div>

        {/* Footer line */}
        <div className="relative border-t border-zinc-800 pt-3 -mb-2">
          <p className="text-[10px] text-zinc-600 text-center tracking-wider">
            Verified by GitVisa &bull; gitvisa.dev &bull; Powered by Bassport
          </p>
        </div>
      </div>
    </div>
  );
}
