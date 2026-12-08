/**
 * « Dans ce train de nuit… » — acteurs, événements et marche du train, tout calé sur les MOTS de la voix (`mot(scène, k)`, scène 1 = indice 0).
 * Le train roule vers +x ; la voiture ne bouge pas, ce sont les décors qui défilent : `s(T)` = distance parcourue (intégrale de la vitesse).
 * Profil de vitesse : roule, FREINE à « arrêt » (la gare vide, personne sur le quai), repart à « repart », puis entre dans un tunnel pendant « Pas celui-là… ses doigts tremblent ».
 * Acteurs (évaluateur de l'hôpital : étapes, marche à phase de distance, attitudes fondues) :
 *   noe   : Noé, 25 ans, sac à dos, veste sombre ; il tient la moufle et le ticket (scène 2), remonte le couloir, passe devant le contrôleur, entre dans le neuf, s'assoit sur la couchette.
 *   ctrl  : le contrôleur (casquette, sifflet, mains qui tremblent) ; pose la couverture et le pain dans le trois (scène 1), barre le neuf (scène 4), raconte (scènes 7-8).
 *   pere  : l'homme aux tempes grises, endormi sur la couchette haute (tête côté porte, manteau de cheminot sur les genoux) ; il ouvre les yeux, puis serre Noé dans ses bras.
 *   jeune : le jeune cheminot du souvenir (quai enneigé, il y a vingt-cinq ans) : il pose son bébé sur le banc avec une moufle.
 */
import type { V3 } from "../../geo";
import type { Tenue } from "../../avatar";
import { borne } from "../../maths";
import { tempsMot, type Minutage, type RecitBlocs } from "../../decoupage";
import { evaluer, type Act, type ActeurH, type Etape, type Hab } from "../hopital/histoire";
import { C9, FB, LONG, NC, TUNNEL, XC0, CW, GARE, HAUT_Y, bas, cc, fb, xPorte } from "./monde";
import { allongeDort, allongeEveille, assisEtreint, assisRegarde, coeur, depose, fige, marche, melPose, montre, pose, repos, sifflet, sm, tend, yawVers } from "./poses";

export const PI = Math.PI;
type Mot = (s: number, k: number) => number;
export type Ev = Record<string, number>;
const AVANCE = 0.06;
/** Instant d'un plan qui démarre sur le mot (instant du mot − avance) : les téléportations se font exactement là. */
export const coupe = (t: number) => t - AVANCE - 0.004;
const LOIN: V3 = [0, 0, -420];

// ------------------------------------------------------------------ Tenues
export const T_NOE: Tenue = { genre: "figurant", peau: "#EBC09C", haut: "#2E3850", bas: "#3C4156", chaussures: "#22242C", cheveux: "#3A2A1C", sac: "#7A5A38" };
export const T_CTRL: Tenue = { genre: "figurant", peau: "#E0B38C", haut: "#1F2D52", bas: "#1B2540", chaussures: "#14161C", cheveux: "#9A9AA2", casquette: "#1F2D52" };
export const T_PERE: Tenue = { genre: "figurant", peau: "#E6B98F", haut: "#8FA6C4", bas: "#2E3446", chaussures: "#2A2420", cheveux: "#6A4A30" };
export const T_JEUNE: Tenue = { genre: "figurant", peau: "#EBC09C", haut: "#26385E", bas: "#1E2638", chaussures: "#1A1A20", cheveux: "#4A3020", casquette: "#26385E" };

// ------------------------------------------------------------------ Événements
export function evenements(mot: Mot): Ev {
  const e: Ev = {
    s0: mot(0, 0), s1: mot(1, 0), s2: mot(2, 0), s3: mot(3, 0), s4: mot(4, 0), s5: mot(5, 0), s6: mot(6, 0), s7: mot(7, 0), s8: mot(8, 0),
    // 1 : la règle
    compart: mot(0, 6), interdit: mot(0, 14), asseoir: mot(0, 17), ctrlM: mot(0, 19), pose: mot(0, 21), couv: mot(0, 23), pain: mot(0, 26), chocolat: mot(0, 28), soir: mot(0, 30), personne0: mot(0, 32),
    // 2 : l'indice
    ans: mot(1, 3), parents: mot(1, 9), moufle: mot(1, 11), ticket: mot(1, 15), gare: mot(1, 21), trainM: mot(1, 24), compNeuf: mot(1, 27), neuf: mot(1, 28),
    // 3 : le couloir
    couloir: mot(2, 3), lanternes: mot(2, 5), vitres: mot(2, 9), arret: mot(2, 12), personne: mot(2, 13), monte: mot(2, 15), descend: mot(2, 18), repart: mot(2, 22), meme: mot(2, 24),
    // 4 : le contrôleur
    devant: mot(3, 0), neuf3: mot(3, 2), ctrl3: mot(3, 4), barre: mot(3, 6), sifflet: mot(3, 13), pas: mot(3, 15), monsieur: mot(3, 17), cetteNuit: mot(3, 19), guil: mot(3, 21), doigts: mot(3, 23), tremblent: mot(3, 24),
    // 5 : le compartiment neuf
    passe: mot(4, 1), homme: mot(4, 3), tempes: mot(4, 5), dort: mot(4, 7), manteau: mot(4, 9), genoux: mot(4, 14), sous: mot(4, 15), couchette: mot(4, 18), vide: mot(4, 19), couv5: mot(4, 22), pain5: mot(4, 24), carte: mot(4, 28), reserve: mot(4, 30), noeM: mot(4, 32), prenom: mot(4, 36),
    // 6 : les moufles
    couv6: mot(5, 2), moufle6: mot(5, 4), rouge: mot(5, 5), sors: mot(5, 7), mienne: mot(5, 9), cote: mot(5, 10), elles: mot(5, 13), paire: mot(5, 16),
    // 7 : la vérité
    ctrl7: mot(6, 1), murmure: mot(6, 2), ilYa: mot(6, 5), vingtcinq: mot(6, 8), jeune: mot(6, 11), laisse: mot(6, 14), bebe: mot(6, 16), gare7: mot(6, 19), moufle7: mot(6, 22), rien: mot(6, 26), depuis: mot(6, 27), reprend: mot(6, 29), chaqueNuit: mot(6, 32), cas: mot(6, 35), fils: mot(6, 38), monterait: mot(6, 40),
    // 8 : la raison de la règle
    savait: mot(7, 2), compart8: mot(7, 6), reviendrais: mot(7, 8), alors: mot(7, 9), compagnie: mot(7, 11), garde8: mot(7, 13), vide8: mot(7, 15), chaque: mot(7, 17), wagon: mot(7, 18), regle: mot(7, 20), pourMoi: mot(7, 23),
    // 9 : les retrouvailles
    assieds: mot(8, 1), couch9: mot(8, 4), homme9: mot(8, 5), ouvre: mot(8, 6), yeux: mot(8, 8), regarde: mot(8, 9), moufles9: mot(8, 11), puisMoi: mot(8, 12), tu: mot(8, 15), temps: mot(8, 19), noe9: mot(8, 20), il9: mot(8, 22), laisse9: mot(8, 24), jamais: mot(8, 26), pendant: mot(8, 29), place: mot(8, 36), etToi: mot(8, 37), garde9: mot(8, 41), saches: mot(8, 48),
  };
  e.hug = e.il9;
  return e;
}

// ------------------------------------------------------------------ Marche du train
export const VITESSE = 11;
function vitesseDe(ev: Ev): (T: number) => number {
  const tA = ev.arret - 0.75;
  const tB = ev.arret + 0.85;
  const tC = ev.repart - 0.25;
  const tD = ev.repart + 1.8;
  return (T) => VITESSE * (1 - sm((T - tA) / (tB - tA)) * (1 - sm((T - tC) / (tD - tC))));
}
/** Distance parcourue s(T) : intégrale numérique, tabulée (pas de 1/60 s). */
function distanceDe(vit: (T: number) => number): (T: number) => number {
  const pas = 1 / 60;
  const tab: number[] = [0];
  for (let i = 1; i <= 100 * 60; i++) tab.push(tab[i - 1] + vit((i - 0.5) * pas) * pas);
  return (T) => {
    const x = Math.max(0, T) / pas;
    const i = Math.min(tab.length - 2, Math.floor(x));
    return tab[i] + (tab[i + 1] - tab[i]) * (x - i);
  };
}

// ------------------------------------------------------------------ Lieux
export const COULOIR_Z = 0.3;
export const xp = (i: number) => xPorte(i);
const CTRL_BARRE: V3 = [xPorte(9) + 0.3, 0, -0.35];
const NOE_ARRET: V3 = [xPorte(9) - 2.0, 0, 0.4];
const NOE_BERCEAU: V3 = [cc(9) - 0.6, 0, -6.1];
const NOE_ASSIS: V3 = [cc(9) + 0.45, 0, -7.2];
const PERE_ASSIS: V3 = [cc(9) - 0.45, 0, -7.2];
export const PERE_LIT: V3 = [cc(9) - 2.65, HAUT_Y + 0.3, -7.55];
export const QUAI_BANC: V3 = fb(0, 0, 4.3);
const BANC_DEVANT: V3 = fb(-0.1, 0, 2.95);

const W = (t: number, p: V3, o: Partial<Etape> = {}): Etape => ({ t, p, ...o });

export type DonneesTrain = {
  mot: Mot;
  ev: Ev;
  habitants: Hab[];
  acteur: (id: string, T: number) => ActeurH | null;
  finNarration: number;
  fin: number;
  /** distance parcourue par le train à l'instant T, et vitesse */
  s: (T: number) => number;
  vit: (T: number) => number;
  /** abscisse monde de l'origine de la gare et du tunnel (le décor est placé en x − s(T)) */
  gareX: number;
  tunnelX: number;
};

export function habitants(ev: Ev): Hab[] {
  const H: Hab[] = [];
  const add = (id: string, tenue: Tenue, graine: number, etapes: Etape[], echelle = 1) => H.push({ id, tenue, echelle, graine, etapes: etapes.sort((a, b) => a.t - b.t) });
  const R: Act = (T, g) => repos(T, g);

  // ============================================================== Noé
  const regardeV = (p: V3, ry: number, cible: V3, tang = 0.05): Act => (T, g) => fige(T, g, yawVers(p, ry, cible) * 0.9, tang);
  const montreN: Act = (T, g) => melPose(repos(T, g), montre(T, g, 1, 0.0), sm((T - (ev.moufle - 0.45)) / 0.5));
  const p1: V3 = [38.5, 0, 0.55];
  const noe: Etape[] = [
    W(0, p1, { absent: true }),
    W(coupe(ev.s1), p1, { saut: true, ry: -PI / 2, act: montreN, emo: "neutre" }),
    W(ev.s2 - 0.3, p1, { ry: -PI / 2, act: montreN, emo: "neutre", fond: 0.4 }),
    W(ev.s2 + 0.25, p1, { ry: PI / 2, act: R, emo: "triste", fond: 0.5 }),
    W(ev.s3 - 0.4, NOE_ARRET, { mv: "marche", ry: PI / 2, act: (T, g) => fige(T, g, 0, 0.05), emo: "inquiet" }),
    W(ev.passe - 0.15, NOE_ARRET, { ry: PI / 2, act: (T, g) => fige(T, g, 0, 0.05), emo: "inquiet" }),
    W(ev.passe + 0.3, [xp(9) - 0.9, 0, -0.55], { mv: "marche" }),
    W(ev.passe + 0.75, [xp(9) - 0.2, 0, -1.3], { mv: "marche" }),
    W(ev.passe + 1.15, [xp(9), 0, -2.5], { mv: "marche" }),
    W(ev.homme - 0.3, [xp(9), 0, -3.5], { mv: "marche" }),
    W(ev.sous - 0.2, NOE_BERCEAU, { mv: "marche", ry: PI, act: regardeV(NOE_BERCEAU, PI, bas(9, -1.2, 1.9), 0.25), emo: "surpris", fond: 0.4 }),
    W(ev.carte - 0.2, NOE_BERCEAU, { ry: PI, act: regardeV(NOE_BERCEAU, PI, bas(9, -1.85, 1.6), 0.4), emo: "surpris" }),
    W(ev.prenom + 0.3, NOE_BERCEAU, { ry: PI, act: (T, g) => coeur(T, g, 0), emo: "triste", fond: 0.6 }),
    W(ev.s5 + 0.9, NOE_BERCEAU, { ry: PI, act: (T, g) => melPose(repos(T, g, 0, 0.35), depose(T, g, 0.35), sm((T - (ev.sors - 0.2)) / 0.4)), emo: "triste" }),
    W(ev.sors + 0.25, NOE_BERCEAU, { ry: PI, act: (T, g) => melPose(repos(T, g, 0, 0.35), depose(T, g, 0.45), sm((T - (ev.sors - 0.2)) / 0.4)), emo: "triste", objet: "moufle", fond: 0.1 }),
    W(ev.cote - 0.45, NOE_BERCEAU, { ry: PI, act: (T, g) => depose(T, g, 0.8), emo: "triste", objet: "moufle", fond: 0.5 }),
    W(ev.cote + 0.35, NOE_BERCEAU, { ry: PI, act: (T, g) => melPose(depose(T, g, 0.8), repos(T, g, 0, 0.3), sm((T - (ev.cote + 0.5)) / 0.6)), emo: "triste", objet: "", fond: 0.4 }),
    W(ev.paire + 0.3, NOE_BERCEAU, { ry: PI, act: (T, g) => repos(T, g, 0, 0.3), emo: "larmes", fond: 0.8 }),
    W(ev.s6 + 0.2, NOE_BERCEAU, { ry: PI / 2 + 0.5, act: regardeV(NOE_BERCEAU, PI / 2 + 0.5, [xp(9), 1.8, -3.2], 0.1), emo: "triste", fond: 0.8 }),
    W(ev.compart8 - 0.2, NOE_BERCEAU, { ry: PI / 2 + 0.5, act: regardeV(NOE_BERCEAU, PI / 2 + 0.5, [xp(9), 1.8, -3.2], 0.15), emo: "larmes", fond: 0.8 }),
    W(ev.s8 - 0.15, NOE_BERCEAU, { ry: PI, act: (T, g) => repos(T, g, 0, 0.3), emo: "larmes", fond: 0.5 }),
    W(ev.s8 + 0.02, NOE_ASSIS, { saut: true, ry: 0, act: (T, g) => assisRegarde(T, g, 1.5, 0, 0, 0), emo: "larmes", fond: 0.4 }),
    W(ev.moufles9 - 0.3, NOE_ASSIS, { ry: 0, act: (T, g) => assisRegarde(T, g, 1.5, -0.2, -0.35, 0), emo: "larmes", fond: 0.5 }),
    W(ev.puisMoi, NOE_ASSIS, { ry: 0, act: (T, g) => assisRegarde(T, g, 1.5, -0.1, 0.05, 0), emo: "larmes", fond: 0.4 }),
    W(coupe(ev.hug), [NOE_ASSIS[0] + 0.1, 0, NOE_ASSIS[2]], { saut: true, ry: -PI / 2, act: (T, g) => assisEtreint(T, g, 1.5, -1, sm((T - ev.hug) / 0.6)), emo: "larmes", fond: 0.2 }),
  ];
  add("noe", T_NOE, 7, noe);

  // ============================================================== Le contrôleur
  const porte3 = xp(3);
  const berc3: V3 = [cc(3) - 0.2, 0, -6.1];
  const tasEnMain: Act = (T, g) => melPose(repos(T, g), pose({ torse: 0.04, tete: [0, 0.2], brasG: { x: -1.2, z: 0.1, pli: -1.0 }, brasD: { x: -1.2, z: -0.1, pli: -1.0 } }), 1);
  const poseCouv: Act = (T, g) => depose(T, g, sm((T - (ev.pose - 0.5)) / 0.55) * (1 - 0.5 * sm((T - (ev.chocolat + 0.1)) / 0.5)), 0);
  const barreA: Act = (T, g) => sifflet(T, g, sm((T - (ev.doigts - 0.3)) / 0.5) * 1 + 0.12, sm((T - (ev.barre - 0.35)) / 0.35) * (1 - sm((T - (ev.passe + 0.15)) / 0.35)), 0);
  const ctrl: Etape[] = [
    W(0, [porte3 - 2.6, 0, COULOIR_Z], { ry: PI / 2, mv: "plateau", objet: "tas", act: tasEnMain }),
    W(1.1, [porte3, 0, COULOIR_Z], { mv: "plateau" }),
    W(2.2, [porte3, 0, -3.4], { mv: "plateau" }),
    W(4.3, berc3, { mv: "plateau", ry: PI, act: poseCouv, emo: "neutre" }),
    W(ev.couv + 0.15, berc3, { ry: PI, act: poseCouv, objet: "pain" }),
    W(ev.chocolat + 0.25, berc3, { ry: PI, act: poseCouv, objet: "" }),
    W(ev.soir - 0.3, berc3, { ry: PI, act: R }),
    W(ev.soir + 0.7, [porte3, 0, -3.4], { mv: "marche" }),
    W(ev.s1 - 0.2, [porte3, 0, COULOIR_Z], { mv: "marche" }),
    W(ev.s1 + 0.1, [porte3 + 6, 0, COULOIR_Z], { mv: "marche", absent: true }),
    W(coupe(ev.s3), CTRL_BARRE, { saut: true, ry: -PI / 2, act: barreA, emo: "inquiet" }),
    W(ev.passe + 0.2, CTRL_BARRE, { ry: -PI / 2, act: barreA, emo: "inquiet" }),
    W(ev.passe + 0.9, [CTRL_BARRE[0] + 1.3, 0, CTRL_BARRE[2]], { mv: "marche", ry: -PI / 2, act: (T, g) => sifflet(T, g, 0.5, 0, yawVers(CTRL_BARRE, -PI / 2, [xp(9) - 1, 1.5, -3])), emo: "inquiet" }),
    W(coupe(ev.s6), [xp(9) - 0.3, 0, -3.3], { saut: true, ry: PI, act: (T, g) => sifflet(T, g, 0.35, 0, 0), emo: "triste" }),
    W(ev.s8 + 1.5, [xp(9) - 0.3, 0, -3.3], { ry: PI, act: (T, g) => sifflet(T, g, 0.2, 0, 0), emo: "apaise", fond: 0.6 }),
    W(ev.ouvre - 0.2, [xp(9) - 0.3, 0, -3.3], { ry: PI, act: R, emo: "apaise", fond: 0.6 }),
    W(ev.ouvre + 0.9, [xp(9), 0, -0.6], { mv: "marche" }),
    W(ev.ouvre + 1.9, [xp(9) + 3.5, 0, COULOIR_Z], { mv: "marche", absent: true }),
  ];
  add("ctrl", T_CTRL, 4, ctrl);

  // ============================================================== L'homme aux tempes grises
  const pereAssis: Act = (T, g) => assisEtreint(T, g, 1.5, 1, sm((T - ev.hug) / 0.6));
  const pere: Etape[] = [
    W(0, PERE_LIT, { ry: -PI / 2, rx: -PI / 2, act: (T, g) => allongeDort(T, g), emo: "dort" }),
    W(ev.ouvre - 0.05, PERE_LIT, { ry: -PI / 2, rx: -PI / 2, act: (T, g) => allongeDort(T, g), emo: "dort", fond: 0.2 }),
    W(ev.ouvre + 0.1, PERE_LIT, { ry: -PI / 2, rx: -PI / 2, act: (T, g) => allongeEveille(T, g, 0.0, 0), emo: "neutre", fond: 0.3 }),
    W(ev.regarde, PERE_LIT, { ry: -PI / 2, rx: -PI / 2, act: (T, g) => allongeEveille(T, g, -0.5, 1), emo: "surpris", fond: 0.5 }),
    W(ev.puisMoi - 0.1, PERE_LIT, { ry: -PI / 2, rx: -PI / 2, act: (T, g) => allongeEveille(T, g, 0.5, 1), emo: "apaise", fond: 0.6 }),
    W(coupe(ev.hug), PERE_ASSIS, { saut: true, ry: PI / 2, rx: 0, act: pereAssis, emo: "larmes", fond: 0.1 }),
  ];
  add("pere", T_PERE, 9, pere);

  // ============================================================== Le jeune cheminot du souvenir
  const marcheP = (T: number, g: number) => repos(T, g);
  const jeune: Etape[] = [
    W(0, fb(-13, 0, 3.2), { absent: true }),
    W(ev.ilYa - 0.9, fb(-13, 0, 3.2), { saut: true, ry: PI / 2, objet: "paquet", mv: "plateau" }),
    W(ev.bebe - 0.15, BANC_DEVANT, { mv: "plateau", ry: 0 }),
    W(ev.bebe + 0.6, BANC_DEVANT, { ry: 0, objet: "paquet", act: (T, g) => depose(T, g, sm((T - (ev.bebe - 0.05)) / 0.5), 0), emo: "triste", fond: 0.3 }),
    W(ev.gare7 - 0.1, BANC_DEVANT, { ry: 0, objet: "", act: (T, g) => depose(T, g, 1 - sm((T - ev.gare7) / 0.6), 0), emo: "triste", fond: 0.2 }),
    W(ev.moufle7 + 0.3, BANC_DEVANT, { ry: 0, act: (T, g) => fige(T, g, 0, 0.5), emo: "larmes", fond: 0.5 }),
    W(ev.rien - 0.7, BANC_DEVANT, { ry: 0, act: marcheP, emo: "larmes" }),
    W(ev.rien + 0.8, fb(8, 0, 3.2), { mv: "marche" }),
    W(ev.rien + 3, fb(22, 0, 3.2), { mv: "marche", absent: true }),
  ];
  add("jeune", T_JEUNE, 11, jeune);
  void [LOIN, borne, FB, LONG, NC, TUNNEL, XC0, CW, GARE, C9, coeur, tend, marche];
  return H;
}

// ------------------------------------------------------------------ Préparation (branchement sur le moteur)
export function preparerTrain(r: RecitBlocs, m: Minutage): DonneesTrain {
  const mot = (s: number, k: number) => tempsMot(r, m, s, k);
  const ev = evenements(mot);
  const hab = habitants(ev);
  const index = new Map(hab.map((h) => [h.id, h]));
  const vit = vitesseDe(ev);
  const s = distanceDe(vit);
  const finNarration = m.mots.length ? m.mots[m.mots.length - 1].fin : m.duree;
  const cache = new Map<string, ActeurH | null>();
  // la gare vide se plaque devant la voiture au moment de l'arrêt ; le tunnel avale le train de la tête aux jambes entre « Pas celui-là » et « Je passe »
  const gareX = s(ev.arret + 0.9) - 8;
  const tunnelX = s(ev.pas - 0.15) + LONG;
  return {
    mot,
    ev,
    habitants: hab,
    finNarration,
    fin: Math.max(m.duree, m.dureeMin ?? 0),
    s,
    vit,
    gareX,
    tunnelX,
    acteur: (id, T) => {
      const h = index.get(id);
      if (!h) return null;
      const cle = `${id}|${Math.round(T * 600)}`;
      if (cache.has(cle)) return cache.get(cle)!;
      const a = evaluer(h, T);
      if (cache.size > 6000) cache.clear();
      cache.set(cle, a);
      return a;
    },
  };
}
