import { redirect, notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { getPassport } from "@/services/passport";
import { getTemplate } from "@/lib/templates";
import PassportBook from "@/components/PassportBook";
import Link from "next/link";

export default async function PassportViewPage({
  params,
}: {
  params: Promise<{ passportNumber: string }>;
}) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/signin");
  }

  const { passportNumber } = await params;
  const passport = await getPassport(passportNumber);

  if (!passport || passport.userId !== session.user.id) {
    notFound();
  }

  const template = getTemplate(passport.frameworkOriginCode);

  const formatDate = (date: Date) =>
    new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  return (
    <div className="min-h-screen bg-[#0C0A09] flex flex-col items-center justify-center relative">
      {/* Back link */}
      <div className="absolute top-6 left-6">
        <Link
          href={`/dashboard/passports/${passport.passportNumber}`}
          className="inline-flex items-center gap-2 text-sm text-stone-500 hover:text-stone-300 transition-colors duration-200 cursor-pointer"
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

      {/* Passport Book */}
      <PassportBook
        pages={[
          template.assets?.cover || null,
          template.assets?.dataPage || null,
          template.assets?.backCover || null,
        ].filter((p): p is string => p !== null)}
        fallbackColor={template.coverColor}
        fallbackAccent={template.accentColor}
        fallbackText={template.textColor}
        originCode={template.code}
        originName={template.name}
        passportNumber={passport.passportNumber}
        agentName={passport.agentName}
        status={passport.status}
        tier={passport.tier}
        modelBase={passport.modelBase}
        deployerName={passport.deployerName}
        expiryDate={formatDate(passport.expiryDate)}
      />
    </div>
  );
}
