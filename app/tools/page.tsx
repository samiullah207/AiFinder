import Link from "next/link";
import { AppShell } from "@/app/components/AppShell";
import { SearchBar } from "@/app/components/SearchBar";
import { ToolList } from "@/app/components/ToolList";
import { getRecentSearchesAction } from "@/app/actions/search-history-actions";
import { listTools } from "@/lib/tools/service";
import { getCurrentUser } from "@/lib/auth";
import { getFavoriteToolIdsAction } from "@/app/actions/favorites-actions";

const pageSize = 12;

const categoryOptions = [
  { label: "All", value: "" },
  { label: "Productivity", value: "productivity" },
  { label: "Developer", value: "developer" },
  { label: "Design", value: "design" },
  { label: "Marketing", value: "marketing" },
];

const pricingOptions = [
  { label: "Any pricing", value: "" },
  { label: "Free", value: "free" },
  { label: "Paid", value: "paid" },
];

type ToolPageProps = {
  searchParams?: Promise<{
    search?: string;
    category?: string;
    pricing?: string;
    tag?: string;
    featured?: string;
    verified?: string;
    page?: string;
    favorites?: string;
  }>;
};

function buildToolsUrl(params: Record<string, string | undefined>, page?: number) {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      query.set(key, value);
    }
  });

  if (page && page > 1) {
    query.set("page", String(page));
  }

  const suffix = query.toString();
  return suffix ? `/tools?${suffix}` : "/tools";
}

export default async function ToolsPage({ searchParams }: ToolPageProps) {
  const params = (await searchParams) ?? {};
  const search = params.search?.trim() ?? "";
  const category = params.category?.trim() ?? "";
  const pricing = params.pricing?.trim() ?? "";
  const tag = params.tag?.trim() ?? "";
  const featured = params.featured === "true";
  const verified = params.verified === "true";
  const favoritesOnly = params.favorites === "true";
  const page = Number(params.page ?? "1") || 1;

  const [toolsResult, favoriteToolIds, user, recentSearches] = await Promise.all([
    listTools({
      page,
      limit: pageSize,
      search,
      category,
      featured: featured || undefined,
      verified: verified || undefined,
    }),
    getFavoriteToolIdsAction(),
    getCurrentUser(),
    getRecentSearchesAction(),
  ]);

  const items = toolsResult.tools.filter((tool) => {
    if (!favoritesOnly) {
      return true;
    }
    return favoriteToolIds.includes(tool.id);
  });

  const activeFilters = [
    search ? { label: `Search: ${search}`, href: buildToolsUrl({ search: undefined, category, pricing, tag, featured: featured ? "true" : undefined, verified: verified ? "true" : undefined, favorites: favoritesOnly ? "true" : undefined }) } : null,
    category ? { label: `Category: ${category}`, href: buildToolsUrl({ search, category: undefined, pricing, tag, featured: featured ? "true" : undefined, verified: verified ? "true" : undefined, favorites: favoritesOnly ? "true" : undefined }) } : null,
    pricing ? { label: `Pricing: ${pricing}`, href: buildToolsUrl({ search, category, pricing: undefined, tag, featured: featured ? "true" : undefined, verified: verified ? "true" : undefined, favorites: favoritesOnly ? "true" : undefined }) } : null,
    tag ? { label: `Tag: ${tag}`, href: buildToolsUrl({ search, category, pricing, tag: undefined, featured: featured ? "true" : undefined, verified: verified ? "true" : undefined, favorites: favoritesOnly ? "true" : undefined }) } : null,
    featured ? { label: "Featured only", href: buildToolsUrl({ search, category, pricing, tag, featured: undefined, verified: verified ? "true" : undefined, favorites: favoritesOnly ? "true" : undefined }) } : null,
    verified ? { label: "Verified only", href: buildToolsUrl({ search, category, pricing, tag, featured: featured ? "true" : undefined, verified: undefined, favorites: favoritesOnly ? "true" : undefined }) } : null,
    favoritesOnly ? { label: "Favorites", href: buildToolsUrl({ search, category, pricing, tag, featured: featured ? "true" : undefined, verified: verified ? "true" : undefined, favorites: undefined }) } : null,
  ].filter(Boolean) as Array<{ label: string; href: string }>;

  const totalVisible = items.length;
  const totalPages = toolsResult.pagination.totalPages;
  const hasFilters = Boolean(search || category || pricing || tag || featured || verified || favoritesOnly);

  return (
    <AppShell title="Browse tools" description="Search, filter, and discover AI tools that fit your workflow.">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-[32px] border border-zinc-200 bg-white/90 p-5 shadow-[0_20px_60px_-30px_rgba(15,23,42,0.25)] backdrop-blur sm:p-6 dark:border-zinc-800 dark:bg-zinc-950/80">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">Find the right tool</h2>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Search by keyword or browse by category, pricing, tags, and featured picks.</p>
            </div>
            <div className="w-full lg:max-w-xl">
              <SearchBar initialValue={search} />
            </div>
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="space-y-4 rounded-2xl border border-zinc-200 bg-zinc-50/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="flex flex-wrap gap-2">
                {categoryOptions.map((option) => {
                  const isActive = category === option.value;
                  const href = buildToolsUrl({ search, category: option.value || undefined, pricing, tag, featured: featured ? "true" : undefined, verified: verified ? "true" : undefined, favorites: favoritesOnly ? "true" : undefined });
                  return (
                    <Link
                      key={option.value}
                      href={href}
                      className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${isActive ? "bg-indigo-600 text-white shadow-sm" : "bg-white text-zinc-700 hover:bg-zinc-100 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"}`}
                    >
                      {option.label}
                    </Link>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-2">
                {pricingOptions.map((option) => {
                  const isActive = pricing === option.value;
                  const href = buildToolsUrl({ search, category, pricing: option.value || undefined, tag, featured: featured ? "true" : undefined, verified: verified ? "true" : undefined, favorites: favoritesOnly ? "true" : undefined });
                  return (
                    <Link
                      key={option.value}
                      href={href}
                      className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${isActive ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950" : "bg-white text-zinc-700 hover:bg-zinc-100 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"}`}
                    >
                      {option.label}
                    </Link>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-2">
                <Link href={buildToolsUrl({ search, category, pricing, tag: undefined, featured: featured ? "true" : undefined, verified: verified ? "true" : undefined, favorites: favoritesOnly ? "true" : undefined })} className={`rounded-full px-3 py-1.5 text-sm font-medium ${!tag ? "bg-indigo-600 text-white" : "bg-white text-zinc-700 hover:bg-zinc-100 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"}`}>
                  Any tag
                </Link>
                <Link href={buildToolsUrl({ search, category, pricing, tag: "automation", featured: featured ? "true" : undefined, verified: verified ? "true" : undefined, favorites: favoritesOnly ? "true" : undefined })} className={`rounded-full px-3 py-1.5 text-sm font-medium ${tag === "automation" ? "bg-indigo-600 text-white" : "bg-white text-zinc-700 hover:bg-zinc-100 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"}`}>
                  Automation
                </Link>
                <Link href={buildToolsUrl({ search, category, pricing, tag: "ai", featured: featured ? "true" : undefined, verified: verified ? "true" : undefined, favorites: favoritesOnly ? "true" : undefined })} className={`rounded-full px-3 py-1.5 text-sm font-medium ${tag === "ai" ? "bg-indigo-600 text-white" : "bg-white text-zinc-700 hover:bg-zinc-100 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"}`}>
                  AI
                </Link>
                <Link href={buildToolsUrl({ search, category, pricing, tag: "workflow", featured: featured ? "true" : undefined, verified: verified ? "true" : undefined, favorites: favoritesOnly ? "true" : undefined })} className={`rounded-full px-3 py-1.5 text-sm font-medium ${tag === "workflow" ? "bg-indigo-600 text-white" : "bg-white text-zinc-700 hover:bg-zinc-100 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"}`}>
                  Workflow
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link href={buildToolsUrl({ search, category, pricing, tag, featured: featured ? undefined : "true", verified: verified ? "true" : undefined, favorites: favoritesOnly ? "true" : undefined })} className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${featured ? "bg-amber-500 text-white" : "bg-white text-zinc-700 hover:bg-zinc-100 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"}`}>
                  Featured only
                </Link>
                <Link href={buildToolsUrl({ search, category, pricing, tag, featured: featured ? "true" : undefined, verified: verified ? undefined : "true", favorites: favoritesOnly ? "true" : undefined })} className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${verified ? "bg-emerald-600 text-white" : "bg-white text-zinc-700 hover:bg-zinc-100 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"}`}>
                  Verified only
                </Link>
                {user ? (
                  <Link href={buildToolsUrl({ search, category, pricing, tag, featured: featured ? "true" : undefined, verified: verified ? "true" : undefined, favorites: favoritesOnly ? undefined : "true" })} className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${favoritesOnly ? "bg-indigo-600 text-white" : "bg-white text-zinc-700 hover:bg-zinc-100 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"}`}>
                    Favorites only
                  </Link>
                ) : null}
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-zinc-50/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{totalVisible} tools shown</p>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{hasFilters ? "Refine the catalog with your current selections." : "Use the filters to narrow down the catalog quickly."}</p>
                </div>
                {hasFilters ? (
                  <Link href="/tools" className="rounded-full border border-zinc-200 px-3 py-1.5 text-sm font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800">
                    Clear filters
                  </Link>
                ) : null}
              </div>
              {activeFilters.length ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {activeFilters.map((filter) => (
                    <Link key={filter.label} href={filter.href} className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-700 shadow-sm dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
                      {filter.label} ×
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mt-8">
          {user ? (
            <div className="mb-6 rounded-2xl border border-indigo-100 bg-indigo-50/80 px-4 py-3 text-sm text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200">
              Explore the catalog and save favorites from anywhere.
            </div>
          ) : null}

          {recentSearches.length ? (
            <div className="mb-6 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">Recent searches</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {recentSearches.map((item) => (
                  <Link key={item.query} href={`/tools?search=${encodeURIComponent(item.query)}`} className="rounded-full bg-zinc-100 px-3 py-2 text-sm text-zinc-700 transition hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800">
                    {item.query}
                  </Link>
                ))}
              </div>
            </div>
          ) : null}

          {toolsResult.pagination.total === 0 ? (
            <div className="rounded-[28px] border border-dashed border-zinc-300 bg-white/80 px-6 py-12 text-center shadow-sm dark:border-zinc-700 dark:bg-zinc-950/60">
              <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">No tools match those filters yet</p>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">Try broadening the search or clearing a few filters to see what is available.</p>
            </div>
          ) : (
            <ToolList tools={items} favoriteToolIds={favoriteToolIds} />
          )}
        </div>

        {totalPages > 1 ? (
          <div className="mt-8 flex items-center justify-between rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-600 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
            <Link href={buildToolsUrl({ search, category, pricing, tag, featured: featured ? "true" : undefined, verified: verified ? "true" : undefined, favorites: favoritesOnly ? "true" : undefined }, page > 1 ? page - 1 : undefined)} className={`font-medium ${page <= 1 ? "pointer-events-none text-zinc-300 dark:text-zinc-700" : "text-zinc-700 hover:text-zinc-900 dark:text-zinc-200 dark:hover:text-zinc-100"}`}>
              ← Previous
            </Link>
            <span>Page {page} of {totalPages}</span>
            <Link href={buildToolsUrl({ search, category, pricing, tag, featured: featured ? "true" : undefined, verified: verified ? "true" : undefined, favorites: favoritesOnly ? "true" : undefined }, page < totalPages ? page + 1 : undefined)} className={`font-medium ${page >= totalPages ? "pointer-events-none text-zinc-300 dark:text-zinc-700" : "text-zinc-700 hover:text-zinc-900 dark:text-zinc-200 dark:hover:text-zinc-100"}`}>
              Next →
            </Link>
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}
