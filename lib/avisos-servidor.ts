import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const URL_BASE = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://mfkektmovjcbdohyjbfk.supabase.co";

/** Cliente con la llave privada: solo para rutas del servidor. Sin la llave devuelve null. */
export function baseAvisos(): SupabaseClient | null {
  const llave = process.env.SUPABASE_SERVICE_KEY?.trim();
  if (!llave) return null;
  return createClient(URL_BASE, llave, { auth: { persistSession: false, autoRefreshToken: false } });
}
