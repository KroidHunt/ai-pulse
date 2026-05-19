// Data fetchers for AI Pulse daily digest

export interface TrendingRepo {
  name: string;
  fullName: string;
  description: string;
  url: string;
  stars: number;
  todayStars: number;
  language: string;
  forks: number;
}

export interface SecurityItem {
  title: string;
  url: string;
  source: string;
  published: string;
}

export interface ModelRelease {
  name: string;
  org: string;
  url: string;
  description: string;
  date: string;
}

export interface HackerNewsItem {
  title: string;
  url: string;
  points: number;
  comments: number;
  hnUrl: string;
}

// Fetch trending AI/ML repos from GitHub
export async function fetchTrendingRepos(): Promise<TrendingRepo[]> {
  const queries = [
    "topic:artificial-intelligence",
    "topic:machine-learning",
    "topic:llm",
    "topic:deep-learning",
  ];

  const repos: TrendingRepo[] = [];

  for (const q of queries) {
    try {
      const res = await fetch(
        `https://api.github.com/search/repositories?q=${q}+pushed:>${getYesterday()}&sort=stars&order=desc&per_page=5`,
        {
          headers: {
            Accept: "application/vnd.github.v3+json",
            ...(process.env.GITHUB_TOKEN
              ? { Authorization: `token ${process.env.GITHUB_TOKEN}` }
              : {}),
          },
          next: { revalidate: 3600 },
        }
      );
      if (!res.ok) continue;
      const data = await res.json();
      for (const item of data.items ?? []) {
        if (!repos.find((r) => r.fullName === item.full_name)) {
          repos.push({
            name: item.name,
            fullName: item.full_name,
            description: item.description ?? "",
            url: item.html_url,
            stars: item.stargazers_count,
            todayStars: item.stargazers_count, // approximation
            language: item.language ?? "Unknown",
            forks: item.forks_count,
          });
        }
      }
    } catch {
      continue;
    }
  }

  return repos.sort((a, b) => b.stars - a.stars).slice(0, 15);
}

// Fetch AI security news from HN
export async function fetchSecurityNews(): Promise<SecurityItem[]> {
  try {
    const res = await fetch(
      "https://hn.algolia.com/api/v1/search?query=AI+security+vulnerability&tags=story&hitsPerPage=10",
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data.hits ?? []).slice(0, 8).map((hit: any) => ({
      title: hit.title,
      url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
      source: "Hacker News",
      published: hit.created_at,
    }));
  } catch {
    return [];
  }
}

// Fetch AI/LLM model news from HN
export async function fetchModelNews(): Promise<ModelRelease[]> {
  try {
    const res = await fetch(
      "https://hn.algolia.com/api/v1/search?query=LLM+model+release+AI&tags=story&hitsPerPage=15",
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data.hits ?? [])
      .filter((hit: any) => hit.title)
      .slice(0, 10)
      .map((hit: any) => ({
        name: hit.title,
        org: extractOrg(hit.title),
        url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
        description: "",
        date: hit.created_at,
      }));
  } catch {
    return [];
  }
}

// Fetch top AI-related HN stories
export async function fetchHNTopAI(): Promise<HackerNewsItem[]> {
  try {
    const res = await fetch(
      "https://hn.algolia.com/api/v1/search?query=AI+artificial+intelligence+GPT+Claude&tags=story&hitsPerPage=20",
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data.hits ?? []).slice(0, 12).map((hit: any) => ({
      title: hit.title,
      url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
      points: hit.points ?? 0,
      comments: hit.num_comments ?? 0,
      hnUrl: `https://news.ycombinator.com/item?id=${hit.objectID}`,
    }));
  } catch {
    return [];
  }
}

function getYesterday(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split("T")[0];
}

function extractOrg(title: string): string {
  const orgs = [
    "OpenAI",
    "Google",
    "Meta",
    "Anthropic",
    "Mistral",
    "Microsoft",
    "Apple",
    "Stability",
    "Cohere",
    "xAI",
    "DeepSeek",
    "Alibaba",
  ];
  for (const org of orgs) {
    if (title.toLowerCase().includes(org.toLowerCase())) return org;
  }
  return "";
}
