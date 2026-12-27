import "server-only";
import { Resend } from "resend";
import type { MessageNotifier } from "@/application/ports";
import { isEmail } from "@/domain/message";
import { requireEnv } from "./env";

export function resendNotifier(): MessageNotifier {
  return {
    async notify({ kind, name, contact, text }) {
      const { error } = await new Resend(requireEnv("RESEND_API_KEY")).emails.send({
        from: process.env.CONTACT_FROM || "Портфолио <onboarding@resend.dev>",
        to: requireEnv("CONTACT_TO"),
        subject: `Заявка (${kind}): ${name}`,
        text: `Что нужно: ${kind}\nИмя: ${name}\nКонтакт: ${contact}\n\n${text}`,
        ...(isEmail(contact) && { replyTo: contact }),
      });
      if (error) throw new Error(`Resend failed: ${error.name}`);
    },
  };
}
