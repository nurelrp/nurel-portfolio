import { parseMessage, type MessageErrors, type MessageInput } from "../domain/message";
import type { MessageNotifier, MessageRepository } from "./ports";

export type SendMessageResult =
  | { status: "sent" }
  | { status: "invalid"; errors: MessageErrors }
  | { status: "busy" };

type Dependencies = {
  repository: MessageRepository;
  notifier: MessageNotifier;
  reportError: (error: unknown) => void;
  /** How many messages in 24 hours the owner agreed to get. */
  dailyLimit?: number;
  now?: () => Date;
};

/** Protects the owner's phone if somebody floods the form. */
export const HOURLY_LIMIT = 20;
export const DEFAULT_DAILY_LIMIT = 50;

/** The owner types the limit by hand, so anything but a whole number gives the default. */
export const parseDailyLimit = (value: string | undefined) =>
  /^\d{1,4}$/.test(value?.trim() ?? "") ? Number(value) : DEFAULT_DAILY_LIMIT;

/**
 * "Sent" means the owner was notified. Storage only keeps a copy,
 * so its failure is reported and does not stop the message.
 */
export async function sendMessage(
  raw: MessageInput,
  { repository, notifier, reportError, dailyLimit = DEFAULT_DAILY_LIMIT, now = () => new Date() }: Dependencies,
): Promise<SendMessageResult> {
  const { message, errors } = parseMessage(raw);
  if (Object.keys(errors).length > 0) return { status: "invalid", errors };

  if (dailyLimit === 0) return { status: "busy" };
  const hoursAgo = (hours: number) => new Date(now().getTime() - hours * 60 * 60 * 1000);
  try {
    const [day, hour] = await Promise.all([24, 1].map((hours) => repository.countSince(hoursAgo(hours))));
    if (day >= dailyLimit || hour >= HOURLY_LIMIT) return { status: "busy" };
    await repository.save(message);
  } catch (error) {
    reportError(error);
  }

  await notifier.notify(message);
  return { status: "sent" };
}
