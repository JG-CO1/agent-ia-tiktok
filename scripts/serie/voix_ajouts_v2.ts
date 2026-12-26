/**
 * NIVEAU 99, version 2 : les phrases AJOUTÉES (docs/NIVEAU-99-COMBATS.md, « L'histoire : la promesse » et « Les noms »), enregistrées en UN SEUL passage avec les voix du film.
 * Une phrase déjà enregistrée n'est jamais refaite (cache). Budget : 1 000 crédits au plus pour tout le film.
 *   ELEVENLABS_API_KEY=dummy NODE_USE_ENV_PROXY=1 npx tsx scripts/serie/voix_ajouts_v2.ts [--compter]
 * Écrit histoires/sorties/longue-niveau99-v2/ajouts/<nom>.{mp3,json} ; le montage de la piste est fait par scripts/serie/monter_v2.py.
 */
import fs from "node:fs";
import path from "node:path";
import { synthesize } from "../../src/voice/voice";
import { chaine } from "../../src/lib/config";

/** [nom, qui, texte affiché, ce qui est dit si différent] */
export const AJOUTS: ReadonlyArray<readonly [string, string, string, string?]> = [
  ["tonnerre", "nino", "On l'appelait Tonnerre."],
  ["promesse", "nino", "Alors j'lui ai fait une promesse. Ce mec, j'vais le trouver. J'vais monter, niveau par niveau. Et ses quatre secondes… j'vais lui rendre."],
  ["cendre", "voisine", "Lui, c'est Cendre. Là où il passe, y'a plus rien qui brille."],
  ["non", "nino", "Non."],
  ["entrainement", "nino", "Le jour, j'donnais. La nuit, j'frappais. Le même mur. Mille fois. Et à chaque fois, j'comptais. Une seconde. Deux. Trois. Quatre."],
  ["personne", "ninod", "Personne m'envoie. J'viens chercher Cendre."],
  ["rafale", "nino", "Rafale."],
  ["silence", "nino", "Madame Silence."],
  ["reste", "g60", "Reste par terre, petit."],
  ["promis", "ninod", "J'peux pas. J'ai promis."],
  ["aqui", "g60", "Promis à qui ?"],
  ["tubats", "n99", "Tu te bats pour qui ?"],
  ["saisplus", "ninod", "J'sais plus. Mais j'ai promis."],
  ["compte", "ninod", "Une. Deux. Trois."],
  ["donnee", "nino", "La quatrième seconde, j'l'ai pas prise. J'l'ai donnée."],
];
type P = { voice_id: string; stabilite?: number; style?: number; vitesse?: number; similarite?: number };
async function principal(): Promise<void> {
  const spec = JSON.parse(fs.readFileSync("histoires/recits/longue-niveau99.json", "utf8")) as { voix_persos: Record<string, P> }, modele = chaine().voix.modele;
  const dir = path.resolve("histoires/sorties/longue-niveau99-v2/ajouts"); fs.mkdirSync(dir, { recursive: true });
  const n = AJOUTS.reduce((s, a) => s + (a[3] ?? a[2]).length, 0); console.log(`${AJOUTS.length} phrases, ${n} caractères, modèle ${modele}`);
  if (process.argv.includes("--compter")) return; if (n > 1000) throw new Error("plus de 1 000 caractères : hors budget");
  for (const [nom, qui, texte, dit] of AJOUTS) {
    const p = spec.voix_persos[qui], mp3 = path.join(dir, `${nom}.mp3`), js = path.join(dir, `${nom}.json`); if (fs.existsSync(js) && fs.existsSync(mp3)) { console.log(`${nom} : déjà là`); continue; }
    const al = await synthesize(dit ?? texte, mp3, { voiceId: p.voice_id, model: modele, timestamps: true, reglages: { stabilite: p.stabilite, similarite: p.similarite, style: p.style, vitesse: p.vitesse } }); if (!al) throw new Error(`pas de minutage : ${nom}`);
    fs.writeFileSync(js, JSON.stringify({ nom, qui, texte, dit: dit ?? texte, al })); console.log(`${nom} (${qui}) : ${al.character_end_times_seconds.at(-1)?.toFixed(2)} s`);
  }
}
void principal();
