import "server-only";
import { Resend } from "resend";
import type { MessageNotifier } from "@/application/ports";
import { isEmail, messageText } from "@/domain/message";
import { requireEnv } from "./env";

export function resendNotifier(): MessageNotifier {
  return {
    async notify(message) {
      const { kind, name, contact } = message;
      const { error } = await new Resend(requireEnv("RESEND_API_KEY")).emails.send({
        from: process.env.CONTACT_FROM || "Портфолио <onboarding@resend.dev>",
        to: requireEnv("CONTACT_TO"),
        subject: `Заявка (${kind}): ${name}`,
        text: messageText(message),
        ...(isEmail(contact) && { replyTo: contact }),
      });
      if (error) throw new Error(`Resend failed: ${error.name}`);
    },
  };
}
