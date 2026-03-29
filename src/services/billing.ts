import { stripe, getIssuancePrice, getRenewalPrice } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";

export async function createCheckoutSession(params: {
  userId: string;
  userEmail: string;
  tier: "BASIC" | "PREMIUM";
  type: "ISSUANCE" | "RENEWAL";
  passportId?: string;
  metadata?: Record<string, string>;
}) {
  const price =
    params.type === "ISSUANCE"
      ? getIssuancePrice(params.tier)
      : getRenewalPrice(params.tier);

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: params.userEmail,
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: `Bassport ${params.tier} — ${params.type === "ISSUANCE" ? "New Passport" : "Renewal"}`,
            description:
              params.type === "ISSUANCE"
                ? `AI Agent Passport (${params.tier} Tier)`
                : `Passport Renewal (${params.tier} Tier)`,
          },
          unit_amount: price,
        },
        quantity: 1,
      },
    ],
    metadata: {
      userId: params.userId,
      type: params.type,
      tier: params.tier,
      passportId: params.passportId || "",
      ...params.metadata,
    },
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?payment=success`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?payment=cancelled`,
  });

  // Record the pending payment
  await prisma.payment.create({
    data: {
      userId: params.userId,
      passportId: params.passportId,
      amount: price,
      currency: "usd",
      type: params.type,
      provider: "STRIPE",
      providerPaymentId: session.id,
      status: "PENDING",
    },
  });

  return session;
}

export async function handleStripeWebhook(event: {
  type: string;
  data: { object: { id: string; metadata: Record<string, string> } };
}) {
  const session = event.data.object;

  // Idempotency: check if this event was already processed
  const existingPayment = await prisma.payment.findFirst({
    where: { providerPaymentId: session.id },
  });

  if (event.type === "checkout.session.completed") {
    // Guard against duplicate processing
    if (existingPayment?.status === "COMPLETED") {
      return; // Already processed
    }

    await prisma.payment.updateMany({
      where: { providerPaymentId: session.id },
      data: { status: "COMPLETED" },
    });

    const { type, passportId } = session.metadata;

    // If this is a renewal, extend the passport
    if (type === "RENEWAL" && passportId) {
      const passport = await prisma.passport.findUnique({
        where: { id: passportId },
      });
      if (passport) {
        const newExpiry = new Date(passport.expiryDate);
        newExpiry.setFullYear(newExpiry.getFullYear() + 1);
        await prisma.passport.update({
          where: { id: passportId },
          data: { expiryDate: newExpiry, status: "ACTIVE" },
        });
      }
    }
  }

  if (event.type === "checkout.session.expired") {
    if (existingPayment?.status === "FAILED") {
      return; // Already processed
    }

    await prisma.payment.updateMany({
      where: { providerPaymentId: session.id },
      data: { status: "FAILED" },
    });
  }

  if (event.type === "charge.refunded") {
    await prisma.payment.updateMany({
      where: { providerPaymentId: session.id },
      data: { status: "REFUNDED" },
    });
  }
}
