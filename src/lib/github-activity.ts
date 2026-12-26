// Anti-staleness sync, native version of the Forkfolio idea: re-read
// Emmanuel's public GitHub work once a day (ISR) so the Work section
// never quietly goes stale. Server-side only, public data only, no
// token, no third-party account. Curated copy on the page stays the
// source of truth for roles and status; this only supplies verified
// public-repo freshness. Any failure (offline build, rate limit,
// malformed payload) falls back to the last verified list below.

export type GithubRepo = {
  name: string;
  url: string;
  language: string | null;
  pushedAt: string | null; // ISO date, null in the static fallback
};

// Verified public on 26 Dec 2026. Dates are left null rather than
// guessed; the live fetch replaces this list with real push dates.
const FALLBACK: GithubRepo[] = [
  {
    name: 'Personal_Website',
    url: 'https://github.com/official-pam/Personal_Website',
    language: 'TypeScript',
    pushedAt: null,
  },
  {
    name: 'Meta_market_assistant',
    url: 'https://github.com/official-pam/Meta_market_assistant',
    language: 'TypeScript',
    pushedAt: null,
  },
  {
    name: 'Selective-smart-surviellance-',
    url: 'https://github.com/official-pam/Selective-smart-surviellance-',
    language: 'Jupyter Notebook',
    pushedAt: null,
  },
];

type ApiRepo = {
  name?: unknown;
  html_url?: unknown;
  language?: unknown;
  pushed_at?: unknown;
  fork?: unknown;
  archived?: unknown;
  private?: unknown;
};

export async function getGithubActivity(): Promise<GithubRepo[]> {
  try {
    const response = await fetch(
      'https://api.github.com/users/official-pam/repos?per_page=100&sort=pushed&type=owner',
      {
        headers: {
          Accept: 'application/vnd.github+json',
          'User-Agent': 'official-pam-portfolio',
        },
        next: { revalidate: 86400 },
        signal: AbortSignal.timeout(8000),
      },
    );
    if (!response.ok) return FALLBACK;
    const data: unknown = await response.json();
    if (!Array.isArray(data)) return FALLBACK;
    const repos = (data as ApiRepo[])
      .filter(
        (repo) =>
          repo.private === false &&
          repo.fork !== true &&
          repo.archived !== true &&
          typeof repo.name === 'string' &&
          typeof repo.html_url === 'string' &&
          repo.html_url.startsWith('https://github.com/official-pam/'),
      )
      .map((repo) => ({
        name: repo.name as string,
        url: repo.html_url as string,
        language: typeof repo.language === 'string' ? repo.language : null,
        pushedAt: typeof repo.pushed_at === 'string' ? repo.pushed_at : null,
      }))
      .sort((a, b) => (b.pushedAt ?? '').localeCompare(a.pushedAt ?? ''))
      .slice(0, 4);
    return repos.length ? repos : FALLBACK;
  } catch {
    return FALLBACK;
  }
}
