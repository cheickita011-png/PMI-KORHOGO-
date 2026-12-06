import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase = url && anonKey
  ? createClient(url, anonKey)
  : null;

export const isSupabaseConfigured = Boolean(supabase);

export type PublicSettings = {
  official_name: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  hours: string;
};

export const emptySettings: PublicSettings = { official_name: "", address: "", phone: "", whatsapp: "", email: "", hours: "" };

/** Lit les réglages publics (contacts, horaires, nom officiel). Renvoie des champs vides si indisponible. */
export async function fetchPublicSettings(): Promise<PublicSettings> {
  if (!supabase) return emptySettings;
  const { data } = await supabase.from("site_settings").select("key,value");
  const map: Record<string, Record<string, string>> = {};
  (data ?? []).forEach((r: { key: string; value: Record<string, string> }) => { map[r.key] = r.value ?? {}; });
  const c = map.public_contacts ?? {};
  return {
    official_name: map.public_profile?.official_name ?? "",
    address: c.address ?? "",
    phone: c.phone ?? "",
    whatsapp: c.whatsapp ?? "",
    email: c.email ?? "",
    hours: map.opening_hours?.text ?? "",
  };
}
