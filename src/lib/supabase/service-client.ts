/**
 * Service client helper for backend operations
 * Uses admin client for analysis operations that need to bypass RLS
 */

import { createSupabaseAdminClient } from './server';

export function createServiceClient() {
    return createSupabaseAdminClient();
}

// Alias for older code - explicit export for Turbopack compatibility
export function getServiceClient() {
    return createSupabaseAdminClient();
}
