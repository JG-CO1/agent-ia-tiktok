/**
 * Sons des lieux « epoques » (introduction) et « losangeles » de « La vie de LeBron James racontée façon Roblox » : 100 % synthétisés,
 * déterministes, AUCUNE voix, AUCUNE musique. Générés dans video/public/sfx/lebron/{epoques,losangeles}/.
 * Lancer : `flock /tmp/sfx.lock npx tsx scripts/gen-sfx-lebron-e.ts`.
 */
import fs from "node:fs";
import path from "node:path";
import { norm } from "../src/audio/synth-numbers";
import { writeWav } from "../src/audio/synth";
import * as A from "../src/audio/synth-sportif-b";
import * as C from "../src/audio/synth-sportif-c";
import * as D from "../src/audio/synth-sportif-d";
import * as E from "../src/audio/synth-sportif-e";

const RACINE = "video/public/sfx/lebron";
const sortie = (lieu: string) => {
  const d = path.join(RACINE, lieu);
  fs.mkdirSync(d, { recursive: true });
  return (nom: string, b: Float32Array, pic: number) => writeWav(path.join(d, `${nom}.wav`), norm(b, pic));
};

// ============================================================================ EPOQUES (introduction)
{
  const out = sortie("epoques");
  out("salle-vide", C.salleVide(9.5), 0.45);
  out("grave", C.graveSombre(10), 0.5);
  out("rebond-a", D.rebond(1), 0.8);
  out("rebond-b", D.rebond(0.75), 0.7);
  out("rebond-c", E.rebond(0.9, 3), 0.75);
  [0, 1, 2, 3].forEach((n) => out(`coupe-${n}`, C.carillonTrophee(n), 0.6));
  [4, 5, 6, 7].forEach((n, i) => out(`trophee-${i}`, C.carillonTrophee(n), 0.6));
  out("scintille", C.scintille(), 0.45);
  out("montee", C.ventMonte(3.2), 0.5);
  out("impact", A.explosion(2.6, 37), 0.85);
  out("rembobine", A.whoosh(0.55, 5), 0.6);
  out("rembobine-b", C.whoosh(), 0.6);
  out("foule", E.foule(10, 61, 0.7), 0.5);
  out("flashs", E.flashs(3, 23, 14), 0.5);
  out("lampe-off", C.lampeOff(), 0.6);
  out("nuit", A.grillons(12, 9), 0.3);
  out("ville-loin", A.ville(12, 44), 0.35);
  out("bourdon-lampe", A.ronflement(4, 110), 0.22);
  out("dribble-a", A.rebond("asphalte", 1, 11), 0.72);
  out("dribble-b", A.rebond("asphalte", 0.9, 12), 0.68);
  out("pluie", A.pluie(8, 27), 0.5);
  out("porte", C.porte(), 0.75);
  out("pas-a", D.pasParquet(1, 1), 0.55);
  out("pas-b", D.pasParquet(2, 0.9), 0.55);
  out("coeur", E.coeur(), 0.7);
  out("tension", E.tension(6), 0.45);
  out("retours", D.ovation(5, 71, 0.8), 0.55);
  out("espoir", C.espoir(6), 0.45);
  out("souffle-final", A.ralenti(3.2), 0.6);
  out("boum", A.explosion(3.2, 53), 0.9);
}

// ============================================================================ LOS ANGELES
{
  const out = sortie("losangeles");
  out("ville", A.ville(14, 73), 0.42);
  out("vent-chaud", A.vent(12, 19, 130, 420, 2), 0.3);
  out("salle-vide", C.salleVide(9.5), 0.42);
  out("crisse-a", E.crisse(2, 0.16), 0.5);
  out("crisse-b", E.crisse(5, 0.2), 0.5);
  out("dribble-a", D.rebond(1), 0.78);
  out("dribble-b", D.rebond(0.8), 0.7);
  out("buzzer", D.buzzer(), 0.7);
  out("confettis", E.confettis(5), 0.45);
  out("clameur", E.ovation(5, 91), 0.6);
  [0, 1, 2].forEach((n) => out(`grave-${n}`, D.tintement(n), 0.5));
  out("carillon-4", C.carillonTrophee(6), 0.65);
  out("scintille", C.scintille(), 0.45);
  out("coup-0", C.battement(), 0.7);
  out("coup-1", D.carteOr(), 0.6);
  out("nappe", C.espoir(6), 0.4);
  out("foule", E.foule(10, 83, 0.6), 0.5);
  out("flashs", E.flashs(3, 29, 12), 0.45);
  out("ralenti", E.ralenti(1.3), 0.6);
  out("souffle-lent", A.ralenti(3.2), 0.55);
  out("coeur", E.coeur(), 0.75);
  out("filet", D.swish(81), 0.7);
  out("ovation", D.ovation(5, 97, 1), 0.7);
  out("montee", C.ventMonte(5.4), 0.5);
  out("montee-courte", C.ventMonte(1.8), 0.5);
  out("impact", A.explosion(2.6, 41), 0.85);
  out("nappe-fin", E.nappeFin(7), 0.4);
}
console.log("sfx lebron (epoques, losangeles) : ok");
