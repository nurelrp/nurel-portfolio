"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  chatLink,
  MESSAGE_KINDS,
  MESSAGE_LIMITS,
  parseMessage,
  type MessageErrors,
  type MessageInput,
} from "@/domain/message";

type Props = { chatUrl: string; deliver: (input: MessageInput) => Promise<boolean> };

export function ContactForm({ chatUrl, deliver }: Props) {
  const [errors, setErrors] = useState<MessageErrors>({});
  const [sending, setSending] = useState(false);
  // null until sent; then an empty string, or a chat link when the site could not deliver.
  const [link, setLink] = useState<string | null>(null);
  // State updates too late to stop the second click of a double click.
  const busy = useRef(false);
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (link !== null) done.current?.focus();
  }, [link]);
  useEffect(() => {
    form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [errors]);

  // "Заказать" on a service card also chooses the kind of work in the form.
  useEffect(() => {
    const choose = ({ target }: MouseEvent) => {
      const kind = target instanceof Element && target.closest<HTMLElement>("a[data-kind]")?.dataset.kind;
      const option = kind && form.current?.querySelector<HTMLInputElement>(`input[name=kind][value="${kind}"]`);
      if (option) option.checked = true;
    };
    document.addEventListener("click", choose);
    return () => document.removeEventListener("click", choose);
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const data = new FormData(event.currentTarget);
    const field = (name: string) => String(data.get(name) ?? "");
    // People do not see this field, only bots fill it in.
    if (field("website")) return;

    const { message, errors } = parseMessage({
      kind: field("kind"),
      name: field("name"),
      contact: field("contact"),
      text: field("text"),
    });
    setErrors(errors);
    if (Object.keys(errors).length > 0) return;

    busy.current = true;
    setSending(true);
    const delivered = await deliver(message).catch(() => false);
    busy.current = false;
    setSending(false);
    setLink(delivered ? "" : chatLink(chatUrl, message));
  }

  if (link !== null)
    return (
      <div className="done" ref={done} tabIndex={-1} role="status">
        {link ? (
          <>
            <p>Остался один шаг: отправьте заявку в WhatsApp. Текст уже готов.</p>
            <p>
              <a className="btn" href={link} target="_blank" rel="noopener">Открыть WhatsApp</a>
            </p>
          </>
        ) : (
          <p>Спасибо, заявка у меня. Отвечу по контакту, который вы оставили.</p>
        )}
      </div>
    );

  const describe = (name: keyof MessageErrors) => ({
    id: name,
    name,
    required: true,
    maxLength: MESSAGE_LIMITS[name],
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });
  const problem = (name: keyof MessageErrors) =>
    errors[name] && <p className="error" id={`${name}-error`}>{errors[name]}</p>;

  return (
    <form className="form" onSubmit={submit} ref={form} noValidate>
      <fieldset className="kinds">
        <legend>Что нужно сделать</legend>
        {MESSAGE_KINDS.map((kind, index) => (
          <label key={kind}>
            <input type="radio" name="kind" value={kind} defaultChecked={index === 0} />
            <span>{kind}</span>
          </label>
        ))}
      </fieldset>
      <div className="field">
        <label htmlFor="name">Ваше имя</label>
        <input {...describe("name")} autoComplete="name" />
        {problem("name")}
      </div>
      <div className="field">
        <label htmlFor="contact">Телефон, почта или ник с @</label>
        <input {...describe("contact")} autoCapitalize="none" />
        {problem("contact")}
      </div>
      <div className="field">
        <label htmlFor="text">Задача</label>
        <textarea {...describe("text")} rows={4} />
        {problem("text")}
      </div>
      <div className="trap" aria-hidden="true">
        <label htmlFor="website">Не заполняйте</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <button className="btn" aria-disabled={sending}>{sending ? "Отправляю…" : "Отправить"}</button>
    </form>
  );
}
