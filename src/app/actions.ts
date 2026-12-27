"use server";

import type { MessageInput } from "@/domain/message";
import type { ContactFormState } from "@/presentation/contact-form";
import { reportError, submitMessage } from "./composition";

export async function sendContactForm(
  _previous: ContactFormState,
  form: FormData,
): Promise<ContactFormState> {
  const field = (name: string) => {
    const value = form.get(name);
    return typeof value === "string" ? value : "";
  };
  // People do not see this field, only bots fill it in.
  if (field("website")) return { status: "sent" };

  const values: MessageInput = {
    kind: field("kind"),
    name: field("name"),
    contact: field("contact"),
    text: field("text"),
  };
  try {
    const result = await submitMessage(values);
    return result.status === "sent" ? result : { ...result, values };
  } catch (error) {
    reportError(error);
    return { status: "failed", values };
  }
}
