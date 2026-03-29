import { Octokit } from "@octokit/rest";

const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN,
});

export interface RepoData {
  githubId: number;
  fullName: string;
  name: string;
  owner: string;
  description: string | null;
  url: string;
  homepage: string | null;
  language: string | null;
  stars: number;
  forks: number;
  openIssues: number;
  watchers: number;
  createdOnGithub: Date;
  lastPushed: Date;
  topics: string[];
}

export interface RepoStats {
  contributors: number;
  commitFrequency: number; // avg commits/week over last 12 weeks
}

export async function fetchRepoData(
  owner: string,
  repo: string
): Promise<RepoData> {
  const { data } = await octokit.repos.get({ owner, repo });

  return {
    githubId: data.id,
    fullName: data.full_name,
    name: data.name,
    owner: data.owner.login,
    description: data.description,
    url: data.html_url,
    homepage: data.homepage || null,
    language: data.language,
    stars: data.stargazers_count,
    forks: data.forks_count,
    openIssues: data.open_issues_count,
    watchers: data.watchers_count,
    createdOnGithub: new Date(data.created_at),
    lastPushed: new Date(data.pushed_at),
    topics: data.topics || [],
  };
}

export async function fetchRepoStats(
  owner: string,
  repo: string
): Promise<RepoStats> {
  // Contributors count
  let contributors = 0;
  try {
    const { data } = await octokit.repos.listContributors({
      owner,
      repo,
      per_page: 1,
      anon: "true",
    });
    // GitHub returns total count via link header; approximate from response
    contributors = Array.isArray(data) ? data.length : 0;
    // Try to get the actual count from pagination
    const contribResponse = await octokit.repos.listContributors({
      owner,
      repo,
      per_page: 100,
      anon: "true",
    });
    if (Array.isArray(contribResponse.data)) {
      contributors = contribResponse.data.length;
    }
  } catch {
    contributors = 0;
  }

  // Commit activity (last 12 weeks)
  let commitFrequency = 0;
  try {
    const { data: activity } = await octokit.repos.getCommitActivityStats({
      owner,
      repo,
    });
    if (Array.isArray(activity) && activity.length > 0) {
      const last12 = activity.slice(-12);
      const totalCommits = last12.reduce((sum, week) => sum + week.total, 0);
      commitFrequency = totalCommits / last12.length;
    }
  } catch {
    commitFrequency = 0;
  }

  return { contributors, commitFrequency };
}

export async function searchGitHubRepos(
  query: string,
  sort: "stars" | "updated" | "best-match" = "stars",
  page: number = 1,
  perPage: number = 20
) {
  const { data } = await octokit.search.repos({
    q: query,
    sort: sort === "best-match" ? undefined : sort,
    order: "desc",
    per_page: perPage,
    page,
  });

  return {
    totalCount: data.total_count,
    repos: data.items.map((item) => ({
      githubId: item.id,
      fullName: item.full_name,
      name: item.name,
      owner: item.owner?.login || "",
      ownerAvatar: item.owner?.avatar_url || "",
      description: item.description,
      url: item.html_url,
      language: item.language,
      stars: item.stargazers_count,
      forks: item.forks_count,
      updatedAt: item.updated_at,
      topics: item.topics || [],
    })),
  };
}
