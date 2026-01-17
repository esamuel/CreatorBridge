import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";

export function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="h-screen bg-white text-zinc-950 dark:bg-black dark:text-zinc-50">
      <div className="flex h-full">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />
          <main className="min-w-0 flex-1 overflow-auto bg-zinc-50 px-6 py-6 dark:bg-zinc-950">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}

