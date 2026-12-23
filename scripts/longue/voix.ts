/**
 * Voix de la vidéo longue (lot 13) : une synthèse ElevenLabs PAR SCÈNE (limite de longueur par requête), puis assemblage avec des
 * silences de respiration entre les scènes, normalisation unique (processVoice) et minutage mot à mot recalculé sur la ligne de temps
 * finale. Les mots affichés sont exactement ceux du récit (aucun résumé).
 *   NODE_USE_ENV_PROXY=1 ELEVENLABS_API_KEY=dummy npx tsx scripts/longue/voix.ts longue-dimanche [--refaire]
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { synthesize, resolveVoiceId, processVoice, type Alignment } from "../../src/voice/voice";
import { chaine } from "../../src/lib/config";

type Mot = { texte: string; debut: number; fin: number; scene: number };
const id = process.argv[2] ?? "longue-dimanche";
const refaire = process.argv.includes("--refaire");
const spec = JSON.parse(fs.readFileSync(path.resolve("histoires/recits", `${id}.json`), "utf8")) as {
  scenes: Array<{ texte: string; pause_avant?: number }>;
  voix?: Record<string, number>;
  queue?: number;
  decalage_mots?: number;
  ralentir?: number;
  prononciation?: Record<string, string>;
};
const outDir = path.resolve("histoires/sorties", id);
const brutDir = path.join(outDir, "voix-scenes");
fs.mkdirSync(brutDir, { recursive: true });

const pron = spec.prononciation ?? {};
const dit = (t: string) => Object.entries(pron).reduce((acc, [k, v]) => acc.replace(new RegExp(`\\b${k}\\b`, "g"), v), t);
const ff = (a: string[]) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a]);
const dureeFichier = (f: string) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString().trim());

/** Respiration avant chaque scène (s) : plus longue avant les révélations. */
const PAUSE_DEFAUT = 1.1;
const pauseAvant = (i: number) => spec.scenes[i].pause_avant ?? (i === 0 ? 1.4 : i === spec.scenes.length - 1 ? 1.9 : PAUSE_DEFAUT);

async function main() {
  const als: Alignment[] = [];
  const durees: number[] = [];
  for (let i = 0; i < spec.scenes.length; i++) {
    const mp3 = path.join(brutDir, `s${String(i).padStart(2, "0")}.mp3`);
    const js = path.join(brutDir, `s${String(i).padStart(2, "0")}.json`);
    if (refaire || !fs.existsSync(mp3) || !fs.existsSync(js)) {
      const al = await synthesize(dit(spec.scenes[i].texte), mp3, { voiceId: process.env.HISTOIRES_VOICE_ID || resolveVoiceId(), model: chaine().voix.modele, timestamps: true, reglages: spec.voix });
      if (!al) throw new Error(`Pas de minutage pour la scène ${i + 1}`);
      fs.writeFileSync(js, JSON.stringify(al));
      console.log(`scène ${i + 1}/${spec.scenes.length} synthétisée`);
    }
    als.push(JSON.parse(fs.readFileSync(js, "utf8")) as Alignment);
    durees.push(dureeFichier(mp3));
  }
  // ligne de temps : silence + scène, silence + scène…
  const liste: string[] = [];
  const mots: Mot[] = [];
  let t = 0;
  for (let i = 0; i < spec.scenes.length; i++) {
    const p = pauseAvant(i);
    const sil = path.join(brutDir, `sil${i}.wav`);
    ff(["-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", String(p), sil]);
    const wav = path.join(brutDir, `s${String(i).padStart(2, "0")}.wav`);
    ff(["-i", path.join(brutDir, `s${String(i).padStart(2, "0")}.mp3`), "-ar", "44100", "-ac", "1", wav]);
    liste.push(sil, wav);
    t += p;
    // mots de la scène depuis l'alignement caractère par caractère
    const al = als[i];
    let cur = "";
    let st = 0;
    al.characters.forEach((ch, k) => {
      if (/\s/.test(ch)) {
        if (cur) mots.push({ texte: cur, debut: t + st, fin: t + al.character_end_times_seconds[k - 1], scene: i });
        cur = "";
      } else {
        if (!cur) st = al.character_start_times_seconds[k];
        cur += ch;
      }
    });
    if (cur) mots.push({ texte: cur, debut: t + st, fin: t + al.character_end_times_seconds[al.characters.length - 1], scene: i });
    t += dureeFichier(wav);
  }
  const lst = path.join(brutDir, "liste.txt");
  fs.writeFileSync(lst, liste.map((f) => `file '${f}'`).join("\n"));
  const brut = path.join(outDir, "voix-brute.wav");
  ff(["-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", brut]);
  const traite = path.join(outDir, "voix.mp3");
  await processVoice(brut, traite);
  // ralentissement uniforme (documentaire posé) : hauteur conservée, tous les instants étirés d'autant
  const rl = spec.ralentir && spec.ralentir > 0 && spec.ralentir < 1 ? spec.ralentir : 1;
  if (rl !== 1) {
    const lent = path.join(outDir, "voix-lente.mp3");
    ff(["-i", traite, "-filter:a", `atempo=${rl}`, "-b:a", "128k", lent]);
    fs.renameSync(lent, traite);
    for (const w of mots) { w.debut /= rl; w.fin /= rl; }
    t /= rl;
  }

  const dec = spec.decalage_mots ?? -0.13;
  for (const w of mots) { w.debut = Math.max(0.02, w.debut + dec); w.fin = Math.max(w.debut + 0.05, w.fin + dec); }
  const originaux = spec.scenes.flatMap((sc) => sc.texte.split(/\s+/).filter(Boolean));
  // une prononciation peut dire un mot écrit en plusieurs mots (« McNeil » → « Mac Nil », « US Open » → « You Ess Opène ») : le premier mot écrit reprend les mots en plus
  const enPlus = Object.entries(spec.prononciation ?? {}).map(([k, v]) => ({ k, l: k.split(/\s+/).length, n: String(v).split(/\s+/).length - k.split(/\s+/).length })).filter((x) => x.n > 0);
  originaux.forEach((o, i) => { const x = enPlus.find((e) => o.includes(e.k.split(/\s+/)[0]) && originaux.slice(i, i + e.l).join(" ").includes(e.k)); if (x) { const m = mots.splice(i + 1, x.n); mots[i].fin = m[m.length - 1].fin; } });
  if (originaux.length !== mots.length) throw new Error(`Minutage : ${mots.length} mots reçus pour ${originaux.length} mots écrits`);
  mots.forEach((w, i) => (w.texte = originaux[i]));
  const scenes = spec.scenes.map((_, i) => {
    const m = mots.filter((w) => w.scene === i);
    return { debut: m[0].debut, fin: m[m.length - 1].fin };
  });
  scenes.forEach((s, i) => { s.fin = i < scenes.length - 1 ? scenes[i + 1].debut : s.fin + 0.5; });
  scenes[0].debut = 0;
  const duree = Math.max(...mots.map((m) => m.fin)) + (spec.queue ?? 4);
  const pub = path.resolve("video/public/histoires");
  fs.mkdirSync(pub, { recursive: true });
  fs.copyFileSync(traite, path.join(pub, `${id}.mp3`));
  fs.writeFileSync(path.join(outDir, "minutage.json"), JSON.stringify({ duree, mots, scenes, voix: `histoires/${id}.mp3` }, null, 2));
  console.log(`voix OK : ${mots.length} mots, narration ${Math.max(...mots.map((m) => m.fin)).toFixed(1)} s, total ${duree.toFixed(1)} s`);
  scenes.forEach((s, i) => console.log(`  scène ${i + 1}: ${s.debut.toFixed(1)} → ${s.fin.toFixed(1)} (${(s.fin - s.debut).toFixed(1)} s)`));
}
main().catch((e) => { console.error(e); process.exit(1); });
