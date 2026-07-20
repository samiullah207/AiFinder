import { handleApiError } from "@/lib/api/errors";
import { jsonError, jsonSuccess } from "@/lib/api/responses";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { serialize } from "@/lib/api/serialize";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user?.prismaUser) {
      return jsonError("Authentication required.", 401);
    }

    const favorites = await prisma.favorite.findMany({
      where: { userId: user.prismaUser.id },
      include: {
        tool: {
          include: {
            categories: { include: { category: true } },
            pricing: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return jsonSuccess({
      favorites: serialize(favorites.map((favorite) => ({
        ...favorite.tool,
        categories: favorite.tool.categories.map((entry) => entry.category),
      }))),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
