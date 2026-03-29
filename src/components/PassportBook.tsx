"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

interface PassportBookProps {
  pages: string[];
  fallbackColor: string;
  fallbackAccent: string;
  fallbackText: string;
  originCode: string;
  originName: string;
  passportNumber: string;
  agentName: string;
  status: string;
  tier: string;
  modelBase: string;
  deployerName: string;
  expiryDate: string;
}

const PAGE_LABELS = ["Cover", "Data Page", "Back Cover"];

export default function PassportBook({
  pages,
  fallbackColor,
  fallbackAccent,
  fallbackText,
  originCode,
  originName,
  passportNumber,
  agentName,
  status,
  tier,
  modelBase,
  deployerName,
  expiryDate,
}: PassportBookProps) {
  const [currentPage, setCurrentPage] = useState(0);
  const [direction, setDirection] = useState(0); // -1 = prev, 1 = next
  const totalPages = pages.length > 0 ? pages.length : 3;

  const goNext = useCallback(() => {
    if (currentPage < totalPages - 1) {
      setDirection(1);
      setCurrentPage((p) => p + 1);
    }
  }, [currentPage, totalPages]);

  const goPrev = useCallback(() => {
    if (currentPage > 0) {
      setDirection(-1);
      setCurrentPage((p) => p - 1);
    }
  }, [currentPage]);

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [goNext, goPrev]);

  // Page flip animation variants
  const variants = {
    enter: (dir: number) => ({
      rotateY: dir > 0 ? 90 : -90,
      opacity: 0,
      scale: 0.95,
    }),
    center: {
      rotateY: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (dir: number) => ({
      rotateY: dir > 0 ? -90 : 90,
      opacity: 0,
      scale: 0.95,
    }),
  };

  const renderFallbackPage = (index: number) => {
    if (index === 0) {
      // Cover
      return (
        <div
          className="w-full h-full rounded-xl flex flex-col items-center justify-center gap-5 border-2"
          style={{
            backgroundColor: fallbackColor,
            borderColor: fallbackAccent,
          }}
        >
          <p
            className="text-base font-bold tracking-[0.3em] uppercase"
            style={{ color: fallbackText }}
          >
            BASSPORT
          </p>
          <p
            className="text-xs tracking-[0.2em] uppercase opacity-80"
            style={{ color: fallbackText }}
          >
            AI Agent Passport
          </p>
          <div
            className="w-20 h-20 rounded-full border-2 flex items-center justify-center text-2xl font-bold"
            style={{ borderColor: fallbackAccent, color: fallbackAccent }}
          >
            {originCode}
          </div>
          <p
            className="text-lg font-semibold uppercase tracking-wide"
            style={{ color: fallbackText }}
          >
            {originName}
          </p>
          <span
            className="text-xs px-4 py-1 rounded-full border opacity-70"
            style={{ borderColor: fallbackText, color: fallbackText }}
          >
            {originCode}
          </span>
        </div>
      );
    }

    if (index === 1) {
      // Data page
      return (
        <div className="w-full h-full rounded-xl bg-[#FAFAF9] p-6 flex flex-col gap-3">
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: fallbackColor }}>
            {originName}
          </p>
          <div className="h-px w-full" style={{ backgroundColor: fallbackColor, opacity: 0.3 }} />
          <p className="font-mono text-lg font-bold text-stone-900">{passportNumber}</p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs mt-2">
            <div>
              <p className="text-stone-400 uppercase">Agent Name</p>
              <p className="text-stone-900 font-medium">{agentName}</p>
            </div>
            <div>
              <p className="text-stone-400 uppercase">Model</p>
              <p className="text-stone-900 font-medium">{modelBase}</p>
            </div>
            <div>
              <p className="text-stone-400 uppercase">Origin</p>
              <p className="text-stone-900 font-medium">{originName} ({originCode})</p>
            </div>
            <div>
              <p className="text-stone-400 uppercase">Deployer</p>
              <p className="text-stone-900 font-medium">{deployerName}</p>
            </div>
            <div>
              <p className="text-stone-400 uppercase">Expiry</p>
              <p className="text-stone-900 font-medium">{expiryDate}</p>
            </div>
            <div>
              <p className="text-stone-400 uppercase">Status</p>
              <p className={`font-semibold ${status === "ACTIVE" ? "text-green-600" : status === "EXPIRED" ? "text-yellow-600" : "text-red-600"}`}>
                {status}
              </p>
            </div>
            <div>
              <p className="text-stone-400 uppercase">Tier</p>
              <p className="text-stone-900 font-medium">{tier}</p>
            </div>
          </div>
        </div>
      );
    }

    // Back cover
    return (
      <div
        className="w-full h-full rounded-xl flex flex-col items-center justify-center gap-4 border-2"
        style={{
          backgroundColor: fallbackColor,
          borderColor: fallbackAccent,
        }}
      >
        <div className="w-24 h-24 border-2 border-dashed rounded-lg flex items-center justify-center opacity-50"
          style={{ borderColor: fallbackText }}>
          <p className="text-xs" style={{ color: fallbackText }}>QR Code</p>
        </div>
        <p className="text-xs opacity-60" style={{ color: fallbackText }}>
          Scan to verify at bassport.io
        </p>
        <p className="text-xs opacity-40 mt-4" style={{ color: fallbackText }}>
          bassport.io
        </p>
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center gap-8">
      {/* Book container with perspective */}
      <div
        className="relative"
        style={{ perspective: "1200px" }}
      >
        {/* Ambient shadow beneath */}
        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-[80%] h-8 bg-yellow-900/20 blur-2xl rounded-full" />

        {/* The book */}
        <div className="relative w-[350px] h-[467px] md:w-[400px] md:h-[533px]">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentPage}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                rotateY: { type: "spring", stiffness: 300, damping: 30 },
                opacity: { duration: 0.2 },
                scale: { duration: 0.2 },
              }}
              style={{
                transformStyle: "preserve-3d",
                transformOrigin: direction > 0 ? "left center" : "right center",
              }}
              className="absolute inset-0 rounded-xl overflow-hidden shadow-2xl shadow-black/60"
            >
              {pages.length > 0 ? (
                <Image
                  src={pages[currentPage]}
                  alt={`${originName} passport — ${PAGE_LABELS[currentPage] || `Page ${currentPage + 1}`}`}
                  fill
                  className="object-cover"
                  priority
                />
              ) : (
                renderFallbackPage(currentPage)
              )}
            </motion.div>
          </AnimatePresence>

          {/* Click zones for navigation */}
          <button
            onClick={goPrev}
            disabled={currentPage === 0}
            className="absolute left-0 top-0 w-1/2 h-full z-10 cursor-pointer opacity-0 hover:opacity-100 transition-opacity duration-300 disabled:cursor-default disabled:opacity-0"
            aria-label="Previous page"
          >
            <div className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
              </svg>
            </div>
          </button>
          <button
            onClick={goNext}
            disabled={currentPage === totalPages - 1}
            className="absolute right-0 top-0 w-1/2 h-full z-10 cursor-pointer opacity-0 hover:opacity-100 transition-opacity duration-300 disabled:cursor-default disabled:opacity-0"
            aria-label="Next page"
          >
            <div className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </div>
          </button>
        </div>
      </div>

      {/* Page indicator + info */}
      <div className="flex flex-col items-center gap-3">
        {/* Page dots */}
        <div className="flex gap-2">
          {Array.from({ length: totalPages }).map((_, i) => (
            <button
              key={i}
              onClick={() => {
                setDirection(i > currentPage ? 1 : -1);
                setCurrentPage(i);
              }}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                i === currentPage
                  ? "bg-yellow-500 w-8"
                  : "bg-stone-700 hover:bg-stone-600 w-2"
              }`}
              aria-label={`Go to ${PAGE_LABELS[i] || `page ${i + 1}`}`}
            />
          ))}
        </div>

        {/* Page label */}
        <p className="text-xs text-stone-500">
          {PAGE_LABELS[currentPage] || `Page ${currentPage + 1}`} — Use arrow keys or click to flip
        </p>

        {/* Passport info */}
        <div className="text-center mt-2">
          <p className="font-mono text-yellow-500 text-lg">{passportNumber}</p>
          <p className="text-stone-300 font-medium">{agentName}</p>
          <div className="flex gap-2 mt-2 justify-center">
            <span className="text-xs px-2.5 py-1 rounded-full bg-stone-800 text-stone-300">
              {originName}
            </span>
            <span
              className={`text-xs px-2.5 py-1 rounded-full ${
                status === "ACTIVE"
                  ? "bg-green-500/10 text-green-400"
                  : status === "EXPIRED"
                    ? "bg-yellow-500/10 text-yellow-400"
                    : "bg-red-500/10 text-red-400"
              }`}
            >
              {status}
            </span>
            {tier === "PREMIUM" && (
              <span className="text-xs px-2.5 py-1 rounded-full bg-yellow-600/10 text-yellow-400">
                PREMIUM
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
