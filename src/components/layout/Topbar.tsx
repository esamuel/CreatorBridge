import { createSupabaseServerClient } from "@/lib/supabase/server";
import Link from "next/link";

export async function Topbar() {
  let email: string | null = null;
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    email = user?.email ?? null;
  } catch {
    // ignore env not set yet
  }

  return (
    <header className="flex h-14 items-center justify-between border-b border-zinc-200/70 bg-white/70 px-6 backdrop-blur dark:border-white/10 dark:bg-black/30">
      <div className="flex min-w-0 items-center gap-3">
        <div className="text-sm font-semibold tracking-tight">Dashboard</div>
        <div className="hidden h-6 w-px bg-zinc-200 dark:bg-white/10 sm:block" />
        <div className="hidden min-w-0 items-center gap-2 sm:flex">
          <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Workspace
          </div>
          <div className="truncate text-sm text-zinc-700 dark:text-zinc-200">
            CreatorBridge
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-full border border-indigo-200/60 bg-white/70 px-3 py-2 text-xs text-zinc-600 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 md:flex">
          <span className="font-semibold text-zinc-900 dark:text-white">
            Credits
          </span>
          <span className="text-zinc-400 dark:text-zinc-500">·</span>
          <span>—</span>
        </div>

        <div className="hidden text-sm text-zinc-600 dark:text-zinc-300 sm:block">
          {email ?? "Signed in"}
        </div>

        <Link
          href="/"
          className="rounded-full border border-indigo-200/60 bg-white/70 px-3 py-1.5 text-xs font-semibold text-zinc-900 shadow-sm hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
        >
          Website
        </Link>
      </div>
    </header>
  );
}

