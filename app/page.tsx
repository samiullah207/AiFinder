import Link from "next/link";
import { AppShell } from "@/app/components/AppShell";
import { SearchBar } from "@/app/components/SearchBar";
import { ToolCard } from "@/app/components/ToolCard";
import { getRecentSearchesAction } from "@/app/actions/search-history-actions";
import { getFavoriteToolIdsAction } from "@/app/actions/favorites-actions";
import { getCurrentUser } from "@/lib/auth";
import { getPopularCategories, listTools } from "@/lib/tools/service";

export default async function HomePage() {
  const [featuredTools, latestTools, favoriteToolIds, user, recentSearches, popularCategories] = await Promise.all([
    listTools({ page: 1, limit: 3, featured: true }),
    listTools({ page: 1, limit: 3 }),
    getFavoriteToolIdsAction(),
    getCurrentUser(),
    getRecentSearchesAction(),
    getPopularCategories(4),
  ]);

  const stats = [
    { label: "Active tools", value: `${featuredTools.pagination.total + latestTools.pagination.total}` },
    { label: "Featured this week", value: `${featuredTools.tools.length}` },
    { label: "Categories", value: `${popularCategories.length}+` },
    { label: "Saved favorites", value: `${favoriteToolIds.length}` },
  ];

  return (
    <AppShell>
      <section className="bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:py-24">
          <div className="max-w-2xl">
            <p className="mb-4 inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-sm font-medium backdrop-blur">
              Curated AI tools for modern teams
            </p>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
              Discover the best AI tools in one place.
            </h1>
            <p className="mt-5 text-lg leading-8 text-indigo-100">
              Search for the right AI products, compare features, and save the ones worth revisiting.
            </p>
            <div className="mt-8 max-w-xl">
              <SearchBar placeholder="Search by name, tag, or category" />
            </div>
            <div className="mt-8 flex flex-wrap gap-3 text-sm text-indigo-50">
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1">Productivity</span>
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1">Developer</span>
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1">Design</span>
            </div>
          </div>
          <div className="rounded-3xl border border-white/20 bg-white/10 p-6 backdrop-blur">
            <div className="grid gap-4 sm:grid-cols-2">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-white/15 bg-slate-950/20 p-4">
                  <p className="text-2xl font-semibold">{stat.value}</p>
                  <p className="mt-1 text-sm text-indigo-100">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-zinc-950">Featured tools</h2>
            <p className="mt-1 text-sm text-zinc-600">Hand-picked picks for the current week.</p>
          </div>
          <Link href="/tools" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">View all →</Link>
        </div>
        <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {featuredTools.tools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} isFavorite={favoriteToolIds.includes(tool.id)} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-zinc-950">Latest tools</h2>
                <p className="mt-1 text-sm text-zinc-600">Fresh additions from the database.</p>
              </div>
            </div>
            <div className="mt-6 grid gap-4">
              {latestTools.tools.map((tool) => (
                <Link key={tool.id} href={`/tools/${tool.slug}`} className="flex items-center justify-between rounded-2xl border border-zinc-200 px-4 py-4 hover:border-indigo-200">
                  <div>
                    <p className="font-semibold text-zinc-900">{tool.name}</p>
                    <p className="mt-1 text-sm text-zinc-600">{tool.shortDescription || tool.description}</p>
                  </div>
                  <span className="text-sm font-medium text-indigo-600">Open</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-950">Popular categories</h2>
            <div className="mt-6 space-y-3">
              {popularCategories.length ? popularCategories.map((category) => (
                <a key={category.id} href={`/tools?category=${category.slug}`} className="flex items-center justify-between rounded-2xl border border-zinc-200 px-4 py-3 hover:border-indigo-200">
                  <div>
                    <p className="font-semibold text-zinc-900">{category.name}</p>
                    <p className="mt-1 text-sm text-zinc-600">{category.description}</p>
                  </div>
                  <span className="text-sm font-medium text-indigo-600">Explore</span>
                </a>
              )) : <p className="text-sm text-zinc-600">Categories will appear here as tools are added.</p>}
            </div>
          </div>
        </div>
      </section>

      {user ? (
        <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
          {recentSearches.length ? (
            <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
              <h3 className="text-lg font-semibold text-zinc-950 dark:text-zinc-100">Recent searches</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {recentSearches.map((item) => (
                  <Link key={item.query} href={`/tools?search=${encodeURIComponent(item.query)}`} className="rounded-full bg-zinc-100 px-3 py-2 text-sm text-zinc-700 transition hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800">
                    {item.query}
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      ) : null}
    </AppShell>
  );
}
