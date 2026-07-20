'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { SearchBar } from '@/app/components/SearchBar';
import { logoutAction } from '@/app/actions/auth-actions';

type SiteHeaderProps = {
  favoriteCount: number;
  isAuthenticated: boolean;
  userEmail?: string | null;
  userName?: string | null;
  avatarUrl?: string | null;
};

const navigation = [
  { href: '/tools', label: 'Browse Tools' },
  { href: '/tools?category=productivity', label: 'Categories' },
  { href: '/tools?featured=true', label: 'Featured' },
];

function getInitialTheme() {
  if (typeof window === 'undefined') {
    return 'light';
  }

  const stored = window.localStorage.getItem('theme');
  if (stored === 'dark' || stored === 'light') {
    return stored;
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function SiteHeader({
  favoriteCount,
  isAuthenticated,
  userEmail,
  userName,
  avatarUrl,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [theme, setTheme] = useState<'light' | 'dark'>(() => getInitialTheme());
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  useEffect(() => {
    window.localStorage.setItem('theme', theme);
  }, [theme]);

  const handleLogout = async () => {
    await logoutAction();
    setIsUserMenuOpen(false);
    router.push('/login');
  };

  const userInitial = (userName || userEmail || 'U').charAt(0).toUpperCase();
  const isActive = (href: string) => {
    if (href === '/tools') {
      return pathname === '/tools' || pathname.startsWith('/tools');
    }
    return pathname === href || pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/70 backdrop-blur-xl supports-[backdrop-filter]:bg-white/60 dark:border-zinc-800 dark:bg-zinc-950/70 dark:supports-[backdrop-filter]:bg-zinc-950/60">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 rounded-full px-2 py-1 transition hover:bg-zinc-100 dark:hover:bg-zinc-900">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-500 text-sm font-semibold text-white shadow-sm">
            AF
          </div>
          <div className="hidden sm:block">
            <p className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">AiFinderr</p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">AI tools, refined</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-2 lg:flex">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-full px-3 py-2 text-sm font-medium transition ${
                isActive(item.href)
                  ? 'bg-zinc-900 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-950'
                  : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-zinc-100'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden flex-1 items-center gap-3 md:flex">
          <div className="w-full max-w-md">
            <SearchBar
              initialValue=""
              placeholder="Search tools"
              className="w-full"
              inputClassName="rounded-full border border-zinc-200 bg-zinc-50/80 px-4 py-2.5 text-sm text-zinc-900 shadow-none placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:bg-zinc-900"
              buttonClassName="rounded-full bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
            />
          </div>
          <button
            type="button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 shadow-sm transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            aria-label="Toggle color theme"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link href="/tools?favorites=true" className="relative flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 shadow-sm transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800" aria-label="Favorites">
                <span className="text-base">♡</span>
                {favoriteCount > 0 ? (
                  <span className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-semibold text-white">
                    {favoriteCount}
                  </span>
                ) : null}
              </Link>
              <Link href="/tools" className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 shadow-sm transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800" aria-label="Search tools">
                ⌕
              </Link>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsUserMenuOpen((current) => !current)}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white text-sm font-semibold text-zinc-800 shadow-sm transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                  aria-label="Open account menu"
                >
                  {avatarUrl ? (
                    <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-white">
                      {userInitial}
                    </span>
                  ) : (
                    userInitial
                  )}
                </button>
                {isUserMenuOpen ? (
                  <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-zinc-200 bg-white p-2 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
                    <Link href="/dashboard" className="block rounded-xl px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800" onClick={() => setIsUserMenuOpen(false)}>
                      Dashboard
                    </Link>
                    <Link href="/dashboard/profile" className="block rounded-xl px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800" onClick={() => setIsUserMenuOpen(false)}>
                      Profile
                    </Link>
                    <Link href="/tools?favorites=true" className="block rounded-xl px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800" onClick={() => setIsUserMenuOpen(false)}>
                      Favorites
                    </Link>
                    <button type="button" onClick={handleLogout} className="mt-1 flex w-full items-center rounded-xl px-3 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800">
                      Logout
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login" className="rounded-full px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900">
                Login
              </Link>
              <Link href="/signup" className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200">
                Sign Up
              </Link>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 shadow-sm transition hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
            aria-label="Toggle color theme"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          <button
            type="button"
            onClick={() => setIsMenuOpen((current) => !current)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 shadow-sm transition hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
            aria-label="Toggle navigation"
          >
            ☰
          </button>
        </div>
      </div>

      {isMenuOpen ? (
        <div className="border-t border-zinc-200 bg-white/95 px-4 py-4 shadow-lg backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/95 md:hidden">
          <div className="space-y-3">
            <SearchBar
              initialValue=""
              placeholder="Search tools"
              className="w-full"
              inputClassName="rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-900 shadow-none placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
              buttonClassName="rounded-full bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white dark:bg-zinc-100 dark:text-zinc-950"
            />
            <div className="flex flex-col gap-2">
              {navigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-2xl px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </div>
            {isAuthenticated ? (
              <div className="flex flex-col gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
                <Link href="/dashboard" className="rounded-2xl px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900" onClick={() => setIsMenuOpen(false)}>
                  Dashboard
                </Link>
                <Link href="/dashboard/profile" className="rounded-2xl px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900" onClick={() => setIsMenuOpen(false)}>
                  Profile
                </Link>
                <Link href="/tools?favorites=true" className="rounded-2xl px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900" onClick={() => setIsMenuOpen(false)}>
                  Favorites
                </Link>
                <button type="button" onClick={handleLogout} className="rounded-2xl px-3 py-2 text-left text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900">
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
                <Link href="/login" className="flex-1 rounded-2xl border border-zinc-200 px-3 py-2 text-center text-sm font-semibold text-zinc-700 dark:border-zinc-800 dark:text-zinc-100" onClick={() => setIsMenuOpen(false)}>
                  Login
                </Link>
                <Link href="/signup" className="flex-1 rounded-2xl bg-zinc-900 px-3 py-2 text-center text-sm font-semibold text-white dark:bg-zinc-100 dark:text-zinc-950" onClick={() => setIsMenuOpen(false)}>
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
