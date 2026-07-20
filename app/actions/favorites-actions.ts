"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function toggleFavoriteAction(toolId: string) {
  const user = await getCurrentUser();

  if (!user?.prismaUser) {
    return { success: false, error: "Login required" };
  }

  const existing = await prisma.favorite.findUnique({
    where: {
      userId_toolId: {
        userId: user.prismaUser.id,
        toolId,
      },
    },
  });

  if (existing) {
    await prisma.favorite.delete({
      where: { id: existing.id },
    });
    revalidatePath("/tools");
    revalidatePath("/");
    return { success: true, favorite: false };
  }

  await prisma.favorite.create({
    data: {
      userId: user.prismaUser.id,
      toolId,
    },
  });

  revalidatePath("/tools");
  revalidatePath("/");
  return { success: true, favorite: true };
}

export async function getFavoriteToolIdsAction() {
  const user = await getCurrentUser();

  if (!user?.prismaUser) {
    return [] as string[];
  }

  const favorites = await prisma.favorite.findMany({
    where: { userId: user.prismaUser.id },
    select: { toolId: true },
  });

  return favorites.map((item) => item.toolId);
}
