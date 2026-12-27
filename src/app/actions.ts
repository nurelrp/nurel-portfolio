"use server";

import type { MessageInput } from "@/domain/message";
import { reportError, submitMessage } from "./composition";

/** True when the owner got the message. Anyone can call this address, so the input is not trusted. */
export async function deliverMessage(input: MessageInput): Promise<boolean> {
  const field = (name: keyof MessageInput) => {
    const value: unknown = input?.[name];
    return typeof value === "string" ? value : "";
  };
  try {
    const { status } = await submitMessage({
      kind: field("kind"),
      name: field("name"),
      contact: field("contact"),
      text: field("text"),
    });
    return status === "sent";
  } catch (error) {
    reportError(error);
    return false;
  }
}
