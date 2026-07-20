"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function saveSearchHistoryAction(query: string) {
  const trimmed = query.trim();
  if (!trimmed) return;

  const user = await getCurrentUser();
  if (!user?.prismaUser) return;

  await prisma.searchHistory.create({
    data: {
      userId: user.prismaUser.id,
      query: trimmed,
      resultCount: 0,
    },
  });

  revalidatePath("/");
  revalidatePath("/tools");
}

export async function getRecentSearchesAction() {
  const user = await getCurrentUser();
  if (!user?.prismaUser) return [];

  return prisma.searchHistory.findMany({
    where: { userId: user.prismaUser.id },
    orderBy: { createdAt: "desc" },
    take: 6,
    select: { query: true },
  });
}
