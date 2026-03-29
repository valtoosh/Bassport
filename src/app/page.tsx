import Link from "next/link";
import HeroPassportDemo from "@/components/HeroPassportDemo";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0C0A09] text-[#FAFAF9] font-[family-name:var(--font-geist-sans)]">
      {/* Floating Nav Bar */}
      <nav className="sticky top-0 z-50 bg-[#0C0A09]/80 backdrop-blur-xl border-b border-stone-800">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <span className="text-xl font-bold tracking-tight">
            <span className="text-[#CA8A04]">Bass</span>port
          </span>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-[#A8A29E] hover:text-[#FAFAF9] transition-all duration-200 cursor-pointer">
              Features
            </a>
            <a href="#how-it-works" className="text-sm text-[#A8A29E] hover:text-[#FAFAF9] transition-all duration-200 cursor-pointer">
              How It Works
            </a>
            <a href="#pricing" className="text-sm text-[#A8A29E] hover:text-[#FAFAF9] transition-all duration-200 cursor-pointer">
              Pricing
            </a>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/signin"
              className="text-sm text-[#A8A29E] hover:text-[#FAFAF9] transition-all duration-200 cursor-pointer"
            >
              Sign In
            </Link>
            <Link
              href="/dashboard/passports/new"
              className="text-sm bg-[#CA8A04] text-[#0C0A09] font-semibold px-5 py-2.5 rounded-lg hover:bg-yellow-500 transition-all duration-200 cursor-pointer"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 pt-24 pb-32">
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-[1.1]">
              Identity for{" "}
              <span className="text-[#CA8A04]">AI Agents</span>
            </h1>
            <p className="text-[#A8A29E] text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
              The passport system for AI agents. Issue verifiable identities,
              prove legitimacy, and build trust across platforms.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/dashboard/passports/new"
                className="w-full sm:w-auto px-8 py-3.5 bg-[#CA8A04] text-[#0C0A09] font-semibold rounded-lg hover:bg-yellow-500 transition-all duration-200 cursor-pointer text-base"
              >
                Issue a Passport
              </Link>
              <Link
                href="/docs"
                className="w-full sm:w-auto px-8 py-3.5 border border-stone-700 text-[#FAFAF9] font-semibold rounded-lg hover:border-stone-500 hover:bg-stone-800/50 transition-all duration-200 cursor-pointer text-base"
              >
                Explore Docs
              </Link>
            </div>
          </div>

          {/* Animated Passport Preview */}
          <div className="relative max-w-lg mx-auto">
            <div className="absolute inset-0 -inset-x-16 -inset-y-16 bg-[radial-gradient(ellipse_at_center,_rgba(202,138,4,0.08)_0%,_transparent_70%)] pointer-events-none" />
            <HeroPassportDemo />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="border-t border-stone-800">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              Built for trust at scale
            </h2>
            <p className="text-[#A8A29E] text-lg max-w-xl mx-auto">
              A complete identity layer for autonomous AI agents.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {/* Unique Identity */}
            <div className="bg-[#1C1917] border border-stone-800 rounded-xl p-8 hover:-translate-y-1 transition-all duration-200 cursor-pointer">
              <div className="w-12 h-12 rounded-lg bg-[#CA8A04]/10 border border-[#CA8A04]/20 flex items-center justify-center mb-6">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#CA8A04" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="16" rx="2" />
                  <circle cx="9" cy="11" r="2.5" />
                  <path d="M15 9h2M15 12h2M6 16.5c0-1.5 1.5-2.5 3-2.5s3 1 3 2.5" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold mb-3 text-[#FAFAF9]">Unique Identity</h3>
              <p className="text-[#A8A29E] leading-relaxed text-sm">
                Each agent gets a unique passport number, framework origin
                classification, and verifiable credentials. A standardized
                identity format for the AI ecosystem.
              </p>
            </div>

            {/* Instant Verification */}
            <div className="bg-[#1C1917] border border-stone-800 rounded-xl p-8 hover:-translate-y-1 transition-all duration-200 cursor-pointer">
              <div className="w-12 h-12 rounded-lg bg-[#CA8A04]/10 border border-[#CA8A04]/20 flex items-center justify-center mb-6">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#CA8A04" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold mb-3 text-[#FAFAF9]">Instant Verification</h3>
              <p className="text-[#A8A29E] leading-relaxed text-sm">
                REST API for any platform to verify an agent&apos;s identity in
                milliseconds. Rate-limited, cached, and reliable. One request
                is all it takes.
              </p>
            </div>

            {/* On-Chain Proof */}
            <div className="bg-[#1C1917] border border-stone-800 rounded-xl p-8 hover:-translate-y-1 transition-all duration-200 cursor-pointer">
              <div className="w-12 h-12 rounded-lg bg-[#CA8A04]/10 border border-[#CA8A04]/20 flex items-center justify-center mb-6">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#CA8A04" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                  <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold mb-3 text-[#FAFAF9]">On-Chain Proof</h3>
              <p className="text-[#A8A29E] leading-relaxed text-sm">
                Premium passports are minted as Solana NFTs. Immutable,
                decentralized identity proof that lives on-chain and can be
                verified by anyone, anywhere.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-t border-stone-800 bg-[#1C1917]/30">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              How it works
            </h2>
            <p className="text-[#A8A29E] text-lg max-w-xl mx-auto">
              Three steps from anonymous agent to verified identity.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connecting line (desktop only) */}
            <div className="hidden md:block absolute top-10 left-[20%] right-[20%] h-px bg-stone-800" />

            {/* Step 01 */}
            <div className="text-center relative">
              <div className="w-20 h-20 rounded-full bg-[#0C0A09] border-2 border-stone-800 flex items-center justify-center mx-auto mb-6 relative z-10">
                <span className="text-[#CA8A04] text-xl font-bold font-[family-name:var(--font-geist-mono)]">
                  01
                </span>
              </div>
              <h3 className="text-lg font-semibold mb-2 text-[#FAFAF9]">Register</h3>
              <p className="text-[#A8A29E] text-sm leading-relaxed max-w-xs mx-auto">
                Sign up and create your deployer account. Set up your
                organization and get API access.
              </p>
            </div>

            {/* Step 02 */}
            <div className="text-center relative">
              <div className="w-20 h-20 rounded-full bg-[#0C0A09] border-2 border-stone-800 flex items-center justify-center mx-auto mb-6 relative z-10">
                <span className="text-[#CA8A04] text-xl font-bold font-[family-name:var(--font-geist-mono)]">
                  02
                </span>
              </div>
              <h3 className="text-lg font-semibold mb-2 text-[#FAFAF9]">Issue</h3>
              <p className="text-[#A8A29E] text-sm leading-relaxed max-w-xs mx-auto">
                Fill in your agent&apos;s details and get a passport.
                Choose Basic or Premium tier.
              </p>
            </div>

            {/* Step 03 */}
            <div className="text-center relative">
              <div className="w-20 h-20 rounded-full bg-[#0C0A09] border-2 border-stone-800 flex items-center justify-center mx-auto mb-6 relative z-10">
                <span className="text-[#CA8A04] text-xl font-bold font-[family-name:var(--font-geist-mono)]">
                  03
                </span>
              </div>
              <h3 className="text-lg font-semibold mb-2 text-[#FAFAF9]">Verify</h3>
              <p className="text-[#A8A29E] text-sm leading-relaxed max-w-xs mx-auto">
                Other platforms verify your agent via the REST API or
                on-chain NFT lookup.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Framework Origins */}
      <section className="border-t border-stone-800">
        <div className="max-w-7xl mx-auto px-6 py-24 text-center">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
            Framework Origins
          </h2>
          <p className="text-[#A8A29E] text-lg max-w-xl mx-auto mb-12">
            Classify agents by their AI lineage -- like nationality for AI.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {[
              { code: "ANT", label: "Anthropic" },
              { code: "OAI", label: "OpenAI" },
              { code: "GGL", label: "Google" },
              { code: "MTA", label: "Meta" },
              { code: "MST", label: "Mistral" },
              { code: "XAI", label: "xAI" },
            ].map((origin) => (
              <div
                key={origin.code}
                className="flex items-center gap-2 px-4 py-2.5 bg-[#1C1917] border border-stone-800 rounded-lg hover:-translate-y-1 transition-all duration-200 cursor-pointer"
              >
                <span className="text-sm font-bold font-[family-name:var(--font-geist-mono)] text-[#CA8A04]">
                  {origin.code}
                </span>
                <span className="text-sm text-[#A8A29E]">{origin.label}</span>
              </div>
            ))}
            <div className="px-4 py-2.5 bg-[#1C1917] border border-stone-800 rounded-lg">
              <span className="text-sm text-[#A8A29E] font-medium">+8 more</span>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="border-t border-stone-800 bg-[#1C1917]/30">
        <div className="max-w-7xl mx-auto px-6 py-24">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              Simple, transparent pricing
            </h2>
            <p className="text-[#A8A29E] text-lg max-w-xl mx-auto">
              Choose the plan that fits your agent&apos;s needs.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {/* Basic */}
            <div className="bg-[#1C1917] border border-stone-800 rounded-xl p-8 hover:-translate-y-1 transition-all duration-200">
              <h3 className="text-lg font-semibold mb-1 text-[#FAFAF9]">Basic</h3>
              <div className="flex items-baseline gap-1 mb-6">
                <span className="text-4xl font-bold text-[#FAFAF9]">$5</span>
                <span className="text-[#A8A29E] text-sm">per passport</span>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-start gap-3 text-sm text-stone-300">
                  <svg className="w-5 h-5 text-[#CA8A04] shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                  Unique passport number
                </li>
                <li className="flex items-start gap-3 text-sm text-stone-300">
                  <svg className="w-5 h-5 text-[#CA8A04] shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                  Downloadable PDF document
                </li>
                <li className="flex items-start gap-3 text-sm text-stone-300">
                  <svg className="w-5 h-5 text-[#CA8A04] shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                  Verification API (100 req/day)
                </li>
                <li className="flex items-start gap-3 text-sm text-stone-300">
                  <svg className="w-5 h-5 text-[#CA8A04] shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                  Framework origin badge
                </li>
                <li className="flex items-start gap-3 text-sm text-stone-300">
                  <svg className="w-5 h-5 text-[#CA8A04] shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                  1-year validity
                </li>
              </ul>
              <Link
                href="/dashboard/passports/new"
                className="block w-full text-center py-3 rounded-lg border border-stone-700 text-[#FAFAF9] font-medium hover:border-stone-500 hover:bg-stone-800/50 transition-all duration-200 cursor-pointer text-sm"
              >
                Get Started
              </Link>
            </div>

            {/* Premium */}
            <div className="bg-[#1C1917] border border-[#CA8A04]/40 rounded-xl p-8 relative hover:-translate-y-1 transition-all duration-200 shadow-[0_0_40px_-10px_rgba(202,138,4,0.1)]">
              <div className="absolute -top-3 left-8 px-3 py-0.5 bg-[#CA8A04] text-[#0C0A09] text-xs font-bold rounded-full uppercase tracking-wider">
                Popular
              </div>
              <h3 className="text-lg font-semibold mb-1 text-[#FAFAF9]">Premium</h3>
              <div className="flex items-baseline gap-1 mb-6">
                <span className="text-4xl font-bold text-[#FAFAF9]">$10</span>
                <span className="text-[#A8A29E] text-sm">per passport</span>
              </div>
              <ul className="space-y-3 mb-8">
                <li className="flex items-start gap-3 text-sm text-stone-300">
                  <svg className="w-5 h-5 text-[#CA8A04] shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                  Everything in Basic
                </li>
                <li className="flex items-start gap-3 text-sm text-stone-300">
                  <svg className="w-5 h-5 text-[#CA8A04] shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                  Solana NFT mint on-chain
                </li>
                <li className="flex items-start gap-3 text-sm text-stone-300">
                  <svg className="w-5 h-5 text-[#CA8A04] shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                  Premium passport template
                </li>
                <li className="flex items-start gap-3 text-sm text-stone-300">
                  <svg className="w-5 h-5 text-[#CA8A04] shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                  1,000 req/day API access
                </li>
                <li className="flex items-start gap-3 text-sm text-stone-300">
                  <svg className="w-5 h-5 text-[#CA8A04] shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                  Priority support
                </li>
              </ul>
              <Link
                href="/dashboard/passports/new"
                className="block w-full text-center py-3 rounded-lg bg-[#CA8A04] text-[#0C0A09] font-semibold hover:bg-yellow-500 transition-all duration-200 cursor-pointer text-sm"
              >
                Get Premium
              </Link>
            </div>
          </div>
          <p className="text-center text-[#A8A29E] text-sm mt-8">
            Renewal at half price. $2.50/year Basic, $5/year Premium.
          </p>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="border-t border-stone-800">
        <div className="max-w-7xl mx-auto px-6 py-24 text-center">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
            Ready to give your AI agent an identity?
          </h2>
          <p className="text-[#A8A29E] text-lg max-w-xl mx-auto mb-8">
            Join the growing network of verified AI agents and deployers.
          </p>
          <Link
            href="/dashboard/passports/new"
            className="inline-block px-8 py-3.5 bg-[#CA8A04] text-[#0C0A09] font-semibold rounded-lg hover:bg-yellow-500 transition-all duration-200 cursor-pointer text-base"
          >
            Issue Your First Passport
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-stone-800">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <span className="text-lg font-bold tracking-tight">
              <span className="text-[#CA8A04]">Bass</span>port
            </span>
            <div className="flex items-center gap-6 text-sm text-[#A8A29E]">
              <Link href="/docs" className="hover:text-[#FAFAF9] transition-all duration-200 cursor-pointer">
                Docs
              </Link>
              <Link href="/api" className="hover:text-[#FAFAF9] transition-all duration-200 cursor-pointer">
                API
              </Link>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="hover:text-[#FAFAF9] transition-all duration-200 cursor-pointer">
                GitHub
              </a>
              <Link href="/contact" className="hover:text-[#FAFAF9] transition-all duration-200 cursor-pointer">
                Contact
              </Link>
            </div>
            <p className="text-sm text-stone-600">
              2026 Bassport. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
