import { handleApiError } from "@/lib/api/errors";
import { jsonError, jsonSuccess } from "@/lib/api/responses";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user?.prismaUser) {
      return jsonError("Authentication required.", 401);
    }

    const searches = await prisma.searchHistory.findMany({
      where: { userId: user.prismaUser.id },
      orderBy: { createdAt: "desc" },
      take: 8,
      select: { query: true, createdAt: true },
    });

    return jsonSuccess({ searches });
  } catch (error) {
    return handleApiError(error);
  }
}
