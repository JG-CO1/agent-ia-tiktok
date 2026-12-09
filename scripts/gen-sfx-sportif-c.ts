/**
 * Bruitages et ambiances du lieu « arene » du documentaire « La vie de Michael Jordan racontée façon Roblox ».
 * 100 % synthèse locale (src/audio/synth-sportif-c.ts), déterministe, sans voix ni musique. Écrit dans video/public/sfx/sportif/arene/.
 * Usage : flock /tmp/sfx.lock npx tsx scripts/gen-sfx-sportif-c.ts
 */
import * as S from "../src/audio/synth-sportif-c";
import { ecrireSfx } from "../src/audio/synth-numbers";

const OUT = "video/public/sfx/sportif/arene";
const w = (nom: string, b: Float32Array, peak = 0.8) => ecrireSfx(OUT, nom, b, peak);

// ambiances (boucles)
w("salle-vide", S.salleVide(), 0.6);
w("murmure", S.murmure(), 0.6);
w("foule-pleine", S.foulePleine(), 0.7);
w("applaudissements", S.applaudissements(8, 1), 0.7);
w("applaudissements-doux", S.applaudissements(8, 0.5), 0.55);
w("souffle-aube", S.souffleAube(), 0.5);
w("neon", S.neon(), 0.45);
w("grave-sombre", S.graveSombre(), 0.6);
w("projecteurs", S.projecteurs(), 0.5);
// montées, vagues
w("espoir", S.espoir(), 0.7);
w("vent-monte", S.ventMonte(), 0.7);
w("clameur", S.clameur(4.6, 1), 0.85);
w("clameur-courte", S.clameur(2.8, 0.8), 0.75);
w("foule-plonge", S.foulePlonge(), 0.7);
// ballon et joueurs
w("rebond-a", S.rebond(0.6, 8101), 0.8);
w("rebond-b", S.rebond(0.8, 8111), 0.8);
w("rebond-c", S.rebond(0.4, 8121), 0.75);
w("dribble-rafale", S.dribbleRafale(), 0.8);
w("filet", S.filet(), 0.75);
w("cercle", S.cercle(), 0.75);
w("dunk", S.dunk(), 0.9);
for (let i = 0; i < 3; i++) w(`crissement-${i}`, S.crissement(i), 0.55);
for (let i = 0; i < 3; i++) w(`pas-${i}`, S.pas(i), 0.6);
w("pas-lourd-a", S.pas(1, true), 0.7);
w("pas-lourd-b", S.pas(2, true), 0.7);
w("course-a", S.course(0), 0.7);
w("course-b", S.course(1), 0.7);
w("bequille-a", S.bequille(0), 0.7);
w("bequille-b", S.bequille(1), 0.7);
w("os", S.os(), 0.85);
w("balle-pose", S.ballePose(), 0.75);
w("balle-roule", S.balleRoule(), 0.5);
w("claque", S.claque(), 0.6);
// arbitrage, salle, éclairage
w("sifflet", S.sifflet(false), 0.7);
w("sifflet-long", S.sifflet(true), 0.7);
w("buzzer", S.buzzer(), 0.8);
w("flashs", S.flashs(), 0.7);
w("confettis", S.confettis(), 0.6);
w("lampe-on", S.lampeOn(), 0.7);
w("lampe-off", S.lampeOff(), 0.7);
w("tonnerre-lampes", S.tonnerreLampes(), 0.9);
w("panneau-eteint", S.panneauEteint(), 0.7);
w("panneau-allume", S.panneauAllume(), 0.6);
for (let i = 0; i < 5; i++) w(`pastille-${i}`, S.pastille(i * 2), 0.6);
w("bip-horloge", S.bipHorloge(), 0.6);
w("carillon-0", S.carillonTrophee(0), 0.7);
w("carillon-1", S.carillonTrophee(1), 0.7);
w("carillon-2", S.carillonTrophee(2), 0.7);
w("scintille", S.scintille(), 0.55);
// vestiaire, téléphone, tunnel
w("notification", S.notification(), 0.65);
w("battement", S.battement(), 0.8);
w("porte", S.porte(), 0.7);
w("casier", S.casier(), 0.7);
w("choc-tunnel", S.chocTunnel(), 0.85);
w("whoosh", S.whoosh(), 0.6);
w("etincelle", S.sablier(), 0.45);
console.log("sons de l'arène écrits dans", OUT);
