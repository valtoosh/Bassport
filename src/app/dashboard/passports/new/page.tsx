"use client";

import { issuePassport } from "./actions";

const FRAMEWORK_OPTIONS = [
  { code: "ANT", label: "ANT - Anthropic" },
  { code: "OAI", label: "OAI - OpenAI" },
  { code: "GGL", label: "GGL - Google" },
  { code: "MTA", label: "MTA - Meta" },
  { code: "MST", label: "MST - Mistral" },
  { code: "XAI", label: "XAI - xAI" },
  { code: "LCH", label: "LCH - LangChain" },
  { code: "CRW", label: "CRW - CrewAI" },
  { code: "AGP", label: "AGP - AutoGPT" },
  { code: "DSP", label: "DSP - DSPy" },
  { code: "SMT", label: "SMT - Semantic Kernel" },
  { code: "IND", label: "IND - Independent" },
  { code: "HYB", label: "HYB - Hybrid" },
  { code: "OSS", label: "OSS - Open Source" },
] as const;

function InputField({
  label,
  name,
  type = "text",
  required = false,
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="block text-sm text-stone-300 font-medium mb-1"
      >
        {label}
        {required && <span className="ml-1 text-yellow-600">*</span>}
      </label>
      <input
        type={type}
        id={name}
        name={name}
        required={required}
        placeholder={placeholder}
        className="block w-full bg-stone-900 border border-stone-700 text-stone-50 placeholder:text-stone-500 rounded-lg p-3 focus:border-yellow-600 focus:ring-1 focus:ring-yellow-600/20 focus:outline-none transition-all duration-200"
      />
    </div>
  );
}

function SelectField({
  label,
  name,
  required = false,
  options,
}: {
  label: string;
  name: string;
  required?: boolean;
  options: readonly { code: string; label: string }[];
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="block text-sm text-stone-300 font-medium mb-1"
      >
        {label}
        {required && <span className="ml-1 text-yellow-600">*</span>}
      </label>
      <select
        id={name}
        name={name}
        required={required}
        className="block w-full bg-stone-900 border border-stone-700 text-stone-50 rounded-lg p-3 focus:border-yellow-600 focus:ring-1 focus:ring-yellow-600/20 focus:outline-none transition-all duration-200 cursor-pointer"
      >
        <option value="">Select...</option>
        {options.map((opt) => (
          <option key={opt.code} value={opt.code}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function NewPassportPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-stone-50">
          Issue New Passport
        </h1>
        <p className="mt-2 text-sm text-stone-400">
          Create an identity document for your AI agent.
        </p>
      </div>

      <form action={issuePassport}>
        <div className="space-y-8">
          {/* Agent Information */}
          <section className="rounded-xl border border-stone-800 bg-stone-900 p-6">
            <h2 className="mb-6 text-lg font-semibold text-stone-50">
              Agent Information
            </h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <InputField
                label="Agent Name"
                name="agentName"
                required
                placeholder="e.g. CodeReview Bot"
              />
              <InputField
                label="Date of Creation"
                name="dateOfCreation"
                type="date"
                required
              />
              <SelectField
                label="Framework Origin"
                name="frameworkOriginCode"
                required
                options={FRAMEWORK_OPTIONS}
              />
              <InputField
                label="Model Base"
                name="modelBase"
                required
                placeholder="e.g. Claude 3.5 Sonnet"
              />
              <SelectField
                label="Secondary Origin (optional)"
                name="secondaryOriginCode"
                options={FRAMEWORK_OPTIONS}
              />
            </div>
          </section>

          {/* Deployer Information */}
          <section className="rounded-xl border border-stone-800 bg-stone-900 p-6">
            <h2 className="mb-6 text-lg font-semibold text-stone-50">
              Deployer Information
            </h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <InputField
                label="Deployer Name"
                name="deployerName"
                required
                placeholder="Your full name"
              />
              <InputField
                label="Deployer Email"
                name="deployerEmail"
                type="email"
                required
                placeholder="you@example.com"
              />
              <InputField
                label="Deployer GitHub (optional)"
                name="deployerGithub"
                placeholder="username"
              />
              <InputField
                label="Organization (optional)"
                name="organizationName"
                placeholder="Company or org name"
              />
            </div>
          </section>

          {/* Details */}
          <section className="rounded-xl border border-stone-800 bg-stone-900 p-6">
            <h2 className="mb-6 text-lg font-semibold text-stone-50">
              Details
            </h2>
            <div className="grid gap-5">
              <div>
                <label
                  htmlFor="capabilities"
                  className="block text-sm text-stone-300 font-medium mb-1"
                >
                  Capabilities
                  <span className="ml-1 text-yellow-600">*</span>
                </label>
                <input
                  type="text"
                  id="capabilities"
                  name="capabilities"
                  required
                  placeholder="code-review, summarization, data-analysis (comma-separated)"
                  className="block w-full bg-stone-900 border border-stone-700 text-stone-50 placeholder:text-stone-500 rounded-lg p-3 focus:border-yellow-600 focus:ring-1 focus:ring-yellow-600/20 focus:outline-none transition-all duration-200"
                />
                <p className="mt-1 text-xs text-stone-500">
                  Separate capabilities with commas
                </p>
              </div>
              <div>
                <label
                  htmlFor="description"
                  className="block text-sm text-stone-300 font-medium mb-1"
                >
                  Description
                  <span className="ml-1 text-yellow-600">*</span>
                </label>
                <textarea
                  id="description"
                  name="description"
                  required
                  rows={4}
                  placeholder="What does this agent do?"
                  className="block w-full bg-stone-900 border border-stone-700 text-stone-50 placeholder:text-stone-500 rounded-lg p-3 focus:border-yellow-600 focus:ring-1 focus:ring-yellow-600/20 focus:outline-none transition-all duration-200"
                />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <InputField
                  label="Avatar URL (optional)"
                  name="avatarUrl"
                  type="url"
                  placeholder="https://..."
                />
                <InputField
                  label="Website URL (optional)"
                  name="websiteUrl"
                  type="url"
                  placeholder="https://..."
                />
              </div>
            </div>
          </section>

          {/* Tier Selection */}
          <section className="rounded-xl border border-stone-800 bg-stone-900 p-6">
            <h2 className="mb-6 text-lg font-semibold text-stone-50">
              Passport Tier
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="relative flex cursor-pointer rounded-xl border border-stone-700 bg-stone-800 p-5 transition-all duration-200 hover:border-stone-600 has-[:checked]:border-yellow-600 has-[:checked]:bg-yellow-600/5">
                <input
                  type="radio"
                  name="tier"
                  value="BASIC"
                  defaultChecked
                  className="peer sr-only"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-semibold text-stone-50">
                      Basic
                    </span>
                    <span className="rounded-full bg-stone-700 px-2 py-0.5 text-xs font-medium text-stone-300">
                      $5
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-stone-400">
                    Standard passport with verification and API access.
                  </p>
                </div>
                <div className="absolute right-4 top-4 h-5 w-5 rounded-full border-2 border-stone-600 peer-checked:border-yellow-600 peer-checked:bg-yellow-600" />
              </label>
              <label className="relative flex cursor-pointer rounded-xl border border-stone-700 bg-stone-800 p-5 transition-all duration-200 hover:border-stone-600 has-[:checked]:border-yellow-600 has-[:checked]:bg-yellow-600/5">
                <input
                  type="radio"
                  name="tier"
                  value="PREMIUM"
                  className="peer sr-only"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-semibold text-stone-50">
                      Premium
                    </span>
                    <span className="rounded-full bg-yellow-600/20 px-2 py-0.5 text-xs font-medium text-yellow-400">
                      $10
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-stone-400">
                    Everything in Basic plus NFT on Solana and premium badge.
                  </p>
                </div>
                <div className="absolute right-4 top-4 h-5 w-5 rounded-full border-2 border-stone-600 peer-checked:border-yellow-600 peer-checked:bg-yellow-600" />
              </label>
            </div>
          </section>
        </div>

        {/* Submit */}
        <div className="mt-8 flex items-center justify-end gap-4">
          <a
            href="/dashboard"
            className="rounded-lg px-4 py-2.5 text-sm font-medium text-stone-400 transition-colors duration-200 hover:text-stone-200 cursor-pointer"
          >
            Cancel
          </a>
          <button
            type="submit"
            className="bg-yellow-600 hover:bg-yellow-500 text-stone-950 font-semibold rounded-lg px-6 py-3 w-full sm:w-auto transition-all duration-200 cursor-pointer"
          >
            Issue Passport
          </button>
        </div>
      </form>
    </div>
  );
}
