// Waits until the bot key is copied and Start is pressed, then connects the bot. Never prints the key.
import { execFileSync, spawnSync } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";

const clipboard = () =>
  process.env.CLIPBOARD_TEXT ??
  execFileSync("powershell", ["-NoProfile", "-Command", "Get-Clipboard -Raw"], { encoding: "utf8" });
const run = (script, input) => spawnSync(process.execPath, [`scripts/${script}`], { input, encoding: "utf8" });

let shown = "";
const say = (text) => {
  if (text !== shown) console.log(`\n${text}`);
  shown = text;
};

let hasKey = false;
say("Жду ключ. Открой Telegram, чат с BotFather, и нажми на ключ: он скопируется сам. Это окно не закрывай.");
for (;;) {
  if (run("save-telegram-key.mjs", clipboard()).status === 0) hasKey = true;
  if (hasKey) {
    const { status, stdout, stderr } = run("connect-telegram.mjs");
    say((stdout + stderr).trim());
    if (status === 0) break;
  }
  await sleep(2000);
}
say("Всё готово. Это окно можно закрыть.");
