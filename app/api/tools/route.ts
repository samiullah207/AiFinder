import { handleApiError } from "@/lib/api/errors";
import { jsonError, jsonSuccess } from "@/lib/api/responses";
import { serialize } from "@/lib/api/serialize";
import { validateListToolsQuery } from "@/lib/api/validation";
import { listTools } from "@/lib/tools/service";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const validation = validateListToolsQuery(searchParams);

    if (!validation.success) {
      return jsonError(validation.error, 400, validation.details);
    }

    const result = await listTools(validation.data);

    return jsonSuccess({
      ...result,
      tools: serialize(result.tools),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
