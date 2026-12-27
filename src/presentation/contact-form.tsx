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

type Props = { chatUrl: string; saveCopy: (input: MessageInput) => Promise<void> };

export function ContactForm({ chatUrl, saveCopy }: Props) {
  const [errors, setErrors] = useState<MessageErrors>({});
  const [link, setLink] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (link) done.current?.focus();
  }, [link]);
  useEffect(() => {
    form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [errors]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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

    // Opened right in the click: browsers block windows that appear later.
    const url = chatLink(chatUrl, message);
    window.open(url, "_blank", "noopener");
    setLink(url);
    saveCopy(message).catch(() => {});
  }

  if (link)
    return (
      <div className="done" ref={done} tabIndex={-1} role="status">
        <p>Остался один шаг: нажмите «Отправить» в WhatsApp, и заявка придёт мне.</p>
        <p>
          Не открылся? <a href={link} target="_blank" rel="noopener">Открыть WhatsApp</a>
        </p>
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
      <button className="btn">Отправить в WhatsApp</button>
      <p className="hint">Откроется WhatsApp с готовым текстом.</p>
    </form>
  );
}
