import { requireN8nApiKey } from "@/lib/api/auth";
import { handleApiError } from "@/lib/api/errors";
import { jsonError, jsonSuccess } from "@/lib/api/responses";
import { serialize } from "@/lib/api/serialize";
import { validateReleaseNotesBody } from "@/lib/api/validation";
import { insertReleaseNotes } from "@/lib/tools/service";

export async function POST(request: Request) {
  const authError = requireN8nApiKey(request);
  if (authError) {
    return authError;
  }

  try {
    const body = await request.json();
    const validation = validateReleaseNotesBody(body);

    if (!validation.success) {
      return jsonError(validation.error, 400, validation.details);
    }

    const { releases, ...identifier } = validation.data;
    const result = await insertReleaseNotes(identifier, releases);

    if (!result) {
      return jsonError("Tool not found.", 404);
    }

    return jsonSuccess(
      {
        insertedCount: result.insertedCount,
        skippedCount: result.skippedCount,
        tool: serialize(result.tool),
      },
      result.insertedCount > 0 ? 201 : 200,
    );
  } catch (error) {
    return handleApiError(error);
  }
}
