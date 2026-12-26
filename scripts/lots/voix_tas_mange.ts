/**
 * Voix de « T'as mangé ? » (commande de Gabriel du 26 décembre 2026 : modèle habituel, 300 crédits au maximum, un seul passage).
 * Remplit la réserve lue par scripts/voix-multi.ts (histoires/sorties/humour-tas-mange/repliques) ; `npx tsx scripts/histoire.ts voix humour-tas-mange` assemble ensuite sans rien acheter.
 * « T'as mangé ? » : UNE seule prise, reprise telle quelle partout ; mamie_bas = la même prise, plus douce. S'arrête avant de dépasser le plafond.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { synthesize } from "../../src/voice/voice";
import { chaine } from "../../src/lib/config";

const id = "humour-tas-mange", PLAFOND = 300, PAR_SIGNE = 0.44;
const r = JSON.parse(fs.readFileSync(`histoires/recits/${id}.json`, "utf8")), D = `histoires/sorties/${id}/repliques`, P = path.join(D, "prises"), modele = chaine().voix.modele;
fs.mkdirSync(P, { recursive: true });
const solde = async (): Promise<number> => ((await (await fetch("https://api.elevenlabs.io/v1/user/subscription", { headers: { "xi-api-key": "dummy" } })).json()) as { character_count: number }).character_count;

async function main() {
  const debut = await solde();
  console.log("crédits utilisés avant :", debut);
  let signes = 0, n = 0;
  const acheter = async (nom: string, texte: string, p: { voice_id: string; stabilite: number; similarite?: number; style: number; vitesse: number }) => {
    const mp3 = path.join(P, `${nom}.mp3`), js = path.join(P, `${nom}.json`);
    if (!fs.existsSync(js)) {
      const depense = Math.max((await solde()) - debut, signes * PAR_SIGNE);
      if (depense + texte.length * PAR_SIGNE > PLAFOND) throw new Error(`plafond de ${PLAFOND} crédits : arrêt avant « ${texte} » (${depense} dépensés)`);
      const al = await synthesize(texte, mp3, { voiceId: p.voice_id, model: modele, timestamps: true, reglages: { stabilite: p.stabilite, similarite: p.similarite, style: p.style, vitesse: p.vitesse } } as never);
      signes += texte.length;
      fs.writeFileSync(js, JSON.stringify({ texte, p, al }));
    }
    return { mp3, al: JSON.parse(fs.readFileSync(js, "utf8")).al };
  };
  for (const s of r.scenes) for (const q of s.repliques) {
    const p = r.voix_persos[q.qui], dit: string = q.dit ?? q.texte, nom = `${String(++n).padStart(2, "0")}-${q.qui}`, question = dit === "T'as mangé ?";
    const { mp3, al } = question ? await acheter("question", dit, r.voix_persos.mamie) : await acheter(nom, dit, p);
    if (q.qui === "mamie_bas") execFileSync("ffmpeg", ["-v", "error", "-y", "-i", mp3, "-af", "volume=-5dB,lowpass=f=5200", "-b:a", "192k", path.join(D, `${nom}.mp3`)]);
    else fs.copyFileSync(mp3, path.join(D, `${nom}.mp3`));
    fs.writeFileSync(path.join(D, `${nom}.json`), JSON.stringify({ cle: JSON.stringify([dit, p, modele]), al }));
  }
  console.log(`${n} répliques, ${signes} signes achetés ; crédits utilisés après : ${await solde()} (plafond ${PLAFOND})`);
}
void main();
