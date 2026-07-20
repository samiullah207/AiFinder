import {
  BillingCycle,
  DataSource,
  PricingModel,
  ToolStatus,
} from "@/prisma/client/enums";

type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; details?: unknown };

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isOptionalString(value: unknown): value is string | undefined {
  return value === undefined || value === null || typeof value === "string";
}

function isOptionalBoolean(value: unknown): value is boolean | undefined {
  return value === undefined || value === null || typeof value === "boolean";
}

function isOptionalStringArray(value: unknown): value is string[] | undefined {
  if (value === undefined || value === null) {
    return true;
  }

  return (
    Array.isArray(value) &&
    value.every((item) => typeof item === "string" && item.trim().length > 0)
  );
}

function isEnumValue<T extends Record<string, string>>(
  enumObject: T,
  value: unknown,
): value is T[keyof T] {
  return typeof value === "string" && Object.values(enumObject).includes(value);
}

function parseOptionalDate(value: unknown): Date | null | undefined {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  const parsed = new Date(String(value));
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed;
}

function parseOptionalNumber(value: unknown): number | null | undefined {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  const parsed = Number(value);
  if (Number.isNaN(parsed)) {
    return null;
  }

  return parsed;
}

function parseOptionalBoolean(value: unknown): boolean | undefined {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  if (typeof value === "boolean") {
    return value;
  }

  if (value === "true" || value === "1") {
    return true;
  }

  if (value === "false" || value === "0") {
    return false;
  }

  return undefined;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export type ToolIdentifierInput = {
  toolId?: string;
  slug?: string;
  productHuntId?: string;
};

export function validateToolIdentifier(
  body: unknown,
): ValidationResult<ToolIdentifierInput> {
  if (!isRecord(body)) {
    return { success: false, error: "Request body must be a JSON object." };
  }

  const toolId = isNonEmptyString(body.toolId) ? body.toolId.trim() : undefined;
  const slug = isNonEmptyString(body.slug) ? body.slug.trim() : undefined;
  const productHuntId = isNonEmptyString(body.productHuntId)
    ? body.productHuntId.trim()
    : undefined;

  if (!toolId && !slug && !productHuntId) {
    return {
      success: false,
      error: "Provide at least one of toolId, slug, or productHuntId.",
    };
  }

  return {
    success: true,
    data: { toolId, slug, productHuntId },
  };
}

export type UpsertToolInput = {
  name: string;
  slug: string;
  description?: string;
  shortDescription?: string;
  websiteUrl?: string;
  logoUrl?: string;
  pricingModel?: PricingModel;
  tags?: string[];
  aiSummary?: string;
  latestVersion?: string;
  launchDate?: Date;
  status?: ToolStatus;
  featured?: boolean;
  verified?: boolean;
  productHuntId?: string;
  productHuntUrl?: string;
  source?: DataSource;
  sourceUrl?: string;
  categories?: string[];
  categoriesProvided: boolean;
};

export function validateUpsertToolBody(
  body: unknown,
): ValidationResult<UpsertToolInput> {
  if (!isRecord(body)) {
    return { success: false, error: "Request body must be a JSON object." };
  }

  if (!isNonEmptyString(body.name)) {
    return { success: false, error: "Field 'name' is required." };
  }

  const slugInput = isNonEmptyString(body.slug) ? body.slug.trim() : slugify(body.name);
  if (!slugInput) {
    return { success: false, error: "Unable to derive a valid slug from name." };
  }

  if (
    body.pricingModel !== undefined &&
    !isEnumValue(PricingModel, body.pricingModel)
  ) {
    return { success: false, error: "Invalid pricingModel value." };
  }

  if (body.status !== undefined && !isEnumValue(ToolStatus, body.status)) {
    return { success: false, error: "Invalid status value." };
  }

  if (body.source !== undefined && !isEnumValue(DataSource, body.source)) {
    return { success: false, error: "Invalid source value." };
  }

  if (!isOptionalString(body.description)) {
    return { success: false, error: "Field 'description' must be a string." };
  }

  if (!isOptionalString(body.shortDescription)) {
    return {
      success: false,
      error: "Field 'shortDescription' must be a string.",
    };
  }

  if (!isOptionalString(body.websiteUrl)) {
    return { success: false, error: "Field 'websiteUrl' must be a string." };
  }

  if (!isOptionalString(body.logoUrl)) {
    return { success: false, error: "Field 'logoUrl' must be a string." };
  }

  if (!isOptionalString(body.aiSummary)) {
    return { success: false, error: "Field 'aiSummary' must be a string." };
  }

  if (!isOptionalString(body.latestVersion)) {
    return { success: false, error: "Field 'latestVersion' must be a string." };
  }

  if (!isOptionalString(body.productHuntId)) {
    return { success: false, error: "Field 'productHuntId' must be a string." };
  }

  if (!isOptionalString(body.productHuntUrl)) {
    return {
      success: false,
      error: "Field 'productHuntUrl' must be a string.",
    };
  }

  if (!isOptionalString(body.sourceUrl)) {
    return { success: false, error: "Field 'sourceUrl' must be a string." };
  }

  if (!isOptionalStringArray(body.tags)) {
    return { success: false, error: "Field 'tags' must be an array of strings." };
  }

  if (!isOptionalStringArray(body.categories)) {
    return {
      success: false,
      error: "Field 'categories' must be an array of strings.",
    };
  }

  if (!isOptionalBoolean(body.featured)) {
    return { success: false, error: "Field 'featured' must be a boolean." };
  }

  if (!isOptionalBoolean(body.verified)) {
    return { success: false, error: "Field 'verified' must be a boolean." };
  }

  const launchDate = parseOptionalDate(body.launchDate);
  if (launchDate === null) {
    return { success: false, error: "Field 'launchDate' must be a valid date." };
  }

  return {
    success: true,
    data: {
      name: body.name.trim(),
      slug: slugInput,
      description:
        body.description === undefined ? undefined : body.description.trim(),
      shortDescription:
        body.shortDescription === undefined
          ? undefined
          : body.shortDescription.trim(),
      websiteUrl:
        body.websiteUrl === undefined ? undefined : body.websiteUrl.trim(),
      logoUrl: body.logoUrl === undefined ? undefined : body.logoUrl.trim(),
      pricingModel: body.pricingModel as PricingModel | undefined,
      tags: body.tags?.map((tag) => tag.trim()),
      aiSummary:
        body.aiSummary === undefined ? undefined : body.aiSummary.trim(),
      latestVersion:
        body.latestVersion === undefined
          ? undefined
          : body.latestVersion.trim(),
      launchDate,
      status: body.status as ToolStatus | undefined,
      featured: body.featured as boolean | undefined,
      verified: body.verified as boolean | undefined,
      productHuntId:
        body.productHuntId === undefined
          ? undefined
          : body.productHuntId.trim(),
      productHuntUrl:
        body.productHuntUrl === undefined
          ? undefined
          : body.productHuntUrl.trim(),
      source: body.source as DataSource | undefined,
      sourceUrl:
        body.sourceUrl === undefined ? undefined : body.sourceUrl.trim(),
      categories: body.categories?.map((category) => category.trim()),
      categoriesProvided: Object.prototype.hasOwnProperty.call(
        body,
        "categories",
      ),
    },
  };
}

export type PricingPlanInput = {
  pricingModel: PricingModel;
  planName: string;
  price?: number;
  currency: string;
  billingCycle?: BillingCycle;
  features: string[];
  isPopular: boolean;
};

export type UpsertPricingInput = ToolIdentifierInput & {
  plans: PricingPlanInput[];
};

export function validatePricingBody(
  body: unknown,
): ValidationResult<UpsertPricingInput> {
  if (!isRecord(body)) {
    return { success: false, error: "Request body must be a JSON object." };
  }

  const identifier = validateToolIdentifier(body);
  if (!identifier.success) {
    return identifier;
  }

  if (!Array.isArray(body.plans)) {
    return { success: false, error: "Field 'plans' must be an array." };
  }

  const plans: PricingPlanInput[] = [];

  for (const [index, plan] of body.plans.entries()) {
    if (!isRecord(plan)) {
      return {
        success: false,
        error: `Plan at index ${index} must be an object.`,
      };
    }

    if (!isNonEmptyString(plan.planName)) {
      return {
        success: false,
        error: `Plan at index ${index} requires planName.`,
      };
    }

    if (!isEnumValue(PricingModel, plan.pricingModel)) {
      return {
        success: false,
        error: `Plan at index ${index} has invalid pricingModel.`,
      };
    }

    if (
      plan.billingCycle !== undefined &&
      plan.billingCycle !== null &&
      !isEnumValue(BillingCycle, plan.billingCycle)
    ) {
      return {
        success: false,
        error: `Plan at index ${index} has invalid billingCycle.`,
      };
    }

    if (!isOptionalString(plan.currency)) {
      return {
        success: false,
        error: `Plan at index ${index} currency must be a string.`,
      };
    }

    if (!isOptionalStringArray(plan.features)) {
      return {
        success: false,
        error: `Plan at index ${index} features must be an array of strings.`,
      };
    }

    if (!isOptionalBoolean(plan.isPopular)) {
      return {
        success: false,
        error: `Plan at index ${index} isPopular must be a boolean.`,
      };
    }

    const price = parseOptionalNumber(plan.price);
    if (price === null) {
      return {
        success: false,
        error: `Plan at index ${index} price must be a number.`,
      };
    }

    plans.push({
      pricingModel: plan.pricingModel,
      planName: plan.planName.trim(),
      price,
      currency: plan.currency?.trim() || "USD",
      billingCycle: plan.billingCycle as BillingCycle | undefined,
      features: plan.features?.map((feature) => feature.trim()) ?? [],
      isPopular: plan.isPopular ?? false,
    });
  }

  return {
    success: true,
    data: {
      ...identifier.data,
      plans,
    },
  };
}

export type ReleaseNoteInput = {
  version: string;
  title?: string;
  notes: string;
  releaseDate?: Date;
};

export type InsertReleaseNotesInput = ToolIdentifierInput & {
  releases: ReleaseNoteInput[];
};

export function validateReleaseNotesBody(
  body: unknown,
): ValidationResult<InsertReleaseNotesInput> {
  if (!isRecord(body)) {
    return { success: false, error: "Request body must be a JSON object." };
  }

  const identifier = validateToolIdentifier(body);
  if (!identifier.success) {
    return identifier;
  }

  if (!Array.isArray(body.releases)) {
    return { success: false, error: "Field 'releases' must be an array." };
  }

  if (body.releases.length === 0) {
    return { success: false, error: "Field 'releases' must not be empty." };
  }

  const releases: ReleaseNoteInput[] = [];

  for (const [index, release] of body.releases.entries()) {
    if (!isRecord(release)) {
      return {
        success: false,
        error: `Release at index ${index} must be an object.`,
      };
    }

    if (!isNonEmptyString(release.version)) {
      return {
        success: false,
        error: `Release at index ${index} requires version.`,
      };
    }

    if (!isNonEmptyString(release.notes)) {
      return {
        success: false,
        error: `Release at index ${index} requires notes.`,
      };
    }

    if (!isOptionalString(release.title)) {
      return {
        success: false,
        error: `Release at index ${index} title must be a string.`,
      };
    }

    const releaseDate = parseOptionalDate(release.releaseDate);
    if (releaseDate === null) {
      return {
        success: false,
        error: `Release at index ${index} releaseDate must be a valid date.`,
      };
    }

    releases.push({
      version: release.version.trim(),
      title: release.title?.trim(),
      notes: release.notes.trim(),
      releaseDate,
    });
  }

  return {
    success: true,
    data: {
      ...identifier.data,
      releases,
    },
  };
}

export type ListToolsQuery = {
  page: number;
  limit: number;
  search?: string;
  category?: string;
  featured?: boolean;
  verified?: boolean;
};

export function validateListToolsQuery(
  searchParams: URLSearchParams,
): ValidationResult<ListToolsQuery> {
  const pageRaw = searchParams.get("page") ?? "1";
  const limitRaw = searchParams.get("limit") ?? "20";
  const page = Number(pageRaw);
  const limit = Number(limitRaw);

  if (!Number.isInteger(page) || page < 1) {
    return { success: false, error: "Query param 'page' must be a positive integer." };
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    return {
      success: false,
      error: "Query param 'limit' must be an integer between 1 and 100.",
    };
  }

  const search = searchParams.get("search")?.trim() || undefined;
  const category = searchParams.get("category")?.trim() || undefined;
  const featured = parseOptionalBoolean(searchParams.get("featured"));
  const verified = parseOptionalBoolean(searchParams.get("verified"));

  if (searchParams.has("featured") && featured === undefined) {
    return { success: false, error: "Query param 'featured' must be true or false." };
  }

  if (searchParams.has("verified") && verified === undefined) {
    return { success: false, error: "Query param 'verified' must be true or false." };
  }

  return {
    success: true,
    data: {
      page,
      limit,
      search,
      category,
      featured,
      verified,
    },
  };
}
