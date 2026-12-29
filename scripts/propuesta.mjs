// Publica una propuesta: npm run propuesta -- <archivo sin .json> [--solo-pdf | --quitar]
import { execFile } from "node:child_process";
import { randomInt } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";
import { createServer } from "vite";

const SITE = "https://francoaguirre.com.ar";
const run = promisify(execFile);
const [name, flag] = process.argv.slice(2);
const stop = (text) => { console.error(text); process.exit(1); };
if (!name) stop("Decime cuál: npm run propuesta -- <nombre>");
if (flag && !["--solo-pdf", "--quitar"].includes(flag)) stop(`No conozco la opción ${flag}`);

// The random ending is what keeps the link private, so a new file gets one the first time.
const LETTERS = "abcdefghjkmnpqrstuvwxyz23456789";
const PRIVATE = /-(?=[a-z]*\d)[a-z2-9]{14}$/;
const files = readdirSync("propuestas").filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
let id = files.find((f) => f === name || f.replace(PRIVATE, "") === name) ?? stop(`No está propuestas/${name}.json. Hay: ${files.join(", ")}`);
if (!/^[a-z0-9-]+$/.test(id)) stop("El nombre del archivo va en minúsculas, sin tildes ni espacios");
if (!PRIVATE.test(id)) {
  const code = () => Array.from({ length: 14 }, () => LETTERS[randomInt(LETTERS.length)]).join("");
  let next = "";
  while (!PRIVATE.test(next)) next = `${id}-${code()}`;
  renameSync(`propuestas/${id}.json`, `propuestas/${next}.json`);
  id = next;
}

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const online = process.env.BLOB_READ_WRITE_TOKEN;
const { del, list, put } = await import("@vercel/blob");

if (flag === "--quitar") {
  if (!online) stop("No hay almacenamiento conectado en .env.local");
  const { blobs } = await list({ prefix: `propuestas/${id}/` });
  if (blobs.length) await del(blobs.map((b) => b.url));
  console.log(`Quitada: el link dejó de funcionar (${blobs.length} archivos).`);
  process.exit();
}

const chrome = [process.env.CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find((p) => p && existsSync(p)) ?? stop("No encuentro Chrome para armar el PDF");
const vite = await createServer({ server: { port: 5199 }, logLevel: "error" });
await vite.listen();
const profiles = [];
try {
  const text = readFileSync(`propuestas/${id}.json`, "utf8");
  const proposal = JSON.parse(text);
  const { problems } = await vite.ssrLoadModule("/src/proposal/check.ts");
  const found = problems(proposal);
  if (found.length) throw new Error(`Hay que corregir:\n- ${found.join("\n- ")}`);

  // One PDF per combination of extras, so the download always matches what is ticked on the page.
  const sets = proposal.options.reduce((all, o) => [...all, ...all.map((s) => [...s, o.id])], [[]]).map((s) => s.join("-"));
  const folder = `propuestas/pdf/${id}`;
  rmSync(folder, { recursive: true, force: true });
  mkdirSync(folder, { recursive: true });
  const base = vite.resolvedUrls.local[0];
  const queue = [...sets];
  await Promise.all(Array.from({ length: 3 }, async () => {
    const profile = mkdtempSync(join(tmpdir(), "propuesta-"));
    profiles.push(profile);
    while (queue.length) {
      const set = queue.shift();
      const out = resolve(folder, `${set || "base"}.pdf`);
      await run(chrome, ["--headless=new", "--disable-gpu", "--no-first-run", `--user-data-dir=${profile}`, "--force-prefers-reduced-motion", "--no-pdf-header-footer", "--virtual-time-budget=10000", `--print-to-pdf=${out}`, `${base}propuesta/${id}${set && `?con=${set}`}`], { timeout: 60000 });
      if (!existsSync(out)) throw new Error(`No salió el PDF ${set || "base"}`);
    }
  }));
  console.log(`${sets.length} PDF en ${folder}`);

  if (flag === "--solo-pdf" || !online) {
    console.log(online ? "Sin publicar." : "Sin publicar: falta conectar el almacenamiento privado (.env.local).");
    console.log(`Para verla acá: npm run dev y /propuesta/${id}`);
  } else {
    const send = (path, body, contentType) => put(`propuestas/${id}/${path}`, body, { access: "private", contentType, allowOverwrite: true });
    await Promise.all(sets.map((s) => send(`${s || "base"}.pdf`, readFileSync(`${folder}/${s || "base"}.pdf`), "application/pdf")));
    await send("propuesta.json", text, "application/json");
    console.log(`Publicada: ${SITE}/propuesta/${id}`);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await vite.close();
  profiles.forEach((p) => rmSync(p, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }));
}
