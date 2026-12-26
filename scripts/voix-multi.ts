/**
 * Voix MULTI-PERSONNAGES (sketch humoristique) : une réplique = un appel ElevenLabs avec la voix du personnage
 * (récit : `voix_multi: true`, `voix_persos: { perso: { voice_id, hauteur?, vitesse?, stabilite?, style? } }`,
 * `scenes[].repliques: [{ qui, texte, pause_avant }]`). Les répliques sont posées bout à bout avec des silences
 * (pause_avant, en s) qui laissent la place aux gags visuels ; le minutage mot à mot vient de l'alignement de chaque réplique.
 * Retourne mots/scènes/répliques calés sur la piste finale (voix.mp3 : normalisée à -16 LUFS, sans décalage temporel).
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { synthesize } from "../src/voice/voice";
import { chaine } from "../src/lib/config";

/** `dit` : ce que la voix prononce (mêmes jetons que `texte`, ex. « Faïve-Èm » pour « FiveM ») ; `fond` : voix superposée à la réplique précédente (chœur), sans sous-titre ni mot minuté. */
/** `gain` (dB) : la même prise, plus bas ou plus fort. */
export type Replique = { qui: string; texte: string; dit?: string; pause_avant?: number; fond?: boolean; gain?: number };
export type PersoVoix = { voice_id: string; hauteur?: number; vitesse?: number; stabilite?: number; style?: number; similarite?: number; /** la même phrase redite = la MÊME prise, jamais regénérée */ meme_prise?: boolean };
type SceneM = { texte: string; repliques?: Replique[] };
export type SortieMulti = {
  mots: Array<{ texte: string; debut: number; fin: number; scene: number }>;
  scenes: Array<{ debut: number; fin: number }>;
  repliques: Array<{ qui: string; scene: number; debut: number; fin: number; mot0: number; mot1: number }>;
  fin: number;
  mp3: string;
};

const ff = (args: string[]) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: ["ignore", "inherit", "inherit"] });
const duree = (f: string) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());

export async function voixMulti(spec: { scenes: SceneM[]; voix_persos: Record<string, PersoVoix>; decalage_mots?: number; acceleration?: number }, outDir: string): Promise<SortieMulti> {
  const dossier = path.join(outDir, "repliques");
  fs.mkdirSync(dossier, { recursive: true });
  const modele = chaine().voix.modele;
  type Clip = { fond: boolean; fichier: string; debut: number; scene: number; qui: string; mots: Array<{ texte: string; debut: number; fin: number }>; fin: number };
  const clips: Clip[] = [];
  const prises = new Map<string, { brut: string; al: { characters: string[]; character_start_times_seconds: number[]; character_end_times_seconds: number[] } }>();
  let t = 0.15;
  let n = 0;
  let dernierDebut = 0;
  for (let s = 0; s < spec.scenes.length; s++) {
    for (const [r, rep] of (spec.scenes[s].repliques ?? []).entries()) {
      const p = spec.voix_persos[rep.qui];
      if (!p) throw new Error(`Personnage sans voix : ${rep.qui}`);
      const nom = `${String(++n).padStart(2, "0")}-${rep.qui}`;
      const brut = path.join(dossier, `${nom}.mp3`);
      const cache = path.join(dossier, `${nom}.json`);
      const parle = rep.dit ?? rep.texte;
      const cle = JSON.stringify([parle, p, modele]);
      let al: { characters: string[]; character_start_times_seconds: number[]; character_end_times_seconds: number[] } | null = null;
      if (fs.existsSync(cache) && fs.existsSync(brut)) {
        const c = JSON.parse(fs.readFileSync(cache, "utf8"));
        if (c.cle === cle) al = c.al;
      }
      const deja = prises.get(cle);
      if (!al && p.meme_prise && deja) {
        fs.copyFileSync(deja.brut, brut); al = deja.al; fs.writeFileSync(cache, JSON.stringify({ cle, al }));
      }
      if (!al) {
        al = (await synthesize(parle, brut, { voiceId: p.voice_id, model: modele, timestamps: true, reglages: { stabilite: p.stabilite, similarite: p.similarite, style: p.style, vitesse: p.vitesse } })) as typeof al;
        if (!al) throw new Error(`Pas de minutage pour la réplique ${nom}`);
        fs.writeFileSync(cache, JSON.stringify({ cle, al }));
      }
      prises.set(cle, { brut, al: al! });
      // mots (alignement caractère par caractère)
      const mots: Clip["mots"] = [];
      let cur = "", st = 0;
      al.characters.forEach((ch, i) => {
        if (/\s/.test(ch)) { if (cur) mots.push({ texte: cur, debut: st, fin: al!.character_end_times_seconds[i - 1] }); cur = ""; }
        else { if (!cur) st = al!.character_start_times_seconds[i]; cur += ch; }
      });
      if (cur) mots.push({ texte: cur, debut: st, fin: al.character_end_times_seconds[al.characters.length - 1] });
      const attendus = rep.texte.split(/\s+/).filter(Boolean);
      if (attendus.length !== mots.length) throw new Error(`Réplique ${nom} : ${mots.length} mots alignés pour ${attendus.length} écrits`);
      mots.forEach((m, i) => (m.texte = attendus[i]));
      // traitement : hauteur (durée inchangée ; remise à 48 kHz d'abord, les clips arrivent en 44,1 kHz), coupe de la queue, niveau moyen vers -19 dB
      const fin = mots[mots.length - 1].fin + 0.12;
      const traite = path.join(dossier, `${nom}.wav`);
      const h = p.hauteur ?? 1;
      const filtre = [`atrim=0:${fin.toFixed(3)}`, "asetpts=PTS-STARTPTS", ...(h !== 1 ? ["aresample=48000", `asetrate=${Math.round(48000 * h)}`, "aresample=48000", `atempo=${(1 / h).toFixed(4)}`] : []), ...(rep.gain ? [`volume=${rep.gain}dB`] : [])].join(",");
      ff(["-i", brut, "-af", filtre, "-ar", "48000", "-ac", "1", traite]);
      let debut: number;
      if (rep.fond) debut = dernierDebut + (rep.pause_avant ?? 0.04);
      else {
        if (!(rep.pause_avant === undefined && clips.length === 0)) t += rep.pause_avant ?? (r === 0 ? 0.5 : 0.25);
        debut = t;
        dernierDebut = t;
        t += duree(traite);
      }
      clips.push({ fond: !!rep.fond, fichier: traite, debut, scene: s, qui: rep.qui, mots, fin });
    }
  }
  // assemblage : chaque réplique décalée de son instant, sans normalisation du mélange
  const entrees = clips.flatMap((c) => ["-i", c.fichier]);
  const graphe = clips.map((c, i) => `[${i}:a]adelay=${Math.round(c.debut * 1000)}|${Math.round(c.debut * 1000)}[a${i}]`).join(";") + ";" + clips.map((_, i) => `[a${i}]`).join("") + `amix=inputs=${clips.length}:normalize=0:duration=longest[o]`;
  const brutMix = path.join(outDir, "voix-assemblee-brute.wav");
  ff([...entrees, "-filter_complex", graphe, "-map", "[o]", "-ar", "48000", "-ac", "1", brutMix]);
  // rythme de sketch : accélération uniforme (hauteur conservée), tous les instants recalés exactement
  const acc = spec.acceleration && spec.acceleration > 0 ? spec.acceleration : 1;
  const mix = path.join(outDir, "voix-assemblee.wav");
  ff(["-i", brutMix, "-af", acc !== 1 ? `atempo=${acc}` : "anull", "-ar", "48000", "-ac", "1", mix]);
  // niveau : loudnorm en deux passes, mode linéaire (aucun décalage temporel)
  const mp3 = path.join(outDir, "voix.mp3");
  const m = lireLoudnorm(path.join(outDir, "loudnorm.json"), mix);
  ff(["-i", mix, "-af", `highpass=f=75,acompressor=threshold=-20dB:ratio=2.2:attack=4:release=120:makeup=2,loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=${m.i}:measured_TP=${m.tp}:measured_LRA=${m.lra}:measured_thresh=${m.th}:offset=${m.off}:linear=true`, "-ar", "48000", "-ac", "1", "-b:a", "128k", mp3]);

  const dec = spec.decalage_mots ?? 0;
  const mots: SortieMulti["mots"] = [];
  const reps: SortieMulti["repliques"] = [];
  for (const c of clips) {
    if (c.fond) continue;
    const mot0 = mots.length;
    for (const w of c.mots) {
      const d = Math.max(0.02, (c.debut + w.debut) / acc + dec);
      mots.push({ texte: w.texte, debut: d, fin: Math.max(d + 0.05, (c.debut + w.fin) / acc + dec), scene: c.scene });
    }
    reps.push({ qui: c.qui, scene: c.scene, debut: (c.debut + c.mots[0].debut) / acc + dec, fin: (c.debut + c.fin) / acc, mot0, mot1: mots.length - 1 });
  }
  const scenes = spec.scenes.map((_, i) => {
    const mm = mots.filter((w) => w.scene === i);
    return { debut: mm.length ? mm[0].debut : 0, fin: mm.length ? mm[mm.length - 1].fin : 0 };
  });
  scenes.forEach((sc, i) => { sc.fin = i < scenes.length - 1 ? scenes[i + 1].debut : sc.fin + 0.5; });
  scenes[0].debut = 0;
  return { mots, scenes, repliques: reps, fin: Math.max(...mots.map((w) => w.fin)), mp3 };
}

/** Mesure loudnorm (première passe) : retourne les valeurs à réinjecter pour la passe linéaire. */
function lireLoudnorm(cache: string, entree: string) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-i", entree, "-af", "highpass=f=75,acompressor=threshold=-20dB:ratio=2.2:attack=4:release=120:makeup=2,loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], { encoding: "utf8" });
  const txt: string = r.stderr as string;
  const j = JSON.parse(txt.slice(txt.lastIndexOf("{"), txt.lastIndexOf("}") + 1));
  fs.writeFileSync(cache, JSON.stringify(j));
  return { i: j.input_i, tp: j.input_tp, lra: j.input_lra, th: j.input_thresh, off: j.target_offset };
}
