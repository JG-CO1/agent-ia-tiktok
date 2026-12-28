/**
 * La prise du film avec les voix ElevenLabs habituelles : les phrases qui se suivent chez le même personnage sont dites d'un seul souffle.
 * npx tsx scripts/mer/eleven.ts <dossier> <vitesse de Marin> -> prise.wav et mots.json, à donner à voix.py. Rien n'est refait si le texte n'a pas changé.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { synthesize } from "../../src/voice/voice";
import { chaine } from "../../src/lib/config";

type Al = { characters: string[]; character_start_times_seconds: number[]; character_end_times_seconds: number[] };
const [dos, vit] = [process.argv[2], Number(process.argv[3] || 1.1)], modele = chaine().voix.modele;
const VOIX: Record<string, { id: string; r: { vitesse: number; stabilite: number; style: number } }> = {
  m: { id: "R89ZQJowZAEgiPNyC3dQ", r: { vitesse: vit, stabilite: 0.42, style: 0.4 } }, // le jeune narrateur du phare
  p: { id: "OKpKhTrwN6S16IfQTHzZ", r: { vitesse: 1.0, stabilite: 0.42, style: 0.5 } }, // le papa habituel
};
const T: [string, string, string][] = JSON.parse(fs.readFileSync("histoires/monde-mer/texte.json", "utf8")).phrases;
const blocs: { q: string; l: [string, string][] }[] = [];
for (const [id, q, t] of T) { const b = blocs[blocs.length - 1]; if (b && b.q === q) b.l.push([id, t]); else blocs.push({ q, l: [[id, t]] }); }
(async () => {
  fs.mkdirSync(dos, { recursive: true });
  const faits = await Promise.all(blocs.map(async (b, i) => {
    const texte = b.l.map((x) => x[1]).join("\n\n"), v = VOIX[b.q], cle = JSON.stringify([texte, v, modele]), mp3 = path.join(dos, `bloc${i}.mp3`), js = path.join(dos, `bloc${i}.json`);
    if (fs.existsSync(js)) { const c = JSON.parse(fs.readFileSync(js, "utf8")); if (c.cle === cle) return { b, mp3, al: c.al as Al }; }
    const al = (await synthesize(texte, mp3, { voiceId: v.id, model: modele, timestamps: true, reglages: v.r } as never)) as Al;
    fs.writeFileSync(js, JSON.stringify({ cle, al })); return { b, mp3, al };
  }));
  let t0 = 0; const S: [string, [string, number, number][]][] = [], wavs: string[] = [];
  for (const { b, mp3, al } of faits) {
    const w: [string, number, number][] = []; let cur = "", st = 0;
    const pose = (i: number) => { if (!cur) return; const e = al.character_end_times_seconds[i]; if (/^[:!?;]+$/.test(cur) && w.length) { w[w.length - 1][0] += " " + cur; } else w.push([cur, st + t0, e + t0]); cur = ""; };
    al.characters.forEach((c, i) => { if (/\s/.test(c)) pose(i - 1); else { if (!cur) st = al.character_start_times_seconds[i]; cur += c; } }); pose(al.characters.length - 1);
    let k = 0;
    for (const [id, t] of b.l) { const n = t.split(/\s+/).filter((x) => x && !/^[:!?;]+$/.test(x)).length, m = w.slice(k, k + n); k += n; if (m.map((x) => x[0]).join(" ") !== t.replace(/\s+/g, " ")) throw new Error(`${id} : ${m.map((x) => x[0]).join(" ")}`); S.push([id, m]); }
    if (k !== w.length) throw new Error("mots en trop");
    const wav = mp3.replace(/mp3$/, "wav"); execFileSync("ffmpeg", ["-v", "error", "-y", "-i", mp3, "-af", "apad=pad_dur=0.5", "-ar", "44100", "-ac", "1", wav]); wavs.push(wav);
    t0 += Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav]).toString());
  }
  execFileSync("ffmpeg", ["-v", "error", "-y", ...wavs.flatMap((f) => ["-i", f]), "-filter_complex", `concat=n=${wavs.length}:v=0:a=1`, path.join(dos, "prise.wav")]);
  fs.writeFileSync(path.join(dos, "mots.json"), JSON.stringify(S)); console.log("prise :", t0.toFixed(1), "s,", S.reduce((a, x) => a + x[1].length, 0), "mots,", blocs.length, "blocs");
})();
