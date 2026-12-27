import "server-only";
import { sendMessage } from "@/application/send-message";
import type { MessageInput } from "@/domain/message";
import { resendNotifier } from "@/infrastructure/resend-notifier";
import { supabaseMessageRepository } from "@/infrastructure/supabase-message-repository";

/** Logs the reason only: visitors' names and contacts stay out of the logs. */
export const reportError = (error: unknown) =>
  console.error("[contact]", error instanceof Error ? error.message : "Unknown error");

/** The only place where the use case meets Supabase and Resend. */
export const submitMessage = (input: MessageInput) =>
  sendMessage(input, {
    repository: supabaseMessageRepository(),
    notifier: resendNotifier(),
    reportError,
  });
