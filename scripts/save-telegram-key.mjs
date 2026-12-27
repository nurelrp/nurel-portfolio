// Takes the copied BotFather message from stdin and saves the bot key to .env.local. Never prints it.
import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";

const file = process.env.ENV_FILE || ".env.local";
const token = readFileSync(0, "utf8").match(/\d{6,}:[\w-]{30,}/)?.[0];
if (!token) {
  console.error("В скопированном нет ключа. Скопируй всё сообщение BotFather с ключом и запусти команду ещё раз.");
  process.exit(1);
}
if (!existsSync(file)) copyFileSync(".env.example", file);
const env = readFileSync(file, "utf8");
const line = `TELEGRAM_BOT_TOKEN=${token}`;
writeFileSync(file, /^TELEGRAM_BOT_TOKEN=.*$/m.test(env) ? env.replace(/^TELEGRAM_BOT_TOKEN=.*$/m, line) : `${env.trimEnd()}\n${line}\n`);
console.log("Ключ сохранён.");
