/**
 * « Statue qui craque » — personnages (habitants) et événements calés sur les mots.
 * Repères [scène, mot] : voir histoires/recits/statue-craque.json (scène 1 = indice 0 ; `npx tsx scripts/mots.ts statue-craque`).
 * Apparences FIXES : Théo (13 ans, pyjama bleu rayé, cheveux bruns ébouriffés, échelle 0,9), deux policiers (képi bleu, moustache,
 * craquomètre), six voisins (robes de chambre, bonnets), la statue (pierre grise, long manteau ; yeux gris-bleu pâle luminescents la nuit).
 * Repère de la chambre : lit contre le mur ouest (x < 0), fenêtre au nord (z = -7), porte à l'est (x = +9) sur le couloir.
 */
import type { V3 } from "../../geo";
import type { Tenue } from "../../avatar";
import { type Etape, type Habitant, duree } from "../../ville/foule";
import { CH, CHAMBRE, RU, SOCLE, TENTE } from "./monde";

type Mot = (s: number, k: number) => number;

// ------------------------------------------------------------------ Tenues
export const T_THEO: Tenue = { genre: "figurant", peau: "#E8BE98", haut: "#4F78B8", bas: "#6E8FC4", chaussures: "#EDE6D8", cheveux: "#4A2F1F" };
export const T_POL1: Tenue = { genre: "figurant", peau: "#E0B08A", haut: "#1F3F7A", bas: "#162A52", chaussures: "#111114", cheveux: "#2A1D14" };
export const T_POL2: Tenue = { genre: "figurant", peau: "#C99A72", haut: "#1F3F7A", bas: "#162A52", chaussures: "#111114", cheveux: "#5A5A5A" };
export const T_VOISINS: Record<string, Tenue> = {
  v1: { genre: "figurant", peau: "#EDC29A", haut: "#E8D9C8", bas: "#6B4E6B", chaussures: "#7A4A5A", cheveux: "#7A4E2D", longs: "#7A4E2D", manteau: "#8E4B6B" },
  v2: { genre: "figurant", peau: "#D9AE8B", haut: "#E8E0D0", bas: "#4A5A66", chaussures: "#3A2A1E", cheveux: "#2B2118", manteau: "#3E6B5A" },
  v3: { genre: "dame", peau: "#E6B98F", haut: "#6A6FA8", bas: "#4A4E7E", chaussures: "#3A3A44", cheveux: "#B5B5B5", manteau: "#5B5F9A" },
  v4: { genre: "figurant", peau: "#C99A72", haut: "#EFE6D6", bas: "#5A4A3A", chaussures: "#2A2A30", cheveux: "#1F1A17", manteau: "#A8743A" },
  v5: { genre: "figurant", peau: "#EDC29A", haut: "#F0E6D2", bas: "#7A5A6A", chaussures: "#8A4A5A", cheveux: "#2B1E18", longs: "#2B1E18", manteau: "#C46A8A" },
  v6: { genre: "figurant", peau: "#DDB08A", haut: "#D8D8DC", bas: "#4A4F58", chaussures: "#2A2A30", cheveux: "#8A8A8A", lunettes: "#2A2A30", manteau: "#6C7C86" },
};
/** Bonnets des voisins (couleur du bonnet, pompon). */
export const BONNETS: Record<string, string> = { v1: "#E0C26A", v2: "#B34A3A", v3: "#D8D2C0", v4: "#2E5E7E", v5: "#F0E6D2", v6: "#4A6A8A" };
export const E_THEO = 0.9;
export const E_POL1 = 1.0;
export const E_POL2 = 1.06;
export const E_STATUE_CH = 0.62; // la statue dans la chambre (plus petite que sur la place)
export const E_STATUE_PLACE = 0.92;

// ------------------------------------------------------------------ Repères
export const NORD = Math.PI; // regarde vers -z
export const SUD = 0; // regarde vers +z
export const EST = Math.PI / 2; // regarde vers +x
export const OUEST = -Math.PI / 2;
/** Vers le centre de la place depuis (x, z). */
export const versCentre = (x: number, z: number) => Math.atan2(-x, -z);
export const H_LIT = 1.47; // pelvis d'un avatar assis sur le matelas (échelle 0,9)
export const H_COUCHE = 1.72; // plan médian d'un avatar couché sur le dos
export const THEO_ASSIS: V3 = CH([-7.5, 0, 0]);
export const THEO_COUCHE: V3 = CH([-5.2, 0, 0]);
export const THEO_RUE: V3 = RU([-6.0, 0, -2.4]);
export const POL1_RUE: V3 = RU([-3.9, 0, -4.9]);
export const POL2_RUE: V3 = RU([1.4, 0, -5.4]);
export const FOULE: Record<string, V3> = {
  v1: [-7.4, 0, 8.3],
  v2: [-5.9, 0, 9.1],
  v3: [-2.6, 0, 11.4],
  v4: [5.4, 0, 10.2],
  v5: [1.6, 0, 11.8],
  v6: [8.6, 0, 7.4],
};
export const THEO_PLACE: V3 = [0.2, 0, 8.0];
export const STATUE_FINAL: V3 = CH([-6.0, 0, 2.75]);
export const STATUE_PORTE: V3 = CH([9.9, 0, 0]);
export const STATUE_CHEMIN: V3 = CH([2.5, 0, 3.4]);
export const VITESSE_STATUE = 3.3;

// ------------------------------------------------------------------ Événements
export function evenements(mot: Mot): Record<string, number> {
  const fing = mot(5, 14);
  return {
    // scène 1 : le policier surgit, l'aiguille du craquomètre sursaute à chaque articulation citée
    polDebut: 0.1,
    polArrive: 1.45,
    spike0: mot(0, 8) + 0.05, // « craquer »
    spike1: mot(0, 13) + 0.1, // « doigts »
    spike2: mot(0, 16) + 0.1, // « cou »
    spike3: mot(0, 19) + 0.05, // « genoux »
    spike4: mot(0, 27) + 0.02, // « craquements »
    // scène 2 : sous la couverture, un doigt, la réponse très loin
    couche: mot(1, 7) - 0.1,
    tenteDe: mot(1, 7),
    craqueDoigt: mot(1, 14) + 0.05,
    repond: mot(1, 22) + 0.55,
    // scène 3 : le lendemain (jour gris), l'index plus plié
    jour0: mot(2, 0) - 0.15,
    chuchote: mot(2, 5),
    index: mot(2, 22) - 0.02,
    // scène 4 : la nuit suivante, le poignet, l'aube, le bras levé, les voisins en larmes
    nuit1: mot(3, 0) - 0.12,
    craquePoignet: mot(3, 7) + 0.12,
    aube0: mot(3, 8) - 0.3,
    aube1: mot(3, 12) + 0.9,
    leve0: mot(3, 12) - 0.05,
    larmes: mot(3, 17),
    avertit: mot(3, 21),
    apprend: mot(3, 26),
    // scène 5 : immobile, la lampe baisse, le craquement de cou qui ne vient pas de lui
    nuit2: mot(4, 0) - 0.12,
    lampe0: mot(4, 5),
    lampe1: mot(4, 13) + 0.7,
    craqueCou: mot(4, 18) + 0.1,
    tete0: mot(4, 20),
    craqueCou2: mot(4, 22) + 0.05,
    // scène 6 : il se retourne, la statue dans la chambre, doigts un à un, penchée sur le lit
    retourne: mot(5, 3) - 0.2,
    porte0: mot(5, 3) + 0.15,
    porte1: mot(5, 3) + 0.95,
    apparait: mot(5, 3) + 0.55,
    entre0: mot(5, 7),
    statueA: mot(5, 7) + duree(STATUE_PORTE, STATUE_CHEMIN, VITESSE_STATUE),
    statueB: mot(5, 7) + duree(STATUE_PORTE, STATUE_CHEMIN, VITESSE_STATUE) + duree(STATUE_CHEMIN, STATUE_FINAL, VITESSE_STATUE),
    fing,
    avance: mot(5, 18) + 0.2,
    penche: mot(5, 21),
  };
}

// ------------------------------------------------------------------ États animés partagés (statue, mains)
export type EtatStatue = {
  levee: number;
  ecart: number;
  coude: number;
  poignet: [number, number];
  roulis: number;
  doigts: [number, number, number, number, number];
  tete: [number, number];
  torse: number;
  yeux: number;
  eclairs: { epaule: number; coude: number; poignet: number; doigts: number[]; cou: number; index: number };
};
const bornes = (x: number) => Math.min(1, Math.max(0, x));
const lis = (x: number) => {
  const u = bornes(x);
  return u * u * (3 - 2 * u);
};
/** Éclat d'un craquement : plein pendant 0,07 s puis déclin sur 0,35 s. */
export const eclat = (T: number, t0: number, dur = 0.38): number => {
  const u = T - t0;
  if (u < -0.01 || u > dur) return 0;
  if (u < 0.07) return 1;
  return Math.pow(1 - (u - 0.07) / (dur - 0.07), 2);
};
/** Marche par paliers : 0 → 1 en passant par des étapes (le bras de pierre se lève par à-coups). */
const paliers = (T: number, t0: number, pas: Array<[number, number]>): number => {
  let v = 0;
  let prev = 0;
  for (const [dt, haut] of pas) {
    const a = t0 + dt;
    v = prev + (haut - prev) * lis((T - a) / 0.16);
    if (T < a + 0.16) return v;
    prev = haut;
  }
  return prev;
};
const BASE_DOIGTS: [number, number, number, number, number] = [0.22, 0.0, 0.2, 0.26, 0.32];

/** Statue de la place : index qui se plie (jour 1), poignet (nuit 2), bras levé à l'aube, tête qui tourne (nuit 3). */
export function etatStatuePlace(T: number, ev: Record<string, number>): EtatStatue {
  const k = lis((T - ev.index) / 0.32);
  const surs = 1 + 0.16 * Math.sin(Math.min(1, Math.max(0, (T - ev.index) / 0.32)) * Math.PI);
  const index = k * 0.82 * surs;
  const leve = paliers(T, ev.leve0, [[0, 0.33], [0.26, 0.7], [0.52, 1.0]]);
  const poignetOn = lis((T - ev.craquePoignet) / 0.25);
  const doigts: EtatStatue["doigts"] = [BASE_DOIGTS[0] + 0.12 * leve, Math.max(index, 0), BASE_DOIGTS[2] + 0.1 * leve, BASE_DOIGTS[3] + 0.08 * leve, BASE_DOIGTS[4] + 0.06 * leve];
  const cou = lis((T - ev.tete0) / 1.0);
  return {
    levee: -2.92 * leve,
    ecart: 0.14 + 0.24 * leve,
    coude: -0.12 - 0.5 * leve,
    poignet: [0.5 * poignetOn * (1 - 0.3 * leve), 0],
    roulis: 0.8,
    doigts,
    tete: [1.25 * cou, -0.05 * cou],
    torse: 0,
    yeux: lis((T - ev.tete0) / 0.5),
    eclairs: {
      epaule: eclat(T, ev.leve0 + 0.02),
      coude: eclat(T, ev.leve0 + 0.28),
      poignet: Math.max(eclat(T, ev.leve0 + 0.54), eclat(T, ev.craquePoignet)),
      doigts: [0, 0, 0, 0, 0],
      cou: Math.max(eclat(T, ev.craqueCou), eclat(T, ev.craqueCou2)),
      index: Math.max(eclat(T, ev.index + 0.05), eclat(T, ev.repond)),
    },
  };
}

/** Statue dans la chambre : bras le long du corps, yeux lumineux, doigts qui se replient un à un, buste qui se penche sur le lit. */
export function etatStatueChambre(T: number, ev: Record<string, number>): EtatStatue {
  const leve = lis((T - (ev.fing - 1.0)) / 0.7); // l'avant-bras remonte devant la poitrine
  const pli = (i: number) => lis((T - (ev.fing + 0.25 * i)) / 0.2);
  const doigts: EtatStatue["doigts"] = [0.12 + 0.78 * pli(0), 0.82 + 0.1 * pli(1), 0.2 + 0.7 * pli(2), 0.26 + 0.64 * pli(3), 0.32 + 0.6 * pli(4)];
  const pench = lis((T - ev.avance) / 1.3);
  return {
    levee: -0.35 * leve * (1 - pench) - 1.9 * pench,
    ecart: 0.12,
    coude: -1.45 * leve * (1 - pench) - 0.15 * pench,
    poignet: [0.1, 0],
    roulis: -1.35 * leve,
    doigts,
    tete: [0.05 * Math.sin(T * 0.8) + 0.65 * pench, 0.1 - 0.35 * pench],
    torse: 0.6 * pench,
    yeux: lis((T - ev.apparait) / 0.35),
    eclairs: { epaule: 0, coude: 0, poignet: 0, doigts: [0, 1, 2, 3, 4].map((i) => eclat(T, ev.fing + 0.25 * i)), cou: 0, index: 0 },
  };
}

/** Repli des doigts de la main droite de Théo (pouce, index, majeur, annulaire, auriculaire). */
export function doigtsTheo(T: number, ev: Record<string, number>): [number, number, number, number, number] {
  // scène 1 : le pouce pousse l'index, prêt à faire craquer
  if (T < ev.couche) {
    const k = 0.55 + 0.08 * Math.sin(T * 6);
    return [0.55, T < 9 ? k : 0.2, 0.18, 0.2, 0.22];
  }
  // sous la couverture : l'index est replié et poussé, craque à `craqueDoigt`, se détend
  const avant = lis((T - (ev.craqueDoigt - 1.0)) / 0.8);
  const apres = lis((T - ev.craqueDoigt) / 0.12);
  const idx = 0.2 + 0.7 * avant * (1 - apres);
  return [0.5 + 0.2 * avant * (1 - apres), idx, 0.2, 0.22, 0.25];
}

// ------------------------------------------------------------------ Aides
const dep = (id: string, tenue: Tenue, graine: number, echelle: number, etapes: Etape[], extra: Partial<Habitant> = {}): Habitant => ({ id, tenue, graine, echelle, etapes, ...extra });
const pt = (t: number, p: V3, mode: Etape["mode"], ry: number | undefined, emotion: Etape["emotion"], extra: Partial<Etape> = {}): Etape => ({ t, p, mode, ry, emotion, ...extra });

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const out: Habitant[] = [];
  const marche = (a: V3, b: V3, v = 3) => duree(a, b, v);

  // ---------------- RUE (scène 1) : Théo, un policier qui surgit, un autre au fond
  out.push(
    dep("theoRue", T_THEO, 0.3, E_THEO, [
      pt(-1, THEO_RUE, "debout", SUD, "attente"),
      pt(mot(0, 8), THEO_RUE, "debout", SUD, "attente"),
      pt(mot(0, 8) + 0.1, THEO_RUE, "debout", SUD, "surpris"),
      pt(mot(0, 13), THEO_RUE, "debout", SUD, "inquiet"),
    ]),
  );
  const pA: V3 = RU([-0.6, 0, -5.4]);
  out.push(
    dep("pol1", T_POL1, 0.6, E_POL1, [
      pt(-1, pA, "debout", EST, "resolu"),
      pt(ev.polDebut, pA, "marche", undefined, "resolu"),
      pt(ev.polArrive, POL1_RUE, "debout", SUD, "colere"),
      pt(mot(0, 20), POL1_RUE, "debout", SUD, "resolu"),
    ]),
  );
  out.push(dep("pol2", T_POL2, 1.1, E_POL2, [pt(-1, POL2_RUE, "debout", SUD, "resolu"), pt(mot(0, 22), POL2_RUE, "debout", SUD, "colere")]));

  // ---------------- CHAMBRE : Théo, assis dans le lit, couché, assis (poignet), couché raide, se retourne
  // (position et posture de Théo sont calculées par Decor : seule la ligne des émotions compte ici)
  const pa = THEO_ASSIS;
  out.push(
    dep("theo", T_THEO, 0.5, E_THEO, [
      pt(-1, pa, "debout", EST, "curieux"),
      pt(ev.couche, pa, "debout", EST, "attente"),
      pt(ev.craqueDoigt, pa, "debout", EST, "inquiet"),
      pt(mot(1, 15), pa, "debout", EST, "effraye"),
      pt(mot(1, 17), pa, "debout", EST, "inquiet"),
      pt(mot(1, 21), pa, "debout", EST, "effraye"),
      pt(ev.nuit1 - 0.3, pa, "debout", EST, "resolu"),
      pt(ev.craquePoignet + 0.1, pa, "debout", EST, "inquiet"),
      pt(ev.nuit2 + 0.1, pa, "debout", EST, "attente"),
      pt(mot(4, 5), pa, "debout", EST, "effraye"),
      pt(ev.craqueCou, pa, "debout", EST, "effraye"),
      pt(ev.retourne, pa, "debout", EST, "effraye"),
    ]),
  );
  // sous la couverture : tente ouverte au loin (même chambre, hors de la pièce)
  const tente = CH(TENTE);
  out.push(
    dep("theoTente", T_THEO, 0.5, E_THEO, [
      pt(-1, [tente[0] + 1.3, 0, tente[2]], "allonge", EST, "attente", { h: 0.25 }),
      pt(mot(1, 14) + 0.2, [tente[0] + 1.3, 0, tente[2]], "allonge", EST, "inquiet", { h: 0.25 }),
      pt(mot(1, 15), [tente[0] + 1.3, 0, tente[2]], "allonge", EST, "effraye", { h: 0.25 }),
    ]),
  );
  // la statue : seule la position et le cap servent (le corps est dessiné par Decor)
  const cheminA = STATUE_CHEMIN;
  const tA = ev.statueA;
  const tB = ev.statueB;
  out.push(
    dep("statue", T_POL1, 0.1, E_STATUE_CH, [
      pt(-1, STATUE_PORTE, "debout", OUEST, "sinistre"),
      pt(ev.entre0, STATUE_PORTE, "marche", undefined, "sinistre"),
      pt(tA, cheminA, "marche", undefined, "sinistre"),
      pt(tB, STATUE_FINAL, "debout", NORD, "sinistre"),
    ]),
  );

  // ---------------- PLACE : la foule des voisins (jour gris puis aube), Théo parmi eux
  const ordre = ["v1", "v2", "v3", "v4", "v5", "v6"];
  ordre.forEach((id, i) => {
    const p = FOULE[id];
    const ry = versCentre(p[0], p[2]);
    const e: Etape[] = [pt(ev.jour0 - 0.3, p, "debout", ry, "inquiet"), pt(ev.larmes - 0.1, p, "debout", ry, "inquiet"), pt(ev.larmes + 0.05 * i, p, "debout", ry, "larmes")];
    out.push(dep(id, T_VOISINS[id], 0.8 + i * 0.37, id === "v1" || id === "v5" ? 0.98 : id === "v3" ? 0.92 : 1.03, e));
  });
  out.push(
    dep("theoPlace", T_THEO, 0.3, E_THEO, [
      pt(ev.jour0 - 0.3, THEO_PLACE, "debout", versCentre(THEO_PLACE[0], THEO_PLACE[2]), "inquiet"),
      pt(mot(2, 26), THEO_PLACE, "debout", versCentre(THEO_PLACE[0], THEO_PLACE[2]), "effraye"),
    ]),
  );
  return out;
}

/** Cap de `de` vers `vers` (lacet d'avatar). */
function versChambre(de: V3, vers: V3): number {
  return Math.atan2(vers[0] - de[0], vers[2] - de[2]);
}
export { CHAMBRE, SOCLE };
