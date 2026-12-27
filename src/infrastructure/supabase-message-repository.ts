import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { MessageRepository } from "@/application/ports";
import { requireEnv } from "./env";

export function supabaseMessageRepository(): MessageRepository {
  const client = createClient(requireEnv("SUPABASE_URL"), requireEnv("SUPABASE_SECRET_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  return {
    async save(message) {
      const { error } = await client.from("messages").insert(message);
      if (error) throw new Error(`Supabase insert failed: ${error.code || error.message}`);
    },
    async countSince(date) {
      const { count, error } = await client
        .from("messages")
        .select("id", { count: "exact" })
        .gte("created_at", date.toISOString())
        .limit(1)
        .retry(false); // the visitor is waiting, so fail fast
      if (error) throw new Error(`Supabase count failed: ${error.code || error.message}`);
      return count ?? 0;
    },
  };
}
