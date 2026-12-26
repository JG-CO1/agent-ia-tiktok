/**
 * Retouche d'une vidéo longue déjà rendue : ne recalcule que les plages d'images qui changent (un seul navigateur pour toutes), mêmes réglages d'image que rendre.ts.
 *   RENDER_PAQUET=<paquet> npx tsx scripts/longue/plages.ts <id> <dossier> "a-b c-d …"      → <dossier>/AAAAAA-BBBBBB.mp4 (reprise possible)
 * Remise en place : scripts/longue/remettre.py <id> <dossier>. Mode d'emploi : scripts/longue/retoucher.sh.
 */
import fs from "node:fs";
import path from "node:path";
import { openBrowser, renderMedia, selectComposition } from "@remotion/renderer";
import { empaqueter } from "../paquet";

const [id, dossier, plages] = process.argv.slice(2);
const spec = JSON.parse(fs.readFileSync(path.resolve("histoires/recits", `${id}.json`), "utf8"));
const minutage = JSON.parse(fs.readFileSync(path.resolve("histoires/sorties", id, "minutage.json"), "utf8"));
async function main() {
  const browserExecutable = process.env.REMOTION_BROWSER_EXECUTABLE || (process.env.CI ? null : "/usr/bin/google-chrome"), chromiumOptions = { gl: "swangle" as const };
  const inputProps = { spec, minutage: { ...minutage, voix: null } }, paquet = path.resolve(process.env.RENDER_PAQUET ?? "");
  const serveUrl = fs.existsSync(path.join(paquet, "index.html")) ? paquet : await empaqueter(spec.mise_en_scene, paquet);
  if (!plages) return; // seulement le paquet
  const nav = await openBrowser("chrome", { browserExecutable, chromiumOptions });
  const composition = await selectComposition({ serveUrl, id: "Longue", inputProps, puppeteerInstance: nav, timeoutInMilliseconds: 120_000 });
  for (const q of plages.split(/\s+/).filter(Boolean)) {
    const [a, b] = q.split("-").map(Number), nom = [a, b].map((x) => String(x).padStart(6, "0")).join("-"), out = path.join(dossier, `${nom}.mp4`), t0 = Date.now();
    if (fs.existsSync(out)) continue;
    await renderMedia({ composition, serveUrl, codec: "h264", outputLocation: out + ".tmp.mp4", inputProps, puppeteerInstance: nav, timeoutInMilliseconds: 120_000, crf: 10, pixelFormat: "yuv420p", concurrency: 1, frameRange: [a, b], muted: true });
    fs.renameSync(out + ".tmp.mp4", out); console.log(`${nom} : ${b - a + 1} images en ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  await nav.close({ silent: true });
}
main().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
