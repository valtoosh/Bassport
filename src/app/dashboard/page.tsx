import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { listPassports } from "@/services/passport";

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    ACTIVE: "bg-green-500/10 text-green-400",
    EXPIRED: "bg-yellow-500/10 text-yellow-400",
    REVOKED: "bg-red-500/10 text-red-400",
    SUSPENDED: "bg-orange-500/10 text-orange-400",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[status] ?? "bg-stone-500/10 text-stone-400"}`}
    >
      {status}
    </span>
  );
}

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/signin");
  }

  const passports = await listPassports(session.user.id);

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-stone-50">Your Passports</h1>
        <Link
          href="/dashboard/passports/new"
          className="inline-flex items-center rounded-lg bg-yellow-600 px-4 py-2.5 text-sm font-semibold text-stone-950 transition-all duration-200 hover:bg-yellow-500 cursor-pointer"
        >
          <svg
            className="mr-2 h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v16m8-8H4"
            />
          </svg>
          Issue New Passport
        </Link>
      </div>

      {passports.length === 0 ? (
        <div className="mt-16 flex flex-col items-center justify-center rounded-xl border border-dashed border-stone-700 bg-stone-900 px-6 py-12 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-stone-800">
            <svg
              className="h-8 w-8 text-stone-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5zm6-10.125a1.875 1.875 0 11-3.75 0 1.875 1.875 0 013.75 0zm1.294 6.336a6.721 6.721 0 01-3.17.789 6.721 6.721 0 01-3.168-.789 3.376 3.376 0 016.338 0z"
              />
            </svg>
          </div>
          <p className="mt-4 text-lg font-medium text-stone-50">
            No passports yet
          </p>
          <p className="mt-1 text-sm text-stone-400">
            Issue your first AI agent passport.
          </p>
          <Link
            href="/dashboard/passports/new"
            className="mt-6 inline-flex items-center rounded-lg bg-yellow-600 px-4 py-2 text-sm font-semibold text-stone-950 transition-all duration-200 hover:bg-yellow-500 cursor-pointer"
          >
            Issue Your First Passport
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {passports.map((passport) => (
            <Link
              key={passport.id}
              href={`/dashboard/passports/${passport.passportNumber}`}
              className="bg-stone-900 border border-stone-800 rounded-xl p-6 hover:border-stone-700 transition-all duration-200 cursor-pointer block"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-yellow-500 text-lg">
                  {passport.passportNumber}
                </span>
                <StatusBadge status={passport.status} />
              </div>
              <p className="text-stone-50 font-semibold">
                {passport.agentName}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <span className="bg-stone-800 text-stone-300 rounded-full px-2 py-0.5 text-xs">
                  {passport.frameworkOrigin?.name ??
                    passport.frameworkOriginCode}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <p className="text-sm text-stone-400">
                  Expires{" "}
                  {new Date(passport.expiryDate).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </p>
                <Link
                  href={`/passport/${passport.passportNumber}`}
                  onClick={(e) => e.stopPropagation()}
                  className="text-xs text-yellow-500 hover:text-yellow-400 transition-colors duration-200 cursor-pointer"
                >
                  View Passport
                </Link>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
