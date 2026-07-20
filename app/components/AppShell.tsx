import Link from "next/link";
import { SiteHeader } from "@/app/components/SiteHeader";
import { getCurrentUser } from "@/lib/auth";
import { getFavoriteToolIdsAction } from "@/app/actions/favorites-actions";

type AppShellProps = {
  children: React.ReactNode;
  title?: string;
  description?: string;
};

export async function AppShell({ children, title, description }: AppShellProps) {
  const [user, favoriteToolIds] = await Promise.all([getCurrentUser(), getFavoriteToolIdsAction()]);

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 text-zinc-900 transition-colors duration-200 dark:bg-zinc-950 dark:text-zinc-100">
      <SiteHeader
        favoriteCount={favoriteToolIds.length}
        isAuthenticated={Boolean(user)}
        userEmail={user?.supabaseUser.email}
        userName={user?.profile?.name}
        avatarUrl={user?.profile?.avatarUrl}
      />

      <main className="flex-1">
        {(title || description) && (
          <section className="border-b border-zinc-200 bg-white/80 dark:border-zinc-800 dark:bg-zinc-950/70">
            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
              <h1 className="text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">{title}</h1>
              {description ? <p className="mt-2 max-w-2xl text-base text-zinc-600 dark:text-zinc-400">{description}</p> : null}
            </div>
          </section>
        )}
        {children}
      </main>

      <footer className="border-t border-zinc-200 bg-white/80 dark:border-zinc-800 dark:bg-zinc-950/70">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-zinc-500 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 dark:text-zinc-400">
          <p>© 2026 AiFinderr. Curated AI tools for modern product teams.</p>
          <div className="flex gap-4">
            <Link href="/tools" className="hover:text-zinc-900 dark:hover:text-zinc-100">Browse tools</Link>
            <Link href="/dashboard" className="hover:text-zinc-900 dark:hover:text-zinc-100">Dashboard</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
