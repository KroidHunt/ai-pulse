import {
  fetchTrendingRepos,
  fetchSecurityNews,
  fetchModelNews,
  fetchHNTopAI,
} from "@/lib/fetchers";

export const revalidate = 3600; // ISR: revalidate every hour

export default async function Home() {
  const [repos, security, models, hnStories] = await Promise.all([
    fetchTrendingRepos(),
    fetchSecurityNews(),
    fetchModelNews(),
    fetchHNTopAI(),
  ]);

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 space-y-10">
      {/* Top AI Stories */}
      <Section title="Top AI Stories" emoji="🔥">
        <div className="space-y-3">
          {hnStories.map((story, i) => (
            <a
              key={i}
              href={story.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block p-3 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-600 transition-colors"
            >
              <p className="text-sm font-medium text-zinc-100">
                {story.title}
              </p>
              <div className="mt-1 flex gap-3 text-xs text-zinc-500">
                <span>{story.points} pts</span>
                <a
                  href={story.hnUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-orange-400"
                >
                  {story.comments} comments
                </a>
              </div>
            </a>
          ))}
        </div>
      </Section>

      {/* Trending Repos */}
      <Section title="Trending AI Repos" emoji="📦">
        <div className="grid gap-3 sm:grid-cols-2">
          {repos.map((repo, i) => (
            <a
              key={i}
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-emerald-700 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold text-emerald-400 truncate">
                  {repo.fullName}
                </p>
                <span className="shrink-0 text-xs text-yellow-500">
                  {repo.stars.toLocaleString()} ★
                </span>
              </div>
              <p className="mt-1 text-xs text-zinc-400 line-clamp-2">
                {repo.description}
              </p>
              <div className="mt-2 flex gap-2 text-xs text-zinc-600">
                <span className="px-1.5 py-0.5 rounded bg-zinc-800">
                  {repo.language}
                </span>
                <span>{repo.forks.toLocaleString()} forks</span>
              </div>
            </a>
          ))}
        </div>
      </Section>

      {/* Model Releases */}
      <Section title="Model & LLM News" emoji="🧠">
        <div className="space-y-3">
          {models.map((model, i) => (
            <a
              key={i}
              href={model.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block p-3 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-purple-700 transition-colors"
            >
              <div className="flex items-center gap-2">
                {model.org && (
                  <span className="text-xs px-1.5 py-0.5 rounded bg-purple-900/50 text-purple-300">
                    {model.org}
                  </span>
                )}
                <p className="text-sm text-zinc-100">{model.name}</p>
              </div>
              <p className="mt-1 text-xs text-zinc-500">
                {new Date(model.date).toLocaleDateString()}
              </p>
            </a>
          ))}
        </div>
      </Section>

      {/* Security */}
      <Section title="AI Security & Vulnerabilities" emoji="🛡️">
        <div className="space-y-3">
          {security.map((item, i) => (
            <a
              key={i}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block p-3 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-red-800 transition-colors"
            >
              <p className="text-sm text-zinc-100">{item.title}</p>
              <p className="mt-1 text-xs text-zinc-500">
                {item.source} &middot;{" "}
                {new Date(item.published).toLocaleDateString()}
              </p>
            </a>
          ))}
        </div>
      </Section>
    </div>
  );
}

function Section({
  title,
  emoji,
  children,
}: {
  title: string;
  emoji: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <span>{emoji}</span> {title}
      </h2>
      {children}
    </section>
  );
}
