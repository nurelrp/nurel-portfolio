import "server-only";
import type { MessageRepository } from "@/application/ports";

let sentAt: number[] = [];

/** Used until Supabase is connected: remembers only the times, for the hourly limit. */
export const memoryMessageRepository = (): MessageRepository => ({
  async save() {
    sentAt.push(Date.now());
  },
  async countSince(date) {
    sentAt = sentAt.filter((time) => time >= date.getTime());
    return sentAt.length;
  },
});
