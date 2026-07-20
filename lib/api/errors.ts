import { Prisma } from "@/prisma/client/client";
import { jsonError } from "@/lib/api/responses";

export function handleApiError(error: unknown) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      const target = Array.isArray(error.meta?.target)
        ? error.meta.target.join(", ")
        : "unique field";

      return jsonError(`Duplicate record conflict on ${target}.`, 409);
    }

    if (error.code === "P2025") {
      return jsonError("Record not found.", 404);
    }

    return jsonError("Database request failed.", 400, {
      code: error.code,
      message: error.message,
    });
  }

  if (error instanceof Prisma.PrismaClientValidationError) {
    return jsonError("Invalid database payload.", 400, {
      message: error.message,
    });
  }

  if (error instanceof SyntaxError) {
    return jsonError("Invalid JSON payload.", 400);
  }

  console.error("[api/tools]", error);

  return jsonError("An unexpected error occurred.", 500);
}
