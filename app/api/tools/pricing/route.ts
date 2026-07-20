import { requireN8nApiKey } from "@/lib/api/auth";
import { handleApiError } from "@/lib/api/errors";
import { jsonError, jsonSuccess } from "@/lib/api/responses";
import { serialize } from "@/lib/api/serialize";
import { validatePricingBody } from "@/lib/api/validation";
import { formatTool, replaceToolPricing } from "@/lib/tools/service";

export async function POST(request: Request) {
  const authError = requireN8nApiKey(request);
  if (authError) {
    return authError;
  }

  try {
    const body = await request.json();
    const validation = validatePricingBody(body);

    if (!validation.success) {
      return jsonError(validation.error, 400, validation.details);
    }

    const { plans, ...identifier } = validation.data;
    const tool = await replaceToolPricing(identifier, plans);

    if (!tool) {
      return jsonError("Tool not found.", 404);
    }

    return jsonSuccess({
      action: "replaced",
      planCount: plans.length,
      tool: serialize(formatTool(tool)),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
