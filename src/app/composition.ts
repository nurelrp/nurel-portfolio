import "server-only";
import { parseDailyLimit, sendMessage } from "@/application/send-message";
import type { MessageInput } from "@/domain/message";
import { memoryMessageRepository } from "@/infrastructure/memory-message-repository";
import { notifyEverywhere } from "@/infrastructure/notify-everywhere";
import { resendNotifier } from "@/infrastructure/resend-notifier";
import { supabaseMessageRepository } from "@/infrastructure/supabase-message-repository";
import { telegramNotifier } from "@/infrastructure/telegram-notifier";

/** Logs the reason only: visitors' names and contacts stay out of the logs. */
export const reportError = (error: unknown) =>
  console.error("[contact]", error instanceof Error ? error.message : "Unknown error");

/** The only place where the use case meets outside services. Each one turns on when it has a key. */
export const submitMessage = (input: MessageInput) =>
  sendMessage(input, {
    repository: process.env.SUPABASE_URL ? supabaseMessageRepository() : memoryMessageRepository(),
    notifier: notifyEverywhere(
      [
        ...(process.env.TELEGRAM_BOT_TOKEN ? [telegramNotifier()] : []),
        ...(process.env.RESEND_API_KEY ? [resendNotifier()] : []),
      ],
      reportError,
    ),
    reportError,
    dailyLimit: parseDailyLimit(process.env.MESSAGES_PER_DAY),
  });
