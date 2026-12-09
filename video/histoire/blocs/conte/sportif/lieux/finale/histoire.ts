/**
 * Lieu « finale » — personnages et événements calés sur les MOTS (`npx tsx scripts/mots.ts sportif-jordan`) :
 *   scène 5 (indice 5), mots 135 à la fin (382,4–416,2 s) : finale NBA 1998, match n°6 — Utah mène 86-85, vol de balle, course, tir à six mètres, 87-86, sixième titre.
 *   scène 6 (indice 6), mots 18–71 (424,5–446,0 s) : Wizards (2000-2003) — bureau, retour comme joueur (septembre 2001), deux saisons, dernier match le 16 avril 2003, ovation.
 * Identifiants `finale.*`. Maillots génériques SANS inscription ni numéro : Bulls = rouge/noir (cast.ts), Jazz = violet/or, Wizards = bleu nuit/bronze.
 * Repère de l'arène : voir monde.ts (le panier décisif est à x = +20,2 ; Jordan tire depuis ≈ (10,4 ; −4,4)).
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import { type Etape, type Habitant } from "../../../../ville/foule";
import { T_MJ_PRO, T_MJ_WIZARDS, T_MJ_COSTUME } from "../../cast";
import { BUREAU, FAUTEUIL, H_FAUTEUIL, PX, PY, BW } from "./monde";

type Mot = (s: number, k: number) => number;
const PI = Math.PI;
export const S5 = 5;
export const S6 = 6;
export const H_BANC = 0.98; // bassin d'un joueur assis sur le banc (assise à 0,9)

// ------------------------------------------------------------------ tenues (génériques, aucune inscription)
const jazz = (peau: string, cheveux: string): Tenue => ({ genre: "figurant", peau, haut: "#6B3FA0", bas: "#E3B53A", chaussures: "#F2F2F2", cheveux });
const bulls = (peau: string, cheveux: string): Tenue => ({ genre: "figurant", peau, haut: "#D6252B", bas: "#1B1B1F", chaussures: "#F2F2F2", cheveux });
const wiz = (peau: string, cheveux: string): Tenue => ({ genre: "figurant", peau, haut: "#1B2A57", bas: "#1B2A57", chaussures: "#F2F2F2", cheveux });
const adv = (peau: string, cheveux: string): Tenue => ({ genre: "figurant", peau, haut: "#E6E8EE", bas: "#9AA2B4", chaussures: "#1B1B1F", cheveux });
export const T_MALONE = jazz("#6B4630", "#0C0A09");
export const T_STOCKTON = jazz("#EDBE98", "#7A5A38");
export const T_JAZZ3 = jazz("#A8714A", "#17120F");
export const T_JAZZ4 = jazz("#8A5A3C", "#0C0A09");
export const T_JAZZ5 = jazz("#F0C4A0", "#3A2A20");
export const T_BULLS1 = bulls("#8A5A3C", "#17120F");
export const T_BULLS2 = bulls("#EDBE98", "#B9B9B9");
export const T_BULLS3 = bulls("#6B4630", "#0C0A09");
export const T_BULLS4 = bulls("#C9966C", "#3A2A20");
export const T_ARBITRE: Tenue = { genre: "figurant", peau: "#E6B48C", haut: "#C8CCD4", bas: "#1B1B1F", chaussures: "#1B1B1F", cheveux: "#3A2A20" };
export const T_ENTRAINEUR: Tenue = { genre: "figurant", peau: "#EDBE98", haut: "#23262F", bas: "#2B2F3A", chaussures: "#101014", cheveux: "#9A9A9A" };
export const T_ENTRAINEUR2: Tenue = { genre: "figurant", peau: "#C9966C", haut: "#3A2A5A", bas: "#2B2F3A", chaussures: "#101014", cheveux: "#3A2A20" };
export const T_COLLAB: Tenue = { genre: "figurant", peau: "#EDBE98", haut: "#3E4A66", bas: "#2B2F3A", chaussures: "#101014", cheveux: "#7A5A38", lunettes: "#33333C" };
export const T_W_COEQ1 = wiz("#A8714A", "#17120F");
export const T_W_COEQ2 = wiz("#EDBE98", "#7A5A38");
export const T_W_ADV1 = adv("#6B4630", "#0C0A09");
export const T_W_ADV2 = adv("#F0C4A0", "#3A2A20");
export const T_W_ADV3 = adv("#8A5A3C", "#17120F");
export const T_W_ARBITRE: Tenue = { ...T_ARBITRE, cheveux: "#B9B9B9" };

// ------------------------------------------------------------------ géométrie du tir
/** Où Jordan s'arrête pour tirer, et vers où il regarde (le panier de droite). */
export const TIR: V3 = [10.4, 0, -4.4];
export const PANIER: V3 = [PX, PY, 0];
export const vers = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
export const RY_TIR = vers(TIR, PANIER);
/** Durée de vol du ballon (lâcher → filet) pour les tirs des Wizards. */
export const VOL_W = 0.85;

export function evenements(mot: Mot): Record<string, number> {
  const m5 = (k: number) => mot(S5, k);
  const m6 = (k: number) => mot(S6, k);
  const tir = m5(176) - 0.12; // début de la flexion
  const lache = tir + 1.0;
  const filet = lache + 1.18;
  return {
    finale_debut: m5(135) - 0.06,
    finale_annee: m5(140),
    finale_match: m5(147),
    finale_utah: m5(151),
    finale_chicago: m5(153),
    finale_horloge: m5(155),
    finale_passe: m5(162) + 0.0,
    finale_vol: m5(163) - 0.05,
    finale_tir: tir,
    finale_lache: lache,
    finale_filet: filet,
    finale_87: filet + 0.12,
    finale_buzzer: m5(189) - 0.06,
    finale_coupes: m5(198),
    finale_fin: m5(217) + 1.2,
    // trophées : trois avant la première retraite (mots 199-201), trois après le retour (mots 206-208)
    finale_t1: m5(199),
    finale_t2: m5(200) + 0.25,
    finale_t3: m5(202),
    finale_t4: m5(206),
    finale_t5: m5(207) + 0.2,
    finale_t6: m5(208),
    finale_dim0: m5(198) - 0.2,
    finale_dim1: m5(211) - 0.1,
    // Wizards
    finale_w0: m6(18) - 0.06,
    finale_washington: m6(22),
    finale_bur0: m6(24) - 0.06,
    finale_2000: m6(25),
    finale_dossier: m6(27) + 0.7,
    finale_referme: m6(33),
    finale_bur1: m6(39) - 0.06,
    finale_septembre: m6(47),
    finale_foule: m6(49) - 0.06,
    finale_saison1: m6(51),
    finale_saison2: m6(52),
    finale_date: m6(55),
    finale_dernier: m6(59) - 0.06,
    finale_w1_tir: m6(49) - 0.06 + 0.69,
    finale_w2_tir: m6(59) - 0.06 + 0.25,
    finale_ovation: m6(59) - 0.06 + 0.25 + 0.99 + VOL_W + 0.1,
    finale_sort: m6(69),
    finale_wfin: m6(72),
  };
}

type Pt = [t: number, x: number, z: number, mode?: Etape["mode"], ry?: number];
const st = (p: V3, ry: number | undefined, t: number, e: Partial<Etape> = {}): Etape => ({ t, p, mode: "debout", ry, ...e });
/** Liste d'étapes à partir de points [t, x, z, mode?, ry?] (lacet imposé seulement aux arrêts). */
function chemin(pts: Pt[]): Etape[] {
  return pts.map(([t, x, z, mode, ry]) => st([x, 0, z], ry, t, { mode: mode ?? "debout" }));
}
const C = "course" as const;
const M = "marche" as const;

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const t0 = ev.finale_debut - 2;
  const tp = mot(S5, 162); // passe d'entrée
  const tv = ev.finale_vol; // vol de balle (contact)
  const tc = tv + 0.45; // balle récupérée : le contre-attaque démarre
  const tShoot = ev.finale_tir;
  const tF = ev.finale_filet;
  const MALONE: V3 = [-15.6, 0, -3.4];
  const STOCK: V3 = [-9.2, 0, -8.6];
  const L: Habitant[] = [];
  const add = (h: Habitant) => L.push(h);

  // ---------------------------------------------------------------- Jordan (1998)
  add({
    id: "finale.mj",
    tenue: T_MJ_PRO,
    graine: 0.31,
    etapes: chemin([
      [t0, -12.8, -7.0, "debout", vers([-12.8, 0, -7], MALONE)],
      [ev.finale_horloge, -12.8, -7.0, "debout", vers([-12.8, 0, -7], MALONE)],
      [tp - 0.3, -13.9, -6.0, M],
      [tv - 0.35, -14.9, -5.0, C],
      [tv, -15.3, -4.5, "debout", vers([-15.3, 0, -4.5], MALONE)],
      [tc + 0.1, -13.4, -6.0, C],
      [tc + 0.85, -7.4, -6.8, C],
      [tc + 1.75, 0.4, -7.0, C],
      [tc + 2.55, 8.2, -5.6, C],
      [tc + 3.05, 10.8, -4.2, C],
      [tc + 3.15, 10.8, -4.2, "debout", vers([10.8, 0, -4.2], PANIER)],
      [tShoot - 0.35, 10.8, -4.2, "debout", RY_TIR],
      [tShoot + 0.1, TIR[0], TIR[2], "debout", RY_TIR],
      [tF + 1.2, TIR[0], TIR[2], "debout", RY_TIR],
      [ev.finale_buzzer - 0.3, 9.6, -3.9, M],
      [ev.finale_buzzer + 0.3, 9.4, -3.8, "debout", 0.4],
      [ev.finale_fin + 6, 9.4, -3.8, "debout", 0.4],
    ]),
  });
  // ---------------------------------------------------------------- Jazz (violet / or), à l'attaque vers le panier de gauche
  add({
    id: "finale.ad1", // grand intérieur, au poste, qui reçoit la passe
    tenue: T_MALONE,
    graine: 0.62,
    echelle: 1.13,
    etapes: chemin([
      [t0, MALONE[0], MALONE[2], "debout", PI / 2 - 0.3],
      [tv + 0.9, MALONE[0], MALONE[2], "debout", PI / 2 - 0.3],
      [tc + 1.2, -12.6, -4.8, C],
      [tc + 3.0, 2.8, -4.4, C],
      [tShoot + 0.6, 6.8, -3.2, C],
      [tShoot + 1.3, 6.8, -3.2, "debout", 1.4],
      [ev.finale_fin + 6, 6.8, -3.2, "debout", 1.4],
    ]),
  });
  add({
    id: "finale.ad2", // meneur : passeur
    tenue: T_STOCKTON,
    graine: 0.15,
    echelle: 0.95,
    etapes: chemin([
      [t0, STOCK[0], STOCK[2], "debout", vers(STOCK, MALONE)],
      [tp + 0.5, STOCK[0], STOCK[2], "debout", vers(STOCK, MALONE)],
      [tc + 1.0, -7.8, -8.2, C],
      [tc + 3.0, 3.6, -6.2, C],
      [tShoot + 0.6, 5.4, -5.8, C],
      [tShoot + 1.3, 5.4, -5.8, "debout", 1.2],
      [ev.finale_fin + 6, 5.4, -5.8, "debout", 1.2],
    ]),
  });
  add({
    id: "finale.ad3",
    tenue: T_JAZZ3,
    graine: 0.77,
    etapes: chemin([
      [t0, -13.5, 9.0, "debout", -1.2],
      [tc + 0.6, -13.5, 9.0, "debout", -1.2],
      [tc + 3.0, 2.8, 6.6, C],
      [tShoot + 0.6, 5.4, 5.6, C],
      [tShoot + 1.3, 5.4, 5.6, "debout", 1.5],
      [ev.finale_fin + 6, 5.4, 5.6, "debout", 1.5],
    ]),
  });
  add({
    id: "finale.ad4", // défenseur direct de Jordan au moment du tir
    tenue: T_JAZZ4,
    graine: 0.44,
    etapes: chemin([
      [t0, -7.0, 3.0, "debout", -1.6],
      [tc + 0.4, -7.0, 3.0, "debout", -1.6],
      [tc + 1.4, -2.0, 0.6, C],
      [tc + 2.5, 8.0, -2.6, C],
      [tc + 3.15, 12.4, -3.1, C],
      [tc + 3.35, 12.4, -3.1, "debout", vers([12.4, 0, -3.1], TIR)],
      [tShoot + 0.1, 12.0, -3.4, "debout", vers([12.0, 0, -3.4], TIR)],
      [ev.finale_fin + 6, 12.0, -3.4, "debout", vers([12.0, 0, -3.4], TIR)],
    ]),
  });
  add({
    id: "finale.ad5",
    tenue: T_JAZZ5,
    graine: 0.9,
    etapes: chemin([
      [t0, -18.0, 5.4, "debout", 1.0],
      [tc + 0.5, -18.0, 5.4, "debout", 1.0],
      [tc + 3.0, -2.0, 3.2, C],
      [tShoot + 0.6, 3.0, 2.4, C],
      [tShoot + 1.3, 3.0, 2.4, "debout", 1.4],
      [ev.finale_fin + 6, 3.0, 2.4, "debout", 1.4],
    ]),
  });
  // ---------------------------------------------------------------- Bulls (rouge / noir), en défense puis en soutien
  const bull = (id: string, tenue: Tenue, graine: number, pts: Pt[]) => add({ id, tenue, graine, etapes: chemin(pts) });
  bull("finale.ch1", T_BULLS1, 0.21, [
    [t0, -10.6, -7.6, "debout", vers([-10.6, 0, -7.6], STOCK)],
    [tc + 0.3, -10.6, -7.6, "debout", vers([-10.6, 0, -7.6], STOCK)],
    [tc + 2.9, 1.8, -5.4, C],
    [tShoot + 0.5, 4.6, -5.6, C],
    [tShoot + 1.2, 4.6, -5.6, "debout", RY_TIR],
    [ev.finale_fin + 6, 4.6, -5.6, "debout", RY_TIR],
  ]);
  bull("finale.ch2", T_BULLS2, 0.55, [
    [t0, -8.2, 1.4, "debout", -1.2],
    [tc + 0.3, -8.2, 1.4, "debout", -1.2],
    [tc + 3.0, -0.6, 3.0, C],
    [tShoot + 0.5, 3.4, 3.8, C],
    [tShoot + 1.2, 3.4, 3.8, "debout", RY_TIR],
    [ev.finale_fin + 6, 3.4, 3.8, "debout", RY_TIR],
  ]);
  bull("finale.ch3", T_BULLS3, 0.83, [
    [t0, -12.5, 7.4, "debout", -1.3],
    [tc + 0.4, -12.5, 7.4, "debout", -1.3],
    [tc + 3.1, 0.6, 8.4, C],
    [tShoot + 0.5, 4.2, 8.0, C],
    [tShoot + 1.2, 4.2, 8.0, "debout", RY_TIR],
    [ev.finale_fin + 6, 4.2, 8.0, "debout", RY_TIR],
  ]);
  bull("finale.ch4", T_BULLS4, 0.37, [
    [t0, -17.2, 3.8, "debout", 0.9],
    [tc + 0.4, -17.2, 3.8, "debout", 0.9],
    [tc + 3.2, -5.4, 6.0, C],
    [tShoot + 0.6, -1.4, 5.2, C],
    [tShoot + 1.2, -1.4, 5.2, "debout", RY_TIR],
    [ev.finale_fin + 6, -1.4, 5.2, "debout", RY_TIR],
  ]);
  add({
    id: "finale.arbitre",
    tenue: T_ARBITRE,
    graine: 0.5,
    etapes: chemin([
      [t0, -12.2, 8.6, "debout", -1.0],
      [tc + 0.4, -12.2, 8.6, "debout", -1.0],
      [tc + 3.1, 0.6, 9.4, C],
      [tShoot + 0.6, 3.2, 9.6, C],
      [tShoot + 1.3, 3.2, 9.6, "debout", RY_TIR],
      [ev.finale_fin + 6, 3.2, 9.6, "debout", RY_TIR],
    ]),
  });
  // ---------------------------------------------------------------- bancs : Bulls à droite (x > 0), Jazz à gauche ; entraîneurs debout
  const banc = (id: string, tenue: Tenue, graine: number, x: number, cible: [number, number] | null, tCourse: number) => {
    const e: Etape[] = [{ t: t0, p: [x, 0, 13.9], mode: "assis", ry: PI, h: H_BANC, emotion: "neutre" }];
    if (cible) {
      e.push({ t: tCourse, p: [x, 0, 13.9], mode: "assis", ry: PI, h: H_BANC, emotion: "neutre" });
      e.push(st([x, 0, 12.6], PI, tCourse + 0.01, {}));
      e.push(st([x, 0, 12.6], undefined, tCourse + 0.45, {}));
      e.push(st([cible[0], 0, cible[1]], undefined, tCourse + 2.3, { mode: C }));
      e.push(st([cible[0], 0, cible[1]], vers([cible[0], 0, cible[1]], TIR), tCourse + 2.5, {}));
    }
    add({ id, tenue, graine, etapes: e });
  };
  const tL = tF + 0.2;
  banc("finale.bb1", bulls("#6B4630", "#17120F"), 0.18, 5.5, [8.6, -1.8], tL);
  banc("finale.bb2", bulls("#EDBE98", "#7A5A38"), 0.66, 8.0, [12.3, -2.2], tL + 0.15);
  banc("finale.bb3", bulls("#A8714A", "#0C0A09"), 0.29, 10.5, [8.8, -6.7], tL + 0.1);
  banc("finale.bb4", bulls("#8A5A3C", "#17120F"), 0.71, 13.0, [12.4, -6.5], tL + 0.25);
  banc("finale.jb1", jazz("#8A5A3C", "#17120F"), 0.12, -12.0, null, 0);
  banc("finale.jb2", jazz("#EDBE98", "#B9B9B9"), 0.58, -9.5, null, 0);
  banc("finale.jb3", jazz("#C9966C", "#0C0A09"), 0.93, -7.0, null, 0);
  add({
    id: "finale.ent1", // entraîneur des Bulls, silhouette (aucune parole)
    tenue: T_ENTRAINEUR,
    graine: 0.47,
    etapes: chemin([
      [t0, 3.0, 12.4, "debout", PI],
      [tF + 0.3, 3.0, 12.4, "debout", PI],
      [tF + 1.8, 5.0, 8.4, M],
      [tF + 2.2, 5.0, 8.4, "debout", -0.9],
    ]),
  });
  add({ id: "finale.ent2", tenue: T_ENTRAINEUR2, graine: 0.85, etapes: chemin([[t0, -2.5, 12.4, "debout", PI]]) });

  // ---------------------------------------------------------------- Wizards : bureau (repère décalé de BUREAU)
  const B = (x: number, z: number): V3 => [BUREAU[0] + x, 0, BUREAU[2] + z];
  const siege = B(FAUTEUIL[0], FAUTEUIL[2]);
  const tLeve = ev.finale_referme + 0.75;
  add({
    id: "finale.mjc",
    tenue: T_MJ_COSTUME,
    graine: 0.36,
    etapes: [
      { t: ev.finale_bur0 - 4, p: siege, mode: "assis", ry: PI, h: H_FAUTEUIL, emotion: "resolu" },
      { t: tLeve, p: siege, mode: "assis", ry: PI, h: H_FAUTEUIL, emotion: "resolu" },
      st(B(-1.6, 2.9), PI, tLeve + 0.4, {}),
      st(B(-6.0, 2.4), undefined, tLeve + 1.9, { mode: M }),
      st(B(-14.2, 0.2), undefined, tLeve + 4.6, { mode: M }),
    ],
  });
  add({
    id: "finale.collab",
    tenue: T_COLLAB,
    graine: 0.74,
    etapes: [
      st(B(-14.6, 0.0), 1.57, ev.finale_bur0 - 3.6, {}),
      st(B(-5.4, -1.2), undefined, ev.finale_bur0 - 0.3, { mode: M }),
      st(B(-2.4, -1.6), 0.3, ev.finale_dossier - 0.5, { mode: M }),
      st(B(-2.4, -1.6), 0.3, ev.finale_dossier + 0.9, {}),
      st(B(-6.0, -4.4), undefined, ev.finale_dossier + 2.2, { mode: M }),
      st(B(-12.0, -2.0), undefined, ev.finale_dossier + 5, { mode: M }),
    ],
  });

  // ---------------------------------------------------------------- Wizards : arène (2001-2003) — toute l'action se passe vers le panier de gauche (côté du tunnel)
  const tW = ev.finale_bur1;
  const tG = ev.finale_foule; // début du « match » (plan « deux saisons »)
  const tD = ev.finale_dernier;
  const tO = ev.finale_ovation;
  const tS = ev.finale_sort;
  const tX = tS - 0.06; // coupe vers le plan de sortie
  const PW: V3 = [-PX, PY, 0];
  const P1: V3 = [-11.0, 0, -2.2];
  const P2: V3 = [-13.4, 0, 3.4];
  /** téléportation invisible : deux étapes très proches (aucune image n'est tirée entre les deux) */
  const saut = (t: number, de: [number, number], vers_: [number, number], ry: number): Pt[] => [[t - 0.002, de[0], de[1], "debout", ry], [t + 0.002, vers_[0], vers_[1], "debout", ry]];
  add({
    id: "finale.mjw",
    tenue: T_MJ_WIZARDS,
    graine: 0.4,
    etapes: chemin([
      [tW - 0.4, -36.5, 0.0, "debout", PI / 2],
      [tW + 0.5, -29.5, 1.2, C],
      [tW + 1.2, -24.4, 3.7, C],
      [tW + 2.7, -14.5, 2.2, C],
      [tG - 0.002, -12.0, 0.6, M],
      // premier match : contre-attaque en dribble puis tir en suspension
      [tG + 0.002, -6.6, 0.0, "debout", -PI / 2],
      [tG + 0.65, P1[0], P1[2], C],
      [tG + 0.69, P1[0], P1[2], "debout", vers(P1, PW)],
      [tG + 2.6, P1[0], P1[2], "debout", vers(P1, PW)],
      [tG + 3.2, -10.2, -1.0, M],
      [tD - 0.4, -8.4, 0.6, M],
      // dernier match (16 avril 2003) : coupe sur un appel de balle, tir en suspension
      ...saut(tD, [-8.4, 0.6], [-12.4, 3.0], -PI / 2),
      [tD + 0.2, P2[0], P2[2], C],
      [tD + 0.24, P2[0], P2[2], "debout", vers(P2, PW)],
      [tD + 1.9, P2[0], P2[2], "debout", vers(P2, PW)],
      [tO + 0.4, -14.6, 3.2, M],
      [tO + 0.45, -14.6, 3.2, "debout", 0.9],
      ...saut(tX, [-14.6, 3.2], [-21.8, 3.2], -PI / 2),
      [tS + 1.9, -28.4, 3.1, M],
    ]),
  });
  const wj = (id: string, tenue: Tenue, graine: number, pts: Pt[]) => add({ id, tenue, graine, etapes: chemin(pts) });
  wj("finale.wt1", T_W_COEQ1, 0.23, [[tG - 0.5, -6.0, 6.0, "debout", -PI / 2], [tG + 1.2, -9.6, 7.4, C], [tG + 1.5, -9.6, 7.4, "debout", vers([-9.6, 0, 7.4], P1)], [tD + 0.5, -9.6, 7.4, "debout", vers([-9.6, 0, 7.4], P2)], [tO + 0.2, -9.6, 7.4, "debout", PI / 2 + 0.4], [tS + 3, -9.6, 7.4, "debout", PI / 2 + 0.4]]);
  wj("finale.wt2", T_W_COEQ2, 0.68, [[tG - 0.5, -6.0, -7.0, "debout", -PI / 2], [tG + 1.2, -9.4, -7.2, C], [tG + 1.5, -9.4, -7.2, "debout", vers([-9.4, 0, -7.2], P1)], [tD + 0.5, -9.4, -7.2, "debout", vers([-9.4, 0, -7.2], P2)], [tO + 0.2, -9.4, -7.2, "debout", PI / 2 - 0.4], [tS + 3, -9.4, -7.2, "debout", PI / 2 - 0.4]]);
  wj("finale.wo1", T_W_ADV1, 0.35, [[tG - 0.5, -3.0, -3.2, "debout", -PI / 2], [tG + 1.1, -12.8, -3.5, C], [tG + 1.5, -12.8, -3.5, "debout", vers([-12.8, 0, -3.5], P1)], [tD - 0.3, -12.8, -3.5, "debout", vers([-12.8, 0, -3.5], P1)], [tD + 0.7, -15.4, 2.4, C], [tD + 0.9, -15.4, 2.4, "debout", vers([-15.4, 0, 2.4], P2)], [tO + 0.2, -15.4, 2.4, "debout", PI / 2 - 0.2], [tS + 3, -15.4, 2.4, "debout", PI / 2 - 0.2]]);
  wj("finale.wo2", T_W_ADV2, 0.81, [[tG - 0.5, -3.0, 3.2, "debout", -PI / 2], [tG + 1.1, -8.6, 2.8, C], [tG + 1.5, -8.6, 2.8, "debout", vers([-8.6, 0, 2.8], P1)], [tD + 0.5, -8.6, 2.8, "debout", vers([-8.6, 0, 2.8], P2)], [tO + 0.2, -8.6, 2.8, "debout", PI / 2], [tS + 3, -8.6, 2.8, "debout", PI / 2]]);
  wj("finale.wo3", T_W_ADV3, 0.52, [[tG - 0.5, -2.0, 8.0, "debout", -PI / 2], [tG + 1.1, -6.2, -1.0, C], [tG + 1.5, -6.2, -1.0, "debout", vers([-6.2, 0, -1.0], P1)], [tD + 0.5, -6.2, -1.0, "debout", vers([-6.2, 0, -1.0], P2)], [tO + 0.2, -6.2, -1.0, "debout", PI / 2], [tS + 3, -6.2, -1.0, "debout", PI / 2]]);
  wj("finale.warb", T_W_ARBITRE, 0.19, [[tG - 0.5, -4.0, 9.6, "debout", -PI / 2], [tG + 1.4, -11.0, 9.4, C], [tG + 1.6, -11.0, 9.4, "debout", vers([-11, 0, 9.4], P1)], [tD + 0.5, -11.0, 9.4, "debout", vers([-11, 0, 9.4], P2)], [tO + 0.2, -11.0, 9.4, "debout", PI / 2], [tS + 3, -11.0, 9.4, "debout", PI / 2]]);
  void BW;
  return L;
}
