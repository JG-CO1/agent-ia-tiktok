/** Planche de Rinto : npx tsx scripts/rinto/images.ts <dossier> face,profil,action [page|lieux] [échelle] */
import { build } from "esbuild"; import fs from "node:fs"; import path from "node:path"; import { createRequire } from "node:module";
const rac = process.cwd(), [sortie, noms, entree = "page", ech = "2"] = process.argv.slice(2);
const main = async () => { const o = await build({ entryPoints: [path.join(rac, `video/rinto/${entree}.ts`)], bundle: true, write: false, format: "iife", target: "chrome120" });
  let pw: typeof import("playwright"); try { pw = createRequire(path.join(rac, "package.json"))("playwright"); } catch { pw = createRequire("/opt/node-tools/x.js")("playwright"); }
  const nav = await pw.chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--disable-gpu-watchdog"] }), page = await nav.newPage(); page.on("console", (m) => { if (m.type() === "error" || /ERROR/.test(m.text())) console.error(m.text().slice(0, 1500)); }); page.on("pageerror", (e) => console.error("PAGE", e.message, (e.stack ?? "").slice(0, 500)));
  await page.setContent("<body></body>"); await page.addScriptTag({ content: o.outputFiles[0].text });
  console.log(await page.evaluate((k) => (window.demarrer as (e: number) => Promise<string>)(k), Number(ech))); fs.mkdirSync(sortie, { recursive: true }); for (const n of noms.split(",")) { const t = Date.now(), d = await page.evaluate((k) => window.scene(k), n); fs.writeFileSync(path.join(sortie, `${n}.jpg`), Buffer.from(d, "base64")); console.log(n, ((Date.now() - t) / 1000).toFixed(1), "s"); } await nav.close(); };
void main().catch((e) => { console.error(e); process.exit(1); });
