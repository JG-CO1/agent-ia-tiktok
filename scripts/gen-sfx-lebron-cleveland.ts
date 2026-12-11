/**
 * Bruitages et ambiances du lieu « cleveland » de « La vie de LeBron James racontée façon Roblox ».
 * 100 % synthèse locale (réutilise src/audio/synth-sportif-a|b|c.ts), déterministe, sans voix ni musique. Écrit dans video/public/sfx/lebron/cleveland/.
 * Usage : flock /tmp/sfx.lock npx tsx scripts/gen-sfx-lebron-cleveland.ts
 */
import * as A from "../src/audio/synth-sportif-a";
import * as B from "../src/audio/synth-sportif-b";
import * as C from "../src/audio/synth-sportif-c";
import { ecrireSfx } from "../src/audio/synth-numbers";

const OUT = "video/public/sfx/lebron/cleveland";
const w = (nom: string, b: Float32Array, peak = 0.8) => ecrireSfx(OUT, nom, b, peak);

// ville : hiver, été, défilé
w("vent-hiver", B.neige(10, 9101), 0.6);
w("vent-nuit", A.vent(10, 9111, 180, 520, 2), 0.55);
w("ville", A.ville(10, 9121), 0.5);
w("cloche", B.cloche(262, 5), 0.6);
w("cloche-haute", B.cloche(392, 4), 0.55);
w("klaxon", A.klaxon(0.45), 0.6);
w("klaxon-long", A.klaxon(0.9), 0.6);
w("ovation", A.ovation(6, 9131), 0.85);
w("cri", A.cri(1.2, 9141), 0.7);
w("explosion-joie", B.explosion(4.5, 9151), 0.9);
w("confettis-ville", B.confettis(4.5, 9161), 0.6);
w("pas-acier-0", A.pas("asphalte", 1, 0.8), 0.55);
w("pas-acier-1", A.pas("asphalte", 2, 0.8), 0.55);
w("montee", C.espoir(6), 0.7);
// salle
w("salle-vide", C.salleVide(), 0.6);
w("murmure", C.murmure(), 0.6);
w("foule-pleine", C.foulePleine(), 0.7);
w("applaudissements", C.applaudissements(8, 1), 0.7);
w("applaudissements-doux", C.applaudissements(8, 0.5), 0.55);
w("grave-sombre", C.graveSombre(), 0.6);
w("projecteurs", C.projecteurs(), 0.5);
w("clameur", C.clameur(4.6, 1), 0.85);
w("clameur-courte", C.clameur(2.8, 0.8), 0.75);
w("foule-plonge", C.foulePlonge(), 0.7);
w("souffle", C.souffleAube(), 0.5);
w("vent-monte", C.ventMonte(), 0.7);
// ballon et joueurs
w("rebond-a", C.rebond(0.6, 9201), 0.8);
w("rebond-b", C.rebond(0.8, 9211), 0.8);
w("rebond-c", C.rebond(0.4, 9221), 0.75);
w("filet", C.filet(), 0.75);
w("cercle", C.cercle(), 0.75);
w("dunk", C.dunk(), 0.9);
w("passe", B.passe(), 0.7);
w("prise", B.priseBalle(), 0.7);
for (let i = 0; i < 3; i++) w(`crissement-${i}`, C.crissement(i + 3), 0.55);
for (let i = 0; i < 3; i++) w(`pas-${i}`, C.pas(i + 3), 0.6);
w("pas-lourd-a", C.pas(4, true), 0.7);
w("pas-lourd-b", C.pas(5, true), 0.7);
w("claque", C.claque(), 0.6);
// arbitrage, salle, éclairage
w("sifflet", C.sifflet(false), 0.7);
w("buzzer", C.buzzer(), 0.8);
w("flashs", C.flashs(), 0.7);
w("lampe-on", C.lampeOn(), 0.7);
w("lampe-off", C.lampeOff(), 0.7);
w("tonnerre-lampes", C.tonnerreLampes(), 0.9);
w("panneau-allume", C.panneauAllume(), 0.6);
for (let i = 0; i < 4; i++) w(`pastille-${i}`, C.pastille(i * 2 + 1), 0.6);
w("carillon-0", C.carillonTrophee(0), 0.7);
w("carillon-1", C.carillonTrophee(1), 0.7);
w("carillon-2", C.carillonTrophee(2), 0.7);
w("scintille", C.scintille(), 0.55);
w("whoosh", C.whoosh(), 0.6);
console.log("sons de Cleveland écrits dans", OUT);
