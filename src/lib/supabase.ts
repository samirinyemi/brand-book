import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { arrive } from './auth-links';

/**
 * The project's address and publishable key. Both are safe in the browser:
 * what each person can read or change is decided by the database's own rules
 * (row level security), never by this code.
 */
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

// An email's link is read here first, before Supabase reads the same address.
if (url && key) arrive();

/** Null when the two settings are missing: the app then keeps one client in this browser, as before. */
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null;
