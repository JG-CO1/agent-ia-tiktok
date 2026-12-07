/**
 * « Règle n°4 de la ville » — mise en scène plan par plan (récit : histoires/recits/regle-rives.json). Chaque plan démarre sur un mot [scène, mot].
 * Lieux : LE CANAL (nord-sud ; rive gauche ocre, rive droite turquoise), le grand pont de bois en z = 0 sous son portique « RÈGLE N°4 », la maison de l'écluse sur son îlot
 * (z ≈ -14, porte moitié ocre moitié turquoise), les murs du choix (x = ±23,6), et deux dioramas éloignés : la pièce de maman et le grenier.
 * Images-clés : la grue d'ouverture sur le canal coupé en deux (s01p1), le panneau (s01p2), la main sur le mur et le tampon (s02p2-p4), la paume bleue de Léo à travers l'eau (s03p4),
 * l'orbite de 360° sous les cris (s04p2), la porte bicolore (s05p3-p4), la barque et les lettres volantes (s06p2-p4), la photo et son dos manuscrit (s07p3-p7),
 * le souvenir sépia (s08p1-p6), la main de maman et la traversée (s09p3-p5), l'or final (s09p6-p7).
 * Les sujets (visages, texte à lire) restent au-dessus de la bande du sous-titre (écran à y ≈ 53 %) : sy ≤ 0,42.
 */
import type { PlanGen } from "../../types";
import { D, P, entre, lisse, mel, mel3, orb, secousse, viser, plus, type Cam, type V3 } from "../cam";
import type { EtatConte } from "../lib";
import { ambianceDe, barriereK, fondDe, photoPos } from "./Decor";
import { EAU_Y, GRENIER, PONT_Y, PORTE_Z, SALLE, X_MUR, gren, lieuDe, salle, type Lieu } from "./monde";
import { BATEAU_X, STATIONS, Y_STATION } from "./histoire";
import { acteurAff } from "./persos";

type Ev = Record<string, number>;
const evD = (c: { data: unknown }) => (c.data as { ev: Ev }).ev;
const finV = (c: { data: unknown }) => (c.data as { fin: number }).fin;
type C = { T: number; p: number; t: number; d: number; data: unknown };
const bosse = (T: number, t0: number, dur: number) => Math.max(0, 1 - Math.abs(T - t0) / dur);
const decroit = (T: number, t0: number, dur: number) => (T < t0 ? 0 : Math.max(0, 1 - (T - t0) / dur));
const PI = Math.PI;

/** Acteur tel qu'il est dessiné. */
const A = (c: C, id: string) => acteurAff(D(c as never), id, c.T);
const posA = (c: C, id: string): V3 => A(c, id)?.p ?? [0, 0, 0];
/** Point dans le repère de l'acteur dessiné (+z devant lui, -x à sa droite ; hauteur et distances à son échelle). */
const fA = (c: C, id: string, v: V3): V3 => {
  const a = A(c, id);
  if (!a) return v;
  const e = a.echelle;
  return [a.p[0] + (v[0] * Math.cos(a.ry) + v[2] * Math.sin(a.ry)) * e, a.p[1] + v[1] * e, a.p[2] + (-v[0] * Math.sin(a.ry) + v[2] * Math.cos(a.ry)) * e];
};
const visage = (c: C, id: string, dh = 0): V3 => fA(c, id, [0, 2.4 + dh, 0.4]);
const devant = (c: C, id: string, d: number, h: number, cote = 0): V3 => fA(c, id, [cote, h, d]);

/** Secousses : tampons, cris, secousses du « non ». */
function tremble(c: C, ev: Ev): number {
  const T = c.T;
  let a = 0;
  a += 0.045 * decroit(T, ev.tamponne, 0.35) * (T >= ev.tamponne ? 1 : 0);
  a += 0.045 * decroit(T, ev.turquoise, 0.35) * (T >= ev.turquoise ? 1 : 0);
  if (T >= ev.crient && T < ev.maman4) a += 0.02 * (Math.sin(T * 13) > 0 ? 1 : 0.5);
  a += 0.03 * decroit(T, ev.prends, 0.4) * (T >= ev.prends ? 1 : 0);
  return a;
}

function etat(c: C, cam: Cam, vignette = 0.36, extra: { brume?: [number, number]; teinte?: [string, number]; flash?: [string, number] } = {}): EtatConte {
  const ev = evD(c);
  const T = c.T;
  const lieu: Lieu = lieuDe(cam.pos);
  const amb = ambianceDe(T, ev, lieu);
  const f = fondDe(amb);
  const sh = tremble(c, ev);
  const cam2 = sh > 0.002 ? { ...cam, pos: plus(cam.pos, secousse(T, sh)) } : cam;
  const [n0, n1] = extra.brume ?? (lieu === "rives" ? [140, 560] : [60, 200]);
  const fx: EtatConte["fx"] = { vignette };
  // souvenir : sépia ; tampon : éclat de la couleur de la rive ; fondu d'or au début et à la fin du souvenir
  const souv = T >= ev.fb0 && T < ev.retour;
  if (extra.teinte) fx.teinte = extra.teinte;
  else if (souv) fx.teinte = ["#C89050", 0.42];
  const e1 = 0.4 * bosse(T, ev.tamponne, 0.18) * (T >= ev.tamponne ? 1 : 0);
  const e2 = 0.4 * bosse(T, ev.turquoise, 0.18) * (T >= ev.turquoise ? 1 : 0);
  const e3 = 0.5 * decroit(T, ev.fb0, 0.5) * (T >= ev.fb0 ? 1 : 0);
  const e4 = 0.5 * decroit(T, ev.retour - 0.02, 0.5) * (T >= ev.retour - 0.02 ? 1 : 0);
  const e5 = 0.5 * decroit(T, ev.prends + 0.2, 0.9) * (T >= ev.prends + 0.2 ? 1 : 0);
  if (extra.flash) fx.flash = extra.flash;
  else if (e3 > 0.02) fx.flash = ["#FFE7B8", e3];
  else if (e4 > 0.02) fx.flash = ["#FFE7B8", e4];
  else if (e1 > 0.02) fx.flash = ["#FFB060", e1];
  else if (e2 > 0.02) fx.flash = ["#7DF0E4", e2];
  else if (e5 > 0.02) fx.flash = ["#FFE2A0", e5];
  const fin = finV(c);
  if (T > fin - 0.8) fx.noir = lisse(entre(T, fin - 0.8, fin - 0.05));
  return { cam: cam2, brouillard: [f.brouillard, n0, n1], ciel: f.ciel, ambiance: amb, fx };
}
const t = (decor: string, persos: string, action: string, camera = "") => `Décor : ${decor} | Personnages : ${persos} | Action : ${action}${camera ? ` | Caméra : ${camera}` : ""}`;

const CAN = "canal à deux rives (ocre à gauche, turquoise à droite), grand pont de bois et portique « RÈGLE N°4 », crépuscule violet et orange";
const NUIT = "canal de nuit bleue, lanternes allumées, lumière chaude à gauche et froide verdâtre à droite";
const MUR = "mur du choix peint, disques des stations, place pavée";
const SEUIL: V3 = [0, 1.9, PORTE_Z];
const PH = (c: C) => photoPos(c.T, evD(c), D(c as never));

export const PLANS: PlanGen[] = [
  // ============ SCÈNE 1 — la règle, les deux rives, « Aujourd'hui c'est mon tour », maman supplie
  P("s01p1", t(CAN, "—", "grue d'ouverture : la ville coupée en deux par le canal, ocre à gauche, turquoise à droite, pont au centre", "grue descendante depuis le sud, très haute au départ"), 0, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-14, 52, 78], [-5, 30, 58], k), mel3([0, 4, 0], [0, 4, -2], k), mel(62, 54, k), 0.5, 0.42), 0.42);
  }),
  P("s01p2", t(CAN, "—", "le panneau « RÈGLE N°4 » sous le portique du pont, lisible, l'eau qui scintille", "poussée basse au ras de l'eau vers le panneau"), 0, 10, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([1.5, 0.9, 40], [0.6, 2.4, 17], k), mel3([0, 3.8, 0], [0, 4.3, 0], k), mel(40, 36, k), 0.5, 0.4), 0.44);
  }),
  P("s01p3", t(CAN + ", rive ocre", "—", "la rive gauche ocre, façades chaudes et lanternes, défile dans la lumière du couchant", "travelling latéral au-dessus de l'eau, vers le nord"), 0, 16, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([5.5, 3.2, 26], [5.5, 3.6, 8], k), mel3([-11, 4.4, 14], [-11, 4.4, -3], k), 50, 0.5, 0.42), 0.4);
  }),
  P("s01p4", t(CAN + ", rive turquoise", "—", "la rive droite turquoise, lumière froide verdâtre, miroir de la précédente", "travelling latéral symétrique, vers le nord"), 0, 21, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-5.5, 3.2, 26], [-5.5, 3.6, 8], k), mel3([11, 4.4, 14], [11, 4.4, -3], k), 50, 0.5, 0.42), 0.4);
  }),
  P("s01p5", t(CAN, "le narrateur, 12 ans, au bord du pont", "« Aujourd'hui, c'est mon tour » : grue qui descend sur le garçon et son regard inquiet", "descente de grue vers son visage"), 0, 24, (c) => {
    const k = lisse(c.p);
    const f = visage(c, "gar", 0);
    return etat(c, viser(mel3([-9.5, 9.5, 11], [-7.6, 2.9, 5.0], k), [f[0], mel(5.5, f[1], k), f[2]], mel(52, 34, k), 0.5, 0.4), 0.46);
  }),
  P("s01p6", t(CAN, "maman, le garçon", "maman accourt sur le pont, le rejoint", "plan moyen en travelling latéral devant eux"), 0, 28, (c) => {
    const k = lisse(c.p);
    const g = posA(c, "gar");
    return etat(c, viser([mel(-1.2, -2.2, k), 2.3, 7.2], [g[0] + 0.7, 1.9, g[2] - 0.2], mel(48, 40, k), 0.5, 0.42), 0.42);
  }),
  P("s01p7", t(CAN, "maman, le garçon", "maman serre son bras et le supplie : gros plan des visages et de la main sur la manche", "plan rapproché, légère poussée"), 0, 31, (c) => {
    const k = lisse(c.p);
    const a = fA(c, "mere", [0, 2.3, 0.5]);
    const b = visage(c, "gar", -0.1);
    const m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.1, (a[2] + b[2]) / 2];
    return etat(c, viser([m[0] + mel(2.7, 2.1, k), m[1] + 0.5, m[2] + mel(2.9, 2.3, k)], m, mel(34, 28, k), 0.5, 0.4), 0.48);
  }),

  // ============ SCÈNE 2 — le jour du choix : la main sur le mur, le tampon, la file, la barrière
  P("s02p1", t(MUR + ", mur ocre", "file d'enfants ocre", "le jour du choix : la file d'enfants devant le mur ocre", "plan large depuis le quai, légère dérive"), 1, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-11.4, 5.8, 20], [-12.6, 5.2, 19], k), mel3([-19.5, 2.2, 8.6], [-20.5, 2.2, 8.4], k), mel(56, 50, k), 0.5, 0.44), 0.4);
  }),
  P("s02p2", t(MUR, "un enfant ocre", "il pose la main sur le mur de sa couleur", "plan moyen bas de profil, poussée vers la main"), 1, 4, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-18.8, 1.5, 12.4], [-20.4, 1.7, 10.6], k), mel3([-22.4, 1.8, 8.6], [-23.2, 1.7, 8.1], k), mel(46, 36, k), 0.5, 0.4), 0.42);
  }),
  P("s02p3", t(MUR, "la main de l'enfant sur le disque ocre", "la ville tamponne sa paume : éclat orange, onde de choc sur le mur", "très gros plan sur la main et le mur, secousse à l'impact"), 1, 14, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-21.1, 1.9, 10.4], [-21.7, 1.75, 9.7], k), [-23.2, 1.6, 8.0], mel(30, 24, k), 0.5, 0.42), 0.5);
  }),
  P("s02p4", t(MUR, "l'enfant et sa paume tamponnée (rond ocre)", "il montre sa paume, le tampon ne part pas : il la frotte", "gros plan sur la paume et le visage, de face"), 1, 19, (c) => {
    const k = lisse(c.p);
    const paume = fA(c, "e1", [-0.55, 2.0, 0.4]);
    const f = visage(c, "e1", 0);
    const m: V3 = [mel(paume[0], f[0], 0.35), mel(paume[1], f[1], 0.3), mel(paume[2], f[2], 0.35)];
    return etat(c, viser(devant(c, "e1", mel(3.1, 2.3, k), 2.3, -0.1), m, mel(26, 21, k), 0.5, 0.4), 0.5);
  }),
  P("s02p5", t("grand pont de bois, barrière du pont", "un garçon qui court vers la barrière", "« Après, on ne traverse plus » : il arrive, la barrière rayée s'abaisse devant lui", "plan large depuis l'ouest le long du tablier, puis plus bas"), 1, 24, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-13.5, 3.6, 3.6], [-8.2, 1.9, 2.3], k), mel3([-2.6, 1.6, 0.0], [-1.8, 1.6, 0.0], k), mel(48, 36, k), 0.5, 0.42), 0.42);
  }),

  // ============ SCÈNE 3 — Léo choisit turquoise, la paume bleue à travers l'eau
  P("s03p1", t(MUR + ", mur turquoise", "Léo, 12 ans, pull ocre", "Léo marche vers le mur turquoise, seul", "travelling latéral, plan moyen"), 2, 0, (c) => {
    const k = lisse(c.p);
    const l = posA(c, "leo");
    return etat(c, viser([l[0] - 3.2, 2.0, l[2] + mel(6.4, 5.4, k)], [l[0] + 1.5, 1.8, l[2]], mel(46, 40, k), 0.5, 0.42), 0.42);
  }),
  P("s03p2", t(MUR, "Léo, sa main sur le mur turquoise", "il pose la main : le tampon bleu s'imprime, son pull vire au turquoise", "plan bas de profil, éclat bleu"), 2, 4, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([19.2, 1.5, 16.6], [20.5, 1.7, 15.6], k), [22.6, 1.8, 14.0], mel(40, 30, k), 0.5, 0.4), 0.46);
  }),
  P("s03p3", t("quai ocre, canal", "le narrateur", "il cherche son ami de l'autre côté de l'eau", "plan rapproché sur son visage, de trois-quarts, l'eau derrière lui"), 2, 7, (c) => {
    const k = lisse(c.p);
    const f = visage(c, "gar", 0);
    return etat(c, viser([f[0] + mel(1.4, 1.0, k), f[1] + 0.2, f[2] - mel(-1.8, -1.6, k) * 0 + mel(2.2, 1.7, k)], f, mel(32, 28, k), 0.5, 0.4), 0.46);
  }),
  P("s03p4", t("canal, quai turquoise", "Léo, la paume bleue levée", "Léo court au bord de l'eau et lève sa paume tamponnée vers lui, de l'autre côté du canal", "longue focale par-dessus le canal, poussée sur la paume"), 2, 14, (c) => {
    const k = lisse(c.p);
    const l = A(c, "leo");
    const lp = l ? l.p : ([10.4, 0, 5.5] as V3);
    const paume: V3 = l ? fA(c, "leo", [-0.55, 2.0, 0.4]) : [10.4, 2, 5.5];
    return etat(c, viser([-9.6, 2.1, 7.2 + (lp[2] - 5.5) * 0.2], mel3([lp[0], lp[1] + 2.0, lp[2]], paume, k), mel(24, 15, k), 0.5, 0.4), 0.46);
  }),
  P("s03p5", t(NUIT.replace("de nuit bleue", "au crépuscule"), "le narrateur à gauche, Léo à droite, le canal entre eux", "« On ne se parle plus » : deux amis sur deux quais face à face", "travelling latéral au ras de l'eau"), 2, 18, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-3.0, -0.4, 22], [-2.0, 0.4, 3.0], k), [mel(0, 0, k), 2.2, mel(5.5, 5.5, k)], mel(46, 52, k), 0.5, 0.42), 0.44);
  }),

  // ============ SCÈNE 4 — sur le pont, les deux rives crient « Choisis ! », maman secoue la tête
  P("s04p1", t(CAN, "le narrateur arrive en courant au milieu du pont", "« Me voilà sur le pont » : il s'arrête dans la bande grise entre les deux barrières", "grue qui descend sur le pont"), 3, 0, (c) => {
    const k = lisse(c.p);
    const g = posA(c, "gar");
    return etat(c, viser(mel3([-6.5, 13, 15], [-4.4, 4.2, 8.4], k), [mel(g[0], 0, 0.4), mel(1.0, 1.9, k), mel(g[2], 0.2, 0.4)], mel(56, 44, k), 0.5, 0.42), 0.42);
  }),
  P("s04p2", t(CAN, "le narrateur au centre, foules ocre et turquoise sur les quais", "« Les deux rives crient : Choisis ! » : bouches ouvertes, bras écartés", "orbite de 360° autour de lui, de plus en plus serrée"), 3, 5, (c) => {
    const g = posA(c, "gar");
    return etat(c, orb([g[0], 1.9, g[2]], [mel(5.6, 3.4, lisse(c.p)), 0], [PI * 0.1, PI * 2.0], [2.2, 2.0], c.p, mel(60, 46, lisse(c.p)), 0.44), 0.5);
  }),
  P("s04p3", t(CAN, "maman, sur le seuil de l'écluse, minuscule au bout de la passerelle", "maman immobile devant la porte bicolore", "poussée le long de la passerelle, par-dessus l'épaule du narrateur"), 3, 14, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([1.7, 3.0, 5.4], [0.9, 2.5, -5.6], k), mel3([0, 2.5, -10.5], [0, 2.4, -10.7], k), mel(44, 34, k), 0.5, 0.42), 0.46);
  }),
  P("s04p4", t(CAN, "maman", "elle secoue la tête : non, non", "gros plan sur son visage"), 3, 20, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(devant(c, "mere", mel(4.6, 3.6, k), 2.5, 0.5), visage(c, "mere", 0), mel(30, 26, k), 0.5, 0.4), 0.5);
  }),

  // ============ SCÈNE 5 — la maison de l'écluse, la porte bicolore, la nuit, le sac
  P("s05p1", t(NUIT.replace("de nuit bleue", "au crépuscule"), "maman", "maman rentre dans la maison de l'écluse, la porte s'ouvre sur la lumière", "plan large depuis le pont, dérive vers la maison"), 4, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([-9, 3.4, -2.6], [-6.2, 2.9, -5.2], k), mel3([0.5, 2.6, -12.5], [0.2, 2.6, -12.2], k), mel(52, 44, k), 0.5, 0.42), 0.42);
  }),
  P("s05p2", t("canal, maison sur son îlot", "—", "« ni à gauche ni à droite » : la maison pile au centre, entre ocre et turquoise", "poussée symétrique vers la maison"), 4, 7, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([0, 3.0, 9], [0, 3.1, -3.4], k), [0, 3.4, -13], mel(66, 56, k), 0.5, 0.44), 0.4);
  }),
  P("s05p3", t("porte de la maison", "—", "la porte peinte moitié ocre, moitié turquoise, séparée par une ligne nette", "gros plan, poussée lente sur la ligne médiane"), 4, 13, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([0.2, 2.2, -7.4], [0.05, 1.9, -9.6], k), mel3([0, 1.9, -11.2], [0, 1.9, -11.2], k), mel(36, 30, k), 0.5, 0.42), 0.46, { brume: [160, 600] });
  }),
  P("s05p4", t("porte de la maison", "—", "du côté ocre au côté turquoise le long de la porte", "travelling latéral rapproché le long du seuil"), 4, 18, (c) => {
    const k = lisse(c.p);
    return etat(c, viser([mel(-2.0, 2.0, k), 1.9, -9.1], [mel(-0.9, 0.9, k), 1.9, -11.2], 34, 0.5, 0.42), 0.46, { brume: [160, 600] });
  }),
  P("s05p5", t("la pièce de maman : table, bocaux, poêle, fenêtre", "maman qui range, la nuit tombe à la fenêtre", "« Chaque nuit » : elle range ses affaires, le ciel de la fenêtre vire au bleu", "plan large dans la pièce, dérive lente"), 4, 21, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3(salle(3.8, 3.4, 4.9), salle(2.6, 3.0, 4.6), k), mel3(salle(-2.2, 2.0, 1.2), salle(-2.6, 2.2, 1.4), k), mel(58, 52, k), 0.5, 0.44), 0.44);
  }),
  P("s05p6", t(NUIT, "maman, sac de toile sur l'épaule", "« elle sort avec un sac » : la porte s'ouvre, elle sort dans la nuit", "plan bas devant la porte, léger recul"), 4, 24, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([1.6, 1.3, -6.6], [2.4, 1.6, -5.2], k), [mel(0, -0.8, k), 2.2, mel(-11.2, -10.6, k)], mel(46, 42, k), 0.5, 0.42), 0.46);
  }),

  // ============ SCÈNE 6 — la nuit, la barque, les lettres dans les boîtes des deux rives
  P("s06p1", t(NUIT, "maman, le narrateur qui la suit", "« Cette nuit, je la suis » : maman marche vers la barque, le garçon la suit à distance", "travelling derrière maman, au ras du sol"), 5, 0, (c) => {
    const k = lisse(c.p);
    const m = posA(c, "mere");
    return etat(c, viser(mel3([-0.3, 2.2, -8.2], [-2.6, 2.0, -9.8], k), [m[0], m[1] + 2.0, m[2]], mel(48, 42, k), 0.5, 0.42), 0.46);
  }),
  P("s06p2", t(NUIT, "maman dans la barque à la lanterne", "« En barque, elle glisse » : la barque quitte le ponton, sillage argenté", "plan bas au ras de l'eau, depuis la rive turquoise"), 5, 5, (c) => {
    const k = lisse(c.p);
    const b = posA(c, "barque");
    return etat(c, viser([mel(5.2, 2.6, k), EAU_Y + 1.1, -9.4], [b[0], EAU_Y + 1.5, b[2]], mel(40, 34, k), 0.5, 0.42), 0.48);
  }),
  P("s06p3", t(NUIT, "la barque qui traverse, enveloppes en vol", "elle glisse des lettres vers les boîtes des deux rives : enveloppes qui volent des deux côtés", "grue vue de dessus qui suit la traversée"), 5, 10, (c) => {
    const k = lisse(c.p);
    const b = posA(c, "barque");
    return etat(c, viser([mel(b[0] * 0.5, b[0] * 0.5 + 0.2, k), mel(11.5, 8.5, k), b[2] + mel(6.5, 4.0, k)], [b[0], EAU_Y + 1.4, b[2] - 0.4], mel(58, 46, k), 0.5, 0.42), 0.46);
  }),
  P("s06p4", t(NUIT, "maman, boîte aux lettres turquoise", "« pour les familles séparées » : dernière lettre dans la boîte turquoise, lanterne sur l'eau", "plan rapproché de profil au ras de l'eau"), 5, 17, (c) => {
    const k = lisse(c.p);
    const b = posA(c, "barque");
    return etat(c, viser([b[0] - mel(4.4, 3.2, k), EAU_Y + 1.3, b[2] + 1.6], [b[0] + 0.7, EAU_Y + 1.7, b[2] - 0.1], mel(38, 30, k), 0.5, 0.42), 0.5);
  }),

  // ============ SCÈNE 7 — le grenier, la photo, le dos manuscrit
  P("s07p1", t(NUIT, "—", "« Dans son grenier » : la lucarne ronde dorée de la maison de l'écluse", "contre-plongée depuis le ponton, tilt vers la lucarne"), 6, 0, (c) => {
    const k = lisse(c.p);
    return etat(c, viser([mel(3.4, 2.4, k), mel(0.8, 1.6, k), -7.2], [0, mel(4.6, 6.1, k), PORTE_Z + 0.4], mel(54, 44, k), 0.5, 0.42), 0.5);
  }),
  P("s07p2", t("grenier : poutres, caisse de lettres, rayon doré et poussière", "le narrateur", "il ouvre la caisse : des centaines de lettres, poussière d'or dans le rayon de la lucarne", "plan large dans le grenier, poussée lente"), 6, 3, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3(gren(5.4, 3.2, 5.2), gren(4.2, 2.8, 4.4), k), mel3(gren(-0.4, 1.9, -0.4), gren(0.2, 2.0, 0.2), k), mel(56, 48, k), 0.5, 0.44), 0.46, { brume: [60, 220] });
  }),
  P("s07p3", t("grenier", "le narrateur, la photo entre ses mains", "« une photo : une petite fille seule sur le pont » : la photo vue par-dessus son épaule", "plan serré par-dessus l'épaule, poussée sur la photo"), 6, 8, (c) => {
    const k = lisse(c.p);
    const ph = PH(c);
    const r = ph.ry;
    const dx = Math.cos(r) * 1.25 + Math.sin(r) * -1.0;
    const dz = -Math.sin(r) * 1.25 + Math.cos(r) * -1.0;
    return etat(c, viser([ph.p[0] + dx * mel(1.15, 0.8, k), ph.p[1] + mel(0.75, 0.45, k), ph.p[2] + dz * mel(1.15, 0.8, k)], ph.p, mel(32, 24, k), 0.5, 0.4), 0.48, { brume: [60, 220] });
  }),
  P("s07p4", t("grenier", "la photo : fillette grise sur le pont, homme ocre, femme turquoise", "« entre un homme ocre et une femme turquoise » : cadrage serré sur toute la photo", "poussée lente, sur la photo entière"), 6, 13, (c) => {
    const k = lisse(c.p);
    const ph = PH(c);
    const r = ph.ry;
    const o = mel(0.95, 0.7, k);
    return etat(c, viser([ph.p[0] + (Math.cos(r) * 0.7 - Math.sin(r) * 0.9) * o, ph.p[1] + 0.35, ph.p[2] + (-Math.sin(r) * 0.7 - Math.cos(r) * 0.9) * o], [ph.p[0], ph.p[1] + 0.02, ph.p[2]], mel(24, 20, k), 0.5, 0.4), 0.48, { brume: [60, 220] });
  }),
  P("s07p5", t("grenier", "les mains de la fillette tirées de chaque côté", "« qui lui tirent chacune une main » : détail des deux mains sur la photo", "très gros plan sur le bas de la photo"), 6, 21, (c) => {
    const k = lisse(c.p);
    const ph = PH(c);
    const r = ph.ry;
    const o = 0.55;
    return etat(c, viser([ph.p[0] + (Math.cos(r) * 0.5 - Math.sin(r) * 0.75) * o * 1.0, ph.p[1] - mel(0.0, 0.12, k), ph.p[2] + (-Math.sin(r) * 0.5 - Math.cos(r) * 0.75) * o], [ph.p[0], ph.p[1] - mel(0.05, 0.15, k), ph.p[2]], mel(20, 15, k), 0.5, 0.4), 0.5, { brume: [60, 220] });
  }),
  P("s07p6", t("grenier", "la photo qu'on retourne", "« Au dos : » la photo se retourne dans ses mains, le papier au dos apparaît", "plan serré, même angle, légère poussée"), 6, 27, (c) => {
    const k = lisse(c.p);
    const ph = PH(c);
    const r = ph.ry;
    const f = ph.flip;
    // la caméra suit le tour de la photo (elle voit le verso côté opposé après le demi-tour)
    const s = f < 0.5 ? 1 : -1;
    const o = mel(0.9, 0.7, k);
    return etat(c, viser([ph.p[0] + (Math.cos(r) * 1.1 * s - Math.sin(r) * 0.9 * s) * o, ph.p[1] + 0.4, ph.p[2] + (-Math.sin(r) * 1.1 * s - Math.cos(r) * 0.9 * s) * o], ph.p, mel(28, 22, k), 0.5, 0.4), 0.48, { brume: [60, 220] });
  }),
  P("s07p7", t("grenier", "le dos de la photo : « Elle a refusé de choisir. »", "écriture manuscrite lisible, en macro", "gros plan stable sur l'écriture"), 6, 35, (c) => {
    const k = lisse(c.p);
    const ph = PH(c);
    const r = ph.ry;
    const o = mel(0.7, 0.55, k);
    return etat(c, viser([ph.p[0] + (-Math.cos(r) * 0.55 + Math.sin(r) * 0.9) * o, ph.p[1] + 0.12, ph.p[2] + (Math.sin(r) * 0.55 + Math.cos(r) * 0.9) * o], [ph.p[0], ph.p[1] + 0.02, ph.p[2]], mel(22, 18, k), 0.5, 0.4), 0.48, { brume: [60, 220] });
  }),

  // ============ SCÈNE 8 — le souvenir sépia : la fillette entre ses parents, la règle, « le milieu »
  P("s08p1", t("grand pont de bois, sépia chaude", "la petite fille (robe grise) seule sur le pont : maman enfant", "« La petite fille, c'est maman. » : elle attend, seule, sur le pont du souvenir", "plan large qui pousse sur son visage"), 7, 0, (c) => {
    const k = lisse(c.p);
    const pf = posA(c, "pf");
    return etat(c, viser(mel3([1.2, 1.8, 9.4], [0.3, 1.9, 4.6], k), [pf[0], mel(1.4, 1.65, k), pf[2]], mel(46, 30, k), 0.5, 0.42), 0.55);
  }),
  P("s08p2", t("grand pont de bois, sépia chaude", "la fillette, son père ocre à gauche, sa mère turquoise à droite", "« Ses parents se séparaient. » : chacun lui tient une main et tire de son côté", "plan large de face, poussée"), 7, 5, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([0, 1.5, 9.0], [0, 1.9, 6.5], k), [0, 1.65, 0.2], mel(46, 38, k), 0.5, 0.42), 0.55);
  }),
  P("s08p3", t("grand pont de bois, sépia chaude", "les parents qui la lâchent et s'éloignent chacun vers sa rive", "« Alors la ville a inventé » : ils lâchent, s'éloignent, la fillette reste au milieu", "plan de profil depuis la rambarde nord"), 7, 9, (c) => {
    const k = lisse(c.p);
    return etat(c, viser([mel(-1.4, 1.2, k), 2.3, -6.4], [0, 1.6, 0.3], mel(54, 48, k), 0.5, 0.42), 0.55);
  }),
  P("s08p4", t("portique du pont, sépia", "—", "« la règle numéro quatre » : le panneau se hisse sous le portique", "contre-plongée vers le panneau qui monte"), 7, 15, (c) => {
    const k = lisse(c.p);
    return etat(c, viser([mel(0.8, 0.2, k), 1.3, 9.4], [0, mel(3.0, 4.6, lisse(c.p)), 2.6], mel(52, 44, k), 0.5, 0.42), 0.55);
  }),
  P("s08p5", t("grand pont de bois, sépia chaude", "les deux foules, la barrière qui s'abaisse, la fillette seule", "« pour que plus jamais un enfant ne reste au milieu » : les foules bâtissent la barrière, la fillette est seule entre elles", "grue qui monte jusqu'à la vue de dessus"), 7, 18, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([1.5, 3.8, 11.2], [0.3, 15.5, 2.6], k), mel3([0, 1.6, 0.4], [0, 0.4, 0.2], k), mel(50, 52, k), 0.5, 0.44), 0.55);
  }),
  P("s08p6", t(NUIT, "maman immobile au milieu du pont, les deux rives qui la regardent", "« Depuis trente ans, » : retour au présent, elle est le milieu, tout le monde la regarde", "plan large depuis l'est le long du pont, poussée lente"), 7, 28, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([9.6, 2.6, 1.8], [5.6, 2.3, 1.3], k), [mel(-3.6, 0.55, k), 1.9, mel(0.2, 0.45, k)], mel(50, 38, k), 0.5, 0.42), 0.44);
  }),
  P("s08p7", t(NUIT, "le narrateur qui comprend", "« c'est elle, » : son visage change, il comprend", "gros plan sur son visage, poussée lente"), 7, 31, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(devant(c, "gar", mel(3.6, 2.5, k), 2.4, 0.5), visage(c, "gar", 0), mel(30, 24, k), 0.5, 0.4), 0.52);
  }),
  P("s08p8", t(NUIT, "les mains du narrateur", "« le milieu. » : ses deux mains ouvertes devant lui, tremblantes", "gros plan sur ses mains, très légère poussée"), 7, 34, (c) => {
    const k = lisse(c.p);
    const h = fA(c, "gar", [0, 1.6, 0.8]);
    return etat(c, viser(devant(c, "gar", mel(3.2, 2.5, k), 2.9, 0.15), h, mel(32, 26, k), 0.5, 0.4), 0.52);
  }),

  // ============ SCÈNE 9 — il choisit de ne pas choisir : la main de maman, la traversée, l'or
  P("s09p1", t(NUIT, "le narrateur qui court vers le pont", "« Je retourne sur le pont. » : il court sur la passerelle de l'écluse", "plan bas face à lui, travelling arrière"), 8, 0, (c) => {
    const k = lisse(c.p);
    const g = posA(c, "gar");
    return etat(c, viser([mel(2.3, 1.2, k), 1.5, g[2] + mel(5.2, 4.6, k)], [g[0], g[1] + 1.9, g[2]], mel(46, 44, k), 0.5, 0.42), 0.46);
  }),
  P("s09p2", t(NUIT, "le narrateur entre les deux murs invisibles", "« Je ne pose la main sur aucun mur. » : il regarde à gauche, à droite, ses paumes nues", "orbite lente autour de lui"), 8, 5, (c) => {
    const g = posA(c, "gar");
    return etat(c, orb([g[0], 1.8, g[2]], [mel(4.4, 3.2, lisse(c.p)), 0], [-PI * 0.18, PI * 0.5], [2.3, 2.0], c.p, mel(46, 36, lisse(c.p)), 0.42), 0.46);
  }),
  P("s09p3", t(NUIT, "le narrateur et maman, mains qui se joignent", "« Je prends celle de maman. » : sa main prend la sienne", "gros plan bas sur les mains jointes, remontée vers leurs visages"), 8, 13, (c) => {
    const k = lisse(c.p);
    const g = A(c, "gar");
    const m = A(c, "mere");
    const gp = g ? g.p : ([0, 0, 0] as V3);
    const mp = m ? m.p : ([0.55, PONT_Y, 0.45] as V3);
    const mid: V3 = [(gp[0] + mp[0]) / 2, mel(1.4, 2.2, k), (gp[2] + mp[2]) / 2];
    return etat(c, viser([mid[0] - 0.4, mel(1.0, 1.9, k), mid[2] + mel(3.1, 3.6, k)], mid, mel(36, 40, k), 0.5, 0.4), 0.46);
  }),
  P("s09p4", t(NUIT.replace("de nuit bleue", "doré"), "Léo qui court", "« Léo traverse en courant. » : Léo court sur le pont, la barrière relevée, vers eux", "plan bas qui recule le long du pont depuis l'ouest"), 8, 18, (c) => {
    const k = lisse(c.p);
    return etat(c, viser([mel(-8.4, -5.8, k), 1.6, 1.4], [mel(8.0, 2.4, lisse(c.p)), 1.7, 0.3], mel(44, 38, k), 0.5, 0.42), 0.42);
  }),
  P("s09p5", t("pont et deux rives", "tous les enfants, puis la foule des deux rives", "« Puis toute la rive. » : les deux rives se jettent sur le pont, les couleurs se mélangent", "grue qui descend, vue large depuis le sud"), 8, 22, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([4.0, 15.5, 17.5], [-1.5, 9.0, 13.5], k), mel3([0, 1.4, 0.4], [0, 1.4, 0.4], k), mel(60, 56, k), 0.5, 0.44), 0.4);
  }),
  P("s09p6", t("pont d'or, deux rives mêlées", "les deux foules mêlées, le narrateur et maman au centre", "« Et toi, entre deux personnes que tu aimes, » : les deux rives se rejoignent sur le pont, lumière dorée", "travelling latéral lent au-dessus de l'eau"), 8, 26, (c) => {
    const k = lisse(c.p);
    return etat(c, viser([mel(-7.0, 7.0, k), 3.0, 8.4], [mel(-2.4, 2.4, k), 1.9, 0.2], 52, 0.5, 0.42), 0.36);
  }),
  P("s09p7", t("pont d'or, deux rives mêlées", "les deux rives réunies sur le pont", "« saurais-tu choisir ? » : plan large final tenu, lumière dorée sur le pont", "grande vue de face qui recule très lentement"), 8, 34, (c) => {
    const k = lisse(c.p);
    return etat(c, viser(mel3([0.5, 6.2, 17.5], [0, 9.0, 26.5], k), [0, 3.2, 0], mel(52, 54, k), 0.5, 0.42), 0.34);
  }),
];

void [STATIONS, Y_STATION, X_MUR, GRENIER, SALLE, BATEAU_X, barriereK, SEUIL, mel, entre, lieuDe];
