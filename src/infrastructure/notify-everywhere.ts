import type { MessageNotifier } from "../application/ports";

/** Succeeds when at least one channel delivered the message; reports the rest. */
export function notifyEverywhere(
  channels: MessageNotifier[],
  reportError: (error: unknown) => void,
): MessageNotifier {
  return {
    async notify(message) {
      if (channels.length === 0) throw new Error("No notification channel is configured");
      const results = await Promise.allSettled(channels.map((channel) => channel.notify(message)));
      const failures = results.filter((result) => result.status === "rejected");
      failures.forEach(({ reason }) => reportError(reason));
      if (failures.length === channels.length) throw new Error("Every notification channel failed");
    },
  };
}
