"use client";

import { useState } from "react";
import { revokePassportAction, renewPassportAction } from "./actions";

export default function PassportActions({
  passportNumber,
  status,
}: {
  passportNumber: string;
  status: string;
}) {
  const [showRevokeConfirm, setShowRevokeConfirm] = useState(false);

  return (
    <div className="flex flex-shrink-0 gap-3">
      {status !== "REVOKED" && (
        <button
          onClick={() => renewPassportAction(passportNumber)}
          className="inline-flex items-center rounded-lg border border-stone-700 bg-stone-800 px-4 py-2 text-sm font-medium text-stone-50 transition-all duration-200 hover:border-stone-600 hover:bg-[#292524] cursor-pointer"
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
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          Renew
        </button>
      )}

      {status !== "REVOKED" && !showRevokeConfirm && (
        <button
          onClick={() => setShowRevokeConfirm(true)}
          className="inline-flex items-center rounded-lg bg-red-500/10 px-4 py-2 text-sm font-medium text-red-400 transition-all duration-200 hover:bg-red-500/20 cursor-pointer"
        >
          Revoke
        </button>
      )}

      {showRevokeConfirm && (
        <div className="flex items-center gap-2 rounded-lg bg-red-500/10 px-4 py-2">
          <span className="text-sm text-red-400">Are you sure?</span>
          <button
            onClick={() => revokePassportAction(passportNumber)}
            className="rounded-md bg-red-500 px-3 py-1 text-xs font-semibold text-white transition-all duration-200 hover:bg-red-600 cursor-pointer"
          >
            Yes, Revoke
          </button>
          <button
            onClick={() => setShowRevokeConfirm(false)}
            className="rounded-md px-3 py-1 text-xs font-medium text-stone-400 transition-colors duration-200 hover:text-stone-200 cursor-pointer"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
