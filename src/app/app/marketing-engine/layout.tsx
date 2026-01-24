import { MarketingEngineProvider } from "@/context/marketing-engine-context";

export default function MarketingEngineLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    // This layout bypasses the AppShell to show the full-screen Marketing Engine UI
    return (
        <MarketingEngineProvider>
            {children}
        </MarketingEngineProvider>
    );
}
