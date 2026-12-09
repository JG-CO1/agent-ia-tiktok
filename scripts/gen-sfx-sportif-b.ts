/**
 * Sons des lieux « campus » et « baseball » de « La vie de Michael Jordan racontée façon Roblox » : 100 % synthétisés, déterministes,
 * AUCUNE voix, AUCUNE musique. Générés dans video/public/sfx/sportif/{campus,baseball}/.
 * Lancer : `flock /tmp/sfx.lock npx tsx scripts/gen-sfx-sportif-b.ts`.
 */
import fs from "node:fs";
import path from "node:path";
import { norm } from "../src/audio/synth-numbers";
import { writeWav } from "../src/audio/synth";
import * as S from "../src/audio/synth-sportif-b";

const RACINE = "video/public/sfx/sportif";
const sortie = (lieu: string) => {
  const d = path.join(RACINE, lieu);
  fs.mkdirSync(d, { recursive: true });
  return (nom: string, b: Float32Array, pic: number) => writeWav(path.join(d, `${nom}.wav`), norm(b, pic));
};

// ============================================================================ CAMPUS
{
  const out = sortie("campus");
  // ambiances
  out("ambiance-campus", S.feuilles(12, 3), 0.45);
  out("oiseaux-automne", S.oiseaux(10, 41, 18), 0.35);
  out("oiseaux-printemps", S.oiseaux(10, 53, 34), 0.35);
  out("vent-doux", S.vent(12, 17, 140, 420, 2), 0.35);
  out("neige-vent", S.neige(12, 9), 0.4);
  out("gym-ambiance", S.salle(10, 5, 0.09), 0.3);
  out("foule-ext", S.murmure(12, 7, 0.32), 0.45);
  out("foule-pleine", S.murmure(12, 11, 0.55), 0.5);
  out("foule-tension", S.tension(10, 13), 0.4);
  out("foule-joie", S.murmure(12, 19, 0.95), 0.6);
  // pas, objets, ballon
  out("pas-feuilles-a", S.pasFeuilles(1, 1), 0.6);
  out("pas-feuilles-b", S.pasFeuilles(2, 0.9), 0.6);
  out("pas-parquet-a", S.pas("parquet", 1, 1), 0.55);
  out("pas-parquet-b", S.pas("parquet", 2, 0.9), 0.55);
  out("rebond-a", S.rebond("parquet", 1, 1), 0.75);
  out("rebond-b", S.rebond("parquet", 0.9, 2), 0.7);
  out("rebond-c", S.rebond("parquet", 1.05, 3), 0.78);
  out("rebond-asphalte", S.rebond("asphalte", 1, 4), 0.75);
  out("crissement-0", S.crissement(0.28, 2), 0.5);
  out("crissement-1", S.crissement(0.34, 6), 0.5);
  out("crissement-2", S.crissement(0.22, 9), 0.5);
  out("filet", S.filet(3), 0.6);
  out("cercle", S.cercle(), 0.7);
  out("passe", S.passe(), 0.4);
  out("prise-balle", S.priseBalle(), 0.65);
  out("whoosh", S.whoosh(0.6, 5), 0.4);
  out("sifflet", S.sifflet(0.9), 0.6);
  out("buzzer", S.buzzer(), 0.6);
  out("cloche", S.cloche(330, 5), 0.55);
  [1046.5, 1318.5, 1568].forEach((f, i) => out(`carillon-${i}`, S.carillon(f, 2.4), 0.6));
  // action
  out("tension-souffle", S.ralenti(3.2), 0.6);
  out("explosion", S.explosion(4.5, 31), 0.85);
  out("ovation", S.ovation(7, 23), 0.7);
  out("applaudissements", S.applaudir(5, 25, 0.8), 0.5);
  out("confettis", S.confettis(4.5, 41), 0.5);
}

// ============================================================================ BASEBALL
{
  const out = sortie("baseball");
  out("ambiance-stade", S.stade(12, 4), 0.4);
  out("oiseaux-jour", S.oiseaux(10, 61, 16), 0.3);
  out("insectes", S.insectes(8, 7), 0.22);
  out("vent", S.vent(12, 23, 120, 360, 2), 0.3);
  out("pas-terre-a", S.pasTerre(1, 1), 0.6);
  out("pas-terre-b", S.pasTerre(2, 0.9), 0.6);
  out("course-terre-a", S.courseTerre(3, 1), 0.65);
  out("course-terre-b", S.courseTerre(4, 0.9), 0.65);
  out("elan", S.elan(), 0.4);
  out("claque-batte", S.batte(), 0.85);
  out("lancer", S.lancer(), 0.45);
  out("gant", S.gant(), 0.7);
  out("balle-roule", S.rouleTerre(1.6), 0.4);
  out("applaudissements-clairsemes", S.applaudir(3.5, 77, 0.3), 0.3);
  out("whoosh-relance", S.whoosh(0.4, 9), 0.4);
}
console.log("sons sportif-b générés");
