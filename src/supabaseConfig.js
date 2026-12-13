// Public client configuration for the Elmasom storefront.
// These are Supabase project URL and publishable key only.
// Never place a service_role key or any server secret in this file.
export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || "https://ncpuhzhitamycnfsvosh.supabase.co";

export const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "sb_publishable_qLyoTY-ThpXC-YRcppBNAw_Tont_4tM";
