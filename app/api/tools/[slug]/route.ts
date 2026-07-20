import { handleApiError } from "@/lib/api/errors";
import { jsonError, jsonSuccess } from "@/lib/api/responses";
import { serialize } from "@/lib/api/serialize";
import { getToolBySlug } from "@/lib/tools/service";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;

    if (!slug?.trim()) {
      return jsonError("Tool slug is required.", 400);
    }

    const tool = await getToolBySlug(slug.trim());

    if (!tool) {
      return jsonError("Tool not found.", 404);
    }

    return jsonSuccess({
      tool: serialize(tool),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
