export const MESSAGE_KINDS = ["Сайт", "Приложение", "Игра", "Другое"] as const;
export type MessageKind = (typeof MESSAGE_KINDS)[number];

/** What the visitor typed, before any checks. */
export type MessageInput = { kind: string; name: string; contact: string; text: string };
export type Message = Omit<MessageInput, "kind"> & { kind: MessageKind };
export type MessageErrors = Partial<Record<Exclude<keyof Message, "kind">, string>>;

export const MESSAGE_LIMITS = { name: 80, contact: 120, text: 2000 } as const;

const EMAIL = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/;

export const isEmail = (value: string) => EMAIL.test(value);

const isPhone = (value: string) =>
  /^[+\d\s()-]+$/.test(value) && value.replace(/\D/g, "").length >= 9;

const isNickname = (value: string) => /^@[\w.]{3,}$/.test(value);

export const messageText = ({ kind, name, contact, text }: Message) =>
  `Что нужно: ${kind}\nИмя: ${name}\nКонтакт: ${contact}\n\n${text}`;

/** A chat with the message already typed in: the visitor only has to press Send. */
export const chatLink = (chatUrl: string, message: Message) =>
  `${chatUrl}?text=${encodeURIComponent(`Здравствуйте! Пишу с сайта.\n\n${messageText(message)}`)}`;

/** Cleans what the visitor typed and says what has to be fixed. */
export function parseMessage(raw: MessageInput): { message: Message; errors: MessageErrors } {
  const oneLine = (value: string) => value.replace(/\s+/g, " ").trim();
  const message: Message = {
    kind: MESSAGE_KINDS.find((kind) => kind === raw.kind) ?? "Другое",
    name: oneLine(raw.name),
    contact: oneLine(raw.contact),
    text: raw.text.trim(),
  };
  const errors: MessageErrors = {};

  if (message.name.length < 2) errors.name = "Напишите, как вас зовут.";
  else if (message.name.length > MESSAGE_LIMITS.name) errors.name = "Имя слишком длинное.";

  if (message.contact.length > MESSAGE_LIMITS.contact) errors.contact = "Контакт слишком длинный.";
  else if (!isEmail(message.contact) && !isPhone(message.contact) && !isNickname(message.contact))
    errors.contact = "Укажите телефон, почту или ник с @.";

  if (message.text.length < 10) errors.text = "Опишите задачу хотя бы одним предложением.";
  else if (message.text.length > MESSAGE_LIMITS.text)
    errors.text = `Сократите текст до ${MESSAGE_LIMITS.text} знаков.`;

  return { message, errors };
}
