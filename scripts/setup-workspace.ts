import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

// Load environment variables from .env.local
config({ path: ".env.local" });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseKey) {
    console.error("❌ Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false },
});

async function setupWorkspace() {
    console.log("🔧 Setting up workspace and data source...\n");

    // 1. Check if workspace exists
    const { data: existingWorkspace } = await supabase
        .from("workspaces")
        .select("id, name")
        .limit(1)
        .single();

    let workspaceId: string;

    if (existingWorkspace) {
        console.log(`✅ Workspace already exists: ${existingWorkspace.name}`);
        workspaceId = existingWorkspace.id;
    } else {
        // Check if any user exists
        let userId: string;

        const { data: existingUser } = await supabase
            .schema("auth")
            .from("users")
            .select("id")
            .limit(1)
            .single();

        if (existingUser) {
            userId = existingUser.id;
            console.log(`✅ Using existing user: ${userId}`);
        } else {
            // Create a demo user using Supabase admin API
            console.log("📝 Creating demo user...");
            const { data: newUser, error: userError } = await supabase.auth.admin.createUser({
                email: "demo@creatorbridge.local",
                password: "demo123456",
                email_confirm: true,
            });

            if (userError || !newUser.user) {
                console.error("❌ Failed to create demo user:", userError);
                process.exit(1);
            }

            userId = newUser.user.id;
            console.log(`✅ Created demo user: ${userId}`);
        }

        // Create workspace with the user as owner
        const { data: newWorkspace, error: workspaceError } = await supabase
            .from("workspaces")
            .insert({
                name: "Demo Workspace",
                owner_id: userId,
            })
            .select("id")
            .single();

        if (workspaceError || !newWorkspace) {
            console.error("❌ Failed to create workspace:", workspaceError);
            process.exit(1);
        }

        // Add user as workspace member
        await supabase.from("workspace_members").insert({
            workspace_id: newWorkspace.id,
            user_id: userId,
            role: "owner",
        });

        workspaceId = newWorkspace.id;
        console.log(`✅ Created workspace: Demo Workspace`);
    }

    // 2. Check if Instagram data source exists
    const { data: existingSource } = await supabase
        .from("data_sources")
        .select("id, name, provider")
        .eq("workspace_id", workspaceId)
        .eq("provider", "instagram_graph")
        .single();

    if (existingSource) {
        console.log(`✅ Instagram data source already exists: ${existingSource.name}`);
    } else {
        // Create Instagram data source
        const { data: newSource, error } = await supabase
            .from("data_sources")
            .insert({
                workspace_id: workspaceId,
                provider: "instagram_graph",
                name: "Instagram Graph",
                platform: "instagram",
                status: "active",
                config: {},
            })
            .select()
            .single();

        if (error || !newSource) {
            console.error("❌ Failed to create data source:", error);
            process.exit(1);
        }

        console.log(`✅ Created Instagram data source: ${newSource.name}`);
    }

    console.log("\n🎉 Workspace setup complete!");
    console.log("You can now use the app at: http://localhost:3000/app/search");
}

setupWorkspace().catch((err) => {
    console.error("❌ Setup failed:", err);
    process.exit(1);
});
