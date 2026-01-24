import { AppShell } from "@/components/layout/AppShell";
import { MarketingEngineProvider } from "@/context/marketing-engine-context";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  // #region agent log
  fetch('http://127.0.0.1:7242/ingest/f7cdb722-0c10-4da6-b5bf-50726058b76a', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'src/app/app/layout.tsx:5', message: 'AppLayout render', data: { hasChildren: !!children }, timestamp: Date.now(), sessionId: 'debug-session', runId: 'run1', hypothesisId: 'H4' }) }).catch(() => { });
  // #endregion
  return (
    <MarketingEngineProvider>
      <AppShell>{children}</AppShell>
    </MarketingEngineProvider>
  );
}

