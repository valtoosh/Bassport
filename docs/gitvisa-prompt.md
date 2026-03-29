# GitVisa — Build Prompt for Claude Max

You are building **GitVisa** — a free, open-source GitHub repository discovery platform and verification system. Developers browse curated repos by category, submit their own repos for automated verification, and receive a tiered "visa" (passport-style credential) as a downloadable PDF with web3-inspired design.

GitVisa is a growth extension of **Bassport** (bassport.dev) — an AI agent passport platform. Every GitVisa page includes subtle "Verified by GitVisa — powered by Bassport" branding linking back to bassport.dev. The goal is to drive developer traffic and GitHub stars to the Bassport ecosystem.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14+ App Router, TypeScript |
| Styling | Tailwind CSS 4 |
| Database | PostgreSQL via Prisma ORM (hosted on Supabase) |
| Auth | NextAuth v5 with GitHub OAuth provider |
| Data Source | GitHub REST API (live, via Octokit) |
| PDF Generation | HTML/CSS rendered via Puppeteer (server-side headless Chrome) |
| Deployment | Vercel |

### Setup
```bash
npx create-next-app@latest gitvisa --typescript --tailwind --app --src-dir
cd gitvisa
npm install @prisma/client prisma next-auth@beta @auth/prisma-adapter @octokit/rest puppeteer qrcode zod
npx prisma init
```

---

## Database Schema (Prisma)

```prisma
generator client {
  provider = "prisma-client"
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"
}

model User {
  id            String    @id @default(cuid())
  name          String?
  email         String    @unique
  emailVerified DateTime?
  image         String?
  githubUsername String?   @unique
  accounts      Account[]
  sessions      Session[]
  repos         Repo[]
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?
  user              User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  @@unique([provider, providerAccountId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime
  @@unique([identifier, token])
}

model Category {
  id          String   @id @default(cuid())
  name        String   @unique   // "AI", "Cybersecurity", "Web Development"
  slug        String   @unique   // "ai", "cybersecurity", "web-development"
  description String
  icon        String              // Lucide icon name
  color       String              // Hex color for the category badge
  repos       RepoCategory[]
  createdAt   DateTime @default(now())
}

model Repo {
  id              String          @id @default(cuid())
  githubId        Int             @unique     // GitHub repo ID
  fullName        String          @unique     // "owner/repo"
  name            String
  owner           String
  description     String?
  url             String                      // GitHub URL
  homepage        String?
  language        String?
  stars           Int             @default(0)
  forks           Int             @default(0)
  openIssues      Int             @default(0)
  watchers        Int             @default(0)
  contributors    Int             @default(0)
  commitFrequency Float           @default(0) // avg commits/week over last 3 months
  createdOnGithub DateTime
  lastPushed      DateTime
  topics          String[]

  // Submission
  submittedById   String?
  submittedBy     User?           @relation(fields: [submittedById], references: [id])
  submittedAt     DateTime?

  // Verification
  isVerified      Boolean         @default(false)
  visa            Visa?
  categories      RepoCategory[]

  // Scoring
  totalScore      Float?
  uniquenessScore Float?

  // Sync
  lastSyncedAt    DateTime        @default(now())
  createdAt       DateTime        @default(now())
  updatedAt       DateTime        @updatedAt

  @@index([stars])
  @@index([language])
}

model RepoCategory {
  repoId     String
  repo       Repo     @relation(fields: [repoId], references: [id], onDelete: Cascade)
  categoryId String
  category   Category @relation(fields: [categoryId], references: [id], onDelete: Cascade)
  @@id([repoId, categoryId])
}

model Visa {
  id              String     @id @default(cuid())
  visaNumber      String     @unique   // GV-XXXXXXXX format
  repoId          String     @unique
  repo            Repo       @relation(fields: [repoId], references: [id], onDelete: Cascade)
  tier            VisaTier
  totalScore      Float
  starsScore      Float
  uniquenessScore Float
  activityScore   Float
  communityScore  Float
  pdfUrl          String?
  issuedAt        DateTime   @default(now())
  expiresAt       DateTime              // 1 year from issuance
  updatedAt       DateTime   @updatedAt

  @@index([tier])
}

enum VisaTier {
  PLATINUM
  GOLD
  SILVER
  BRONZE
}
```

---

## Scoring Algorithm

When a repo is submitted, fetch all metrics from the GitHub API and compute a total score (0-100):

### Score Components (each 0-25 points)

**1. Stars Score (0-25)**
```
if stars >= 50000:  25
elif stars >= 10000: 20 + (stars - 10000) / 8000
elif stars >= 1000:  12 + (stars - 1000) / 1125
elif stars >= 100:   4 + (stars - 100) / 112.5
else:                stars * 0.04
```

**2. Activity Score (0-25)**
Based on commit frequency (avg commits/week over last 12 weeks) and recency of last push:
```
commitScore = min(12.5, commitFrequency * 2.5)   // 5+ commits/week = max
recencyScore = based on days since last push:
  < 7 days:  12.5
  < 30 days: 10
  < 90 days: 6
  < 180 days: 3
  else: 1
activityScore = commitScore + recencyScore
```

**3. Community Score (0-25)**
Based on forks, contributors, and open issues ratio:
```
forkScore = min(10, forks / 100)           // 1000+ forks = max
contributorScore = min(10, contributors / 10)  // 100+ contributors = max
issueHealth = 5 * (1 - min(1, openIssues / max(stars * 0.05, 1)))
communityScore = forkScore + contributorScore + issueHealth
```

**4. Uniqueness Score (0-25)**
Based on how many repos in the same category have similar descriptions/topics:
```
- Fetch repos in same category, compute Jaccard similarity on topics arrays
- If average similarity < 0.1: 25 (very unique)
- If average similarity < 0.3: 18
- If average similarity < 0.5: 10
- Else: 5
- Bonus +5 if repo uses an uncommon primary language for its category
```

### Tier Assignment
```
totalScore = starsScore + activityScore + communityScore + uniquenessScore

PLATINUM: totalScore >= 80
GOLD:     totalScore >= 55
SILVER:   totalScore >= 30
BRONZE:   totalScore >= 0 (any verified repo)
```

---

## GitHub API Integration

Use `@octokit/rest` for all GitHub API calls. Create a server-side service at `src/services/github.ts`:

```typescript
// Key functions:
fetchRepoData(owner: string, repo: string)    // GET /repos/{owner}/{repo}
fetchContributors(owner: string, repo: string) // GET /repos/{owner}/{repo}/contributors
fetchCommitActivity(owner: string, repo: string) // GET /repos/{owner}/{repo}/stats/commit_activity
searchRepos(query: string, sort: string, page: number) // GET /search/repositories
```

**Rate limiting**: GitHub API allows 5000 requests/hour with auth token. Cache repo data in the database and only re-sync when:
- A repo is first submitted
- A user views a repo that hasn't been synced in 24 hours
- A manual re-verification is triggered

Store the GitHub personal access token (classic, with `public_repo` scope) in `GITHUB_TOKEN` env var.

---

## Pages & Routes

### 1. Landing Page (`/`)
- Hero section: "Discover the best open-source repos. Get your project verified."
- Animated visa card preview (rotating through tiers)
- Category grid (8-12 categories, clickable)
- "Recently Verified" section showing latest visa recipients
- CTA: "Submit Your Repo" and "Browse Repos"
- Footer: "Powered by Bassport" with link

### 2. Browse Page (`/browse`)
- Search bar (searches GitHub API in real-time)
- Category sidebar/filter chips
- Star range filter (slider: 0 - 100K+)
- Language filter
- Sort by: Stars, Recently Updated, Recently Added
- Paginated repo cards:
  - Repo name, owner avatar, description
  - Stars, forks, language badge
  - If verified: visa tier badge (Platinum/Gold/Silver/Bronze shield)
  - Click → repo detail page

### 3. Repo Detail Page (`/repo/[owner]/[name]`)
- Full repo info fetched from GitHub API
- Stats grid: stars, forks, contributors, open issues, commit frequency
- Category tags
- If verified: visa card preview + "Download PDF" + "View Visa" link
- If not verified: "Submit for Verification" button (requires sign-in)
- README preview (first 500 chars)
- Direct link to GitHub

### 4. Submit Page (`/submit`)
- Requires GitHub sign-in
- Input: GitHub repo URL (e.g., `https://github.com/owner/repo`)
- Auto-fetches repo preview on URL paste
- Category selector (multi-select, max 3)
- "Submit for Verification" button
- Processing screen → shows score breakdown → reveals tier + visa preview
- "Download Visa PDF" button

### 5. Public Visa Page (`/visa/[visaNumber]`)
- Public, no auth required
- Full-screen dark background
- Animated visa card (CSS, not just an image)
- Score breakdown section below
- "Verify on GitHub" link
- "Get your own visa — Submit your repo" CTA
- Social sharing: Open Graph meta tags with visa image for Twitter/LinkedIn cards
- "Verified by GitVisa — powered by Bassport" footer branding

### 6. Profile Page (`/profile`)
- Requires sign-in
- List of user's submitted repos with visa status
- Grid of visa cards
- Stats: total repos submitted, highest tier achieved

### 7. Leaderboard Page (`/leaderboard`)
- Top repos by total score
- Filter by tier, category
- Weekly/monthly/all-time toggles

---

## Visa Design (HTML/CSS → PDF)

The visa is rendered as HTML/CSS, then converted to PDF via Puppeteer. Each tier has a distinct visual identity.

### Visa Dimensions
- 800px x 500px (landscape, credit-card-ish ratio)
- Dark background for all tiers
- Web3 aesthetic: subtle grid pattern, glow effects, clean typography

### Common Elements (all tiers)
```
+------------------------------------------------------------------+
|  [Tier Badge]                              GITVISA               |
|                                            Verified Repository    |
|                                                                   |
|  REPOSITORY                                                       |
|  {repo.fullName}                          [QR Code → repo URL]   |
|                                                                   |
|  OWNER            LANGUAGE         STARS                         |
|  {owner}          {language}       {stars}                       |
|                                                                   |
|  SCORE            TIER             ISSUED                        |
|  {totalScore}/100 {TIER}           {date}                        |
|                                                                   |
|  VISA NO.                                                        |
|  GV-XXXXXXXX                                                     |
|                                                                   |
|  ─────────────────────────────────────────────────────────────   |
|  Verified by GitVisa  •  gitvisa.dev  •  Powered by Bassport    |
+------------------------------------------------------------------+
```

### Tier-Specific Styling

**PLATINUM**
- Background: deep black (#0A0A0F) with animated holographic gradient border (on web) / static gradient border (PDF)
- Border: 2px gradient cycling through cyan (#06B6D4), purple (#A855F7), pink (#EC4899), blue (#3B82F6)
- Tier badge: holographic shield with "PLATINUM" text
- Accent color: iridescent gradient text on repo name
- Subtle diagonal holographic shimmer lines across the card
- QR code with gradient corners

**GOLD**
- Background: very dark gold-tinted (#0F0D07) with gold border
- Border: 2px solid gold (#D4A017) with subtle glow
- Tier badge: gold shield with embossed look
- Accent color: gold (#EAB308) for headers and score
- Subtle gold particle texture overlay
- Gold-tinted QR code

**SILVER**
- Background: dark cool gray (#0E0F13) with silver border
- Border: 2px solid silver (#A0AEC0) with cool glow
- Tier badge: chrome/silver shield
- Accent color: silver (#CBD5E1) for headers
- Subtle brushed-metal texture lines
- Light gray QR code

**BRONZE**
- Background: dark warm gray (#110E0B) with copper border
- Border: 2px solid bronze (#CD7F32)
- Tier badge: copper shield
- Accent color: warm bronze (#D4915E) for headers
- Minimal texture — clean and understated
- Bronze-tinted QR code

### PDF Generation Pipeline

Create `src/services/visa-pdf.ts`:

1. Build the HTML string for the visa using a template function that takes repo data + tier
2. Launch Puppeteer (headless Chrome)
3. Set viewport to 800x500
4. Load the HTML with inline CSS (no external resources)
5. Take a screenshot or use `page.pdf()` with exact dimensions
6. Return the PDF buffer
7. Store the PDF in Supabase Storage or serve it on-demand

```typescript
export async function generateVisaPDF(visa: Visa & { repo: Repo }): Promise<Buffer> {
  const html = renderVisaHTML(visa);
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  await page.setViewport({ width: 800, height: 500 });
  await page.setContent(html, { waitUntil: 'networkidle0' });
  const pdf = await page.pdf({
    width: '800px',
    height: '500px',
    printBackground: true,
  });
  await browser.close();
  return Buffer.from(pdf);
}
```

---

## README Badge / Embed System

Generate embeddable badges so repo owners can showcase their visa in their README:

### Badge Endpoint (`/api/badge/[visaNumber]`)
Returns an SVG badge (like shields.io) showing:
```
[GitVisa | GOLD | ★ 2,456]
```
Color matches tier (platinum=gradient, gold=#EAB308, silver=#94A3B8, bronze=#CD7F32).

### Markdown Embed
On the visa page, provide a copy-paste snippet:
```markdown
[![GitVisa](https://gitvisa.dev/api/badge/GV-XXXXXXXX)](https://gitvisa.dev/visa/GV-XXXXXXXX)
```

### HTML Embed
```html
<a href="https://gitvisa.dev/visa/GV-XXXXXXXX">
  <img src="https://gitvisa.dev/api/badge/GV-XXXXXXXX" alt="GitVisa Verified" />
</a>
```

---

## Design System

### Colors
- Background: #09090B (zinc-950)
- Surface: #18181B (zinc-900)
- Border: #27272A (zinc-800)
- Text primary: #FAFAFA (zinc-50)
- Text secondary: #A1A1AA (zinc-400)
- Accent: #8B5CF6 (violet-500) — primary brand color
- Success: #10B981 (emerald-500)
- Tier colors: Platinum (#06B6D4 cyan), Gold (#EAB308 yellow), Silver (#94A3B8 slate), Bronze (#CD7F32)

### Typography
- Headings: Inter or Geist Sans, bold
- Body: Inter or Geist Sans, regular
- Monospace: Geist Mono (for visa numbers, repo names)

### Components
- Cards: rounded-xl, border border-zinc-800, bg-zinc-900, hover:border-zinc-700 transition
- Buttons: rounded-lg, font-medium, cursor-pointer
- Badges: rounded-full, px-3 py-1, text-xs font-semibold
- All interactive elements: cursor-pointer, smooth hover transitions (200ms)
- No emoji icons — use Lucide React icons exclusively

---

## Seed Data: Categories

```typescript
const categories = [
  { name: "Artificial Intelligence", slug: "ai", icon: "Brain", color: "#8B5CF6" },
  { name: "Cybersecurity", slug: "cybersecurity", icon: "Shield", color: "#EF4444" },
  { name: "Web Development", slug: "web-dev", icon: "Globe", color: "#3B82F6" },
  { name: "Mobile Development", slug: "mobile", icon: "Smartphone", color: "#10B981" },
  { name: "DevOps & Infra", slug: "devops", icon: "Server", color: "#F59E0B" },
  { name: "Data Science", slug: "data-science", icon: "BarChart3", color: "#06B6D4" },
  { name: "Blockchain & Web3", slug: "blockchain", icon: "Blocks", color: "#A855F7" },
  { name: "Developer Tools", slug: "dev-tools", icon: "Wrench", color: "#EC4899" },
  { name: "Machine Learning", slug: "ml", icon: "Cpu", color: "#14B8A6" },
  { name: "API & Backend", slug: "api-backend", icon: "Database", color: "#F97316" },
  { name: "Frontend & UI", slug: "frontend", icon: "Layout", color: "#6366F1" },
  { name: "Game Development", slug: "gamedev", icon: "Gamepad2", color: "#84CC16" },
];
```

---

## API Routes

| Route | Method | Description |
|-------|--------|-------------|
| `/api/repos/search` | GET | Search GitHub API, return formatted results |
| `/api/repos/[owner]/[name]` | GET | Fetch full repo details from GitHub |
| `/api/repos/submit` | POST | Submit repo for verification (auth required) |
| `/api/visa/[visaNumber]` | GET | Get visa data |
| `/api/visa/[visaNumber]/pdf` | GET | Generate and return PDF |
| `/api/badge/[visaNumber]` | GET | Return SVG badge |
| `/api/categories` | GET | List all categories |
| `/api/leaderboard` | GET | Top repos by score |

---

## Environment Variables

```env
DATABASE_URL="postgresql://..."
AUTH_SECRET="..."
AUTH_GITHUB_ID="..."
AUTH_GITHUB_SECRET="..."
GITHUB_TOKEN="ghp_..."          # Personal access token for API calls
NEXT_PUBLIC_APP_URL="https://gitvisa.dev"
NEXT_PUBLIC_BASSPORT_URL="https://bassport.dev"
```

---

## Key Implementation Notes

1. **GitHub API caching**: Store all fetched repo data in the database. Only re-fetch from GitHub if `lastSyncedAt` is > 24 hours old. This prevents rate limit issues.

2. **Visa number format**: `GV-` prefix + 8 alphanumeric characters (no ambiguous chars: 0/O/1/I/l excluded). Example: `GV-A7K3M9X2`.

3. **PDF on-demand**: Don't pre-generate PDFs. Generate them on demand when the download endpoint is hit, then cache the result.

4. **Open Graph images**: For `/visa/[visaNumber]`, generate a OG image dynamically using the same HTML/CSS visa template but rendered as a PNG (1200x630 for social cards).

5. **SEO**: Every public visa page should have proper meta tags, structured data (JSON-LD for SoftwareSourceCode), and canonical URLs.

6. **Bassport branding**: Footer on every page includes: "GitVisa is an open-source project by Bassport — Identity for AI Agents" with links.

7. **Re-verification**: Repo owners can re-verify their repo once every 30 days to update their score/tier as their repo grows.

8. **Dark mode only**: No light mode. The entire site is dark with the web3 aesthetic. Background #09090B everywhere.

---

## Build Order

1. Project setup (Next.js, Prisma, Tailwind, auth)
2. Database schema + seed categories
3. GitHub API service (fetch repos, search, stats)
4. Scoring algorithm service
5. Browse page (search + filter UI)
6. Submit page (repo submission + verification flow)
7. Visa HTML/CSS templates (all 4 tiers)
8. PDF generation service (Puppeteer)
9. Public visa page (`/visa/[visaNumber]`)
10. Badge/embed SVG endpoint
11. Landing page
12. Profile + Leaderboard pages
13. OG image generation
14. Polish, animations, responsive
