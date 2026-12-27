"use client";

import { useActionState, useEffect, useRef } from "react";
import { MESSAGE_KINDS, MESSAGE_LIMITS, type MessageErrors, type MessageInput } from "@/domain/message";

export type ContactFormState =
  | { status: "idle" | "sent" }
  | { status: "invalid"; errors: MessageErrors; values: MessageInput }
  | { status: "busy" | "failed"; values: MessageInput };

type Action = (previous: ContactFormState, form: FormData) => Promise<ContactFormState>;

const PROBLEMS = {
  busy: "Сейчас слишком много заявок. Попробуйте через час или напишите в WhatsApp.",
  failed: "Заявка не отправилась. Попробуйте ещё раз или напишите в WhatsApp.",
};

export function ContactForm({ action }: { action: Action }) {
  const [state, submit, pending] = useActionState(action, { status: "idle" });
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (state.status === "sent") done.current?.focus();
    if (state.status === "invalid")
      form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);

  if (state.status === "sent")
    return (
      <p className="done" ref={done} tabIndex={-1} role="status">
        Спасибо, заявка у меня. Отвечу по контакту, который вы оставили.
      </p>
    );

  const values = "values" in state ? state.values : undefined;
  const errors: MessageErrors = state.status === "invalid" ? state.errors : {};
  const describe = (name: keyof MessageErrors) => ({
    id: name,
    name,
    required: true,
    maxLength: MESSAGE_LIMITS[name],
    defaultValue: values?.[name],
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });
  const problem = (name: keyof MessageErrors) =>
    errors[name] && <p className="error" id={`${name}-error`}>{errors[name]}</p>;

  return (
    <form className="form" action={submit} ref={form} noValidate>
      <fieldset className="kinds" key={values?.kind}>
        <legend>Что нужно сделать</legend>
        {MESSAGE_KINDS.map((kind) => (
          <label key={kind}>
            <input type="radio" name="kind" value={kind} defaultChecked={kind === (values?.kind ?? MESSAGE_KINDS[0])} />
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
      {(state.status === "busy" || state.status === "failed") && (
        <p className="error" role="alert">{PROBLEMS[state.status]}</p>
      )}
      <button className="btn" disabled={pending}>
        {pending ? "Отправляю…" : "Отправить"}
      </button>
    </form>
  );
}
