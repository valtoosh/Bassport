import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-03-25.dahlia",
});

export const PRICES = {
  BASIC_ISSUANCE: 500, // $5.00 in cents
  PREMIUM_ISSUANCE: 1000, // $10.00 in cents
  BASIC_RENEWAL: 250, // $2.50 in cents
  PREMIUM_RENEWAL: 500, // $5.00 in cents
} as const;

export function getIssuancePrice(tier: "BASIC" | "PREMIUM"): number {
  return tier === "PREMIUM" ? PRICES.PREMIUM_ISSUANCE : PRICES.BASIC_ISSUANCE;
}

export function getRenewalPrice(tier: "BASIC" | "PREMIUM"): number {
  return tier === "PREMIUM" ? PRICES.PREMIUM_RENEWAL : PRICES.BASIC_RENEWAL;
}
