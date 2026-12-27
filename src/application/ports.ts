import type { Message } from "../domain/message";

export interface MessageRepository {
  save(message: Message): Promise<void>;
  countSince(date: Date): Promise<number>;
}

export interface MessageNotifier {
  notify(message: Message): Promise<void>;
}
