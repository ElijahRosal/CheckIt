import { createClient } from "@supabase/supabase-js";

// Accept a copied REST endpoint too, but always give Supabase the project URL.
const configuredUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const url = configuredUrl?.replace(/\/(rest\/v1|storage\/v1)\/?$/, "");
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const supabaseStorageBucket = process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET?.trim() || "images";

export const isSupabaseConfigured = Boolean(url && key);

export const supabase = isSupabaseConfigured
  ? createClient(url!, key!)
  : null;
