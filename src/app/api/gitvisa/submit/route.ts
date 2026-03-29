import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { submitAndVerifyRepo } from "@/services/visa";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { repoUrl, categories } = body;

    if (!repoUrl || !categories?.length) {
      return NextResponse.json(
        { error: "Repository URL and at least one category required" },
        { status: 400 }
      );
    }

    if (categories.length > 3) {
      return NextResponse.json(
        { error: "Maximum 3 categories allowed" },
        { status: 400 }
      );
    }

    const { repo, score, visaNumber } = await submitAndVerifyRepo(
      repoUrl,
      categories,
      session.user.id
    );

    return NextResponse.json({
      visaNumber,
      tier: score.tier,
      totalScore: score.totalScore,
      starsScore: score.starsScore,
      activityScore: score.activityScore,
      communityScore: score.communityScore,
      uniquenessScore: score.uniquenessScore,
      repoName: repo?.fullName || "",
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to verify repository";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
