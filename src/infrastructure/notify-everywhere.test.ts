import { expect, it, vi } from "vitest";
import type { Message } from "../domain/message";
import { notifyEverywhere } from "./notify-everywhere";

const message: Message = { kind: "Игра", name: "Айбек", contact: "@aibek", text: "Нужна игра" };
const works = () => ({ notify: vi.fn(async () => {}) });
const breaks = () => ({ notify: vi.fn(async () => { throw new Error("down"); }) });

it("delivers when one of the channels is down", async () => {
  const report = vi.fn();
  const good = works();
  await notifyEverywhere([breaks(), good], report).notify(message);
  expect(good.notify).toHaveBeenCalledWith(message);
  expect(report).toHaveBeenCalledOnce();
});

it("fails when nothing was delivered", async () => {
  await expect(notifyEverywhere([breaks()], vi.fn()).notify(message)).rejects.toThrow();
  await expect(notifyEverywhere([], vi.fn()).notify(message)).rejects.toThrow();
});
