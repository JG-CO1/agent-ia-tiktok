/**
 * Plans du lieu « reconquete » (vidéo Messi, module SANS React) — scène 5 (indice 5), mots 0 → 107 (342,6 → 385,0 s).
 * Identifiants s05pB01… (B = agent B). Le dernier plan s'arrête net au mot 108 (« Puis… », lieu « qatar ») : cut propre, sans fondu.
 * B01 le ballon seul au point central · B02 le stade de la finale, « MARACANÃ 2021 » · B03 22e minute : la longue passe, le lob, « 22' », « 1 – 0 » ·
 * B04 coup de sifflet, Messi à genoux, « 28 ANS » · B05 porté en triomphe avec la coupe · B06 le grand stade bleu / grenat vide, « AOÛT 2021 » ·
 * B07 le casier qu'il vide, en costume · B08 il traverse la pelouse vide et se retourne · B09 Paris au crépuscule ·
 * B10 « WEMBLEY — JUIN 2022 », le dribble · B11 « 3 – 0 », « FINALISSIMA », la coupe levée.
 */
import { PL, fondu } from "../../../longue/contrat";
import type { PlanLongue } from "../../../longue/contrat";
import type { CtxGen } from "../../../../types";
import type { EtatConte } from "../../../lib";
import { entre, lisse, mel, mel3, orbite, viser, type Cam, type V3 } from "../../../cam";
import { FETE, GENOUX } from "./histoire";
import { CASIER } from "./monde";

type Ev = Record<string, number>;
const evR = (c: CtxGen) => (c.data as { ev: Ev }).ev;
const S = 5;
const PI_ = Math.PI;
const L = "reconquete";
const BRUME: Record<string, [string, number, number]> = {
  mara: ["#0A1022", 220, 760],
  vide: ["#D6E4EE", 240, 900],
  vest: ["#14161E", 30, 80],
  paris: ["#C89A8E", 200, 1300],
  wem: ["#0A1022", 220, 760],
};
type Opt = { vignette?: number; entree?: number; sortie?: number; teinte?: [string, number] };
function E(c: CtxGen, cam: Cam, amb: string, o: Opt = {}): EtatConte {
  const brume = BRUME[amb.split(":")[0]];
  const noir = fondu(c, o.entree ?? 0, o.sortie ?? 0);
  return { cam, brouillard: brume, ciel: brume[0], ambiance: amb, fx: { vignette: o.vignette ?? 0.3, ...(o.teinte ? { teinte: o.teinte } : {}), ...(noir > 0.001 ? { noir } : {}) } };
}
const acteur = (c: CtxGen, id: string, T = c.T) => (c.data as { acteur: (id: string, T: number) => { p: V3 } | null }).acteur(id, T);

export const PLANS: PlanLongue[] = [
  // B01 · « La réponse arrive en 2021. »
  PL(L, "s05pB01", "Décor : un grand stade ovale de nuit (deux anneaux de gradins, toit en anneau blanc, projecteurs), pelouse rayée | Personnages : les deux équipes à leur poste avant le coup d'envoi, immobiles (ciel / blanc contre jaune / vert) | Action : le ballon attend seul sur le point central | Caméra : départ au ras du ballon, puis grue qui s'élève et recule | Lumière : projecteurs blancs, brume | Effets : faisceaux, flashs | Son : rumeur de stade, souffle", S, 0, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([0.6, 1.1, -8.5], [2, 9, -25], k), [0, mel(0.6, 1.4, k), 0], mel(40, 46, k), 0.5, 0.5), "mara", { entree: 0.4, vignette: 0.34 });
  }),
  // B02 · « En finale de la Copa América, l'Argentine affronte le Brésil, au Maracanã. »
  PL(L, "s05pB02", "Décor : le grand stade ovale de nuit vu d'en haut, gradins bleus et jaunes, tribunes à moitié pleines (supporters en jaune / vert et ciel / blanc), collines sombres et ville au loin | Personnages : les deux équipes en jeu (ciel / blanc contre jaune / vert), silhouettes génériques | Action : la finale commence | Caméra : grue aérienne qui plonge lentement vers la pelouse | Lumière : projecteurs, faisceaux dans la brume | Effets : titre « MARACANÃ 2021 », flashs | Son : foule, sifflet du coup d'envoi", S, 5, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([56, 92, 118], [36, 32, 86], k), mel3([4, 2, 0], [10, 1.5, 0], k), mel(50, 46, k), 0.5, 0.52), "mara", { vignette: 0.32 });
  }),
  // B03 · « À la vingt-deuxième minute, Ángel Di María marque. Un à zéro. »
  PL(L, "s05pB03", "Décor : la pelouse de nuit, le but et son filet, les tribunes floues | Personnages : un coéquipier-silhouette générique (ciel / blanc, sans numéro) qui reçoit une longue passe, file au but et lobe le gardien jaune qui sort ; un défenseur qui ne le rattrape pas | Action : le but à la 22e minute | Caméra : travelling latéral qui court avec l'attaquant jusqu'au but | Lumière : projecteurs | Effets : tableau « 22' » puis « 1 – 0 », le filet qui ondule | Son : longue passe, frappe, filet, explosion de la foule", S, 17, (c) => {
    const ev = evR(c);
    const b = acteur(c, "reconquete.mara.a9")?.p ?? [30, 0, 10];
    const kb = lisse(entre(c.T, ev.rq_but - 0.2, ev.rq_but + 1.4));
    const x = Math.min(b[0], 50);
    return E(c, viser([x - 8 + kb * 4, mel(5, 4.2, kb), 30 - kb * 4], [Math.min(x + 9, 64), 1.6, mel(8, 6, kb)], 44, 0.5, 0.5), "mara", { vignette: 0.3 });
  }),
  // B04 · « Après vingt-huit ans d'attente, l'Argentine remporte enfin un grand titre… »
  PL(L, "s05pB04", "Décor : la pelouse au centre du stade de nuit, tribunes debout | Personnages : Messi (capitaine, ciel / blanc, brassard blanc, plus petit que les autres) qui tombe à genoux, bras levés vers le ciel ; ses coéquipiers qui accourent et l'entourent ; les adversaires jaune / vert abattus | Action : coup de sifflet final, la délivrance | Caméra : orbite lente autour de Messi à genoux, plan moyen en pied | Lumière : projecteurs, flashs | Effets : titre « 28 ANS » | Son : trois coups de sifflet, rugissement de la foule", S, 28, (c) => {
    const k = lisse(c.p);
    const g: V3 = [GENOUX[0], 0, GENOUX[1]];
    return E(c, viser(orbite(g, mel(13, 11, k), mel(1.05, 0.55, k), mel(5.4, 6.6, k)), [g[0], 1.4, g[2]], 42, 0.5, 0.52), "mara", { vignette: 0.34 });
  }),
  // B05 · « … et Messi, son capitaine, gagne enfin son premier grand titre avec la sélection. »
  PL(L, "s05pB05", "Décor : le centre de la pelouse, tribunes debout, confettis ciel / blanc / or | Personnages : Messi porté sur les épaules de deux coéquipiers, une coupe dorée générique levée à deux mains ; les autres sautent autour | Action : le capitaine porté en triomphe | Caméra : contre-plongée en orbite lente autour du groupe | Lumière : projecteurs, flashs | Effets : confettis, reflets dorés | Son : ovation, confettis", S, 38, (c) => {
    const k = lisse(c.p);
    const g: V3 = [GENOUX[0], 0, GENOUX[1]];
    return E(c, viser(orbite(g, mel(16.5, 14.5, k), mel(0.25, -0.35, k), mel(3.0, 3.6, k)), [g[0], 3.4, g[2]], 46, 0.5, 0.44), "mara", { vignette: 0.32 });
  }),
  // B06 · « Quelques semaines plus tard, un autre bouleversement : en août 2021… »
  PL(L, "s05pB06", "Décor : le grand stade bleu / grenat (trois anneaux en aplats unis, aucune inscription) totalement vide, en plein jour, ciel d'été | Personnages : aucun ; le ballon seul sur le point central | Action : le silence du stade vide | Caméra : grue lente au-dessus des gradins vides qui descend vers la pelouse | Lumière : soleil d'août, ombres du toit | Effets : titre « AOÛT 2021 » | Son : vent dans les gradins, oiseaux", S, 51, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([30, 95, 88], [12, 16, 64], k), mel3([0, 6, 0], [0, 1, 0], k), mel(52, 46, k), 0.5, 0.5), "vide", { vignette: 0.26 });
  }),
  // B07 · « … le FC Barcelone annonce que Messi quitte le club, à cause des règles d'inscription des joueurs… »
  PL(L, "s05pB07", "Décor : un vestiaire (carrelage, casiers en bois, murs bleu nuit et grenat, néons), un carton sur le banc | Personnages : Messi en costume sombre qui vide son casier : un maillot, une tenue pliée, un cadre, des chaussures ; il garde le ballon | Action : il quitte le club | Caméra : travelling latéral lent, plan moyen en pied | Lumière : néons froids | Effets : aucun | Son : néons, objets posés dans le carton, porte du casier", S, 62, (c) => {
    const k = lisse(c.p);
    return E(c, viser(mel3([-8.2, 3.8, 5.4], [-6.0, 3.6, 4.2], k), [CASIER[0] + 0.8, 1.8, CASIER[2] + 1.8], 46, 0.5, 0.5), "vest", { vignette: 0.4 });
  }),
  // B08 · « Après dix-sept saisons en équipe première… »
  PL(L, "s05pB08", "Décor : la pelouse du grand stade vide en plein jour, gradins bleus et grenat vides | Personnages : Messi en costume qui traverse seul la pelouse vers le tunnel, s'arrête et se retourne vers les tribunes ; le ballon reste au point central | Action : le dernier regard après dix-sept saisons | Caméra : lent travelling arrière devant lui, puis il se retourne vers nous | Lumière : soleil de fin d'après-midi | Effets : aucun | Son : vent, pas sur la pelouse", S, 74, (c) => {
    const k = lisse(c.p);
    const lm = acteur(c, "reconquete.quitte.lm")?.p ?? [1.2, 0, -14];
    return E(c, viser(mel3([-9, 6.5, -36], [-6, 5.2, -31], k), [lm[0], 1.6, lm[2]], 40, 0.5, 0.52), "vide:quitte", { vignette: 0.3 });
  }),
  // B09 · « … il part pour le Paris Saint-Germain. »
  PL(L, "s05pB09", "Décor : un terrain d'entraînement sur une hauteur, au crépuscule ; toits de zinc et immeubles crème jusqu'à l'horizon, une tour métallique stylisée en blocs au loin | Personnages : Messi en tenue bleu marine générique, sans inscription, qui conduit le ballon puis jongle ; deux coéquipiers en bleu marine | Action : il part pour Paris | Caméra : travelling arrière-latéral qui découvre la ville et la tour | Lumière : crépuscule rose et orangé | Effets : fenêtres qui s'allument | Son : ville au loin, touches de balle", S, 86, (c) => {
    const k = lisse(c.p);
    const lm = acteur(c, "reconquete.paris.lm")?.p ?? [0, 0, 0];
    return E(c, viser([lm[0] + mel(10, 14, k), mel(2.6, 3.4, k), lm[2] + mel(16, 20, k)], [lm[0] - 2, 1.4, lm[2]], 46, 0.56, 0.62), "paris", { vignette: 0.3 });
  }),
  // B10 · « En juin 2022, à Wembley, l'Argentine bat l'Italie… »
  PL(L, "s05pB10", "Décor : un stade de nuit aux sièges rouges, une grande arche blanche au-dessus du toit, foule ciel / blanc et bleue | Personnages : Messi (ciel / blanc, brassard) qui dribble deux défenseurs en bleu génériques et sert un coéquipier-silhouette qui marque | Action : la finale de 2022 | Caméra : grue qui plonge du ciel vers le jeu en suivant Messi | Lumière : projecteurs, arche éclairée | Effets : titre « WEMBLEY — JUIN 2022 » | Son : foule, ballon frappé, filet", S, 93, (c) => {
    const k = lisse(c.p);
    const lm = acteur(c, "reconquete.wem.lm")?.p ?? [10, 0, 10];
    return E(c, viser(mel3([4, 100, -90], [10, 22, -62], k), [mel(lm[0], lm[0] + 6, k), 1.5, lm[2]], mel(56, 46, k), 0.5, 0.56), "wem", { vignette: 0.32 });
  }),
  // B11 · « … trois à zéro et remporte la Finalissima. »
  PL(L, "s05pB11", "Décor : la pelouse de nuit sous la grande arche blanche, tribunes en liesse | Personnages : Messi (ciel / blanc, brassard) qui lève une coupe dorée générique au milieu de ses coéquipiers qui sautent ; les adversaires bleus, mains sur les hanches | Action : la victoire « 3 – 0 », la Finalissima | Caméra : orbite lente en contre-plongée autour du groupe, l'arche en fond | Lumière : projecteurs, flashs | Effets : tableau « 3 – 0 », titre « FINALISSIMA », confettis | Son : ovation, confettis", S, 101, (c) => {
    const k = lisse(c.p);
    const f: V3 = [FETE[0], 0, FETE[1]];
    return E(c, viser(orbite(f, mel(15, 12.5, k), mel(PI_ + 0.55, PI_ + 0.2, k), mel(2.6, 3.2, k)), [f[0], 2.6, f[2]], 46, 0.5, 0.5), "wem", { vignette: 0.32 });
  }),
];
