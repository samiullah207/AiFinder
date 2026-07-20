import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

export async function getSupabaseUser() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("sb-access-token")?.value;
  const refreshToken = cookieStore.get("sb-refresh-token")?.value;

  if (!accessToken) return null;

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false },
  });

  const { data: { user } } = await supabase.auth.getUser(accessToken);

  if (user) {
    return user;
  }

  if (refreshToken) {
    try {
      const { data: refreshData, error: refreshError } = await supabase.auth.refreshSession({
        refresh_token: refreshToken,
      });

      if (!refreshError && refreshData.session) {
        const { session } = refreshData;
        cookieStore.set("sb-access-token", session.access_token, {
          path: "/",
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          maxAge: session.expires_in,
        });
        cookieStore.set("sb-refresh-token", session.refresh_token, {
          path: "/",
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          maxAge: 60 * 60 * 24 * 7,
        });
        return refreshData.user;
      }
    } catch {
      // Ignore and fall through to delete
    }
  }

  cookieStore.delete("sb-access-token");
  cookieStore.delete("sb-refresh-token");
  return null;
}

export async function getCurrentUser() {
  const supabaseUser = await getSupabaseUser();
  if (!supabaseUser || !supabaseUser.email) return null;

  const prismaUser = await prisma.user.findUnique({
    where: { email: supabaseUser.email },
    include: { profile: true },
  });

  return {
    supabaseUser,
    prismaUser,
    profile: prismaUser?.profile ?? null,
    role: prismaUser?.role || "user",
  };
}
