export interface BassportConfig {
  apiKey: string;
  baseUrl?: string;
}

export interface PassportData {
  id: string;
  passportNumber: string;
  serialNumber: number;
  agentName: string;
  dateOfCreation: string;
  dateOfIssuance: string;
  expiryDate: string;
  status: "ACTIVE" | "EXPIRED" | "REVOKED" | "SUSPENDED";
  frameworkOriginCode: string;
  modelBase: string;
  secondaryOriginCode?: string;
  deployerName: string;
  deployerEmail: string;
  deployerGithub?: string;
  organizationName?: string;
  capabilities: string[];
  description: string;
  avatarUrl?: string;
  websiteUrl?: string;
  solanaTokenAddress?: string;
  metadataUri?: string;
  tier: "BASIC" | "PREMIUM";
  pdfUrl?: string;
  frameworkOrigin?: {
    code: string;
    name: string;
    description: string;
  };
}

export interface IssuePassportInput {
  agentName: string;
  dateOfCreation: string;
  frameworkOriginCode: string;
  modelBase: string;
  secondaryOriginCode?: string;
  deployerName: string;
  deployerEmail: string;
  deployerGithub?: string;
  organizationName?: string;
  capabilities: string[];
  description: string;
  avatarUrl?: string;
  websiteUrl?: string;
  tier: "BASIC" | "PREMIUM";
  walletAddress?: string;
}

export interface VerificationResult {
  valid: boolean;
  passport: {
    passportNumber: string;
    agentName: string;
    frameworkOrigin: string;
    modelBase: string;
    status: string;
    expiryDate: string;
    deployerName: string;
    organizationName: string | null;
    capabilities: string[];
    description: string;
    tier: string;
  } | null;
  verification: {
    timestamp: string;
    onChainVerified: boolean;
  };
  error?: string;
}

class BassportError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "BassportError";
    this.status = status;
  }
}

export class Bassport {
  private apiKey: string;
  private baseUrl: string;

  constructor(config: BassportConfig) {
    this.apiKey = config.apiKey;
    this.baseUrl = (config.baseUrl || "https://bassport.io").replace(/\/$/, "");
  }

  private async request<T>(
    method: string,
    path: string,
    body?: unknown
  ): Promise<T> {
    const res = await fetch(`${this.baseUrl}/api/v1${path}`, {
      method,
      headers: {
        "X-API-Key": this.apiKey,
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    const data = await res.json();

    if (!res.ok) {
      throw new BassportError(
        data.error || `Request failed with status ${res.status}`,
        res.status
      );
    }

    return data;
  }

  async issue(input: IssuePassportInput): Promise<PassportData> {
    const { passport } = await this.request<{ passport: PassportData }>(
      "POST",
      "/passports",
      input
    );
    return passport;
  }

  async get(passportNumber: string): Promise<PassportData> {
    const { passport } = await this.request<{ passport: PassportData }>(
      "GET",
      `/passports/${passportNumber}`
    );
    return passport;
  }

  async list(): Promise<PassportData[]> {
    const { passports } = await this.request<{ passports: PassportData[] }>(
      "GET",
      "/passports"
    );
    return passports;
  }

  async verify(passportNumber: string): Promise<VerificationResult> {
    return this.request<VerificationResult>(
      "GET",
      `/verify/${passportNumber}`
    );
  }

  async renew(passportNumber: string): Promise<PassportData> {
    const { passport } = await this.request<{ passport: PassportData }>(
      "POST",
      `/passports/${passportNumber}/renew`
    );
    return passport;
  }

  async revoke(passportNumber: string): Promise<PassportData> {
    const { passport } = await this.request<{ passport: PassportData }>(
      "POST",
      `/passports/${passportNumber}/revoke`
    );
    return passport;
  }

  async downloadPDF(passportNumber: string): Promise<ArrayBuffer> {
    const res = await fetch(
      `${this.baseUrl}/api/v1/passports/${passportNumber}/pdf`,
      {
        headers: { "X-API-Key": this.apiKey },
      }
    );

    if (!res.ok) {
      const data = await res.json().catch(() => ({ error: "PDF download failed" }));
      throw new BassportError(data.error, res.status);
    }

    return res.arrayBuffer();
  }
}

export default Bassport;
