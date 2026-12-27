// Finds the chat with the bot's owner, saves its id to .env.local and sends a test message.
// Never prints the token. If several people wrote to the bot: npm run telegram -- <chat id>
import { readFileSync, writeFileSync } from "node:fs";
import { parseEnv } from "node:util";

const file = process.env.ENV_FILE || ".env.local";
const env = readFileSync(file, "utf8");
const token = parseEnv(env).TELEGRAM_BOT_TOKEN?.trim();
const stop = (text) => {
  console.error(text);
  process.exit(1);
};
if (!token) stop(`Впиши TELEGRAM_BOT_TOKEN в ${file} и сохрани файл.`);

const api = process.env.TELEGRAM_API_URL || "https://api.telegram.org";
async function call(method, body = {}) {
  const response = await fetch(`${api}/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  }).catch(() => stop("Telegram не отвечает. Проверь интернет."));
  const answer = await response.json().catch(() => ({}));
  if (!answer.ok) stop(`Telegram отказал (${response.status}). Проверь, что ключ бота вставлен целиком.`);
  return answer.result;
}

const bot = await call("getMe");
const chats = new Map();
for (const { message } of await call("getUpdates"))
  if (message?.chat.type === "private") chats.set(String(message.chat.id), message.chat.first_name);

if (chats.size === 0) stop(`Открой t.me/${bot.username}, нажми «Старт» и запусти команду ещё раз.`);
const id = process.argv[2] ?? (chats.size === 1 ? [...chats.keys()][0] : undefined);
if (!chats.has(id)) {
  for (const [chat, name] of chats) console.log(chat, name);
  stop("Боту писали несколько человек. Запусти: npm run telegram -- <номер чата>");
}

const line = `TELEGRAM_CHAT_ID=${id}`;
writeFileSync(file, /^TELEGRAM_CHAT_ID=.*$/m.test(env) ? env.replace(/^TELEGRAM_CHAT_ID=.*$/m, line) : `${env.trimEnd()}\n${line}\n`);
await call("sendMessage", { chat_id: id, text: "Готово! Сюда будут приходить заявки с портфолио." });
console.log(`Подключено: бот @${bot.username} пишет в чат с «${chats.get(id)}».`);
