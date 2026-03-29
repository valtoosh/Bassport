import { NextRequest, NextResponse } from "next/server";
import { searchGitHubRepos } from "@/services/github";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const q = searchParams.get("q") || "stars:>100";
  const sort = (searchParams.get("sort") || "stars") as
    | "stars"
    | "updated"
    | "best-match";
  const page = parseInt(searchParams.get("page") || "1", 10);

  try {
    const data = await searchGitHubRepos(q, sort, page);
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to search repositories" },
      { status: 500 }
    );
  }
}
