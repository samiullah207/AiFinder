import Image from "next/image";
import Link from "next/link";
import { AppShell } from "@/app/components/AppShell";
import { FavoriteButton } from "@/app/components/FavoriteButton";
import { getCurrentUser } from "@/lib/auth";
import { getFavoriteToolIdsAction } from "@/app/actions/favorites-actions";
import { getRelatedTools, getToolBySlug } from "@/lib/tools/service";
import { notFound } from "next/navigation";

type ToolDetailsPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ToolDetailsPage({ params }: ToolDetailsPageProps) {
  const { slug } = await params;
  const [tool, favoriteToolIds, user, relatedTools] = await Promise.all([
    getToolBySlug(slug),
    getFavoriteToolIdsAction(),
    getCurrentUser(),
    getRelatedTools(slug),
  ]);

  if (!tool) notFound();

  const isFavorite = favoriteToolIds.includes(tool.id);

  return (
    <AppShell title={tool.name} description={tool.shortDescription || tool.description || "Explore this AI tool in depth."}>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.7fr_0.9fr]">
          <div className="space-y-6">
            <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50">
                    {tool.logoUrl ? (
                      <Image src={tool.logoUrl} alt={tool.name} width={64} height={64} className="h-16 w-16 object-contain" />
                    ) : (
                      <span className="text-lg font-semibold text-zinc-700">{tool.name.slice(0, 2).toUpperCase()}</span>
                    )}
                  </div>
                  <div>
                    <h2 className="text-2xl font-semibold text-zinc-950">{tool.name}</h2>
                    <p className="mt-1 text-sm text-zinc-600">{tool.shortDescription || tool.description}</p>
                  </div>
                </div>
                {user ? <FavoriteButton toolId={tool.id} initialFavorite={isFavorite} /> : null}
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                {(tool.categories || []).map((category) => (
                  <span key={category.id} className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700">
                    {category.name}
                  </span>
                ))}
              </div>

              <div className="mt-6 rounded-2xl bg-zinc-50 p-4 text-sm leading-7 text-zinc-700">
                <h3 className="text-base font-semibold text-zinc-900">AI Summary</h3>
                <p className="mt-2">{tool.aiSummary || tool.description || "This tool is a valuable addition to your AI workflow."}</p>
              </div>
            </div>

            <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-zinc-950">Description</h3>
              <p className="mt-3 text-sm leading-7 text-zinc-600">{tool.description || "No description available yet."}</p>
            </div>

            <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-zinc-950">Pricing</h3>
              <div className="mt-4 space-y-3">
                {(tool.pricing || []).length ? tool.pricing.map((plan: Record<string, unknown>) => (
                  <div key={String(plan.id)} className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-zinc-900">{String(plan.planName ?? "Plan")}</p>
                        <p className="text-sm text-zinc-600">{String(plan.pricingModel ?? "flexible")}</p>
                      </div>
                      <div className="text-sm font-semibold text-zinc-900">{plan.price ? `$${plan.price}` : "Free"}</div>
                    </div>
                  </div>
                )) : <p className="text-sm text-zinc-600">Pricing details are not available yet.</p>}
              </div>
            </div>

            <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-zinc-950">Release notes</h3>
              <div className="mt-4 space-y-3">
                {(tool.releaseNotes || []).length ? tool.releaseNotes.map((release: Record<string, unknown>) => (
                  <div key={String(release.id)} className="rounded-2xl border border-zinc-200 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-semibold text-zinc-900">{String(release.title || `Version ${release.version}`)}</p>
                      <span className="text-sm text-zinc-500">{release.releaseDate ? new Date(String(release.releaseDate)).toLocaleDateString() : "Recently updated"}</span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-zinc-600">{String(release.notes || "No notes available.")}</p>
                  </div>
                )) : <p className="text-sm text-zinc-600">No release notes yet.</p>}
              </div>
            </div>
          </div>

          <aside className="space-y-6">
            <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-zinc-950">Quick links</h3>
              <div className="mt-4 space-y-3">
                {tool.websiteUrl ? <a href={tool.websiteUrl} target="_blank" rel="noreferrer" className="block rounded-2xl bg-zinc-50 px-4 py-3 text-sm font-medium text-zinc-700 hover:bg-zinc-100">Open website</a> : null}
                {tool.productHuntUrl ? <a href={tool.productHuntUrl} target="_blank" rel="noreferrer" className="block rounded-2xl bg-zinc-50 px-4 py-3 text-sm font-medium text-zinc-700 hover:bg-zinc-100">Open Product Hunt</a> : null}
                <Link href="/tools" className="block rounded-2xl bg-indigo-600 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-indigo-700">Back to browse</Link>
              </div>
            </div>

            <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-zinc-950">Tags</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {(tool.tags || []).map((tag: string) => (
                  <span key={tag} className="rounded-full border border-zinc-200 px-3 py-1 text-sm text-zinc-600">#{tag}</span>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-zinc-950">Recommended tools</h3>
              <div className="mt-4 space-y-3">
                {relatedTools.length ? relatedTools.map((item) => (
                  <Link key={item.id} href={`/tools/${item.slug}`} className="block rounded-2xl border border-zinc-200 p-3 hover:border-indigo-200">
                    <p className="font-semibold text-zinc-900">{item.name}</p>
                    <p className="mt-1 text-sm text-zinc-600">{item.shortDescription || item.description || "Related AI tool"}</p>
                  </Link>
                )) : <p className="text-sm text-zinc-600">No recommendations yet for this tool.</p>}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
