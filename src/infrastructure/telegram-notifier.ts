import "server-only";
import type { MessageNotifier } from "@/application/ports";
import { messageText } from "@/domain/message";
import { requireEnv } from "./env";

/** Writes to the owner through their own bot. A bot can only reach people who pressed Start. */
export function telegramNotifier(): MessageNotifier {
  return {
    async notify(message) {
      const api = process.env.TELEGRAM_API_URL || "https://api.telegram.org";
      const response = await fetch(`${api}/bot${requireEnv("TELEGRAM_BOT_TOKEN")}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: requireEnv("TELEGRAM_CHAT_ID"),
          text: `Новая заявка с сайта\n\n${messageText(message)}`,
          link_preview_options: { is_disabled: true },
        }),
        signal: AbortSignal.timeout(8000),
        // The address contains the bot token, so the original error must not reach the logs.
      }).catch(() => {
        throw new Error("Telegram is unreachable");
      });
      if (!response.ok) throw new Error(`Telegram failed: ${response.status}`);
    },
  };
}
