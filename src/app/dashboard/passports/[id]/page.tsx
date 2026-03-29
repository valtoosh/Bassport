import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { getPassport } from "@/services/passport";
import PassportActions from "./PassportActions";
import PassportPreview from "@/components/PassportPreview";

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    ACTIVE: "bg-green-500/10 text-green-400",
    EXPIRED: "bg-yellow-500/10 text-yellow-400",
    REVOKED: "bg-red-500/10 text-red-400",
    SUSPENDED: "bg-orange-500/10 text-orange-400",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${colors[status] ?? "bg-stone-500/10 text-stone-400"}`}
    >
      {status}
    </span>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  if (!value) return null;
  return (
    <div className="flex flex-col gap-1 py-3">
      <dt className="text-sm text-stone-400">{label}</dt>
      <dd className="text-sm font-medium text-stone-50">{value}</dd>
    </div>
  );
}

export default async function PassportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/signin");
  }

  const { id } = await params;
  const passport = await getPassport(id);

  if (!passport || passport.userId !== session.user.id) {
    notFound();
  }

  const formatDate = (date: Date) =>
    new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-8">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1 text-sm text-stone-400 transition-colors duration-200 hover:text-stone-50 cursor-pointer"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15.75 19.5L8.25 12l7.5-7.5"
            />
          </svg>
          Back to Dashboard
        </Link>
      </div>

      {/* Header */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-4">
            <h1 className="font-mono text-3xl font-bold text-yellow-500">
              {passport.passportNumber}
            </h1>
            <StatusBadge status={passport.status} />
            {passport.tier === "PREMIUM" && (
              <span className="inline-flex items-center rounded-full bg-yellow-600/10 px-2.5 py-0.5 text-xs font-medium text-yellow-400">
                PREMIUM
              </span>
            )}
          </div>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-stone-50">
            {passport.agentName}
          </h2>
        </div>
        <PassportActions
          passportNumber={passport.passportNumber}
          status={passport.status}
        />
      </div>

      {/* Passport Visual Preview */}
      <div className="mt-8 flex flex-col items-center gap-4">
        <PassportPreview
          originCode={passport.frameworkOriginCode}
          passportNumber={passport.passportNumber}
          agentName={passport.agentName}
          modelBase={passport.modelBase}
          deployerName={passport.deployerName}
          status={passport.status}
          tier={passport.tier}
        />
        <Link
          href={`/passport/${passport.passportNumber}`}
          className="inline-flex items-center gap-2 rounded-lg bg-yellow-600 px-5 py-2.5 text-sm font-semibold text-stone-950 transition-all duration-200 hover:bg-yellow-500 cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
          </svg>
          View Animated Passport
        </Link>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {/* Agent Details */}
        <section className="rounded-xl border border-stone-800 bg-stone-900 p-6">
          <h3 className="mb-4 text-lg font-semibold text-stone-50">
            Agent Info
          </h3>
          <dl className="divide-y divide-stone-800">
            <DetailRow label="Agent Name" value={passport.agentName} />
            <DetailRow
              label="Date of Creation"
              value={formatDate(passport.dateOfCreation)}
            />
            <DetailRow
              label="Date of Issuance"
              value={formatDate(passport.dateOfIssuance)}
            />
            <DetailRow
              label="Expiry Date"
              value={formatDate(passport.expiryDate)}
            />
            <DetailRow label="Model Base" value={passport.modelBase} />
            <DetailRow label="Tier" value={passport.tier} />
          </dl>
        </section>

        {/* Origin Information */}
        <section className="rounded-xl border border-stone-800 bg-stone-900 p-6">
          <h3 className="mb-4 text-lg font-semibold text-stone-50">Origin</h3>
          <dl className="divide-y divide-stone-800">
            <DetailRow
              label="Framework Origin"
              value={
                passport.frameworkOrigin
                  ? `${passport.frameworkOrigin.code} - ${passport.frameworkOrigin.name}`
                  : passport.frameworkOriginCode
              }
            />
            <DetailRow
              label="Secondary Origin"
              value={passport.secondaryOriginCode}
            />
          </dl>
        </section>

        {/* Deployer Information */}
        <section className="rounded-xl border border-stone-800 bg-stone-900 p-6">
          <h3 className="mb-4 text-lg font-semibold text-stone-50">
            Deployer
          </h3>
          <dl className="divide-y divide-stone-800">
            <DetailRow label="Name" value={passport.deployerName} />
            <DetailRow label="Email" value={passport.deployerEmail} />
            <DetailRow label="GitHub" value={passport.deployerGithub} />
            <DetailRow
              label="Organization"
              value={passport.organizationName}
            />
          </dl>
        </section>

        {/* Capabilities */}
        <section className="rounded-xl border border-stone-800 bg-stone-900 p-6">
          <h3 className="mb-4 text-lg font-semibold text-stone-50">
            Capabilities
          </h3>
          <div className="mb-4">
            <p className="text-sm text-stone-300">{passport.description}</p>
          </div>
          {passport.capabilities.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {passport.capabilities.map((cap) => (
                <span
                  key={cap}
                  className="inline-flex items-center rounded-full bg-stone-800 px-3 py-1 text-xs font-medium text-stone-300"
                >
                  {cap}
                </span>
              ))}
            </div>
          )}
        </section>

        {/* Links */}
        {(passport.avatarUrl || passport.websiteUrl) && (
          <section className="rounded-xl border border-stone-800 bg-stone-900 p-6">
            <h3 className="mb-4 text-lg font-semibold text-stone-50">Links</h3>
            <dl className="divide-y divide-stone-800">
              {passport.avatarUrl && (
                <DetailRow
                  label="Avatar"
                  value={
                    <a
                      href={passport.avatarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-yellow-500 hover:text-yellow-400 transition-colors duration-200 cursor-pointer"
                    >
                      {passport.avatarUrl}
                    </a>
                  }
                />
              )}
              {passport.websiteUrl && (
                <DetailRow
                  label="Website"
                  value={
                    <a
                      href={passport.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-yellow-500 hover:text-yellow-400 transition-colors duration-200 cursor-pointer"
                    >
                      {passport.websiteUrl}
                    </a>
                  }
                />
              )}
            </dl>
          </section>
        )}

        {/* Blockchain (Premium only) */}
        {passport.tier === "PREMIUM" && (
          <section className="rounded-xl border border-yellow-600/20 bg-yellow-600/5 p-6">
            <h3 className="mb-4 text-lg font-semibold text-yellow-400">
              Blockchain
            </h3>
            <dl className="divide-y divide-yellow-600/10">
              <DetailRow
                label="Solana Token Address"
                value={
                  passport.solanaTokenAddress ? (
                    <span className="break-all font-mono text-xs text-stone-50">
                      {passport.solanaTokenAddress}
                    </span>
                  ) : (
                    <span className="text-stone-500">Pending mint...</span>
                  )
                }
              />
              <DetailRow
                label="Metadata URI"
                value={
                  passport.metadataUri ? (
                    <a
                      href={passport.metadataUri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="break-all font-mono text-xs text-yellow-500 hover:text-yellow-400 transition-colors duration-200 cursor-pointer"
                    >
                      {passport.metadataUri}
                    </a>
                  ) : (
                    <span className="text-stone-500">Pending...</span>
                  )
                }
              />
            </dl>
          </section>
        )}
      </div>

      {/* Action buttons at bottom */}
      <div className="mt-8 flex justify-center">
        <button
          disabled
          className="inline-flex items-center gap-2 rounded-lg border border-stone-700 bg-stone-800 px-6 py-3 text-sm font-medium text-stone-400 opacity-60 cursor-not-allowed"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          Download PDF (Coming Soon)
        </button>
      </div>
    </div>
  );
}
