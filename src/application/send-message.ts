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

/** Protects the database and the mail quota if somebody floods the form. */
export const HOURLY_LIMIT = 20;

export async function sendMessage(
  raw: MessageInput,
  { repository, notifier, reportError, now = () => new Date() }: Dependencies,
): Promise<SendMessageResult> {
  const { message, errors } = parseMessage(raw);
  if (Object.keys(errors).length > 0) return { status: "invalid", errors };

  const hourAgo = new Date(now().getTime() - 60 * 60 * 1000);
  if ((await repository.countSince(hourAgo)) >= HOURLY_LIMIT) return { status: "busy" };

  await repository.save(message);

  // The message is already stored, so a mail failure must not look like a lost message.
  try {
    await notifier.notify(message);
  } catch (error) {
    reportError(error);
  }
  return { status: "sent" };
}
