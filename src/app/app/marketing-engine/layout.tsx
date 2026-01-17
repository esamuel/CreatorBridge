export default function MarketingEngineLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    // This layout bypasses the AppShell to show the full-screen Marketing Engine UI
    return <>{children}</>;
}
