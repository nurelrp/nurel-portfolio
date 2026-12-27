"use server";

import type { MessageInput } from "@/domain/message";
import { keepCopy, reportError } from "./composition";

/** Anyone can call this address directly, so nothing in the input is trusted. */
export async function saveMessage(input: MessageInput): Promise<void> {
  const field = (name: keyof MessageInput) => {
    const value: unknown = input?.[name];
    return typeof value === "string" ? value : "";
  };
  try {
    await keepCopy({ kind: field("kind"), name: field("name"), contact: field("contact"), text: field("text") });
  } catch (error) {
    reportError(error);
  }
}
