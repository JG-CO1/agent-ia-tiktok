/**
 * Images fixes et rendu de l'essai « souple » (code figé dans un paquet léger).
 *   npx tsx scripts/mouvement/rendre.ts paquet <dossier>
 *   npx tsx scripts/mouvement/rendre.ts images <paquet> <dossier> <échelle> <T1,T2,…|fiche|cam:JSON> [t]     T = temps des corps (ou temps de la vidéo avec « t »)
 *   npx tsx scripts/mouvement/rendre.ts plage <paquet> <début> <fin> <fichier.mp4> [échelle]
 */
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
const [mode, a, b, c, d, e] = process.argv.slice(2), browserExecutable = process.env.REMOTION_BROWSER_EXECUTABLE || (process.env.CI ? null : "/usr/bin/google-chrome"), chromiumOptions = { gl: "swangle" as const }, commun = { browserExecutable, chromiumOptions, timeoutInMilliseconds: 120_000, logLevel: "error" as const }, ID = process.env.COMPO || "EssaiSouple";
async function main(): Promise<void> {
  if (mode === "paquet") { await bundle({ entryPoint: path.resolve("video/souple/index.tsx"), publicDir: path.resolve("video/public/mouvement"), outDir: path.resolve(a), rspack: true }); return; }
  const serveUrl = path.resolve(a), nav = await openBrowser("chrome", { browserExecutable, chromiumOptions });
  if (mode === "images") {
    const l = d.startsWith("cam:") ? [JSON.parse(d.slice(4))] : d === "fiche" ? [{ fiche: true }] : d.split(",").map((x) => ID === "Une" ? { s: process.env.SCENE, t: Number(x) } : ID === "DuelMinuit" || ID.startsWith("Episode") && ID !== "Episode1" ? { t: Number(x) } : ({ vue: e === "t" ? { t: Number(x) } : { T: Number(x) } }));
    for (const [i, inputProps] of l.entries()) { const composition = await selectComposition({ serveUrl, id: ID, inputProps, puppeteerInstance: nav, ...commun }), nom = d.startsWith("cam:") ? (e ?? "cam") : d === "fiche" ? "fiche" : `i-${Number(d.split(",")[i]).toFixed(2)}`; await renderStill({ composition, serveUrl, inputProps, output: path.join(b, `${nom}.jpg`), imageFormat: "jpeg", jpegQuality: 88, scale: Number(c), puppeteerInstance: nav, ...commun, logLevel: "error", onBrowserLog: (m) => { if (m.type === "error") console.log(m.text.slice(0, 600)); } }); }
  } else {
    const composition = await selectComposition({ serveUrl, id: ID, inputProps: {}, puppeteerInstance: nav, ...commun }), t0 = Date.now(); let vu = 0;
    await renderMedia({ composition, serveUrl, codec: "h264", crf: 16, muted: true, frameRange: [Number(b), Number(c)], outputLocation: d, scale: Number(e ?? 1), concurrency: 1, imageFormat: "jpeg", jpegQuality: 95, puppeteerInstance: nav, ...commun, x264Preset: "medium", onProgress: ({ renderedFrames }) => { if (renderedFrames >= vu + 60) { vu = renderedFrames; console.log(`${b} : ${renderedFrames} images, ${((Date.now() - t0) / 1000 / renderedFrames).toFixed(2)} s/image`); } } });
  }
  await nav.close({ silent: true });
}
main().catch((x) => { console.error(x); process.exit(1); });
