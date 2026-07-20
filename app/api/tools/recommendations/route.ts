import { handleApiError } from "@/lib/api/errors";
import { jsonError, jsonSuccess } from "@/lib/api/responses";
import { prisma } from "@/lib/prisma";
import { serialize } from "@/lib/api/serialize";
import { getCurrentUser } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("slug");

    if (!slug) {
      return jsonError("Tool slug is required.", 400);
    }

    const tool = await prisma.aITool.findUnique({
      where: { slug },
      include: {
        categories: { include: { category: true } },
      },
    });

    if (!tool) {
      return jsonError("Tool not found.", 404);
    }

    const categoryIds = tool.categories.map((entry) => entry.category.id);
    const tags = tool.tags ?? [];

    const relatedTools = await prisma.aITool.findMany({
      where: {
        AND: [
          { slug: { not: tool.slug } },
          { status: { not: "inactive" } },
          {
            OR: [
              { categories: { some: { categoryId: { in: categoryIds } } } },
              { tags: { hasSome: tags } },
            ],
          },
        ],
      },
      include: {
        categories: { include: { category: true } },
        pricing: true,
      },
      take: 6,
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    });

    const user = await getCurrentUser();
    const favoriteToolIds = user?.prismaUser
      ? (
          await prisma.favorite.findMany({
            where: { userId: user.prismaUser.id },
            select: { toolId: true },
          })
        ).map((item) => item.toolId)
      : [];

    return jsonSuccess({
      tool: serialize(tool),
      recommendations: serialize(relatedTools.map((item) => ({
        ...item,
        categories: item.categories.map((entry) => entry.category),
      }))),
      favorites: favoriteToolIds,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
