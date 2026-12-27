// npm run limit 10: how many requests a day the site sends to the owner. Changes one line of .env.local and prints nothing else from it.
import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";

const file = process.env.ENV_FILE || ".env.local";
const value = process.argv[2] ?? "";
if (!/^\d{1,4}$/.test(value)) {
  console.error("Напиши число от 0 до 9999, например: npm run limit 10");
  process.exit(1);
}
if (!existsSync(file)) copyFileSync(".env.example", file);
const env = readFileSync(file, "utf8");
const line = `MESSAGES_PER_DAY=${Number(value)}`;
writeFileSync(file, /^MESSAGES_PER_DAY=.*$/m.test(env) ? env.replace(/^MESSAGES_PER_DAY=.*$/m, line) : `${env.trimEnd()}\n\n# Сколько заявок в сутки сайт присылает тебе\n${line}\n`);
console.log(`Готово: не больше ${Number(value)} заявок в сутки. Перезапусти сайт, чтобы число заработало.`);
