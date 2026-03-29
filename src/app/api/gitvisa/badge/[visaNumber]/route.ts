import { NextRequest, NextResponse } from "next/server";
import { getVisaByNumber } from "@/services/visa";

const TIER_COLORS: Record<string, string> = {
  PLATINUM: "#06B6D4",
  GOLD: "#EAB308",
  SILVER: "#94A3B8",
  BRONZE: "#CD7F32",
};

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ visaNumber: string }> }
) {
  const { visaNumber } = await params;
  const visa = await getVisaByNumber(visaNumber);

  if (!visa) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const color = TIER_COLORS[visa.tier] || TIER_COLORS.BRONZE;
  const tierLabel = visa.tier;
  const starsLabel = `★ ${visa.repo.stars.toLocaleString()}`;

  // Shield-style SVG badge
  const labelWidth = 50;
  const tierWidth = tierLabel.length * 7 + 14;
  const starsWidth = starsLabel.length * 6.5 + 14;
  const totalWidth = labelWidth + tierWidth + starsWidth;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="20" viewBox="0 0 ${totalWidth} 20">
  <linearGradient id="b" x2="0" y2="100%">
    <stop offset="0" stop-color="#bbb" stop-opacity=".1"/>
    <stop offset="1" stop-opacity=".1"/>
  </linearGradient>
  <clipPath id="r"><rect width="${totalWidth}" height="20" rx="3" fill="#fff"/></clipPath>
  <g clip-path="url(#r)">
    <rect width="${labelWidth}" height="20" fill="#18181B"/>
    <rect x="${labelWidth}" width="${tierWidth}" height="20" fill="${color}"/>
    <rect x="${labelWidth + tierWidth}" width="${starsWidth}" height="20" fill="#27272A"/>
    <rect width="${totalWidth}" height="20" fill="url(#b)"/>
  </g>
  <g fill="#fff" text-anchor="middle" font-family="Verdana,Geneva,DejaVu Sans,sans-serif" font-size="11">
    <text x="${labelWidth / 2}" y="15" fill="#A1A1AA">GitVisa</text>
    <text x="${labelWidth + tierWidth / 2}" y="15" fill="#000" font-weight="bold">${tierLabel}</text>
    <text x="${labelWidth + tierWidth + starsWidth / 2}" y="15" fill="#E4E4E7">${starsLabel}</text>
  </g>
</svg>`;

  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
