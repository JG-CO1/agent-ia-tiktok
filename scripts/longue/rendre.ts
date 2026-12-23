/**
 * Rendu de la vidéo longue par SEGMENTS (un par scène), un seul rendu à la fois (concurrence 1 : sinon images corrompues en rendu logiciel),
 * reprise possible (un segment déjà rendu est conservé) : à lancer sous flock.
 *   flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/longue/rendre.ts longue-dimanche [--scene N[,M]] [--refaire]
 *   Rendu complet conseillé : scripts/rendu-longue.sh <id> (code figé, un seul paquet, deux tranches en même temps). Il utilise ici :
 *   --tranches N : n'affiche que la liste « début fin fichier » des tranches de N images qui manquent ; --plage a,b,fichier : ne rend que cette tranche.
 * Sortie : histoires/sorties/<id>/seg/seg-NN.mp4 (H.264 crf 17, sans audio, 1920×1080, 30 i/s) — l'assemblage et le mixage sont faits par assembler.ts.
 */
import fs from "node:fs";
import path from "node:path";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { empaqueter } from "../paquet";

const id = process.argv[2] ?? "longue-dimanche";
// deux fils et 25 images d'avance par encodeur : 250 Mo de moins par tranche (la mémoire décide du nombre de tranches simultanées), même crf
const leger = ({ args }: { args: string[] }) => (args.includes("libx264") ? [...args.slice(0, -1), "-threads", "2", "-rc-lookahead", "25", args[args.length - 1]] : args);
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
  // RENDER_PAQUET : paquet Webpack partagé par toutes les tranches (fait une seule fois), comme dans scripts/histoire.ts
  const paquet = process.env.RENDER_PAQUET ? path.resolve(process.env.RENDER_PAQUET) : null;
  const serveUrl = paquet && fs.existsSync(path.join(paquet, "index.html")) ? paquet
    : await empaqueter(spec.mise_en_scene, paquet);
  const composition = await selectComposition({ serveUrl, id: "Longue", inputProps: props, browserExecutable, chromiumOptions, timeoutInMilliseconds: 120_000 });
  const total = composition.durationInFrames;
  const debuts = minutage.scenes.map((s, i) => (i === 0 ? 0 : Math.round(s.debut * composition.fps)));
  const iT = process.argv.indexOf("--tranches"), iP = process.argv.indexOf("--plage");
  if (iT >= 0) { // une ligne par tranche manquante, rangée par segment : seg/tr/seg-NN-AAAAAA.mp4
    const pas = Number(process.argv[iT + 1]), dir = path.join(segDir, "tr");
    fs.mkdirSync(dir, { recursive: true });
    const lignes: string[] = [], attendu: string[] = [];
    debuts.forEach((d, i) => {
      const f = (i + 1 < debuts.length ? debuts[i + 1] : total) - 1;
      for (let a = d; a <= f; a += pas) {
        const b = f - (a + pas - 1) < pas / 3 ? f : a + pas - 1, out = path.join(dir, `seg-${String(i).padStart(2, "0")}-${String(a).padStart(6, "0")}.mp4`);
        attendu.push(`${i} ${out} ${b - a + 1}`);
        if (!(fs.existsSync(out) && fs.statSync(out).size > 10000)) lignes.push(`${a},${b},${out}`);
        if (b === f) break;
      }
    });
    fs.writeFileSync(path.join(dir, "attendu.txt"), attendu.join("\n") + "\n");
    fs.writeFileSync(path.join(dir, "manquantes.txt"), lignes.join("\n") + (lignes.length ? "\n" : ""));
    console.log(`${attendu.length} tranches, ${lignes.length} à rendre`);
    return;
  }
  if (iP >= 0) {
    const [a, b, out] = process.argv[iP + 1].split(","), t0 = Date.now();
    await renderMedia({ composition, serveUrl, codec: "h264", outputLocation: out, inputProps: props, browserExecutable, chromiumOptions, timeoutInMilliseconds: 120_000, crf: 17, pixelFormat: "yuv420p", concurrency: 1, frameRange: [Number(a), Number(b)], muted: true, ffmpegOverride: leger });
    console.log(`tranche ${a}→${b} rendue en ${((Date.now() - t0) / 1000).toFixed(0)} s (${new Date().toISOString().slice(11, 19)})`);
    return;
  }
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
      composition, serveUrl, codec: "h264", outputLocation: out, inputProps: props, browserExecutable, chromiumOptions, timeoutInMilliseconds: 120_000, crf: 17, pixelFormat: "yuv420p", concurrency: 1,
      frameRange: [a, b], muted: true,
      onProgress: ({ renderedFrames }) => { const p = Math.floor((100 * renderedFrames) / (b - a + 1) / 25); if (p !== dernier) { dernier = p; console.log(`  segment ${i}: ${renderedFrames}/${b - a + 1}`); } },
    });
    console.log(`segment ${i} (${a}→${b}, ${((b - a + 1) / composition.fps).toFixed(1)} s) rendu en ${((Date.now() - t0) / 1000).toFixed(0)} s -> ${out}`);
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
