import { requireN8nApiKey } from "@/lib/api/auth";
import { handleApiError } from "@/lib/api/errors";
import { jsonError, jsonSuccess } from "@/lib/api/responses";
import { serialize } from "@/lib/api/serialize";
import { validateUpsertToolBody } from "@/lib/api/validation";
import { upsertTool } from "@/lib/tools/service";

export async function POST(request: Request) {
  const authError = requireN8nApiKey(request);
  if (authError) {
    return authError;
  }

  try {
    const body = await request.json();
    const validation = validateUpsertToolBody(body);

    if (!validation.success) {
      return jsonError(validation.error, 400, validation.details);
    }

    const result = await upsertTool(validation.data);

    return jsonSuccess(
      {
        action: result.created ? "created" : "updated",
        tool: serialize(result.tool),
      },
      result.created ? 201 : 200,
    );
  } catch (error) {
    return handleApiError(error);
  }
}
