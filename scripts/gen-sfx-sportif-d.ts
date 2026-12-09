/**
 * Bruitages des lieux « olympique » (Barcelone 1992) et « trophees » (draft 1984, salle des trophées, palmarès, Hall of Fame 2009, héritage) du documentaire Michael Jordan (16:9).
 * 100 % synthétisés en local (déterministes, aucun échantillon, AUCUNE voix, aucune musique) avec src/audio/synth-sportif-d.ts.
 * Écrit dans video/public/sfx/sportif/olympique/ et video/public/sfx/sportif/trophees/ ; n'écrit PAS le manifeste partagé numbers-durees.json (les durées sont affichées ici
 * et recopiées dans les fichiers sons.ts des lieux).
 * Lancer : flock /tmp/sfx.lock npx tsx scripts/gen-sfx-sportif-d.ts
 */
import fs from "node:fs";
import path from "node:path";
import { SR, ecrireSfx } from "../src/audio/synth-numbers";
import * as S from "../src/audio/synth-sportif-d";

const durees: Record<string, Record<string, number>> = { olympique: {}, trophees: {} };
function ecrire(lieu: "olympique" | "trophees", nom: string, b: Float32Array, peak: number) {
  const dir = path.join("video/public/sfx/sportif", lieu);
  fs.mkdirSync(dir, { recursive: true });
  ecrireSfx(dir, nom, b, peak);
  durees[lieu][nom] = Math.round((b.length / SR) * 100) / 100;
}

// ------------------------------------------------------------------ olympique
ecrire("olympique", "salle", S.rumeurSalle(8, 11, 780), 0.5);
ecrire("olympique", "flash", S.flash(31), 0.5);
ecrire("olympique", "pas-1", S.pasParquet(1, 1), 0.6);
ecrire("olympique", "pas-2", S.pasParquet(2, 0.85), 0.55);
ecrire("olympique", "rebond", S.rebond(1), 0.7);
ecrire("olympique", "passe", S.passe(), 0.7);
ecrire("olympique", "dunk", S.dunk(), 0.8);
ecrire("olympique", "buzzer", S.buzzer(), 0.6);
ecrire("olympique", "ovation", S.ovation(5.5, 21, 1), 0.7);
ecrire("olympique", "podium", S.podiumMonte(1.6), 0.6);
for (let k = 0; k < 8; k++) ecrire("olympique", `pastille-${k + 1}`, S.pastille(k), 0.55);
ecrire("olympique", "huit", S.huitZero(), 0.6);
ecrire("olympique", "plus44", S.plus44(), 0.6);
ecrire("olympique", "medaille", S.medaille(), 0.6);
ecrire("olympique", "medaille2", S.medaille2(), 0.6);
ecrire("olympique", "confettis", S.confettis(2.2), 0.5);

// ------------------------------------------------------------------ trophees
ecrire("trophees", "rumeur", S.rumeurSalle(8, 12, 700), 0.45);
ecrire("trophees", "salle-sombre", S.sallePleine(8, 201), 0.4);
ecrire("trophees", "projecteur", S.projecteur(), 0.6);
ecrire("trophees", "flash", S.flash(33), 0.45);
for (let k = 0; k < 3; k++) ecrire("trophees", `tintement-${k + 1}`, S.tintement(k), 0.6);
ecrire("trophees", "carte", S.carte(), 0.5);
ecrire("trophees", "carte-or", S.carteOr(), 0.6);
ecrire("trophees", "rideau", S.rideau(2.0), 0.5);
ecrire("trophees", "ovation", S.ovation(4.5, 23, 0.9), 0.65);
ecrire("trophees", "rebond", S.rebond(0.8), 0.6);
ecrire("trophees", "swish", S.swish(83), 0.5);
for (const l of ["urbain", "plage", "neige", "toit"] as const) ecrire("trophees", `terrain-${l}`, S.ambianceTerrain(l, 8), 0.4);
ecrire("trophees", "nappe-fin", S.nappeFin(8), 0.5);

console.log(JSON.stringify(durees, null, 1));
