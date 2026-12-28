// Makes public/cv.pdf from the print look of the site: npm run build, npm run cv.
// Set SITE to the public address when the domain changes: links in the PDF lead there.
import { execFile, spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";

const SITE = process.env.SITE ?? "https://nurel-portfolio.vercel.app";
const CHROME = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const NEXT = "http://127.0.0.1:3217";

const next = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "3217"], { stdio: "ignore" });
const profile = mkdtempSync(join(tmpdir(), "cv-"));

// Chrome sees the page without scripts, and links to projects lead to the public site.
const proxy = createServer(async (request, response) => {
  try {
    const answer = await fetch(NEXT + request.url);
    const type = answer.headers.get("content-type") ?? "";
    let body = Buffer.from(await answer.arrayBuffer());
    if (type.includes("text/html"))
      body = body.toString().replace(/<script\b[\s\S]*?<\/script>/g, "").replaceAll('href="/projects/', `href="${SITE}/projects/`);
    response.writeHead(answer.status, { "content-type": type }).end(body);
  } catch {
    response.writeHead(502).end();
  }
});

try {
  let ready = false;
  for (let i = 0; i < 40 && !ready; i++) {
    ready = await fetch(NEXT).then(({ ok }) => ok, () => false);
    if (!ready) await new Promise((done) => setTimeout(done, 250));
  }
  if (!ready) throw new Error("The site did not start. Run npm run build first.");
  await new Promise((done) => proxy.listen(0, "127.0.0.1", done));
  await promisify(execFile)(CHROME, [
    "--headless",
    "--disable-gpu",
    `--user-data-dir=${profile}`,
    "--no-pdf-header-footer",
    `--print-to-pdf=${resolve("public/cv.pdf")}`,
    `http://127.0.0.1:${proxy.address().port}/`,
  ], { timeout: 40_000 });
  console.log("public/cv.pdf is ready");
} finally {
  next.kill();
  proxy.close();
  proxy.closeAllConnections();
  try {
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  } catch {} // Chrome may still hold its temporary folder
}
