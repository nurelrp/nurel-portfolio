import { describe, expect, it, vi } from "vitest";
import { chatLink, parseMessage } from "../domain/message";
import { DEFAULT_DAILY_LIMIT, HOURLY_LIMIT, parseDailyLimit, sendMessage } from "./send-message";

const valid = { kind: "Сайт", name: " Айбек ", contact: "+996 700 000 000", text: "Нужен сайт для кофейни." };

function setup(recent = 0) {
  return {
    repository: { save: vi.fn(async () => {}), countSince: vi.fn(async (_date: Date) => recent) },
    notifier: { notify: vi.fn(async () => {}) },
    reportError: vi.fn(),
    now: () => new Date("2026-01-01T12:00:00Z"),
  };
}

describe("sendMessage", () => {
  it("stores the cleaned message, then notifies", async () => {
    const deps = setup();
    expect(await sendMessage(valid, deps)).toEqual({ status: "sent" });
    const clean = { ...valid, name: "Айбек" };
    expect(deps.repository.save).toHaveBeenCalledWith(clean);
    expect(deps.notifier.notify).toHaveBeenCalledWith(clean);
    expect(deps.repository.countSince).toHaveBeenCalledWith(new Date("2026-01-01T11:00:00Z"));
  });

  it("touches nothing when the form is invalid", async () => {
    const deps = setup();
    const result = await sendMessage({ kind: "", name: "", contact: "", text: "" }, deps);
    expect(result.status === "invalid" && Object.keys(result.errors)).toEqual(["name", "contact", "text"]);
    expect(deps.repository.save).not.toHaveBeenCalled();
    expect(deps.notifier.notify).not.toHaveBeenCalled();
  });

  it("stops at the hourly limit", async () => {
    const deps = setup(HOURLY_LIMIT);
    expect(await sendMessage(valid, deps)).toEqual({ status: "busy" });
    expect(deps.repository.save).not.toHaveBeenCalled();
    expect(deps.notifier.notify).not.toHaveBeenCalled();
  });

  it.each([[3, 2, "sent"], [3, 3, "busy"], [0, 0, "busy"]])("with a limit of %i a day and %i already sent answers %s", async (dailyLimit, today, status) => {
    const deps = setup();
    // All of today's messages came earlier than the last hour.
    deps.repository.countSince.mockImplementation(async (date) => (date.getTime() === Date.parse("2025-12-31T12:00:00Z") ? today : 0));
    expect((await sendMessage(valid, { ...deps, dailyLimit })).status).toBe(status);
    expect(deps.notifier.notify).toHaveBeenCalledTimes(status === "sent" ? 1 : 0);
  });

  it("still notifies when the storage is down", async () => {
    const deps = setup();
    deps.repository.countSince.mockRejectedValue(new Error("db"));
    expect(await sendMessage(valid, deps)).toEqual({ status: "sent" });
    expect(deps.notifier.notify).toHaveBeenCalledOnce();
    expect(deps.reportError).toHaveBeenCalledOnce();
  });

  it("fails when the owner was not notified", async () => {
    const deps = setup();
    deps.notifier.notify.mockRejectedValue(new Error("telegram"));
    await expect(sendMessage(valid, deps)).rejects.toThrow("telegram");
  });
});

it.each([["10", 10], [" 7 ", 7], ["0", 0], ["", DEFAULT_DAILY_LIMIT], [undefined, DEFAULT_DAILY_LIMIT], ["много", DEFAULT_DAILY_LIMIT], ["-5", DEFAULT_DAILY_LIMIT]])(
  "reads the daily limit %j as %i",
  (value, limit) => expect(parseDailyLimit(value)).toBe(limit),
);

it("puts the whole message into the chat link", () => {
  const { message } = parseMessage({ ...valid, text: "Сайт & форма?\nСрочно #1" });
  const url = new URL(chatLink("https://wa.me/996000000000", message));
  expect(url.pathname).toBe("/996000000000");
  expect(url.searchParams.get("text")).toContain("Имя: Айбек\nКонтакт: +996 700 000 000\n\nСайт & форма?\nСрочно #1");
});

describe("contact", () => {
  it.each(["0700 000 000", "+996700000000", "a@b.kg", "@nick_name"])("accepts %s", (contact) => {
    expect(parseMessage({ ...valid, contact }).errors.contact).toBeUndefined();
  });
  it.each(["", "12345", "@a", "позвоните", "a@b"])("rejects %j", (contact) => {
    expect(parseMessage({ ...valid, contact }).errors.contact).toBeDefined();
  });
  it("falls back to a known kind", () => {
    expect(parseMessage({ ...valid, kind: "<b>" }).message.kind).toBe("Другое");
  });
  it("keeps line breaks out of the name, which goes into the mail subject", () => {
    expect(parseMessage({ ...valid, name: "A\r\nBcc: x" }).message.name).toBe("A Bcc: x");
  });
});
