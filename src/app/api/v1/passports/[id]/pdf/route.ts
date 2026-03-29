import { NextRequest, NextResponse } from "next/server";
import { authenticateApiKey } from "@/lib/api-auth";
import { getPassport } from "@/services/passport";
import { generatePassportPDF, PassportPDFData } from "@/services/pdf";

// GET /api/v1/passports/:id/pdf — Download passport as PDF
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { apiKey, error } = await authenticateApiKey(req, "SECRET");
  if (error) return error;

  const { id } = await params;
  const passport = await getPassport(id);

  if (!passport) {
    return NextResponse.json({ error: "Passport not found" }, { status: 404 });
  }

  if (passport.userId !== apiKey!.userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  // Map the database record to the PDF data shape
  const pdfData: PassportPDFData = {
    passportNumber: passport.passportNumber,
    agentName: passport.agentName,
    status: passport.status,
    frameworkOriginCode: passport.frameworkOriginCode,
    frameworkOriginName: passport.frameworkOrigin?.name ?? passport.frameworkOriginCode,
    modelBase: passport.modelBase,
    secondaryOriginCode: passport.secondaryOriginCode ?? undefined,
    dateOfCreation: passport.dateOfCreation.toISOString().split("T")[0],
    dateOfIssuance: passport.dateOfIssuance.toISOString().split("T")[0],
    expiryDate: passport.expiryDate.toISOString().split("T")[0],
    deployerName: passport.deployerName,
    deployerEmail: passport.deployerEmail,
    deployerGithub: passport.deployerGithub ?? undefined,
    organizationName: passport.organizationName ?? undefined,
    capabilities: passport.capabilities,
    description: passport.description,
    tier: passport.tier,
    serialNumber: passport.serialNumber,
    solanaTokenAddress: passport.solanaTokenAddress ?? undefined,
    avatarUrl: passport.avatarUrl ?? undefined,
    websiteUrl: passport.websiteUrl ?? undefined,
  };

  try {
    const pdfBuffer = await generatePassportPDF(pdfData);
    const bytes = new Uint8Array(pdfBuffer);

    const filename = `bassport-${passport.passportNumber}.pdf`;

    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": String(bytes.length),
        "Cache-Control": "private, no-cache",
      },
    });
  } catch (err) {
    console.error("PDF generation failed:", err);
    return NextResponse.json(
      { error: "Failed to generate PDF" },
      { status: 500 },
    );
  }
}
