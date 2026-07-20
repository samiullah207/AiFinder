import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { getFavoriteToolIdsAction } from "@/app/actions/favorites-actions";
import { getRecentSearchesAction } from "@/app/actions/search-history-actions";
import { AppShell } from "@/app/components/AppShell";
import { getPopularCategories, listTools } from "@/lib/tools/service";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const userDetails = await getCurrentUser();

  if (!userDetails) {
    redirect("/login");
    return null;
  }

  const { supabaseUser, profile, role } = userDetails;

  const [latestTools, featuredTools, popularCategories, favoriteToolIds, recentSearches] = await Promise.all([
    listTools({ page: 1, limit: 4 }),
    listTools({ page: 1, limit: 4, featured: true }),
    getPopularCategories(6),
    getFavoriteToolIdsAction(),
    getRecentSearchesAction(),
  ]);

  const stats = [
    { label: "Latest tools", value: `${latestTools.tools.length}` },
    { label: "Featured", value: `${featuredTools.tools.length}` },
    { label: "Saved favorites", value: `${favoriteToolIds.length}` },
    { label: "Recent searches", value: `${recentSearches.length}` },
  ];

  return (
    <AppShell title="Dashboard" description="Review your account, saved tools, and the latest AI catalog updates.">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-600">Profile</p>
                <h2 className="mt-2 text-xl font-semibold text-zinc-950">{profile?.name || supabaseUser.email}</h2>
                <p className="mt-2 text-sm text-zinc-600">{profile?.bio || "Keep your profile up to date so it stays useful on the platform."}</p>
              </div>
              <Link href="/dashboard/profile" className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
                Edit profile
              </Link>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-zinc-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">Email</p>
                <p className="mt-2 text-sm font-medium text-zinc-900">{supabaseUser.email}</p>
              </div>
              <div className="rounded-2xl bg-zinc-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">Role</p>
                <p className="mt-2 text-sm font-medium capitalize text-zinc-900">{role}</p>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-950">Quick stats</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {stats.map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                  <p className="text-2xl font-semibold text-zinc-950">{stat.value}</p>
                  <p className="mt-1 text-sm text-zinc-600">{stat.label}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-zinc-950">Latest tools</h2>
                <p className="mt-1 text-sm text-zinc-600">Newly available tools from the database.</p>
              </div>
              <Link href="/tools" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">Browse all</Link>
            </div>
            <div className="mt-6 space-y-3">
              {latestTools.tools.map((tool) => (
                <Link key={tool.id} href={`/tools/${tool.slug}`} className="flex items-center justify-between rounded-2xl border border-zinc-200 px-4 py-3 hover:border-indigo-200">
                  <div>
                    <p className="font-semibold text-zinc-900">{tool.name}</p>
                    <p className="mt-1 text-sm text-zinc-600">{tool.shortDescription || tool.description}</p>
                  </div>
                  <span className="text-sm font-medium text-indigo-600">Open</span>
                </Link>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-zinc-950">Featured picks</h2>
                <p className="mt-1 text-sm text-zinc-600">Tools highlighted for special attention.</p>
              </div>
            </div>
            <div className="mt-6 space-y-3">
              {featuredTools.tools.map((tool) => (
                <Link key={tool.id} href={`/tools/${tool.slug}`} className="flex items-center justify-between rounded-2xl border border-zinc-200 px-4 py-3 hover:border-indigo-200">
                  <div>
                    <p className="font-semibold text-zinc-900">{tool.name}</p>
                    <p className="mt-1 text-sm text-zinc-600">{tool.shortDescription || tool.description}</p>
                  </div>
                  <span className="text-sm font-medium text-amber-600">Featured</span>
                </Link>
              ))}
            </div>
          </section>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-950">Popular categories</h2>
            <div className="mt-6 space-y-3">
              {popularCategories.map((category) => (
                <Link key={category.id} href={`/tools?category=${category.slug}`} className="flex items-center justify-between rounded-2xl border border-zinc-200 px-4 py-3 hover:border-indigo-200">
                  <div>
                    <p className="font-semibold text-zinc-900">{category.name}</p>
                    <p className="mt-1 text-sm text-zinc-600">{category.description}</p>
                  </div>
                  <span className="text-sm font-medium text-indigo-600">Open</span>
                </Link>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-950">Your activity</h2>
            <div className="mt-6 space-y-4">
              <div>
                <p className="text-sm font-semibold text-zinc-900">Favorites</p>
                <p className="mt-1 text-sm text-zinc-600">{favoriteToolIds.length ? `${favoriteToolIds.length} saved tools` : "No favorites saved yet."}</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-zinc-900">Recent searches</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {recentSearches.length ? recentSearches.map((item) => (
                    <Link key={item.query} href={`/tools?search=${encodeURIComponent(item.query)}`} className="rounded-full bg-zinc-100 px-3 py-2 text-sm text-zinc-700">
                      {item.query}
                    </Link>
                  )) : <p className="text-sm text-zinc-600">No searches yet.</p>}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}
