"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const nav = [
  { href: "/app/home", label: "Home" },
  { href: "/app/search", label: "Search" },
  { href: "/app/lists", label: "My Lists" },
  { href: "/app/outreach", label: "Outreach" },
  { href: "/app/calendar", label: "Calendar" },
  { href: "/app/campaigns", label: "Campaigns" },
  { href: "/app/marketing-engine", label: "Marketing Engine" },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="flex h-full w-64 flex-col border-r border-zinc-200/70 bg-white/70 px-4 py-4 backdrop-blur dark:border-white/10 dark:bg-black/30">
      <div className="flex items-center gap-2 px-2">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-sm font-semibold text-white shadow-sm ring-1 ring-black/5">
          CB
        </div>
        <div className="leading-tight">
          <div className="text-sm font-semibold tracking-tight">
            CreatorBridge
          </div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400">
            Workspace
          </div>
        </div>
      </div>

      <nav className="mt-6 flex flex-1 flex-col gap-1">
        {nav.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={[
                "rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white shadow-sm ring-1 ring-black/5"
                  : "text-zinc-700 hover:bg-white/70 dark:text-zinc-200 dark:hover:bg-white/10",
              ].join(" ")}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 rounded-2xl border border-indigo-200/60 bg-white/70 p-3 text-xs text-zinc-600 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5 dark:text-zinc-300">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-zinc-900 dark:text-white">
            Credits
          </span>
          <span className="font-semibold">—</span>
        </div>
        <div className="mt-2 h-2 w-full rounded-full bg-zinc-200 dark:bg-white/10">
          <div className="h-2 w-1/3 rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500" />
        </div>
        <div className="mt-2 text-[11px] text-zinc-500 dark:text-zinc-400">
          Buy credit packs to unlock search + automation.
        </div>
      </div>
    </aside>
  );
}

