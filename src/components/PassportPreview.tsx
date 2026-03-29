"use client";

import { useState } from "react";
import Image from "next/image";
import { getTemplate, hasAssets } from "@/lib/templates";

interface PassportPreviewProps {
  originCode: string;
  passportNumber?: string;
  agentName?: string;
  modelBase?: string;
  deployerName?: string;
  status?: string;
  tier?: string;
}

const PAGE_LABELS = ["Cover", "Data Page", "Capabilities", "Back Cover"];

export default function PassportPreview({
  originCode,
  passportNumber = "BP-XXXXXXXX",
  agentName = "Agent Name",
  modelBase = "Model",
  deployerName = "Deployer",
  status = "ACTIVE",
  tier = "BASIC",
}: PassportPreviewProps) {
  const [currentPage, setCurrentPage] = useState(0);
  const template = getTemplate(originCode);
  const templateHasAssets = hasAssets(originCode);

  if (!templateHasAssets) {
    return (
      <div className="flex flex-col items-center gap-4">
        <div
          className="relative w-[280px] h-[373px] rounded-lg flex flex-col items-center justify-center gap-4 border-2"
          style={{
            backgroundColor: template.coverColor,
            borderColor: template.accentColor,
          }}
        >
          <p
            className="text-sm font-bold tracking-widest uppercase"
            style={{ color: template.textColor }}
          >
            BASSPORT
          </p>
          <p
            className="text-xs tracking-wider uppercase"
            style={{ color: template.textColor, opacity: 0.8 }}
          >
            AI Agent Passport
          </p>
          <div
            className="w-16 h-16 rounded-full border-2 flex items-center justify-center text-xl font-bold"
            style={{
              borderColor: template.accentColor,
              color: template.accentColor,
            }}
          >
            {template.code}
          </div>
          <p
            className="text-base font-semibold uppercase tracking-wide"
            style={{ color: template.textColor }}
          >
            {template.name}
          </p>
          <span
            className="text-xs px-3 py-1 rounded-full border"
            style={{
              borderColor: template.textColor,
              color: template.textColor,
              opacity: 0.7,
            }}
          >
            {template.code}
          </span>
        </div>
        <p className="text-xs text-stone-500">
          Template preview — generated assets coming soon
        </p>
      </div>
    );
  }

  const allPages: { label: string; src: string }[] = [];
  const a = template.assets!;
  if (a.cover) allPages.push({ label: "Cover", src: a.cover });
  if (a.dataPage) allPages.push({ label: "Data Page", src: a.dataPage });
  if (a.backCover) allPages.push({ label: "Back Cover", src: a.backCover });

  if (allPages.length === 0) return null;

  const safePage = Math.min(currentPage, allPages.length - 1);

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Passport image */}
      <div className="relative w-[280px] h-[373px] rounded-lg overflow-hidden shadow-2xl shadow-black/50">
        <Image
          src={allPages[safePage].src}
          alt={`${template.name} passport — ${allPages[safePage].label}`}
          fill
          className="object-cover"
          priority
        />
      </div>

      {/* Page indicator + info overlay */}
      <div className="flex flex-col items-center gap-2">
        <p className="text-xs text-stone-400">{allPages[safePage].label}</p>

        {/* Page navigation dots */}
        <div className="flex gap-2">
          {allPages.map((page, i) => (
            <button
              key={page.label}
              onClick={() => setCurrentPage(i)}
              className={`w-2 h-2 rounded-full transition-all duration-200 cursor-pointer ${
                i === safePage
                  ? "bg-yellow-500 w-6"
                  : "bg-stone-700 hover:bg-stone-600"
              }`}
              aria-label={`View ${page.label}`}
            />
          ))}
        </div>

        {/* Passport details below */}
        <div className="mt-2 text-center">
          <p className="font-mono text-yellow-500 text-sm">{passportNumber}</p>
          <p className="text-stone-300 text-sm font-medium">{agentName}</p>
          <div className="flex gap-2 mt-1 justify-center">
            <span className="text-xs px-2 py-0.5 rounded-full bg-stone-800 text-stone-300">
              {template.name}
            </span>
            <span
              className={`text-xs px-2 py-0.5 rounded-full ${
                status === "ACTIVE"
                  ? "bg-green-500/10 text-green-400"
                  : status === "EXPIRED"
                    ? "bg-yellow-500/10 text-yellow-400"
                    : "bg-red-500/10 text-red-400"
              }`}
            >
              {status}
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-stone-800 text-stone-300">
              {tier}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
