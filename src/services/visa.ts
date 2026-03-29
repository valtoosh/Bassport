import { prisma } from "@/lib/prisma";
import { fetchRepoData, fetchRepoStats } from "./github";
import { computeFullScore, type ScoreBreakdown } from "./scoring";

const CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function generateVisaNumber(): string {
  let id = "";
  for (let i = 0; i < 8; i++) {
    id += CHARS[Math.floor(Math.random() * CHARS.length)];
  }
  return `GV-${id}`;
}

function jaccardSimilarity(a: string[], b: string[]): number {
  const setA = new Set(a.map((s) => s.toLowerCase()));
  const setB = new Set(b.map((s) => s.toLowerCase()));
  const intersection = new Set([...setA].filter((x) => setB.has(x)));
  const union = new Set([...setA, ...setB]);
  if (union.size === 0) return 0;
  return intersection.size / union.size;
}

// Common languages per category for uniqueness scoring
const COMMON_LANGUAGES: Record<string, string[]> = {
  ai: ["Python", "Jupyter Notebook"],
  "web-dev": ["JavaScript", "TypeScript"],
  mobile: ["Swift", "Kotlin", "Dart"],
  devops: ["Go", "Shell", "Python"],
  "data-science": ["Python", "R", "Jupyter Notebook"],
  blockchain: ["Solidity", "Rust"],
  "dev-tools": ["Go", "Rust", "TypeScript"],
  ml: ["Python", "Jupyter Notebook"],
  "api-backend": ["Go", "TypeScript", "Python"],
  frontend: ["TypeScript", "JavaScript"],
  gamedev: ["C#", "C++", "GDScript"],
  cybersecurity: ["Python", "Go", "C"],
};

export async function submitAndVerifyRepo(
  repoUrl: string,
  categorySlugs: string[],
  userId: string
): Promise<{
  repo: Awaited<ReturnType<typeof prisma.repo.findUnique>>;
  score: ScoreBreakdown;
  visaNumber: string;
}> {
  // Parse owner/repo from URL
  const match = repoUrl.match(/github\.com\/([^/]+)\/([^/]+)/);
  if (!match) throw new Error("Invalid GitHub URL");
  const [, owner, repoName] = match;

  // Fetch data from GitHub
  const repoData = await fetchRepoData(owner, repoName);
  const repoStats = await fetchRepoStats(owner, repoName);

  // Get categories
  const categories = await prisma.category.findMany({
    where: { slug: { in: categorySlugs } },
  });

  // Compute uniqueness by comparing topics with repos in same categories
  let topicOverlapAvg = 0.5; // default
  if (repoData.topics.length > 0 && categories.length > 0) {
    const categoryIds = categories.map((c) => c.id);
    const sameCategory = await prisma.repo.findMany({
      where: {
        categories: { some: { categoryId: { in: categoryIds } } },
        isVerified: true,
      },
      select: { topics: true },
      take: 50,
    });

    if (sameCategory.length > 0) {
      const similarities = sameCategory.map((r) =>
        jaccardSimilarity(repoData.topics, r.topics)
      );
      topicOverlapAvg =
        similarities.reduce((a, b) => a + b, 0) / similarities.length;
    } else {
      topicOverlapAvg = 0; // first in category = very unique
    }
  }

  // Check if language is uncommon for the categories
  const isUncommonLanguage =
    repoData.language !== null &&
    categories.some((c) => {
      const common = COMMON_LANGUAGES[c.slug] || [];
      return !common.includes(repoData.language!);
    });

  // Compute score
  const score = computeFullScore({
    stars: repoData.stars,
    forks: repoData.forks,
    contributors: repoStats.contributors,
    openIssues: repoData.openIssues,
    commitFrequency: repoStats.commitFrequency,
    lastPushed: repoData.lastPushed,
    topicOverlapAvg,
    isUncommonLanguage,
  });

  // Generate visa number with retry
  let visaNumber = generateVisaNumber();
  for (let i = 0; i < 5; i++) {
    const exists = await prisma.visa.findUnique({ where: { visaNumber } });
    if (!exists) break;
    visaNumber = generateVisaNumber();
  }

  // Upsert repo and create visa in a transaction
  const repo = await prisma.$transaction(async (tx) => {
    const savedRepo = await tx.repo.upsert({
      where: { githubId: repoData.githubId },
      create: {
        ...repoData,
        contributors: repoStats.contributors,
        commitFrequency: repoStats.commitFrequency,
        submittedById: userId,
        submittedAt: new Date(),
        isVerified: true,
        totalScore: score.totalScore,
        uniquenessScore: score.uniquenessScore,
      },
      update: {
        ...repoData,
        contributors: repoStats.contributors,
        commitFrequency: repoStats.commitFrequency,
        isVerified: true,
        totalScore: score.totalScore,
        uniquenessScore: score.uniquenessScore,
        lastSyncedAt: new Date(),
      },
    });

    // Link categories
    await tx.repoCategory.deleteMany({ where: { repoId: savedRepo.id } });
    for (const cat of categories) {
      await tx.repoCategory.create({
        data: { repoId: savedRepo.id, categoryId: cat.id },
      });
    }

    // Create or update visa
    await tx.visa.upsert({
      where: { repoId: savedRepo.id },
      create: {
        visaNumber,
        repoId: savedRepo.id,
        tier: score.tier,
        totalScore: score.totalScore,
        starsScore: score.starsScore,
        uniquenessScore: score.uniquenessScore,
        activityScore: score.activityScore,
        communityScore: score.communityScore,
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      },
      update: {
        tier: score.tier,
        totalScore: score.totalScore,
        starsScore: score.starsScore,
        uniquenessScore: score.uniquenessScore,
        activityScore: score.activityScore,
        communityScore: score.communityScore,
      },
    });

    return savedRepo;
  });

  return { repo, score, visaNumber };
}

export async function getVisaByNumber(visaNumber: string) {
  return prisma.visa.findUnique({
    where: { visaNumber },
    include: {
      repo: {
        include: {
          categories: { include: { category: true } },
        },
      },
    },
  });
}

export async function getLeaderboard(
  tier?: string,
  categorySlug?: string,
  limit = 50
) {
  return prisma.visa.findMany({
    where: {
      ...(tier ? { tier: tier as any } : {}),
      ...(categorySlug
        ? { repo: { categories: { some: { category: { slug: categorySlug } } } } }
        : {}),
    },
    include: {
      repo: {
        include: { categories: { include: { category: true } } },
      },
    },
    orderBy: { totalScore: "desc" },
    take: limit,
  });
}
