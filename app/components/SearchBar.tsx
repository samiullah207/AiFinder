"use client";

import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveSearchHistoryAction } from "@/app/actions/search-history-actions";

type SearchBarProps = {
  initialValue?: string;
  placeholder?: string;
  actionPath?: string;
  className?: string;
  inputClassName?: string;
  buttonClassName?: string;
};

export function SearchBar({
  initialValue = "",
  placeholder = "Search AI tools...",
  actionPath = "/tools",
  className,
  inputClassName,
  buttonClassName,
}: SearchBarProps) {
  const [query, setQuery] = useState(initialValue);
  const router = useRouter();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();

    if (trimmed) {
      await saveSearchHistoryAction(trimmed);
    }

    const url = new URL(actionPath, "http://localhost");
    if (trimmed) {
      url.searchParams.set("search", trimmed);
    }

    router.push(`${url.pathname}${url.search}`);
  };

  return (
    <form onSubmit={handleSubmit} className={`flex w-full flex-col gap-3 sm:flex-row ${className ?? ""}`}>
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        className={`w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-900 shadow-sm outline-none ring-0 placeholder:text-zinc-400 focus:border-indigo-500 ${inputClassName ?? ""}`}
      />
      <button
        type="submit"
        className={`rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 ${buttonClassName ?? ""}`}
      >
        Search
      </button>
    </form>
  );
}
