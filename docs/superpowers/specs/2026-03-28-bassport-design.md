# Bassport — AI Agent Passport Platform

## Overview

Bassport is an identity platform for AI agents. Like a passport for human beings, it provides a standardized, verifiable identity document for AI agents — complete with a unique passport number, origin classification, deployer information, and expiry dates.

It serves two audiences equally:
- **Deployers** — developers and companies who create AI agents and want to give them a verified identity
- **Verification consumers** — platforms and services that need to check if an AI agent is legitimate

## Tech Stack

- **Framework:** Next.js (monolithic full-stack app)
- **Database:** PostgreSQL with Prisma ORM
- **Auth:** NextAuth.js (GitHub OAuth + email)
- **Cache:** Redis (verification endpoint caching, rate limiting)
- **Background Jobs:** Inngest (NFT minting, PDF generation — serverless-friendly, works well with Vercel)
- **Blockchain:** Solana (Metaplex for NFT minting)
- **Storage:** Arweave (permanent, immutable off-chain NFT metadata — aligns with Solana ecosystem)
- **PDF:** Puppeteer via @sparticuz/chromium (passport document generation — renders HTML/CSS templates, more design flexibility than React-PDF)
- **Payments:** Stripe + Solana Pay
- **Deployment:** Vercel (frontend) + managed Postgres + Redis

## Passport Data Model

### Core Identity
| Field | Type | Description |
|---|---|---|
| `passportNumber` | string | Unique ID, format: `BP-XXXXXXXX` (8 alphanumeric) |
| `serialNumber` | int | Sequential internal reference |
| `agentName` | string | Display name of the agent |
| `dateOfCreation` | datetime | When the agent was first created |
| `dateOfIssuance` | datetime | When the passport was issued |
| `expiryDate` | datetime | Issuance date + 1 year |
| `status` | enum | `active`, `expired`, `revoked`, `suspended` |

### Origin ("Nationality")
| Field | Type | Description |
|---|---|---|
| `frameworkOrigin` | string | Primary AI framework/model lineage |
| `modelBase` | string | Specific model (e.g., "Claude 3.5 Sonnet") |
| `secondaryOrigin` | string? | Optional orchestration framework |

### Deployer Info
| Field | Type | Description |
|---|---|---|
| `deployerName` | string | Person or org that deployed the agent |
| `deployerEmail` | string | Contact email |
| `deployerGithub` | string? | Optional GitHub profile/repo |
| `organizationName` | string? | Optional company/org name |

### Metadata
| Field | Type | Description |
|---|---|---|
| `capabilities` | string[] | Tags: `conversational`, `code-generation`, `data-analysis`, `autonomous`, `multi-modal`, etc. |
| `description` | string | Short bio of what the agent does |
| `avatarUrl` | string? | Optional agent avatar/logo |
| `websiteUrl` | string? | Optional link |

### Blockchain
| Field | Type | Description |
|---|---|---|
| `solanaTokenAddress` | string? | NFT mint address (after minting) |
| `metadataUri` | string? | Off-chain metadata URI |

## Framework Origin System

A flat list of recognized AI origins — no tiers, all equal. Each gets a distinct visual badge on the passport.

| Code | Name | Covers |
|---|---|---|
| `ANT` | Anthropic | Claude-based agents |
| `OAI` | OpenAI | GPT-based agents |
| `GGL` | Google | Gemini-based agents |
| `MTA` | Meta | Llama-based agents |
| `MST` | Mistral | Mistral-based agents |
| `XAI` | xAI | Grok-based agents |
| `LCH` | LangChain | LangChain-orchestrated agents |
| `CRW` | CrewAI | CrewAI multi-agent systems |
| `AGP` | AutoGPT | AutoGPT-based autonomous agents |
| `DSP` | DSPy | DSPy-based agents |
| `SMT` | Semantic Kernel | Microsoft Semantic Kernel agents |
| `IND` | Independent | Custom-built, no major framework |
| `HYB` | Hybrid | Multi-model/multi-framework agents |
| `OSS` | Open Source | Open-source model based (not above) |

An agent has one primary origin (foundation model) and optionally one secondary origin (orchestration framework). Example: Claude via LangChain = `ANT / LCH`.

New origins can be added via a database lookup table without code changes.

## Architecture

```
+-----------------------------------------------------------+
|                    BASSPORT (Next.js)                      |
+---------------+----------------+--------------+-----------+
|  Dashboard    |  Public API    |  SDK Server  | Webhooks  |
|  (React)      |  /api/v1/*     |  Endpoints   | (Stripe/  |
|               |                |              |  Solana)  |
+---------------+----------------+--------------+-----------+
|                    Service Layer                           |
|  +----------+ +----------+ +---------+ +------------+     |
|  | Passport | | Verify   | | NFT     | | Billing    |     |
|  | Service  | | Service  | | Service | | Service    |     |
|  +----------+ +----------+ +---------+ +------------+     |
+-----------------------------------------------------------+
|                    Data Layer                               |
|  +----------+ +----------+ +---------------------------+   |
|  | Postgres | | Redis    | | Background Jobs           |   |
|  | (Prisma) | | (cache)  | | (Inngest)          |   |
|  +----------+ +----------+ +---------------------------+   |
+-----------------------------------------------------------+
|                  External Services                         |
|  +----------+ +----------+ +----------+ +-------------+   |
|  | Solana   | | Stripe   | | Arweave  | | PDF Gen     |   |
|  | Metaplex | |          | |          | | (Puppeteer) |   |
|  |          | |          | |          | |             |   |
|  +----------+ +----------+ +----------+ +-------------+   |
+-----------------------------------------------------------+
```

All services live within the Next.js monolith. Heavy operations (NFT minting, PDF generation) run as background jobs via Inngest to avoid blocking API responses.

## Database Schema

### Tables

**User** — Deployer accounts (managed by NextAuth)
- id, name, email, image, emailVerified, accounts, sessions

**Passport** — Core passport records
- id, passportNumber (unique), serialNumber (auto-increment)
- agentName, dateOfCreation, dateOfIssuance, expiryDate, status
- frameworkOriginCode, modelBase, secondaryOriginCode
- deployerName, deployerEmail, deployerGithub, organizationName
- capabilities (JSON array), description, avatarUrl, websiteUrl
- solanaTokenAddress, metadataUri
- tier (basic/premium), userId (FK to User)
- createdAt, updatedAt

**ApiKey** — API keys for deployers and consumers
- id, key (hashed), prefix (first 8 chars for display), type (secret/public)
- userId (FK), name, lastUsedAt, rateLimit
- createdAt, revokedAt

**Payment** — Payment records
- id, userId (FK), passportId (FK)
- amount, currency, type (issuance/renewal)
- provider (stripe/solana), providerPaymentId
- status (pending/completed/failed/refunded)
- createdAt

**VerificationLog** — Audit trail of every verification call
- id, passportId (FK), apiKeyId (FK)
- timestamp, ipAddress, responseStatus
- onChainVerified (boolean)

**FrameworkOrigin** — Lookup table for recognized origins
- code (PK), name, description, badgeUrl, isActive

## User Flows

### Flow 1: Passport Issuance (Dashboard)
1. Deployer signs up / logs in via NextAuth (GitHub OAuth or email)
2. Navigates to "Issue New Passport" in dashboard
3. Fills in agent details: name, framework, model, capabilities, description, etc.
4. Chooses tier: Basic ($5) or Premium ($10)
5. Pays via Stripe Checkout or Solana Pay
6. Payment webhook triggers background job:
   - Generate unique passport number (BP-XXXXXXXX)
   - Store passport record in Postgres
   - Generate styled PDF from template
   - If Premium: Mint Solana NFT via Metaplex, upload metadata to Arweave
7. Deployer receives: PDF download, NFT in wallet (premium), API key

### Flow 2: Passport Issuance (SDK)
```python
from bassport import Bassport
client = Bassport(api_key="bp_sk_...")
passport = client.issue(
    agent_name="ResearchBot",
    framework_origin="anthropic",
    model_base="Claude 3.5 Sonnet",
    deployer_name="Acme Corp",
    capabilities=["conversational", "data-analysis"],
    description="AI research assistant for academic papers",
    wallet_address="So1ana..."
)
# Returns: passport_number, pdf_url, nft_address, status
```

### Flow 3: Verification (Consumer Platform)
```
GET /api/v1/verify/{passportNumber}
Header: X-API-Key: bp_pk_...

Response (200):
{
  "valid": true,
  "passport": {
    "passportNumber": "BP-A7K3M9X2",
    "agentName": "ResearchBot",
    "frameworkOrigin": "anthropic",
    "status": "active",
    "expiryDate": "2027-03-28",
    "deployerName": "Acme Corp",
    "capabilities": ["conversational", "data-analysis"]
  },
  "verification": {
    "timestamp": "2026-03-28T12:00:00Z",
    "onChainVerified": true
  }
}
```

### Flow 4: Renewal
1. System sends email notification 30 days before expiry
2. Deployer clicks renewal link or calls `client.renew(passportNumber)`
3. Pays renewal fee (Basic: $2.50, Premium: $5)
4. Expiry date extended by 1 year from current expiry
5. NFT metadata updated on-chain (premium)
6. New PDF generated with updated dates

## Pricing

| | Basic | Premium |
|---|---|---|
| **Issuance** | $5 | $10 |
| **Renewal** | $2.50/year | $5/year |
| **Includes** | Passport number, PDF, verification API | Everything + Solana NFT, premium template, priority support |
| **Verification API** | 100 req/day per consumer key | 1,000 req/day per consumer key |
| **Overage** | $0.001/call beyond limit | $0.001/call beyond limit |

Payment methods: Stripe (cards) and Solana Pay (crypto).

## SDK Design

### TypeScript (`@bassport/sdk`)
```typescript
const bassport = new Bassport({ apiKey: "bp_sk_..." });
const passport = await bassport.issue({ ... });
const result = await bassport.verify("BP-A7K3M9X2");
await bassport.renew("BP-A7K3M9X2");
const passports = await bassport.list();
```

### Python (`bassport`)
```python
client = Bassport(api_key="bp_sk_...")
passport = client.issue(...)
result = client.verify("BP-A7K3M9X2")
client.renew("BP-A7K3M9X2")
passports = client.list()
```

Both are thin wrappers around the REST API (`/api/v1/*`).

## API Endpoints

### Deployer Endpoints (require `bp_sk_*` key)
- `POST /api/v1/passports` — Issue a new passport
- `GET /api/v1/passports` — List deployer's passports
- `GET /api/v1/passports/:id` — Get passport details
- `POST /api/v1/passports/:id/renew` — Renew a passport
- `POST /api/v1/passports/:id/revoke` — Revoke a passport
- `GET /api/v1/passports/:id/pdf` — Download passport PDF

### Consumer Endpoints (require `bp_pk_*` key)
- `GET /api/v1/verify/:passportNumber` — Verify a passport

### Dashboard Endpoints (session auth)
- All CRUD operations available through the Next.js dashboard with server actions

## Security

- **API keys:** Two types — `bp_sk_*` (secret, deployer operations) and `bp_pk_*` (public, verification only)
- **Key storage:** Keys are hashed in the database; only shown once at creation
- **Rate limiting:** Redis-backed, per API key, configurable per tier
- **On-chain verification:** Premium passports are cross-checked against the Solana NFT
- **Passport revocation:** Marks as revoked in DB + burns the NFT
- **One passport per agent:** Strictly enforced — each unique agent (by deployer + agent name combination) can only have one active passport. Reissuance requires revoking the existing one first.
- **Input validation:** All endpoints validate with Zod schemas
- **CORS:** Configurable per consumer for verification API

## Data Collection & Analytics

Every verification call is logged in `VerificationLog`:
- Which passport was checked
- By which consumer (API key)
- When and from where (IP)
- Whether on-chain verification was performed

Dashboard analytics show:
- Total passports issued (by origin, by tier)
- Verification volume over time
- Most-verified agents
- Active vs expired vs revoked passports
- Revenue metrics

## Passport Output Formats

1. **PDF** — Styled document resembling a real passport, with all agent details, origin badge, QR code linking to verification endpoint
2. **Solana NFT** (Premium) — Minted via Metaplex, metadata stored on Arweave, includes passport image as NFT art
3. **`.bassport` file** — Machine-readable JSON file containing all passport data + a verification signature, usable by SDKs

## Verification

To confirm this system works end-to-end:

1. **Unit tests** — Service layer functions (passport generation, number generation, verification logic)
2. **Integration tests** — API endpoints with test database
3. **E2E test flow:**
   - Create a user account
   - Issue a passport (both via dashboard and SDK)
   - Verify the passport via API
   - Check PDF downloads correctly
   - Verify NFT minting on Solana devnet
   - Process a Stripe test payment
   - Renew the passport
   - Revoke the passport and confirm verification returns `revoked`
4. **Load testing** — Verification endpoint under high concurrency (target: <100ms p99 with Redis cache)
