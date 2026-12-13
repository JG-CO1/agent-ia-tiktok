/**
 * Lieu « reconquete » (vidéo Messi, scène 5 = indice 5, mots 0 → 107) — personnages et instants clés calés sur les MOTS :
 *   « La réponse arrive en 2021 » (0), finale au Maracanã (5-16), 22e minute et but d'un coéquipier-silhouette (17-24), « 1 – 0 » (25),
 *   28 ans d'attente (28-37) : coup de sifflet, Messi à genoux, Messi capitaine porté en triomphe (38-50), « AOÛT 2021 » (59), le casier qu'on vide (62-73),
 *   le dernier regard sur le stade vide (74-85), Paris (86-92), « WEMBLEY — JUIN 2022 » (93-100), « 3 – 0 » (101), « FINALISSIMA » (105-107).
 * Identifiants `reconquete.<groupe>.<qui>` : mara (Maracanã), vest (vestiaire), quitte (stade vide), paris, wem (Wembley).
 * Personnes réelles autres que Messi : silhouettes génériques JAMAIS ressemblantes (aucun numéro, aucun nom). Messi : tenues de `cast.ts`.
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import type { Etape, Habitant } from "../../../../ville/foule";
import { E_LM, T_LM_ARG_CAPITAINE, T_LM_COSTUME, T_LM_PARIS } from "../../cast";
import { alea } from "../barcelone/outils";
import { CASIER, PX, PZ } from "./monde";

type Mot = (s: number, k: number) => number;
const PI = Math.PI;
export const S5 = 5;

// ------------------------------------------------------------------ tenues génériques (aucune inscription, aucun numéro)
const PEAUX = ["#E9BF98", "#C9966C", "#8A5A3C", "#F0C9A6", "#A8714A", "#6B4630", "#DDB088"];
const CHEVS = ["#17120F", "#3A2A20", "#7A5A38", "#0C0A09", "#5A3A22", "#B08A4A"];
const t = (haut: string, bas: string, i: number, chaussures = "#F2F2F2"): Tenue => ({ genre: "figurant", peau: PEAUX[i % PEAUX.length], haut, bas, chaussures, cheveux: CHEVS[(i * 3 + 1) % CHEVS.length] });
/** Argentine : ciel / blanc unis (comme Messi), sans rayure */
export const T_ARG = (i: number) => t("#86C3EC", "#F4F4F4", i + 1, "#1C1C1C");
/** adversaires de 2021 : jaune / vert génériques */
export const T_JV = (i: number) => t("#F2D23A", "#2E8B4E", i + 3);
/** adversaires de 2022 : bleu générique */
export const T_BLEU = (i: number) => t("#2B5FB4", "#F2F4F8", i + 5);
const T_GARDIEN = (i: number, c: string): Tenue => t(c, "#1C1C1E", i + 2);
const T_ARB: Tenue = { genre: "figurant", peau: "#C9966C", haut: "#1B1B1F", bas: "#1B1B1F", chaussures: "#1B1B1F", cheveux: "#2A2020" };

export function evenements(mot: Mot): Record<string, number> {
  const m = (k: number) => mot(S5, k);
  return {
    rq_debut: m(0),
    rq_mara: m(5),
    rq_22: m(17),
    rq_passe: m(21),
    rq_but: m(24),
    rq_10: m(25),
    rq_sifflet: m(28),
    rq_28: m(29),
    rq_remporte: m(33),
    rq_cap: m(38),
    rq_gagne: m(42),
    rq_semaines: m(51),
    rq_aout: m(60),
    rq_annonce: m(62),
    rq_quitte: m(68),
    rq_apres: m(74),
    rq_saisons: m(81),
    rq_part: m(86),
    rq_paris: m(91),
    rq_juin: m(93),
    rq_wem: m(97),
    rq_bat: m(99),
    rq_3: m(101),
    rq_remp: m(105),
    rq_final: m(107),
    rq_fin: m(108),
  };
}

type Pt = [t: number, x: number, z: number, mode?: Etape["mode"], ry?: number, h?: number];
const chemin = (pts: Pt[], y = 0): Etape[] => pts.map(([tt, x, z, mode, ry, h]) => ({ t: tt, p: [x, y, z] as V3, mode: mode ?? "debout", ry, h }));
const C = "course" as const;
const M = "marche" as const;
const vers = (a: [number, number], b: [number, number]) => Math.atan2(b[0] - a[0], b[1] - a[1]);
function errance(t0: number, t1: number, base: [number, number], amp: number, g: number, pas = 1.7, regard?: [number, number]): Pt[] {
  const out: Pt[] = [];
  let k = 0;
  for (let tt = t0; tt <= t1 + pas; tt += pas, k++) {
    const x = base[0] + (alea(g * 31 + k * 3.7) - 0.5) * 2 * amp;
    const z = base[1] + (alea(g * 17 + k * 5.3) - 0.5) * 2 * amp * 0.7;
    out.push([tt, x, z, alea(g + k) > 0.5 ? C : M]);
    out.push([tt + pas * 0.55, x, z, "debout", regard ? vers([x, z], regard) : undefined]);
  }
  return out;
}
const avant = (p: Pt[], t: number) => p.filter((q) => q[0] < t);

/** Messi au Maracanã : point où il tombe à genoux au coup de sifflet final */
export const GENOUX: [number, number] = [-4, -3];
/** Wembley : lieu de la célébration finale */
export const FETE: [number, number] = [30, 2];

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const L: Habitant[] = [];
  const add = (h: Habitant) => L.push(h);
  const s0 = ev.rq_debut - 1.5;
  const s1 = ev.rq_semaines + 1;

  // ================================================================ MARACANÃ (R01 → R05)
  // Argentine attaque vers +x. Au coup d'envoi (R01) chacun est à son poste, immobile ; puis le jeu.
  const arg: Array<[number, number]> = [[-60, 0], [-42, -20], [-44, 0], [-42, 20], [-26, -28], [-24, 0], [-22, 24], [-8, -14], [-6, 12], [-2, 26]];
  arg.forEach(([x, z], i) => {
    const g = 200 + i;
    const k0: [number, number] = [Math.min(x * 0.6, -9), z * 0.6];
    let pts: Pt[] = [[s0, k0[0], k0[1], "debout", PI / 2], [ev.rq_mara - 0.2, k0[0], k0[1], "debout", PI / 2]];
    pts.push(...(i === 0 ? errance(ev.rq_mara, ev.rq_sifflet, [x, z], 2, g, 1.9, [0, 0]) : errance(ev.rq_mara, ev.rq_sifflet, [x + 8, z], 7, g, 1.6, [20, 0])));
    pts = avant(pts, ev.rq_sifflet - 0.2);
    // i = 9 : le buteur (silhouette générique) — appel en profondeur, lob, célébration au poteau de corner
    if (i === 9) {
      pts = avant(pts, ev.rq_passe - 1.6);
      pts.push([ev.rq_passe - 0.9, 20, 16, C], [ev.rq_passe + 0.4, 38, 10, C], [ev.rq_but - 0.5, 50, 6, C], [ev.rq_but + 1.4, 60, 22, C], [ev.rq_sifflet - 0.8, 50, 18, M]);
    }
    // i = 6 : le passeur (longue passe)
    if (i === 6) {
      pts = avant(pts, ev.rq_passe - 2.2);
      pts.push([ev.rq_passe - 1.0, -6, 18, C], [ev.rq_passe - 0.6, -4, 18, "debout", 1.2], [ev.rq_passe + 2, 4, 16, C], [ev.rq_sifflet - 0.8, 10, 12, M]);
    }
    // coup de sifflet : tous accourent vers Messi à genoux, puis l'entourent ; deux d'entre eux le portent (rq_cap)
    const a = (i / arg.length) * 2 * PI;
    // d'abord un cercle large (Messi à genoux reste visible), puis deux d'entre eux viennent le porter (rq_cap)
    const r0 = 3.4 + (i % 3) * 0.6;
    const r = i < 2 ? 0.95 : 2.6 + (i % 3) * 0.5;
    const large: [number, number] = [GENOUX[0] + Math.cos(a) * r0, GENOUX[1] + Math.sin(a) * r0];
    const cible: [number, number] = [GENOUX[0] + Math.cos(a) * r, GENOUX[1] + Math.sin(a) * r];
    pts.push([ev.rq_sifflet + 1.6 + (i % 4) * 0.35, GENOUX[0] + Math.cos(a) * (r0 + 1.2), GENOUX[1] + Math.sin(a) * (r0 + 1.2), C]);
    pts.push([ev.rq_sifflet + 2.4 + (i % 4) * 0.35, large[0], large[1], "debout", vers(large, GENOUX)]);
    pts.push([ev.rq_cap - 0.9, large[0], large[1], "debout", vers(large, GENOUX)]);
    pts.push([ev.rq_cap - 0.3, cible[0], cible[1], "debout", vers(cible, GENOUX)]);
    pts.push([s1, cible[0], cible[1], "debout", vers(cible, GENOUX)]);
    add({ id: `reconquete.mara.a${i}`, tenue: i === 0 ? T_GARDIEN(i, "#3A9A5A") : T_ARG(i), echelle: 1.0 + alea(i * 4.1) * 0.06, graine: 0.1 + i * 0.07, etapes: chemin(pts) });
  });
  // Messi (capitaine)
  {
    let pts: Pt[] = [[s0, -2.4, 2.6, "debout", PI / 2], [ev.rq_mara - 0.2, -2.4, 2.6, "debout", PI / 2]];
    pts.push(...errance(ev.rq_mara, ev.rq_sifflet, [6, -6], 6, 290, 1.5, [30, 0]));
    pts = avant(pts, ev.rq_sifflet - 1.4);
    pts.push([ev.rq_sifflet - 0.1, GENOUX[0], GENOUX[1], M], [ev.rq_sifflet + 0.05, GENOUX[0], GENOUX[1], "debout", 0.3], [s1, GENOUX[0], GENOUX[1], "debout", 0.3]);
    add({ id: "reconquete.mara.lm", tenue: T_LM_ARG_CAPITAINE, echelle: E_LM, graine: 0.3, etapes: chemin(pts) });
  }
  // adversaires jaune / vert
  const adv: Array<[number, number]> = [[60, 0], [44, -18], [46, 4], [44, 20], [30, -26], [26, 2], [24, 24], [10, -14], [8, 12], [2, -26], [16, 0]];
  adv.forEach(([x, z], i) => {
    const g = 400 + i;
    let pts: Pt[] = [[s0, Math.max(10, x * 0.6), z * 0.6 + (Math.abs(z) < 3 ? 6 : 0), "debout", -PI / 2], [ev.rq_mara - 0.2, Math.max(10, x * 0.6), z * 0.6 + (Math.abs(z) < 3 ? 6 : 0), "debout", -PI / 2]];
    pts.push(...(i === 0 ? errance(ev.rq_mara, ev.rq_sifflet, [x, z], 2, g, 1.9, [0, 0]) : errance(ev.rq_mara, ev.rq_sifflet, [x - 4, z], 7, g, 1.6, [0, 0])));
    // le gardien sort au-devant du buteur, est lobé
    if (i === 0) {
      pts = avant(pts, ev.rq_passe - 0.2);
      pts.push([ev.rq_passe + 0.2, 64, 3, "debout", -PI / 2], [ev.rq_but - 0.55, 56, 5, C], [ev.rq_but + 0.6, 57, 5, "debout", PI / 2]);
    }
    // le défenseur qui poursuit le buteur sans le rattraper
    if (i === 3) {
      pts = avant(pts, ev.rq_passe - 1.2);
      pts.push([ev.rq_passe - 0.2, 30, 14, C], [ev.rq_passe + 0.6, 38, 12, C], [ev.rq_but - 0.3, 47, 9, C], [ev.rq_but + 1.2, 49, 9, "debout"]);
    }
    pts = avant(pts, ev.rq_sifflet - 0.2);
    const fin: [number, number] = [x * 0.6 + 6, z * 0.8];
    pts.push([ev.rq_sifflet + 1.2, fin[0], fin[1], M], [s1, fin[0], fin[1] + 1, "debout", vers(fin, [0, 0])]);
    add({ id: `reconquete.mara.b${i}`, tenue: i === 0 ? T_GARDIEN(i, "#8A8F99") : T_JV(i), echelle: 1.0 + alea(i * 6.1) * 0.06, graine: 0.3 + i * 0.07, etapes: chemin(pts) });
  });
  add({ id: "reconquete.mara.arb", tenue: T_ARB, graine: 0.45, etapes: chemin([[s0, 4, 12, "debout", PI / 2], ...avant(errance(ev.rq_mara, ev.rq_sifflet, [12, 6], 8, 450, 2.0, [20, 0]), ev.rq_sifflet - 0.5), [ev.rq_sifflet, 14, 10, "debout", -PI / 2], [s1, 16, 14, M]]) });

  // ================================================================ VESTIAIRE (R07) : il vide son casier, en costume
  const v0 = ev.rq_annonce - 0.5;
  add({ id: "reconquete.vest.lm", tenue: T_LM_COSTUME, echelle: E_LM, graine: 0.3, etapes: chemin([[v0, CASIER[0] + 0.4, CASIER[2] + 2.2, "debout", PI], [ev.rq_apres + 0.5, CASIER[0] + 0.4, CASIER[2] + 2.2, "debout", PI]]) });

  // ================================================================ STADE VIDE (R08) : il traverse la pelouse en costume, se retourne
  const q0 = ev.rq_apres - 0.4;
  add({
    id: "reconquete.quitte.lm",
    tenue: T_LM_COSTUME,
    echelle: E_LM,
    graine: 0.3,
    etapes: chemin([
      [q0, 1.5, 1.5, M],
      [ev.rq_saisons - 0.3, 1.2, -14, M],
      [ev.rq_saisons, 1.2, -14.2, "debout", PI],
      [ev.rq_saisons + 0.6, 1.2, -14.2, "debout", 0.35],
      [ev.rq_part - 0.9, 1.2, -14.2, "debout", 0.35],
      [ev.rq_part, 1.0, -18, M],
    ]),
  });

  // ================================================================ PARIS (R09) : il contrôle le ballon sur le terrain d'entraînement, au crépuscule
  add({ id: "reconquete.paris.lm", tenue: T_LM_PARIS, echelle: E_LM, graine: 0.3, etapes: chemin([[ev.rq_part - 0.5, -6, 4, C], [ev.rq_part + 1.6, 2, -2, C], [ev.rq_juin + 0.5, 6, -6, C]]) });
  [[-14, -8], [-18, -16]].forEach(([x, z], i) => add({ id: `reconquete.paris.c${i}`, tenue: { ...T_LM_PARIS, peau: PEAUX[i + 2], cheveux: CHEVS[i + 3] }, echelle: 1.0, graine: 0.5 + i, etapes: chemin([[ev.rq_part - 0.5, x, z, M], [ev.rq_juin + 0.5, x + 3, z - 2, M]]) }));

  // ================================================================ WEMBLEY (R10 → R11)
  const w0 = ev.rq_juin - 1;
  const w1 = ev.rq_fin + 1;
  const argW: Array<[number, number]> = [[-58, 0], [-38, -18], [-40, 0], [-38, 18], [-18, -24], [-16, 0], [-14, 22], [4, -12], [6, 10], [14, 20]];
  argW.forEach(([x, z], i) => {
    let pts = errance(w0, ev.rq_3 - 0.3, i === 0 ? [x, z] : [x + 10, z], i === 0 ? 2 : 6, 600 + i, 1.6, [30, 0]);
    pts = avant(pts, ev.rq_3 - 0.3);
    const a = (i / argW.length) * 2 * PI + 0.4;
    const r = 2.6 + (i % 3) * 0.7;
    const c: [number, number] = [FETE[0] + Math.cos(a) * r, FETE[1] + Math.sin(a) * r];
    if (i > 0) pts.push([ev.rq_3 + 1.0 + (i % 3) * 0.3, c[0], c[1], C], [w1, c[0], c[1], "debout", vers(c, FETE)]);
    add({ id: `reconquete.wem.a${i}`, tenue: i === 0 ? T_GARDIEN(i, "#3A9A5A") : T_ARG(i + 3), echelle: 1.0 + alea(i * 2.3) * 0.06, graine: 0.15 + i * 0.07, etapes: chemin(pts) });
  });
  add({
    id: "reconquete.wem.lm",
    tenue: T_LM_ARG_CAPITAINE,
    echelle: E_LM,
    graine: 0.3,
    etapes: chemin([
      [w0, 2, 16, C],
      [ev.rq_juin + 1.2, 12, 14, C],
      [ev.rq_wem + 0.4, 22, 9, C],
      [ev.rq_bat + 0.4, 30, 5, C],
      [ev.rq_3 - 0.2, 32, 4, "debout", PI / 2],
      [ev.rq_3 + 0.6, FETE[0], FETE[1], M],
      [w1, FETE[0], FETE[1], "debout", 0],
    ]),
  });
  const bleus: Array<[number, number]> = [[60, 0], [42, -16], [44, 2], [40, 18], [26, -22], [20, 8], [22, 22], [8, -16], [8, 4], [-4, -20], [-6, 14]];
  bleus.forEach(([x, z], i) => {
    let pts = errance(w0, ev.rq_3, [x - 4, z], i === 0 ? 1.5 : 6, 700 + i, 1.6, [0, 0]);
    // deux défenseurs éliminés par le dribble de Messi
    if (i === 6) pts = [[w0, 16, 15, C], [ev.rq_juin + 1.4, 14, 13, C], [ev.rq_wem - 0.2, 16, 10, "debout", -PI / 2], [ev.rq_wem + 1.2, 18, 12, M]];
    if (i === 5) pts = [[w0, 26, 8, M], [ev.rq_wem + 0.4, 24, 8, C], [ev.rq_bat - 0.1, 27, 6.5, "debout", -PI / 2], [ev.rq_bat + 1, 26, 9, M]];
    pts = avant(pts, ev.rq_3 - 0.2);
    pts.push([ev.rq_3 + 1.4, x * 0.8 - 6, z * 0.9, M], [w1, x * 0.8 - 6, z * 0.9 + 1, "debout", -PI / 2]);
    add({ id: `reconquete.wem.b${i}`, tenue: i === 0 ? T_GARDIEN(i, "#E8742A") : T_BLEU(i), echelle: 1.0 + alea(i * 5.3) * 0.06, graine: 0.35 + i * 0.07, etapes: chemin(pts) });
  });
  add({ id: "reconquete.wem.arb", tenue: T_ARB, graine: 0.45, etapes: chemin(errance(w0, w1, [10, 0], 8, 780, 2.0, [20, 0])) });
  void PX;
  void PZ;
  return L;
}
