"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function updateProfileAction(_prevState: unknown, formData: FormData) {
  const currentUser = await getCurrentUser();

  if (!currentUser?.prismaUser) {
    redirect("/login");
  }

  const name = formData.get("name")?.toString().trim() || null;
  const avatarUrl = formData.get("avatarUrl")?.toString().trim() || null;
  const bio = formData.get("bio")?.toString().trim() || null;

  await prisma.profile.upsert({
    where: { userId: currentUser.prismaUser.id },
    update: { name, avatarUrl, bio },
    create: { userId: currentUser.prismaUser.id, name, avatarUrl, bio },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/profile");
  redirect("/dashboard?success=1");
}
