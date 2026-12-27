import "server-only";
import { sendMessage } from "@/application/send-message";
import type { MessageInput } from "@/domain/message";
import { resendNotifier } from "@/infrastructure/resend-notifier";
import { supabaseMessageRepository } from "@/infrastructure/supabase-message-repository";

/** Logs the reason only: visitors' names and contacts stay out of the logs. */
export const reportError = (error: unknown) =>
  console.error("[contact]", error instanceof Error ? error.message : "Unknown error");

/** The only place where the use case meets Supabase and Resend. */
export async function keepCopy(input: MessageInput) {
  // The message itself goes through WhatsApp, so the site works before the keys are set.
  if (!process.env.SUPABASE_URL) return;
  await sendMessage(input, {
    repository: supabaseMessageRepository(),
    notifier: process.env.RESEND_API_KEY ? resendNotifier() : { notify: async () => {} },
    reportError,
  });
}
