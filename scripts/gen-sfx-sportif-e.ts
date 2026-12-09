/**
 * Sons du lieu « finale » de « La vie de Michael Jordan racontée façon Roblox » : 100 % synthétisés, déterministes, AUCUNE voix, AUCUNE musique.
 * Générés dans video/public/sfx/sportif/finale/. Lancer : `flock /tmp/sfx.lock npx tsx scripts/gen-sfx-sportif-e.ts`.
 */
import { ecrireSfx } from "../src/audio/synth-numbers";
import * as S from "../src/audio/synth-sportif-e";

const DIR = "video/public/sfx/sportif/finale";
const out = (nom: string, b: Float32Array, pic: number) => ecrireSfx(DIR, nom, b, pic);

// ---- grande arène (1998)
out("foule-tendue", S.foule(12, 3, 0.35), 0.5);
out("foule-debout", S.foule(12, 7, 0.8), 0.55);
out("rugissement", S.rugissement(6.5, 17), 0.85);
out("ovation", S.ovation(9, 23), 0.8);
out("applaudir", S.applaudir(5, 29, 0.8), 0.6);
out("flashs", S.flashs(8, 31, 14), 0.35);
out("buzzer", S.buzzer(), 0.8);
out("confettis", S.confettis(5), 0.5);
// ---- jeu
out("rebond-a", S.rebond(1, 1), 0.75);
out("rebond-b", S.rebond(0.9, 2), 0.7);
out("rebond-c", S.rebond(1.05, 3), 0.78);
out("crisse-a", S.crisse(2), 0.5);
out("crisse-b", S.crisse(5, 0.2), 0.45);
out("pas-a", S.pasCourse(1), 0.7);
out("pas-b", S.pasCourse(2), 0.7);
out("claque", S.claque(), 0.85);
out("passe", S.passe(), 0.7);
out("saut", S.saut(), 0.7);
out("filet", S.filet(), 0.6);
out("coeur", S.coeur(), 0.7);
out("tension", S.tension(9), 0.55);
out("ralenti", S.ralenti(1.4), 0.6);
// ---- trophées : tintements de plus en plus clairs, nappe finale
[523.25, 587.33, 659.25, 698.46, 783.99, 880].forEach((f, i) => out(`tintement-${i}`, S.tintement(f, 2.6), 0.55));
out("nappe-fin", S.nappeFin(7), 0.4);
// ---- bureau et arène des Wizards
out("bureau-salle", S.bureauSalle(10), 0.35);
out("porte", S.porte(), 0.7);
out("dossier", S.dossier(), 0.75);
out("page", S.page(), 0.4);
out("fauteuil", S.fauteuil(), 0.5);
out("pas-moquette-a", S.pasMoquette(1), 0.5);
out("pas-moquette-b", S.pasMoquette(2), 0.5);
out("foule-calme", S.foule(12, 41, 0.12), 0.4);
out("tunnel", S.tunnel(10), 0.4);
console.log("sons du lieu « finale » écrits dans", DIR);
