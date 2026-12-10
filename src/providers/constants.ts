export const SUPABASE_URL = import.meta.env.VITE_API_URL as string;
export const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_API_KEY as string;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  throw new Error(
    "Missing VITE_API_URL or VITE_SUPABASE_API_KEY. Check your .env file.",
  );
}
