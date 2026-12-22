/**
 * Rendu de la vidéo longue par SEGMENTS (un par scène), un seul rendu à la fois (concurrence 1 : sinon images corrompues en rendu logiciel),
 * reprise possible (un segment déjà rendu est conservé) : à lancer sous flock.
 *   flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/longue/rendre.ts longue-dimanche [--scene N[,M]] [--refaire]
 * Sortie : histoires/sorties/<id>/seg/seg-NN.mp4 (H.264 crf 17, sans audio, 1920×1080, 30 i/s) — l'assemblage et le mixage sont faits par assembler.ts.
 */
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const id = process.argv[2] ?? "longue-dimanche";
const refaire = process.argv.includes("--refaire");
const iScene = process.argv.indexOf("--scene");
const choisies = iScene >= 0 ? process.argv[iScene + 1].split(",").map(Number) : null;
const spec = JSON.parse(fs.readFileSync(path.resolve("histoires/recits", `${id}.json`), "utf8"));
const outDir = path.resolve("histoires/sorties", id);
const minutage = JSON.parse(fs.readFileSync(path.join(outDir, "minutage.json"), "utf8")) as { duree: number; scenes: Array<{ debut: number }> };
const segDir = path.join(outDir, "seg");
fs.mkdirSync(segDir, { recursive: true });

async function main() {
  const browserExecutable = process.env.REMOTION_BROWSER_EXECUTABLE || (process.env.CI ? null : "/usr/bin/google-chrome");
  const chromiumOptions = { gl: "swangle" as const };
  const props = { spec, minutage: { ...minutage, voix: null } }; // pas d'audio dans le rendu vidéo (mixé après)
  const serveUrl = await bundle({ entryPoint: path.resolve("video/index.ts"), publicDir: path.resolve("video/public"), symlinkPublicDir: true });
  const composition = await selectComposition({ serveUrl, id: "Longue", inputProps: props, browserExecutable, chromiumOptions });
  const total = composition.durationInFrames;
  const debuts = minutage.scenes.map((s, i) => (i === 0 ? 0 : Math.round(s.debut * composition.fps)));
  console.log(`composition ${composition.width}×${composition.height}, ${total} images (${(total / composition.fps).toFixed(1)} s), ${debuts.length} segments`);
  for (let i = 0; i < debuts.length; i++) {
    if (choisies && !choisies.includes(i)) continue;
    const a = debuts[i];
    const b = (i + 1 < debuts.length ? debuts[i + 1] : total) - 1;
    const out = path.join(segDir, `seg-${String(i).padStart(2, "0")}.mp4`);
    if (!refaire && fs.existsSync(out) && fs.statSync(out).size > 10000) { console.log(`segment ${i}: déjà rendu`); continue; }
    const t0 = Date.now();
    let dernier = -1;
    await renderMedia({
      composition, serveUrl, codec: "h264", outputLocation: out, inputProps: props, browserExecutable, chromiumOptions, crf: 17, pixelFormat: "yuv420p", concurrency: 1,
      frameRange: [a, b], muted: true,
      onProgress: ({ renderedFrames }) => { const p = Math.floor((100 * renderedFrames) / (b - a + 1) / 25); if (p !== dernier) { dernier = p; console.log(`  segment ${i}: ${renderedFrames}/${b - a + 1}`); } },
    });
    console.log(`segment ${i} (${a}→${b}, ${((b - a + 1) / composition.fps).toFixed(1)} s) rendu en ${((Date.now() - t0) / 1000).toFixed(0)} s -> ${out}`);
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
