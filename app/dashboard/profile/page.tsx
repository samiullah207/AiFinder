"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { updateProfileAction } from "@/app/actions/profile-actions";

export default function ProfilePage() {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState<
    { success?: boolean; error?: string } | null,
    FormData
  >(
    updateProfileAction as (
      previousState: { success?: boolean; error?: string } | null,
      formData: FormData,
    ) => { success?: boolean; error?: string } | null,
    null,
  );

  return (
    <div className="min-h-screen bg-zinc-50 px-4 py-8 sm:px-6 lg:px-8 dark:bg-zinc-950">
      <div className="mx-auto max-w-5xl rounded-[32px] border border-zinc-200 bg-white/90 p-6 shadow-[0_24px_80px_-35px_rgba(15,23,42,0.35)] backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/90 sm:p-8 lg:p-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-600">Profile</p>
            <h1 className="mt-2 text-3xl font-semibold text-zinc-950 dark:text-zinc-50">Account settings</h1>
            <p className="mt-2 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">Keep your public profile polished so your AI tool discoveries feel personal and consistent.</p>
          </div>
          <Link href="/dashboard" className="inline-flex items-center rounded-full border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800">Back to dashboard</Link>
        </div>

        <form action={formAction} className="mt-8 space-y-6">
          {state?.error ? <div className="rounded-2xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-400">{state.error}</div> : null}
          {state?.success ? <div className="rounded-2xl bg-green-50 p-4 text-sm text-green-700 dark:bg-green-950/50 dark:text-green-400">Profile updated successfully.</div> : null}

          <div className="rounded-[28px] border border-zinc-200 bg-zinc-50/80 p-5 dark:border-zinc-800 dark:bg-zinc-950/50">
            <div className="flex flex-col gap-6 md:flex-row md:items-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-500 text-xl font-semibold text-white">
                AF
              </div>
              <div>
                <h2 className="text-lg font-semibold text-zinc-950 dark:text-zinc-50">Public profile</h2>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Add your name, a short bio, and a link that feels right for your workspace.</p>
              </div>
            </div>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Display name</label>
                <input id="name" name="name" className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50" placeholder="Your name" />
              </div>
              <div>
                <label htmlFor="avatarUrl" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Avatar URL</label>
                <input id="avatarUrl" name="avatarUrl" className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50" placeholder="https://..." />
              </div>
            </div>

            <div className="mt-6">
              <label htmlFor="bio" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Bio</label>
              <textarea id="bio" name="bio" rows={4} className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50" placeholder="Tell others a bit about yourself." />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={() => router.back()} className="rounded-full border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800">
              Cancel
            </button>
            <button type="submit" disabled={isPending} className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60">
              {isPending ? "Saving..." : "Save profile"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
