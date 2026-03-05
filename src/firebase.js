// ─────────────────────────────────────────────────────────────
//  SUPABASE CONFIG  –  TIU Data Science & Analytics Club
//  Replace the two placeholder values below with your real
//  values from: Supabase Dashboard → Project Settings → API
// ─────────────────────────────────────────────────────────────
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL  = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY  = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// ── Helpers ────────────────────────────────────────────────────

/** Fetch all members once */
export async function fetchMembers() {
  const { data, error } = await supabase
    .from("members")
    .select("*");
  if (error) throw error;
  return data;
}

/** Save / upsert a single member */
export async function saveMember(member) {
  const { error } = await supabase
    .from("members")
    .upsert(member, { onConflict: "email" });
  if (error) throw error;
}

/** Toggle payment status for one member */
export async function togglePayment(memberId, currentStatus) {
  const { error } = await supabase
    .from("members")
    .update({ payment: currentStatus === "Confirmed" ? "Pending" : "Confirmed" })
    .eq("id", memberId);
  if (error) throw error;
}

/** Live listener — calls callback whenever members table changes */
export function subscribeMembers(callback) {
  // Initial fetch
  fetchMembers().then(callback).catch(console.error);

  // Realtime subscription
  const channel = supabase
    .channel("members-changes")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "members" },
      () => fetchMembers().then(callback).catch(console.error)
    )
    .subscribe();

  // Return unsubscribe function
  return () => supabase.removeChannel(channel);
}

// DEBUG - remove after testing
export async function testConnection() {
  const { data, error } = await supabase.from("members").select("*");
  console.log("SUPABASE DATA:", data);
  console.log("SUPABASE ERROR:", error);
}
