import Link from "next/link";

export default function SettingsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
      <p className="text-sm text-zinc-600 dark:text-zinc-300">
        Settings page coming soon. This route avoids 404s for now.
      </p>
      <Link
        href="/app/search"
        className="inline-flex items-center text-sm text-indigo-600 hover:underline"
      >
        ← Back to Search
      </Link>
    </div>
  );
}
