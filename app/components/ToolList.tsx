import { ToolCard } from "@/app/components/ToolCard";

type ToolListProps = {
  tools: Array<{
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
  }>;
  favoriteToolIds?: string[];
};

export function ToolList({ tools, favoriteToolIds = [] }: ToolListProps) {
  if (!tools.length) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 px-6 py-10 text-center text-sm text-zinc-600">
        No tools match your current filters yet.
      </div>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {tools.map((tool) => (
        <ToolCard
          key={tool.id}
          tool={tool}
          isFavorite={favoriteToolIds.includes(tool.id)}
        />
      ))}
    </div>
  );
}
