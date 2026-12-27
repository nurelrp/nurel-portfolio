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
  now?: () => Date;
};

/** Protects the owner's phone if somebody floods the form. */
export const HOURLY_LIMIT = 20;

/**
 * "Sent" means the owner was notified. Storage only keeps a copy,
 * so its failure is reported and does not stop the message.
 */
export async function sendMessage(
  raw: MessageInput,
  { repository, notifier, reportError, now = () => new Date() }: Dependencies,
): Promise<SendMessageResult> {
  const { message, errors } = parseMessage(raw);
  if (Object.keys(errors).length > 0) return { status: "invalid", errors };

  const hourAgo = new Date(now().getTime() - 60 * 60 * 1000);
  try {
    if ((await repository.countSince(hourAgo)) >= HOURLY_LIMIT) return { status: "busy" };
    await repository.save(message);
  } catch (error) {
    reportError(error);
  }

  await notifier.notify(message);
  return { status: "sent" };
}
