import Image from "next/image";
import Link from "next/link";
import { FavoriteButton } from "@/app/components/FavoriteButton";

type ToolCardProps = {
  tool: {
    id: string;
    slug: string;
    name: string;
    shortDescription?: string | null;
    description?: string | null;
    logoUrl?: string | null;
    pricingModel?: string | null;
    categories?: Array<{ id: string; name: string; slug: string }>;
    featured?: boolean;
    aiSummary?: string | null;
    tags?: string[];
    createdAt?: string | Date | null;
  };
  isFavorite?: boolean;
  showFavorite?: boolean;
};

function formatPricing(value?: string | null) {
  if (!value) return "Flexible";
  return value.replace(/_/g, " ");
}

export function ToolCard({ tool, isFavorite = false, showFavorite = true }: ToolCardProps) {
  const description = tool.shortDescription || tool.description || tool.aiSummary || "A powerful AI tool for modern teams.";

  return (
    <article className="flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50">
            {tool.logoUrl ? (
              <Image src={tool.logoUrl} alt={tool.name} width={40} height={40} className="h-10 w-10 object-contain" />
            ) : (
              <span className="text-sm font-semibold text-zinc-700">{tool.name.slice(0, 2).toUpperCase()}</span>
            )}
          </div>
          <div>
            <h3 className="text-base font-semibold text-zinc-900">{tool.name}</h3>
            <p className="text-sm text-zinc-500">{formatPricing(tool.pricingModel)}</p>
          </div>
        </div>
        {showFavorite ? <FavoriteButton toolId={tool.id} initialFavorite={isFavorite} className="shrink-0" /> : null}
      </div>

      <p className="mt-4 line-clamp-3 text-sm leading-6 text-zinc-600">{description}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {tool.categories?.slice(0, 3).map((category) => (
          <span key={category.id} className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-600">
            {category.name}
          </span>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {tool.tags?.slice(0, 4).map((tag) => (
          <span key={tag} className="rounded-full border border-zinc-200 px-2.5 py-1 text-xs text-zinc-500">
            #{tag}
          </span>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between">
        <Link href={`/tools/${tool.slug}`} className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
          View details →
        </Link>
        {tool.featured ? <span className="text-xs font-medium uppercase tracking-[0.2em] text-amber-600">Featured</span> : null}
      </div>
    </article>
  );
}
