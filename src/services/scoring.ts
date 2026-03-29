import { VisaTier } from "@/generated/prisma/enums";

export interface ScoreBreakdown {
  starsScore: number;
  activityScore: number;
  communityScore: number;
  uniquenessScore: number;
  totalScore: number;
  tier: VisaTier;
}

export function computeStarsScore(stars: number): number {
  if (stars >= 50000) return 25;
  if (stars >= 10000) return 20 + (stars - 10000) / 8000;
  if (stars >= 1000) return 12 + (stars - 1000) / 1125;
  if (stars >= 100) return 4 + (stars - 100) / 112.5;
  return stars * 0.04;
}

export function computeActivityScore(
  commitFrequency: number,
  lastPushed: Date
): number {
  const commitScore = Math.min(12.5, commitFrequency * 2.5);

  const daysSincePush = Math.floor(
    (Date.now() - lastPushed.getTime()) / (1000 * 60 * 60 * 24)
  );

  let recencyScore: number;
  if (daysSincePush < 7) recencyScore = 12.5;
  else if (daysSincePush < 30) recencyScore = 10;
  else if (daysSincePush < 90) recencyScore = 6;
  else if (daysSincePush < 180) recencyScore = 3;
  else recencyScore = 1;

  return commitScore + recencyScore;
}

export function computeCommunityScore(
  forks: number,
  contributors: number,
  openIssues: number,
  stars: number
): number {
  const forkScore = Math.min(10, forks / 100);
  const contributorScore = Math.min(10, contributors / 10);
  const issueHealth =
    5 * (1 - Math.min(1, openIssues / Math.max(stars * 0.05, 1)));
  return forkScore + contributorScore + issueHealth;
}

export function computeUniquenessScore(
  topicOverlapAvg: number,
  isUncommonLanguage: boolean
): number {
  let score: number;
  if (topicOverlapAvg < 0.1) score = 25;
  else if (topicOverlapAvg < 0.3) score = 18;
  else if (topicOverlapAvg < 0.5) score = 10;
  else score = 5;

  if (isUncommonLanguage) score = Math.min(25, score + 5);
  return score;
}

export function determineTier(totalScore: number): VisaTier {
  if (totalScore >= 80) return "PLATINUM";
  if (totalScore >= 55) return "GOLD";
  if (totalScore >= 30) return "SILVER";
  return "BRONZE";
}

export function computeFullScore(params: {
  stars: number;
  forks: number;
  contributors: number;
  openIssues: number;
  commitFrequency: number;
  lastPushed: Date;
  topicOverlapAvg: number;
  isUncommonLanguage: boolean;
}): ScoreBreakdown {
  const starsScore = computeStarsScore(params.stars);
  const activityScore = computeActivityScore(
    params.commitFrequency,
    params.lastPushed
  );
  const communityScore = computeCommunityScore(
    params.forks,
    params.contributors,
    params.openIssues,
    params.stars
  );
  const uniquenessScore = computeUniquenessScore(
    params.topicOverlapAvg,
    params.isUncommonLanguage
  );

  const totalScore = Math.round(
    (starsScore + activityScore + communityScore + uniquenessScore) * 10
  ) / 10;

  return {
    starsScore: Math.round(starsScore * 10) / 10,
    activityScore: Math.round(activityScore * 10) / 10,
    communityScore: Math.round(communityScore * 10) / 10,
    uniquenessScore: Math.round(uniquenessScore * 10) / 10,
    totalScore,
    tier: determineTier(totalScore),
  };
}
