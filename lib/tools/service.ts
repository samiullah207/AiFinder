import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/prisma/client/client";
import {
  DataSource,
  PricingModel,
  ToolStatus,
} from "@/prisma/client/enums";
import type { ToolIdentifierInput, UpsertToolInput } from "@/lib/api/validation";

const toolInclude = {
  categories: {
    include: {
      category: true,
    },
  },
  pricing: {
    orderBy: {
      createdAt: "asc" as const,
    },
  },
  releaseNotes: {
    orderBy: {
      releaseDate: "desc" as const,
    },
  },
} satisfies Prisma.AIToolInclude;

export type ToolWithRelations = Prisma.AIToolGetPayload<{
  include: typeof toolInclude;
}>;

export function formatTool(tool: ToolWithRelations) {
  return {
    ...tool,
    categories: tool.categories.map((entry) => entry.category),
  };
}

export async function findToolByIdentifier(identifier: ToolIdentifierInput) {
  const orConditions: Prisma.AIToolWhereInput[] = [];

  if (identifier.toolId) {
    orConditions.push({ id: identifier.toolId });
  }

  if (identifier.slug) {
    orConditions.push({ slug: identifier.slug });
  }

  if (identifier.productHuntId) {
    orConditions.push({ productHuntId: identifier.productHuntId });
  }

  if (orConditions.length === 0) {
    return null;
  }

  return prisma.aITool.findFirst({
    where: { OR: orConditions },
    include: toolInclude,
  });
}

export async function findExistingToolForUpsert(input: {
  productHuntId?: string;
  slug: string;
  websiteUrl?: string;
}) {
  const orConditions: Prisma.AIToolWhereInput[] = [{ slug: input.slug }];

  if (input.productHuntId) {
    orConditions.push({ productHuntId: input.productHuntId });
  }

  if (input.websiteUrl) {
    orConditions.push({ websiteUrl: input.websiteUrl });
  }

  return prisma.aITool.findFirst({
    where: { OR: orConditions },
  });
}

async function syncCategories(toolId: string, categories: string[]) {
  if (categories.length === 0) {
    return;
  }

  const categoryRecords = await Promise.all(
    categories.map(async (value) => {
      const slug = value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

      return prisma.category.upsert({
        where: { slug },
        update: {},
        create: {
          name: value.trim(),
          slug,
        },
      });
    }),
  );

  await prisma.toolCategory.deleteMany({ where: { toolId } });
  await prisma.toolCategory.createMany({
    data: categoryRecords.map((category) => ({
      toolId,
      categoryId: category.id,
    })),
    skipDuplicates: true,
  });
}

function buildCreateToolData(input: UpsertToolInput, now: Date) {
  return {
    name: input.name,
    slug: input.slug,
    description: input.description,
    shortDescription: input.shortDescription,
    websiteUrl: input.websiteUrl,
    logoUrl: input.logoUrl,
    pricingModel: input.pricingModel ?? PricingModel.free,
    tags: input.tags ?? [],
    aiSummary: input.aiSummary,
    latestVersion: input.latestVersion,
    launchDate: input.launchDate,
    status: input.status ?? ToolStatus.pending,
    featured: input.featured ?? false,
    verified: input.verified ?? false,
    productHuntId: input.productHuntId,
    productHuntUrl: input.productHuntUrl,
    source: input.source ?? DataSource.n8n,
    sourceUrl: input.sourceUrl,
    lastSyncedAt: now,
    lastUpdatedAt: now,
  };
}

function buildUpdateToolData(input: UpsertToolInput, now: Date) {
  const toolData: Prisma.AIToolUpdateInput = {
    name: input.name,
    slug: input.slug,
    lastSyncedAt: now,
    lastUpdatedAt: now,
  };

  if (input.description !== undefined) toolData.description = input.description;
  if (input.shortDescription !== undefined) {
    toolData.shortDescription = input.shortDescription;
  }
  if (input.websiteUrl !== undefined) toolData.websiteUrl = input.websiteUrl;
  if (input.logoUrl !== undefined) toolData.logoUrl = input.logoUrl;
  if (input.pricingModel !== undefined) toolData.pricingModel = input.pricingModel;
  if (input.tags !== undefined) toolData.tags = input.tags;
  if (input.aiSummary !== undefined) toolData.aiSummary = input.aiSummary;
  if (input.latestVersion !== undefined) toolData.latestVersion = input.latestVersion;
  if (input.launchDate !== undefined) toolData.launchDate = input.launchDate;
  if (input.status !== undefined) toolData.status = input.status;
  if (input.featured !== undefined) toolData.featured = input.featured;
  if (input.verified !== undefined) toolData.verified = input.verified;
  if (input.productHuntId !== undefined) toolData.productHuntId = input.productHuntId;
  if (input.productHuntUrl !== undefined) toolData.productHuntUrl = input.productHuntUrl;
  if (input.source !== undefined) toolData.source = input.source;
  if (input.sourceUrl !== undefined) toolData.sourceUrl = input.sourceUrl;

  return toolData;
}

export async function upsertTool(input: UpsertToolInput) {
  const existingTool = await findExistingToolForUpsert({
    productHuntId: input.productHuntId,
    slug: input.slug,
    websiteUrl: input.websiteUrl,
  });

  const now = new Date();

  const tool = existingTool
    ? await prisma.aITool.update({
        where: { id: existingTool.id },
        data: buildUpdateToolData(input, now),
        include: toolInclude,
      })
    : await prisma.aITool.create({
        data: buildCreateToolData(input, now),
        include: toolInclude,
      });

  if (input.categoriesProvided) {
    await syncCategories(tool.id, input.categories ?? []);
  }

  const refreshedTool = await prisma.aITool.findUniqueOrThrow({
    where: { id: tool.id },
    include: toolInclude,
  });

  return {
    tool: formatTool(refreshedTool),
    created: !existingTool,
  };
}

export async function replaceToolPricing(
  identifier: ToolIdentifierInput,
  plans: {
    pricingModel: PricingModel;
    planName: string;
    price?: number;
    currency: string;
    billingCycle?: import("@/prisma/client/enums").BillingCycle;
    features: string[];
    isPopular: boolean;
  }[],
) {
  const tool = await findToolByIdentifier(identifier);

  if (!tool) {
    return null;
  }

  await prisma.$transaction(async (tx) => {
    await tx.pricing.deleteMany({ where: { toolId: tool.id } });

    if (plans.length > 0) {
      await tx.pricing.createMany({
        data: plans.map((plan) => ({
          toolId: tool.id,
          pricingModel: plan.pricingModel,
          planName: plan.planName,
          price: plan.price,
          currency: plan.currency,
          billingCycle: plan.billingCycle,
          features: plan.features,
          isPopular: plan.isPopular,
        })),
      });
    }
  });

  return prisma.aITool.findUniqueOrThrow({
    where: { id: tool.id },
    include: toolInclude,
  });
}

export async function insertReleaseNotes(
  identifier: ToolIdentifierInput,
  releases: {
    version: string;
    title?: string;
    notes: string;
    releaseDate?: Date;
  }[],
) {
  const tool = await findToolByIdentifier(identifier);

  if (!tool) {
    return null;
  }

  const result = await prisma.releaseNote.createMany({
    data: releases.map((release) => ({
      toolId: tool.id,
      version: release.version,
      title: release.title,
      notes: release.notes,
      releaseDate: release.releaseDate,
    })),
    skipDuplicates: true,
  });

  const refreshedTool = await prisma.aITool.findUniqueOrThrow({
    where: { id: tool.id },
    include: toolInclude,
  });

  return {
    tool: formatTool(refreshedTool),
    insertedCount: result.count,
    skippedCount: releases.length - result.count,
  };
}

export async function listTools(query: {
  page: number;
  limit: number;
  search?: string;
  category?: string;
  featured?: boolean;
  verified?: boolean;
}) {
  const where: Prisma.AIToolWhereInput = {};

  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: "insensitive" } },
      { description: { contains: query.search, mode: "insensitive" } },
      { shortDescription: { contains: query.search, mode: "insensitive" } },
      { tags: { has: query.search } },
    ];
  }

  if (query.featured !== undefined) {
    where.featured = query.featured;
  }

  if (query.verified !== undefined) {
    where.verified = query.verified;
  }

  if (query.category) {
    where.categories = {
      some: {
        category: {
          OR: [
            { slug: query.category },
            { name: { equals: query.category, mode: "insensitive" } },
          ],
        },
      },
    };
  }

  const skip = (query.page - 1) * query.limit;

  const [total, tools] = await Promise.all([
    prisma.aITool.count({ where }),
    prisma.aITool.findMany({
      where,
      include: toolInclude,
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      skip,
      take: query.limit,
    }),
  ]);

  return {
    tools: tools.map(formatTool),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    },
  };
}

export async function getToolBySlug(slug: string) {
  const tool = await prisma.aITool.findUnique({
    where: { slug },
    include: toolInclude,
  });

  if (!tool) {
    return null;
  }

  return formatTool(tool);
}

export async function getPopularCategories(limit = 6) {
  return prisma.category.findMany({
    take: limit,
    orderBy: { updatedAt: "desc" },
  });
}

export async function getRelatedTools(slug: string, limit = 6) {
  const tool = await prisma.aITool.findUnique({
    where: { slug },
    include: {
      categories: {
        include: {
          category: true,
        },
      },
    },
  });

  if (!tool) {
    return [];
  }

  const categoryIds = tool.categories.map((entry) => entry.category.id);
  const tags = tool.tags ?? [];

  const related = await prisma.aITool.findMany({
    where: {
      AND: [
        { slug: { not: tool.slug } },
        { status: { not: ToolStatus.inactive } },
        {
          OR: [
            { categories: { some: { categoryId: { in: categoryIds } } } },
            { tags: { hasSome: tags } },
          ],
        },
      ],
    },
    include: toolInclude,
    take: limit,
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });

  return related.map(formatTool);
}

export { toolInclude };
