"use client";

import { useState } from "react";
import { createKeyAction } from "./actions";

type ApiKeyInfo = {
  id: string;
  prefix: string;
  type: string;
  name: string;
  rateLimit: number;
  lastUsedAt: Date | null;
  createdAt: Date;
};

export default function KeysClient({
  initialKeys,
}: {
  initialKeys: ApiKeyInfo[];
}) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newKeyValue, setNewKeyValue] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleCreate(formData: FormData) {
    const result = await createKeyAction(formData);
    setNewKeyValue(result.key);
    setShowCreateForm(false);
  }

  function handleCopy() {
    if (newKeyValue) {
      navigator.clipboard.writeText(newKeyValue);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  const formatDate = (date: Date | null) => {
    if (!date) return "Never";
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      {/* Security Warning */}
      <div className="rounded-lg border border-yellow-500/30 bg-yellow-500/10 px-4 py-3">
        <div className="flex items-start gap-3">
          <svg
            className="mt-0.5 h-5 w-5 flex-shrink-0 text-yellow-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
            />
          </svg>
          <p className="text-sm text-yellow-200">
            Secret keys are shown only once. Store them securely. If you lose a
            secret key, you will need to create a new one.
          </p>
        </div>
      </div>

      {/* Newly created key display */}
      {newKeyValue && (
        <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-4">
          <p className="mb-2 text-sm font-medium text-green-400">
            New API key created successfully. Copy it now -- it will not be shown
            again.
          </p>
          <div className="flex items-center gap-2">
            <code className="flex-1 break-all rounded-lg bg-stone-900 border border-stone-700 px-3 py-2 font-mono text-sm text-stone-50">
              {newKeyValue}
            </code>
            <button
              onClick={handleCopy}
              className="flex-shrink-0 rounded-lg border border-stone-700 bg-stone-800 px-3 py-2 text-sm font-medium text-stone-50 transition-all duration-200 hover:bg-[#292524] cursor-pointer"
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          <button
            onClick={() => setNewKeyValue(null)}
            className="mt-2 text-sm text-stone-400 hover:text-stone-200 transition-colors duration-200 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Keys Table */}
      <div className="overflow-hidden rounded-xl border border-stone-800 bg-stone-900">
        <div className="flex items-center justify-between border-b border-stone-800 px-6 py-4">
          <h2 className="text-lg font-semibold text-stone-50">Your Keys</h2>
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="inline-flex items-center rounded-lg bg-yellow-600 px-4 py-2 text-sm font-semibold text-stone-950 transition-all duration-200 hover:bg-yellow-500 cursor-pointer"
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
            Create New Key
          </button>
        </div>

        {/* Create Key Form */}
        {showCreateForm && (
          <div className="border-b border-stone-800 bg-[#1C1917] px-6 py-5">
            <form action={handleCreate} className="flex items-end gap-4">
              <div className="flex-1">
                <label
                  htmlFor="keyName"
                  className="block text-sm text-stone-300 font-medium mb-1"
                >
                  Key Name
                </label>
                <input
                  type="text"
                  id="keyName"
                  name="name"
                  required
                  placeholder="e.g. Production API Key"
                  className="block w-full bg-stone-900 border border-stone-700 text-stone-50 placeholder:text-stone-500 rounded-lg p-3 focus:border-yellow-600 focus:ring-1 focus:ring-yellow-600/20 focus:outline-none transition-all duration-200"
                />
              </div>
              <div className="w-40">
                <label
                  htmlFor="keyType"
                  className="block text-sm text-stone-300 font-medium mb-1"
                >
                  Type
                </label>
                <select
                  id="keyType"
                  name="type"
                  required
                  className="block w-full bg-stone-900 border border-stone-700 text-stone-50 rounded-lg p-3 focus:border-yellow-600 focus:ring-1 focus:ring-yellow-600/20 focus:outline-none transition-all duration-200 cursor-pointer"
                >
                  <option value="SECRET">Secret</option>
                  <option value="PUBLIC">Public</option>
                </select>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="rounded-lg bg-yellow-600 px-4 py-3 text-sm font-semibold text-stone-950 transition-all duration-200 hover:bg-yellow-500 cursor-pointer"
                >
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="rounded-lg px-4 py-3 text-sm font-medium text-stone-400 transition-colors duration-200 hover:text-stone-200 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Keys List */}
        {initialKeys.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm text-stone-400">
              No API keys yet. Create one to get started.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-stone-800">
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-stone-400">
                    Prefix
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-stone-400">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-stone-400">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-stone-400">
                    Last Used
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-stone-400">
                    Created
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-800">
                {initialKeys.map((key) => (
                  <tr
                    key={key.id}
                    className="transition-colors duration-200 hover:bg-[#292524]"
                  >
                    <td className="whitespace-nowrap px-6 py-4 font-mono text-sm text-stone-300">
                      {key.prefix}...
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-stone-50">
                      {key.name}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          key.type === "SECRET"
                            ? "bg-red-500/10 text-red-400"
                            : "bg-blue-500/10 text-blue-400"
                        }`}
                      >
                        {key.type}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-stone-400">
                      {formatDate(key.lastUsedAt)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-stone-400">
                      {formatDate(key.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
