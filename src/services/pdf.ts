import React from "react";
import {
  Document,
  Page,
  View,
  Text,
  StyleSheet,
  renderToBuffer,
} from "@react-pdf/renderer";

// ─── Types ──────────────────────────────────────────────────

export interface PassportPDFData {
  passportNumber: string;
  agentName: string;
  status: string;
  frameworkOriginCode: string;
  frameworkOriginName: string;
  modelBase: string;
  secondaryOriginCode?: string;
  dateOfCreation: string;
  dateOfIssuance: string;
  expiryDate: string;
  deployerName: string;
  deployerEmail: string;
  deployerGithub?: string;
  organizationName?: string;
  capabilities: string[];
  description: string;
  tier: string;
  serialNumber: number;
  solanaTokenAddress?: string;
  avatarUrl?: string;
  websiteUrl?: string;
}

// ─── Colors ─────────────────────────────────────────────────

const COLORS = {
  bg: "#0C0A09",
  gold: "#CA8A04",
  goldMuted: "#A16207",
  white: "#FAFAF9",
  muted: "#A8A29E",
  mutedDark: "#57534E",
  sectionBg: "#1C1917",
  statusActive: "#22C55E",
  statusExpired: "#EF4444",
  statusRevoked: "#EF4444",
  statusSuspended: "#F59E0B",
};

// ─── Styles ─────────────────────────────────────────────────

const styles = StyleSheet.create({
  page: {
    backgroundColor: COLORS.bg,
    padding: 0,
    fontFamily: "Helvetica",
    position: "relative",
  },
  // Gold border frame
  borderFrame: {
    position: "absolute",
    top: 12,
    left: 12,
    right: 12,
    bottom: 12,
    borderWidth: 2,
    borderColor: COLORS.gold,
    borderStyle: "solid",
  },
  // Inner border for double-line effect
  innerBorderFrame: {
    position: "absolute",
    top: 16,
    left: 16,
    right: 16,
    bottom: 16,
    borderWidth: 0.5,
    borderColor: COLORS.goldMuted,
    borderStyle: "solid",
  },
  // Watermark
  watermark: {
    position: "absolute",
    top: "40%",
    left: 0,
    right: 0,
    textAlign: "center",
    fontSize: 72,
    fontFamily: "Helvetica-Bold",
    color: COLORS.mutedDark,
    opacity: 0.06,
    letterSpacing: 18,
  },
  // Main content area
  content: {
    padding: 32,
    paddingTop: 28,
    height: "100%",
  },
  // Header
  headerSection: {
    alignItems: "center",
    marginBottom: 14,
  },
  wordmark: {
    fontSize: 28,
    fontFamily: "Helvetica-Bold",
    color: COLORS.gold,
    letterSpacing: 8,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 9,
    color: COLORS.muted,
    letterSpacing: 4,
    marginBottom: 12,
  },
  // Separator
  separator: {
    height: 0.5,
    backgroundColor: COLORS.goldMuted,
    marginVertical: 10,
    opacity: 0.5,
  },
  goldSeparator: {
    height: 1,
    backgroundColor: COLORS.gold,
    marginVertical: 10,
  },
  // Passport number
  passportNumberSection: {
    alignItems: "center",
    marginBottom: 8,
  },
  passportNumberLabel: {
    fontSize: 7,
    color: COLORS.muted,
    letterSpacing: 2,
    marginBottom: 3,
  },
  passportNumber: {
    fontSize: 20,
    fontFamily: "Courier-Bold",
    color: COLORS.white,
    letterSpacing: 3,
  },
  // Agent name & status row
  agentSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  agentName: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    color: COLORS.white,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: COLORS.bg,
    letterSpacing: 1,
  },
  // Two-column grid
  fieldGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 6,
  },
  fieldHalf: {
    width: "50%",
    marginBottom: 10,
  },
  fieldFull: {
    width: "100%",
    marginBottom: 10,
  },
  fieldLabel: {
    fontSize: 6.5,
    color: COLORS.muted,
    letterSpacing: 1.5,
    marginBottom: 2,
    textTransform: "uppercase" as const,
  },
  fieldValue: {
    fontSize: 10,
    color: COLORS.white,
    fontFamily: "Helvetica",
  },
  fieldValueBold: {
    fontSize: 10,
    color: COLORS.white,
    fontFamily: "Helvetica-Bold",
  },
  // Capabilities section
  capabilitiesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },
  capabilityTag: {
    backgroundColor: COLORS.sectionBg,
    borderWidth: 0.5,
    borderColor: COLORS.mutedDark,
    borderRadius: 2,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  capabilityText: {
    fontSize: 7.5,
    color: COLORS.muted,
  },
  // Description
  descriptionText: {
    fontSize: 8.5,
    color: COLORS.muted,
    lineHeight: 1.5,
  },
  // Footer section
  footerSection: {
    marginTop: "auto",
    paddingTop: 8,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footerLabel: {
    fontSize: 6,
    color: COLORS.mutedDark,
    letterSpacing: 1,
  },
  footerValue: {
    fontSize: 7,
    fontFamily: "Courier",
    color: COLORS.muted,
  },
  // QR placeholder
  qrPlaceholder: {
    width: 60,
    height: 60,
    borderWidth: 1,
    borderColor: COLORS.mutedDark,
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
  },
  qrText: {
    fontSize: 6,
    color: COLORS.mutedDark,
    textAlign: "center",
  },
  // Tier badge
  tierSection: {
    alignItems: "center",
    marginBottom: 6,
  },
  tierBadge: {
    paddingHorizontal: 14,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: COLORS.gold,
    borderRadius: 2,
  },
  tierText: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: COLORS.gold,
    letterSpacing: 3,
  },
  // Solana section
  solanaSection: {
    marginTop: 4,
    padding: 6,
    backgroundColor: COLORS.sectionBg,
    borderRadius: 2,
    borderWidth: 0.5,
    borderColor: COLORS.mutedDark,
  },
  solanaAddress: {
    fontSize: 6.5,
    fontFamily: "Courier",
    color: COLORS.muted,
    textAlign: "center",
  },
});

// ─── Helpers ────────────────────────────────────────────────

function getStatusColor(status: string): string {
  switch (status.toUpperCase()) {
    case "ACTIVE":
      return COLORS.statusActive;
    case "EXPIRED":
      return COLORS.statusExpired;
    case "REVOKED":
      return COLORS.statusRevoked;
    case "SUSPENDED":
      return COLORS.statusSuspended;
    default:
      return COLORS.muted;
  }
}

// Shorthand for React.createElement
const el = React.createElement;

// ─── Document Builder ───────────────────────────────────────

function buildPassportDocument(data: PassportPDFData) {
  const statusColor = getStatusColor(data.status);

  // Build the capabilities tags
  const capabilityTags = data.capabilities.map((cap, i) =>
    el(View, { key: `cap-${i}`, style: styles.capabilityTag },
      el(Text, { style: styles.capabilityText }, cap),
    ),
  );

  // Build the field rows
  const fields: React.ReactElement[] = [];

  // Row 1: Framework Origin + Model Base
  fields.push(
    el(View, { key: "f-origin", style: styles.fieldHalf },
      el(Text, { style: styles.fieldLabel }, "FRAMEWORK ORIGIN"),
      el(Text, { style: styles.fieldValueBold },
        `${data.frameworkOriginCode} — ${data.frameworkOriginName}`,
      ),
    ),
    el(View, { key: "f-model", style: styles.fieldHalf },
      el(Text, { style: styles.fieldLabel }, "MODEL BASE"),
      el(Text, { style: styles.fieldValue }, data.modelBase),
    ),
  );

  // Row 2: Secondary Origin (if present) + Deployer Name
  if (data.secondaryOriginCode) {
    fields.push(
      el(View, { key: "f-secondary", style: styles.fieldHalf },
        el(Text, { style: styles.fieldLabel }, "SECONDARY ORIGIN"),
        el(Text, { style: styles.fieldValue }, data.secondaryOriginCode),
      ),
      el(View, { key: "f-deployer", style: styles.fieldHalf },
        el(Text, { style: styles.fieldLabel }, "DEPLOYER"),
        el(Text, { style: styles.fieldValue }, data.deployerName),
      ),
    );
  } else {
    fields.push(
      el(View, { key: "f-deployer", style: styles.fieldHalf },
        el(Text, { style: styles.fieldLabel }, "DEPLOYER"),
        el(Text, { style: styles.fieldValue }, data.deployerName),
      ),
      el(View, { key: "f-email", style: styles.fieldHalf },
        el(Text, { style: styles.fieldLabel }, "DEPLOYER EMAIL"),
        el(Text, { style: styles.fieldValue }, data.deployerEmail),
      ),
    );
  }

  // Row 3: Email + Org (if deployer/email wasn't already shown)
  if (data.secondaryOriginCode) {
    fields.push(
      el(View, { key: "f-email", style: styles.fieldHalf },
        el(Text, { style: styles.fieldLabel }, "DEPLOYER EMAIL"),
        el(Text, { style: styles.fieldValue }, data.deployerEmail),
      ),
    );
    if (data.organizationName) {
      fields.push(
        el(View, { key: "f-org", style: styles.fieldHalf },
          el(Text, { style: styles.fieldLabel }, "ORGANIZATION"),
          el(Text, { style: styles.fieldValue }, data.organizationName),
        ),
      );
    } else {
      fields.push(
        el(View, { key: "f-org-empty", style: styles.fieldHalf }),
      );
    }
  } else {
    if (data.organizationName) {
      fields.push(
        el(View, { key: "f-org", style: styles.fieldHalf },
          el(Text, { style: styles.fieldLabel }, "ORGANIZATION"),
          el(Text, { style: styles.fieldValue }, data.organizationName),
        ),
      );
    }
    if (data.deployerGithub) {
      fields.push(
        el(View, { key: "f-github", style: styles.fieldHalf },
          el(Text, { style: styles.fieldLabel }, "GITHUB"),
          el(Text, { style: styles.fieldValue }, data.deployerGithub),
        ),
      );
    }
  }

  // Ensure github is shown if secondary origin was present
  if (data.secondaryOriginCode && data.deployerGithub) {
    fields.push(
      el(View, { key: "f-github", style: styles.fieldHalf },
        el(Text, { style: styles.fieldLabel }, "GITHUB"),
        el(Text, { style: styles.fieldValue }, data.deployerGithub),
      ),
    );
  }

  // Row: Dates
  fields.push(
    el(View, { key: "f-created", style: styles.fieldHalf },
      el(Text, { style: styles.fieldLabel }, "DATE OF CREATION"),
      el(Text, { style: styles.fieldValue }, data.dateOfCreation),
    ),
    el(View, { key: "f-issued", style: styles.fieldHalf },
      el(Text, { style: styles.fieldLabel }, "DATE OF ISSUANCE"),
      el(Text, { style: styles.fieldValue }, data.dateOfIssuance),
    ),
    el(View, { key: "f-expiry", style: styles.fieldHalf },
      el(Text, { style: styles.fieldLabel }, "EXPIRY DATE"),
      el(Text, { style: styles.fieldValueBold }, data.expiryDate),
    ),
  );

  // Build footer items
  const footerItems: React.ReactElement[] = [];

  footerItems.push(
    el(View, { key: "footer-left" },
      el(Text, { style: styles.footerLabel }, "SERIAL NO."),
      el(Text, { style: styles.footerValue },
        String(data.serialNumber).padStart(6, "0"),
      ),
    ),
  );

  footerItems.push(
    el(View, { key: "footer-qr", style: styles.qrPlaceholder },
      el(Text, { style: styles.qrText }, "QR CODE"),
      el(Text, { style: styles.qrText }, "(coming soon)"),
    ),
  );

  footerItems.push(
    el(View, { key: "footer-right", style: { alignItems: "flex-end" as const } },
      el(Text, { style: styles.footerLabel }, "TIER"),
      el(View, { style: styles.tierBadge },
        el(Text, { style: styles.tierText }, data.tier),
      ),
    ),
  );

  // Build the solana section if present
  const solanaSection = data.solanaTokenAddress
    ? el(View, { style: styles.solanaSection },
        el(Text, { style: { ...styles.fieldLabel, textAlign: "center" as const, marginBottom: 3 } },
          "SOLANA TOKEN ADDRESS",
        ),
        el(Text, { style: styles.solanaAddress }, data.solanaTokenAddress),
      )
    : null;

  // Assemble the full document
  return el(Document, {},
    el(Page, {
      size: "A5",
      orientation: "portrait",
      style: styles.page,
    },
      // Gold border frames
      el(View, { style: styles.borderFrame }),
      el(View, { style: styles.innerBorderFrame }),

      // Watermark
      el(Text, { style: styles.watermark }, "BASSPORT"),

      // Main content
      el(View, { style: styles.content },

        // Header
        el(View, { style: styles.headerSection },
          el(Text, { style: styles.wordmark }, "BASSPORT"),
          el(Text, { style: styles.subtitle }, "AI AGENT PASSPORT"),
        ),

        el(View, { style: styles.goldSeparator }),

        // Passport number
        el(View, { style: styles.passportNumberSection },
          el(Text, { style: styles.passportNumberLabel }, "PASSPORT NUMBER"),
          el(Text, { style: styles.passportNumber }, data.passportNumber),
        ),

        el(View, { style: styles.separator }),

        // Agent name + status
        el(View, { style: styles.agentSection },
          el(Text, { style: styles.agentName }, data.agentName),
          el(View, {
            style: {
              ...styles.statusBadge,
              backgroundColor: statusColor,
            },
          },
            el(Text, { style: styles.statusText }, data.status.toUpperCase()),
          ),
        ),

        el(View, { style: styles.separator }),

        // Field grid
        el(View, { style: styles.fieldGrid }, ...fields),

        el(View, { style: styles.separator }),

        // Capabilities
        el(View, { style: { marginBottom: 8 } },
          el(Text, { style: { ...styles.fieldLabel, marginBottom: 4 } }, "CAPABILITIES"),
          el(View, { style: styles.capabilitiesContainer }, ...capabilityTags),
        ),

        // Description
        el(View, { style: { marginBottom: 8 } },
          el(Text, { style: { ...styles.fieldLabel, marginBottom: 3 } }, "DESCRIPTION"),
          el(Text, { style: styles.descriptionText }, data.description),
        ),

        // Solana section
        solanaSection,

        // Footer
        el(View, { style: styles.footerSection },
          el(View, { style: styles.goldSeparator }),
          el(View, { style: styles.footerRow }, ...footerItems),
        ),
      ),
    ),
  );
}

// ─── Public API ─────────────────────────────────────────────

export async function generatePassportPDF(
  data: PassportPDFData,
): Promise<Buffer> {
  const document = buildPassportDocument(data);
  const buffer = await renderToBuffer(document);
  return buffer;
}
