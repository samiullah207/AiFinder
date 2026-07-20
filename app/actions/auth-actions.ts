"use server";

import { createClient } from "@supabase/supabase-js";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

interface ActionResponse {
  success?: boolean;
  error?: string;
  message?: string;
  redirect?: string;
}

export async function signUpAction(_prevState: unknown, formData: FormData): Promise<ActionResponse> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Email and password are required" };
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false },
  });

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    return { error: error.message };
  }

  if (data.user) {
    try {
      await prisma.user.upsert({
        where: { email: data.user.email },
        update: {},
        create: {
          id: data.user.id,
          email: data.user.email!,
          role: "user",
        },
      });
      await prisma.profile.upsert({
        where: { userId: data.user.id },
        update: {},
        create: {
          userId: data.user.id,
        },
      });
    } catch (dbError) {
      console.error("Failed to sync user to database during signup:", dbError);
    }

    if (data.session) {
      const cookieStore = await cookies();
      cookieStore.set("sb-access-token", data.session.access_token, {
        path: "/",
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: data.session.expires_in,
      });
      cookieStore.set("sb-refresh-token", data.session.refresh_token, {
        path: "/",
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7,
      });
      return { success: true, redirect: "/dashboard" };
    } else {
      return { success: true, message: "Registration successful! Please check your email for a confirmation link." };
    }
  }

  return { error: "An unexpected error occurred" };
}

export async function loginAction(_prevState: unknown, formData: FormData): Promise<ActionResponse> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Email and password are required" };
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false },
  });

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: error.message };
  }

  if (data.session && data.user) {
    try {
      await prisma.user.upsert({
        where: { email: data.user.email },
        update: {},
        create: {
          id: data.user.id,
          email: data.user.email!,
          role: "user",
        },
      });
      await prisma.profile.upsert({
        where: { userId: data.user.id },
        update: {},
        create: {
          userId: data.user.id,
        },
      });
    } catch (dbError) {
      console.error("Failed to sync user to database during login:", dbError);
    }

    const cookieStore = await cookies();
    cookieStore.set("sb-access-token", data.session.access_token, {
      path: "/",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: data.session.expires_in,
    });
    cookieStore.set("sb-refresh-token", data.session.refresh_token, {
      path: "/",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
    });

    return { success: true, redirect: "/dashboard" };
  }

  return { error: "An unexpected error occurred" };
}

export async function logoutAction(): Promise<never> {
  const cookieStore = await cookies();
  cookieStore.delete("sb-access-token");
  cookieStore.delete("sb-refresh-token");
  redirect("/login");
}
