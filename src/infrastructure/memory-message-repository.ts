import "server-only";
import type { MessageRepository } from "@/application/ports";

const DAY = 24 * 60 * 60 * 1000;
let sentAt: number[] = [];

/** Used until Supabase is connected: remembers only the times, for the limits. */
export const memoryMessageRepository = (): MessageRepository => ({
  async save() {
    sentAt.push(Date.now());
  },
  async countSince(date) {
    sentAt = sentAt.filter((time) => time >= Date.now() - DAY);
    return sentAt.filter((time) => time >= date.getTime()).length;
  },
});
