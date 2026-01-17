import Link from "next/link";

const projects = [
  {
    id: "proj-001",
    name: "30-Day Fitness Challenge",
    creator: "Sam Rivera",
    avatar: null,
    type: "E-book",
    status: "Launched",
    contentReady: true,
    launchDate: "Oct 10, 2023",
    revenueMin: 25000,
    revenueMax: 60000,
  },
  {
    id: "proj-002",
    name: "Glow-Up Meal Plan",
    creator: "Jade Kim",
    avatar: null,
    type: "Course",
    status: "In Review",
    contentReady: false,
    launchDate: "Nov 02, 2023",
    revenueMin: 18000,
    revenueMax: 45000,
  },
  {
    id: "proj-003",
    name: "Creator Brand Kit",
    creator: "Alex Morgan",
    avatar: null,
    type: "Template",
    status: "Draft",
    contentReady: true,
    launchDate: "Nov 18, 2023",
    revenueMin: 12000,
    revenueMax: 30000,
  },
  {
    id: "proj-004",
    name: "Mindful Productivity",
    creator: "Nina Patel",
    avatar: null,
    type: "Course",
    status: "Launched",
    contentReady: true,
    launchDate: "Sep 25, 2023",
    revenueMin: 28000,
    revenueMax: 80000,
  },
  {
    id: "proj-005",
    name: "Studio Lighting Mastery",
    creator: "Chris Wells",
    avatar: null,
    type: "Workshop",
    status: "In Production",
    contentReady: false,
    launchDate: "Dec 02, 2023",
    revenueMin: 15000,
    revenueMax: 35000,
  },
];

const statusStyles: Record<string, string> = {
  Launched: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  "In Review": "bg-amber-500/20 text-amber-300 border-amber-500/30",
  Draft: "bg-slate-500/20 text-slate-300 border-slate-500/30",
  "In Production": "bg-blue-500/20 text-blue-300 border-blue-500/30",
};

export default function MarketingProductsPage() {
  const launchedCount = projects.filter((p) => p.status === "Launched").length;
  const totalRevenueMin = projects.reduce((acc, p) => acc + p.revenueMin, 0);
  const totalRevenueMax = projects.reduce((acc, p) => acc + p.revenueMax, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-lg">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Marketing Projects</h1>
            <p className="text-sm text-slate-300">
              Manage AI-generated product ideas and launch performance.
            </p>
          </div>
          <Link
            href="/app/marketing-engine/products/new"
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Create Product
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <SummaryCard label="Total Projects" value={projects.length.toString()} />
          <SummaryCard label="Launched" value={launchedCount.toString()} />
          <SummaryCard
            label="Revenue Potential"
            value={`$${Math.round(totalRevenueMin / 1000)}K-$${Math.round(totalRevenueMax / 1000)}K`}
          />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {projects.map((project) => (
          <div
            key={project.id}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-slate-900/60"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
                  {project.name}
                </h3>
                <p className="text-sm text-zinc-500 dark:text-slate-300">
                  {project.creator} • {project.type}
                </p>
              </div>
              <span
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                  statusStyles[project.status] || "bg-slate-500/20 text-slate-300 border-slate-500/30"
                }`}
              >
                {project.status}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <InfoItem label="Launch Date" value={project.launchDate} />
              <InfoItem
                label="Content Ready"
                value={project.contentReady ? "Yes" : "No"}
                valueClass={project.contentReady ? "text-emerald-600" : "text-amber-600"}
              />
              <InfoItem
                label="Revenue Potential"
                value={`$${Math.round(project.revenueMin / 1000)}K-$${Math.round(project.revenueMax / 1000)}K`}
              />
              <InfoItem label="Project ID" value={project.id} />
            </div>

            <div className="mt-4 flex items-center justify-between">
              <Link
                href={`/app/marketing-engine/products/${project.id}`}
                className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
              >
                View Details
              </Link>
              <Link
                href={`/app/report/${project.id}`}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"
              >
                View Report
              </Link>
            </div>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900/60">
        <div className="border-b border-slate-200 px-6 py-4 dark:border-white/10">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">Project Pipeline</h2>
          <p className="text-sm text-zinc-500 dark:text-slate-300">
            A quick overview of every project stage.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800/50 dark:text-slate-300">
              <tr>
                <th className="px-6 py-3">Creator</th>
                <th className="px-6 py-3">Project</th>
                <th className="px-6 py-3">Type</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Launch Date</th>
                <th className="px-6 py-3">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-white/10">
              {projects.map((project) => (
                <tr key={`${project.id}-row`} className="hover:bg-slate-50 dark:hover:bg-white/5">
                  <td className="px-6 py-4 font-medium text-zinc-900 dark:text-white">
                    {project.creator}
                  </td>
                  <td className="px-6 py-4 text-zinc-600 dark:text-slate-300">
                    {project.name}
                  </td>
                  <td className="px-6 py-4 text-zinc-600 dark:text-slate-300">{project.type}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                        statusStyles[project.status] || "bg-slate-500/20 text-slate-300 border-slate-500/30"
                      }`}
                    >
                      {project.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-zinc-600 dark:text-slate-300">
                    {project.launchDate}
                  </td>
                  <td className="px-6 py-4 text-zinc-900 dark:text-white">
                    ${Math.round(project.revenueMin / 1000)}K-${Math.round(project.revenueMax / 1000)}K
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/10 p-4 text-white backdrop-blur">
      <div className="text-xs uppercase tracking-wider text-white/60">{label}</div>
      <div className="mt-1 text-2xl font-semibold">{value}</div>
    </div>
  );
}

function InfoItem({ label, value, valueClass }: { label: string; value: string; valueClass?: string }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs dark:border-white/10 dark:bg-slate-800/40">
      <div className="text-[11px] uppercase text-slate-400">{label}</div>
      <div className={`text-sm font-semibold text-slate-700 dark:text-slate-200 ${valueClass || ""}`}>
        {value}
      </div>
    </div>
  );
}
