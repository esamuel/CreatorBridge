"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  //   Home,
  Search,
  List,
  Send,
  Calendar,
  //   Megaphone,
  //   Rocket,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

type NavItem = {
  href: string;
  label: string;
  icon: React.ElementType;
  children?: { href: string; label: string }[];
};

const nav: NavItem[] = [
  // { href: "/app/home", label: "Home", icon: Home },
  { href: "/app/search", label: "Search", icon: Search },
  { href: "/app/lists", label: "My Lists", icon: List },
  { href: "/app/outreach", label: "Outreach", icon: Send },
  { href: "/app/calendar", label: "Calendar", icon: Calendar },
  // { href: "/app/campaigns", label: "Campaigns", icon: Megaphone },
  // {
  //   href: "/app/marketing-engine",
  //   label: "Marketing Engine",
  //   icon: Rocket,
  //   children: [
  //     { href: "/app/marketing-engine/products/new", label: "Product Creator" },
  //     { href: "/app/marketing-engine/content/generate", label: "Content Generator" },
  //     { href: "/app/marketing-engine/content/calendar", label: "Launch Calendar" },
  //     { href: "/app/marketing-engine/proposals/new", label: "Proposal Builder" },
  //     { href: "/app/marketing-engine/performance", label: "Performance Hub" },
  //   ],
  // },
];

export function Sidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Initialize with Marketing Engine expanded if we are currently in that section
  const [expandedItems, setExpandedItems] = useState<string[]>(
    pathname?.includes("/marketing-engine") ? ["/app/marketing-engine"] : []
  );

  const toggleExpand = (href: string) => {
    if (isCollapsed) {
      setIsCollapsed(false);
      if (!expandedItems.includes(href)) {
        setExpandedItems([...expandedItems, href]);
      }
      return;
    }
    setExpandedItems((prev) =>
      prev.includes(href) ? prev.filter((item) => item !== href) : [...prev, href]
    );
  };

  return (
    <aside
      className={`flex h-full flex-col border-r border-zinc-200/70 bg-white/70 px-4 py-4 backdrop-blur transition-all duration-300 dark:border-white/10 dark:bg-black/30 ${isCollapsed ? "w-20" : "w-64"
        }`}
    >
      <div className={`flex items-center ${isCollapsed ? "justify-center" : "justify-between px-2"}`}>
        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-sm font-semibold text-white shadow-sm ring-1 ring-black/5">
            CB
          </div>
          {!isCollapsed && (
            <div className="leading-tight">
              <div className="text-sm font-semibold tracking-tight">
                CreatorBridge
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                Workspace
              </div>
            </div>
          )}
        </div>

        {!isCollapsed && (
          <button
            onClick={() => setIsCollapsed(true)}
            className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}
      </div>

      {isCollapsed && (
        <button
          onClick={() => setIsCollapsed(false)}
          className="mt-4 flex w-full items-center justify-center rounded-lg p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
        >
          <PanelLeftOpen className="h-5 w-5" />
        </button>
      )}

      <nav className="mt-6 flex flex-1 flex-col gap-1 overflow-y-auto overflow-x-hidden">
        {nav.map((item) => {
          const isActive = pathname === item.href || (item.children && pathname?.startsWith(item.href));
          const isExpanded = expandedItems.includes(item.href);
          const hasChildren = item.children && item.children.length > 0;
          const Icon = item.icon;

          return (
            <div key={item.href} className="flex flex-col gap-1">
              {hasChildren ? (
                <div
                  className={[
                    "group flex cursor-pointer items-center rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                    isCollapsed ? "justify-center" : "justify-between",
                    isActive
                      ? "bg-gradient-to-r from-indigo-500/10 to-fuchsia-500/10 text-indigo-900 dark:text-indigo-100 ring-1 ring-indigo-500/20"
                      : "text-zinc-700 hover:bg-white/70 dark:text-zinc-200 dark:hover:bg-white/10",
                  ].join(" ")}
                  onClick={() => toggleExpand(item.href)}
                  title={isCollapsed ? item.label : undefined}
                >
                  <div className={`flex items-center gap-3 ${isCollapsed ? "justify-center" : ""}`}>
                    <Icon className="h-5 w-5 flex-shrink-0" />
                    {!isCollapsed && (
                      <Link href={item.href} className="flex-1 truncate" onClick={(e) => e.stopPropagation()}>
                        {item.label}
                      </Link>
                    )}
                  </div>
                  {!isCollapsed && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleExpand(item.href);
                      }}
                      className="p-1 opacity-60 hover:opacity-100"
                    >
                      {isExpanded ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </button>
                  )}
                </div>
              ) : (
                <Link
                  href={item.href}
                  className={[
                    "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                    isCollapsed ? "justify-center" : "",
                    isActive
                      ? "bg-gradient-to-r from-indigo-500 to-fuchsia-500 text-white shadow-sm ring-1 ring-black/5"
                      : "text-zinc-700 hover:bg-white/70 dark:text-zinc-200 dark:hover:bg-white/10",
                  ].join(" ")}
                  title={isCollapsed ? item.label : undefined}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </Link>
              )}

              {/* Render children if expanded and NOT collapsed */}
              {hasChildren && isExpanded && !isCollapsed && (
                <div className="ml-4 flex flex-col gap-1 border-l border-zinc-200 pl-2 dark:border-white/10">
                  {item.children!.map((child) => {
                    const isChildActive = pathname === child.href;
                    return (
                      <Link
                        key={child.href}
                        href={child.href}
                        className={[
                          "rounded-lg px-3 py-1.5 text-sm transition-colors truncate",
                          isChildActive
                            ? "bg-indigo-50 text-indigo-700 font-medium dark:bg-white/10 dark:text-white"
                            : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-200 dark:hover:bg-white/5",
                        ].join(" ")}
                      >
                        {child.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {!isCollapsed ? (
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
      ) : (
        <div className="mt-4 flex justify-center pb-2">
          <div className="h-2 w-2 rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500" title="Credits available" />
        </div>
      )}
    </aside>
  );
}

