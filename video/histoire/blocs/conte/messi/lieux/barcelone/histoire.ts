/**
 * Lieu « barcelone » (vidéo Messi) — personnages et instants clés calés sur les MOTS de la scène 2 (`npx tsx scripts/mots.ts sportif-messi`) :
 *   essai de deux semaines (mot 8), entraîneurs pas convaincus (22), les semaines passent (32), « DÉCEMBRE 2000 » (36), le dirigeant vient voir un match
 *   de jeunes (42-58), « 10 MIN » puis il s'en va (59-66), la famille s'inquiète (67), il en a assez vu (70), réunion (78), la serviette (91-98),
 *   « 14 DÉCEMBRE 2000 » (101), « 13 ANS » (105), La Masia (118-136), le mal du pays (137-152), la progression (153-170), « 16 OCTOBRE 2004 » (172),
 *   le derby (186), « 82' » (191-194), le pied sur la pelouse (206-208).
 * Identifiants `barcelone.<groupe>.<qui>` : chaque groupe appartient à un décor (essai, match, salle, masia, nuit, prog, stade).
 * Personnes réelles : silhouettes génériques JAMAIS ressemblantes (le dirigeant = costume et manteau génériques, aucun trait reconnaissable).
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import type { Etape, Habitant } from "../../../../ville/foule";
import { T_LM_MASIA, E_LM_MASIA, T_LM_BARCA, T_PERE, T_MERE, E_PARENT } from "../../cast";
import { BANC, ETAGE, FEN_X, HX, HZ, MASIA, MASIA_D, PX, PZ, SIEGES, siegeP } from "./monde";
import { alea } from "./outils";

type Mot = (s: number, k: number) => number;
const PI = Math.PI;
export const S2 = 2;

// ------------------------------------------------------------------ tenues génériques (aucune inscription, aucun numéro)
const PEAUX = ["#E9BF98", "#C9966C", "#8A5A3C", "#F0C9A6", "#A8714A", "#6B4630", "#DDB088"];
const CHEVS = ["#17120F", "#3A2A20", "#7A5A38", "#0C0A09", "#5A3A22", "#B08A4A"];
const t = (haut: string, bas: string, i: number, chaussures = "#F2F2F2"): Tenue => ({ genre: "figurant", peau: PEAUX[i % PEAUX.length], haut, bas, chaussures, cheveux: CHEVS[(i * 3 + 1) % CHEVS.length] });
export const T_COACH = (i: number): Tenue => ({ ...t("#2A3142", "#2A3142", i + 2), cheveux: ["#3A2A20", "#6E6A66", "#17120F"][i % 3] });
/** le directeur du football : costume gris, manteau brun (générique, aucune ressemblance) */
export const T_DIR: Tenue = { genre: "figurant", peau: "#DDB088", haut: "#3B3F4A", bas: "#3B3F4A", chaussures: "#1A1A1A", cheveux: "#4A3A30", manteau: "#5A4E44" };
const T_DIR_SALLE: Tenue = { ...T_DIR, manteau: undefined };
const T_ARB: Tenue = { genre: "figurant", peau: "#C9966C", haut: "#1B1B1F", bas: "#1B1B1F", chaussures: "#1B1B1F", cheveux: "#2A2020" };
export const T_ESSAI = (i: number) => t(i % 2 ? "#E8742A" : "#EDEDED", "#24407F", i);
export const T_JEUNE_NAVY = (i: number) => t("#24407F", "#24407F", i + 1);
export const T_JEUNE_ADV = (i: number) => t("#ECE6D6", "#2E6B45", i + 4);
/** vagues d'adversaires de la progression (catégories successives : rouge, vert, blanc) */
export const VAGUES = ["#C23A32", "#2E8B4E", "#ECECEC"];
export const T_BARCA = (i: number) => t("#1F4AA8", "#7A1E3A", i + 2);
export const T_ADV_STADE = (i: number) => t("#F2F4F8", "#2B62C4", i + 5);

export function evenements(mot: Mot): Record<string, number> {
  const m = (k: number) => mot(S2, k);
  return {
    bcn_debut: m(0),
    bcn_essai: m(8),
    bcn_coachs: m(22),
    bcn_semaines: m(32),
    bcn_decembre: m(36),
    bcn_match: m(42),
    bcn_rexach: m(48),
    bcn_dix: m(59),
    bcn_part: m(64),
    bcn_inquiete: m(67),
    bcn_realite: m(70),
    bcn_tir: m(76) - 0.1,
    bcn_but: m(76) + 0.35,
    bcn_reunion: m(78),
    bcn_ecrit: m(91),
    bcn_serviette: m(96),
    bcn_date: m(101),
    bcn_vol: m(104),
    bcn_13: m(105),
    bcn_masia0: m(118),
    bcn_entre: m(127),
    bcn_nuit: m(137),
    bcn_prog: m(153),
    bcn_oct: m(171),
    bcn_derby: m(186),
    bcn_82: m(191),
    bcn_pied: m(199),
    bcn_pose: m(206),
    bcn_fin: m(212) + 3.6,
  };
}

type Pt = [t: number, x: number, z: number, mode?: Etape["mode"], ry?: number, h?: number];
const chemin = (pts: Pt[], y = 0): Etape[] => pts.map(([tt, x, z, mode, ry, h]) => ({ t: tt, p: [x, y, z] as V3, mode: mode ?? "debout", ry, h }));
const C = "course" as const;
const M = "marche" as const;
const vers = (a: [number, number], b: [number, number]) => Math.atan2(b[0] - a[0], b[1] - a[1]);
/** Joueur qui « vit » autour d'une position de base (déplacements pseudo-aléatoires, course ou trot). */
function errance(t0: number, t1: number, base: [number, number], amp: number, g: number, pas = 1.7, regard?: [number, number]): Pt[] {
  const out: Pt[] = [];
  let k = 0;
  for (let tt = t0; tt <= t1 + pas; tt += pas, k++) {
    const x = base[0] + (alea(g * 31 + k * 3.7) - 0.5) * 2 * amp;
    const z = base[1] + (alea(g * 17 + k * 5.3) - 0.5) * 2 * amp * 0.7;
    out.push([tt, x, z, alea(g + k) > 0.5 ? C : M]);
    // petite pause (regard vers le jeu)
    out.push([tt + pas * 0.55, x, z, "debout", regard ? vers([x, z], regard) : undefined]);
  }
  return out;
}

export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const L: Habitant[] = [];
  const add = (h: Habitant) => L.push(h);

  // ================================================================ ESSAI (plans B02 → B04, terrain d'entraînement, après-midi)
  const e0 = ev.bcn_essai - 1.5;
  const e1 = ev.bcn_match - 0.2;
  add({
    id: "barcelone.essai.lm",
    tenue: T_LM_MASIA,
    echelle: E_LM_MASIA,
    graine: 0.3,
    etapes: chemin([
      [e0, -30, -6, C],
      [ev.bcn_essai + 1.3, -18, -1, C],
      [ev.bcn_essai + 2.6, -9, -7, C],
      [ev.bcn_essai + 3.8, 0, 2, C],
      [ev.bcn_coachs, 9, -3, C],
      [ev.bcn_coachs + 1.6, 17, 3, C],
      [ev.bcn_coachs + 3.2, 26, -2, C],
      [ev.bcn_semaines - 0.01, 26, -2, "debout"],
      // les semaines passent : il jongle seul au milieu du terrain
      [ev.bcn_semaines, -6, -18, "debout", 0.5],
      [e1, -6, -18, "debout", 0.5],
    ]),
  });
  // autres jeunes à l'essai (chasubles orange / blanches)
  const essai: Array<[number, number, number]> = [[-12, -10, 0.92], [-4, 6, 0.95], [4, -8, 0.9], [14, 6, 0.97], [22, -6, 0.93], [-22, 8, 0.96], [32, 2, 0.94]];
  essai.forEach(([x, z, e], i) => {
    const pts: Pt[] = [...errance(e0, ev.bcn_semaines - 0.2, [x, z], 4, i + 1, 1.5, [0, 0])];
    // deux poursuivants qui suivent l'enfant
    if (i === 1 || i === 2) {
      pts.length = 0;
      pts.push([e0, x - 8, z, C], [ev.bcn_essai + 2.6, -6 + i * 2, -2 - i * 2, C], [ev.bcn_essai + 4.2, 2 + i, 6 - i * 5, C], [ev.bcn_coachs + 1.8, 12 + i, 4 - i * 3, C], [ev.bcn_coachs + 3.4, 20 + i, -i * 2, C], [ev.bcn_semaines - 0.2, 21 + i, -i * 2, "debout"]);
    }
    pts.push([ev.bcn_semaines - 0.1, x, z, "debout"], [ev.bcn_semaines, 60 + i * 3, 60, "debout"]);
    add({ id: `barcelone.essai.j${i}`, tenue: T_ESSAI(i), echelle: e, graine: 0.11 * i + 0.05, etapes: chemin(pts) });
  });
  // trois entraîneurs le long de la touche (côté −z), regard vers le jeu
  const coachs: Array<[number, number]> = [[-4.2, -39.6], [-0.6, -40.4], [3.2, -39.4]];
  coachs.forEach(([x, z], i) =>
    add({
      id: `barcelone.essai.c${i}`,
      tenue: T_COACH(i),
      graine: 0.4 + i * 0.21,
      echelle: [1.0, 1.05, 0.97][i],
      etapes: chemin([
        [e0, x, z, "debout", 0.1 - i * 0.12],
        [e1, x, z, "debout", 0.1 - i * 0.12],
      ]),
    }),
  );
  // le père qui attend au bord du terrain (les semaines passent)
  add({
    id: "barcelone.essai.pere",
    tenue: T_PERE,
    echelle: E_PARENT,
    graine: 0.66,
    etapes: chemin([
      [ev.bcn_semaines - 0.01, 200, 200],
      [ev.bcn_semaines, -15, -31, "debout", 0.6],
      [ev.bcn_decembre + 0.2, -15, -31, "debout", 0.6],
      [ev.bcn_decembre + 2.6, -8.5, -36.5, M],
      [ev.bcn_decembre + 2.65, -8.5, -36.5, "debout", 1.6],
      [e1, -8.5, -36.5, "debout", 1.6],
    ]),
  });

  // ================================================================ MATCH DE JEUNES (B05 → B07), lumière basse de décembre
  const t0 = ev.bcn_match - 1.0;
  const t1 = ev.bcn_reunion;
  // l'enfant : conduite de balle, puis le slalom final et le but (B07)
  add({
    id: "barcelone.match.lm",
    tenue: T_LM_MASIA,
    echelle: E_LM_MASIA,
    graine: 0.31,
    etapes: chemin([
      [t0, -14, -10, C],
      [ev.bcn_match + 1.6, -4, -18, C],
      [ev.bcn_match + 3.2, 6, -12, C],
      [ev.bcn_match + 4.0, 6, -12, "debout", 1.2],
      [ev.bcn_rexach + 1.2, 10, -6, C],
      [ev.bcn_dix - 0.6, 18, -14, C],
      [ev.bcn_dix + 0.8, 24, -20, C],
      [ev.bcn_part, 20, -12, C],
      [ev.bcn_realite - 0.1, 28, -8, M],
      // B07 : il part balle au pied, élimine deux défenseurs et marque
      [ev.bcn_realite, 29, -7, C],
      [ev.bcn_realite + 0.7, 34.5, -2.5, C],
      [ev.bcn_realite + 1.3, 39, -7.5, C],
      [ev.bcn_tir - 0.12, 43, -4, C],
      [ev.bcn_tir, 43.6, -3.8, "debout", PI / 2],
      [ev.bcn_but + 0.3, 43.6, -3.8, "debout", PI / 2],
      [ev.bcn_but + 1.4, 47, -8, C],
      [t1 + 1, 47, -8, "debout", 0],
    ]),
  });
  // coéquipiers (bleu nuit) et adversaires (blanc / vert)
  const navy: Array<[number, number]> = [[-30, 0], [-12, 12], [2, 16], [10, -26], [26, 8], [-40, -12]];
  navy.forEach(([x, z], i) => add({ id: `barcelone.match.n${i}`, tenue: T_JEUNE_NAVY(i), echelle: 0.9 + alea(i * 2.1) * 0.1, graine: 0.2 + i * 0.13, etapes: chemin(errance(t0, t1, [x, z], 5, 40 + i, 1.6, [10, -8])) }));
  add({ id: "barcelone.match.gn", tenue: { ...T_JEUNE_NAVY(9), haut: "#E8B83A" }, echelle: 0.95, graine: 0.77, etapes: chemin(errance(t0, t1, [-HX + 3, 0], 1.5, 49, 1.8, [0, 0])) });
  const adv: Array<[number, number]> = [[-8, -4], [4, -20], [14, 4], [20, -16], [32, 6], [38, -12]];
  adv.forEach(([x, z], i) => {
    let pts = errance(t0, ev.bcn_realite - 0.2, [x, z], 5, 60 + i, 1.6, [10, -8]);
    // deux défenseurs éliminés dans le slalom final
    if (i === 4) pts = [...pts.filter((p) => p[0] < ev.bcn_realite - 0.3), [ev.bcn_realite - 0.2, 38, 1, "debout"], [ev.bcn_realite + 0.6, 35.5, -1.2, C], [ev.bcn_realite + 1.2, 34.5, -3.5, "debout", -1.3], [t1, 32, -4, M]];
    else if (i === 5) pts = [...pts.filter((p) => p[0] < ev.bcn_realite - 0.3), [ev.bcn_realite - 0.2, 44, -13, "debout"], [ev.bcn_realite + 1.1, 40, -8.6, C], [ev.bcn_realite + 1.7, 39, -9.5, "debout", -1.2], [t1, 37, -9, M]];
    else pts = [...pts, ...errance(ev.bcn_realite, t1, [x + 6, z], 4, 70 + i, 1.6, [40, -4])];
    add({ id: `barcelone.match.a${i}`, tenue: T_JEUNE_ADV(i), echelle: 0.93 + alea(i * 3.3) * 0.12, graine: 0.5 + i * 0.09, etapes: chemin(pts) });
  });
  add({
    id: "barcelone.match.ga",
    tenue: { ...T_JEUNE_ADV(8), haut: "#3A4A5A" },
    echelle: 1.0,
    graine: 0.88,
    etapes: chemin([
      [t0, HX - 3, 0, "debout", -PI / 2],
      [ev.bcn_tir - 0.6, HX - 4, -1.0, "debout", -PI / 2],
      [ev.bcn_tir + 0.35, HX - 2.6, 2.2, C],
      [ev.bcn_tir + 0.4, HX - 2.6, 2.2, "debout", -PI / 2],
      [t1, HX - 2.6, 2.2, "debout", -PI / 2],
    ]),
  });
  add({ id: "barcelone.match.arb", tenue: T_ARB, graine: 0.45, etapes: chemin(errance(t0, t1, [6, 2], 6, 81, 2.0, [10, -8])) });
  // le directeur du football : arrive par l'allée, regarde, repart au bout de « 10 MIN »
  add({
    id: "barcelone.match.dir",
    tenue: T_DIR,
    graine: 0.57,
    echelle: 1.0,
    etapes: chemin([
      [t0, 22, -48.2, M],
      [ev.bcn_rexach + 0.4, 9, -48.2, M],
      [ev.bcn_rexach + 0.45, 9, -48.2, "veille", 0.15],
      [ev.bcn_part - 0.3, 9, -48.2, "veille", 0.15],
      [ev.bcn_part, 9.4, -48.4, "debout", PI / 2],
      [ev.bcn_realite + 3.5, 23, -48.6, M],
      [t1, 34, -48.6, M],
    ]),
  });
  // la famille sur le banc de l'allée
  const banc = (dx: number): [number, number] => [BANC[0] + dx, BANC[2] + 0.15];
  add({ id: "barcelone.match.pere", tenue: T_PERE, echelle: E_PARENT, graine: 0.61, etapes: chemin([[t0, ...banc(-1.6), "assis", 0.25, 1.35], [t1, ...banc(-1.6), "assis", 0.25, 1.35]]) });
  add({ id: "barcelone.match.mere", tenue: T_MERE, echelle: E_PARENT * 0.96, graine: 0.73, etapes: chemin([[t0, ...banc(1.6), "assis", 0.2, 1.35], [t1, ...banc(1.6), "assis", 0.2, 1.35]]) });

  // ================================================================ SALLE (B08, B09) : la réunion
  const r0 = ev.bcn_reunion - 1;
  const r1 = ev.bcn_vol;
  const assis = (id: string, tenue: Tenue, i: number, g: number) => {
    const p = siegeP(i);
    add({ id, tenue, graine: g, etapes: chemin([[r0, p[0], p[2], "assis", SIEGES[i][0] + PI, 1.3], [r1, p[0], p[2], "assis", SIEGES[i][0] + PI, 1.3]]) });
  };
  assis("barcelone.salle.dir", T_DIR_SALLE, 0, 0.57);
  assis("barcelone.salle.pere", T_PERE, 1, 0.61);
  assis("barcelone.salle.i1", { ...t("#2E3440", "#2E3440", 3), cheveux: "#2A2020" }, 2, 0.35);
  assis("barcelone.salle.i2", { ...t("#5A4E44", "#3A3530", 5), cheveux: "#6E6A66" }, 3, 0.83);

  // ================================================================ LA MASIA, arrivée (B11) : la famille, les valises
  const a0 = ev.bcn_masia0 - 0.4;
  const zp = MASIA[2] + MASIA_D / 2;
  add({
    id: "barcelone.masia.lm",
    tenue: T_LM_MASIA,
    echelle: E_LM_MASIA,
    graine: 0.3,
    etapes: chemin([
      [a0, -100, 78.5, M],
      [a0 + 1.9, -106, 74.5, M],
      [a0 + 3.6, MASIA[0] + 0.2, zp + 2.6, M],
      [a0 + 4.0, MASIA[0] + 0.2, zp + 2.6, "debout", PI],
      [a0 + 4.9, MASIA[0] + 0.2, zp + 0.9, M],
      [a0 + 6.0, MASIA[0], zp - 1.4, M],
      [ev.bcn_nuit, MASIA[0], zp - 1.4, "debout", PI],
    ]),
  });
  add({ id: "barcelone.masia.pere", tenue: T_PERE, echelle: E_PARENT, graine: 0.61, etapes: chemin([[a0, -96.5, 80.5, M], [a0 + 2.2, -103, 77, M], [a0 + 4.3, MASIA[0] + 2.8, zp + 4.4, M], [a0 + 4.35, MASIA[0] + 2.8, zp + 4.4, "debout", PI + 0.25], [ev.bcn_nuit, MASIA[0] + 2.8, zp + 4.4, "debout", PI + 0.25]]) });
  add({ id: "barcelone.masia.mere", tenue: T_MERE, echelle: 0.96, graine: 0.73, etapes: chemin([[a0, -98.5, 76.5, M], [a0 + 2.2, -104.5, 73.5, M], [a0 + 4.2, MASIA[0] - 2.2, zp + 4.0, M], [a0 + 4.25, MASIA[0] - 2.2, zp + 4.0, "debout", PI - 0.25], [ev.bcn_nuit, MASIA[0] - 2.2, zp + 4.0, "debout", PI - 0.25]]) });

  // ================================================================ LA NUIT (B12) : à la fenêtre
  add({ id: "barcelone.nuit.lm", tenue: T_LM_MASIA, echelle: E_LM_MASIA, graine: 0.3, etapes: [{ t: ev.bcn_nuit - 1, p: [FEN_X - 0.2, ETAGE, zp - 0.8], mode: "debout", ry: 0.1 }, { t: ev.bcn_prog, p: [FEN_X - 0.2, ETAGE, zp - 0.8], mode: "debout", ry: 0.1 }] });

  // ================================================================ PROGRESSION (B13)
  const p0 = ev.bcn_prog - 0.6;
  const p1 = ev.bcn_oct;
  add({ id: "barcelone.prog.lm", tenue: T_LM_MASIA, echelle: E_LM_MASIA, graine: 0.3, etapes: chemin([[p0, -30, -5, C], [p0 + 1.4, -18, -2, C], [p0 + 2.6, -8, -7, C], [p0 + 3.8, 3, -1, C], [p0 + 5.0, 13, -6, C], [p1 - 0.3, 24, -1, C], [p1, 26, -1, "debout", PI / 2]]) });
  VAGUES.forEach((c, v) => {
    for (let j = 0; j < 2; j++) {
      const x = -16 + v * 12 + j * 3;
      const z = j ? -10 : 4;
      const ta = p0 + 1.0 + v * 1.25;
      add({ id: `barcelone.prog.v${v}${j}`, tenue: t(c, "#1C1C1E", v * 2 + j + 1), echelle: 0.86 + v * 0.05, graine: 0.2 + v + j * 0.5, etapes: chemin([[p0, x + 5, z, "debout", -PI / 2], [ta, x + 1, j ? -6 : 0, C], [ta + 0.35, x, j ? -5.5 : -0.5, "debout", -PI / 2 - 0.4], [ta + 1.4, x - 2, j ? -5.5 : -0.5, "debout", PI / 2], [p1, x - 2.5, j ? -5.5 : -0.5, "debout", PI / 2]]) });
    }
  });
  // coéquipiers qui suivent l'action (bleu nuit)
  [[-20, -16], [-6, -20], [6, -17]].forEach(([x, z], i) => add({ id: `barcelone.prog.n${i}`, tenue: T_JEUNE_NAVY(i + 3), echelle: 0.92, graine: 0.6 + i, etapes: chemin([[p0, x, z, C], [p1, x + 40, z * 0.7, C]]) }));

  // ================================================================ STADE (B14 → B16) : 16 octobre 2004, le derby, l'entrée à « 82' »
  const s0 = ev.bcn_oct - 1;
  const s1 = ev.bcn_fin + 1;
  const barca: Array<[number, number]> = [[-58, 0], [-40, -18], [-42, 16], [-26, -26], [-22, 4], [-8, -12], [-6, 18], [10, 0], [18, -20], [24, 20]];
  barca.forEach(([x, z], i) => {
    const pts = i === 0 ? errance(s0, s1, [x, z], 2, 90, 1.9, [0, 0]) : errance(s0, s1, [x, z], 6, 100 + i, 1.6, [10, 0]);
    // le joueur remplacé (n7) sort vers la touche à 82'
    const fin: Pt[] = i === 7 ? [[ev.bcn_82 - 0.2, 2, -30, M], [ev.bcn_82 + 2.2, -5, -PZ - 0.5, M], [ev.bcn_82 + 2.25, -5, -PZ - 0.5, "debout", PI], [s1, -7.5, -PZ - 3.5, M]] : [];
    add({ id: `barcelone.stade.b${i}`, tenue: i === 0 ? { ...T_BARCA(i), haut: "#2C2C30", bas: "#2C2C30" } : T_BARCA(i), echelle: 1.0 + alea(i * 4.1) * 0.06, graine: 0.1 + i * 0.07, etapes: chemin(i === 7 ? [...pts.filter((p) => p[0] < ev.bcn_82 - 0.3), ...fin] : pts) });
  });
  const advS: Array<[number, number]> = [[58, 0], [40, -16], [42, 14], [28, 24], [22, -4], [12, 12], [6, -18], [-6, 4], [-16, -16], [-18, 18], [30, 2]];
  advS.forEach(([x, z], i) => add({ id: `barcelone.stade.a${i}`, tenue: i === 0 ? { ...T_ADV_STADE(i), haut: "#E8B83A", bas: "#1C1C1E" } : T_ADV_STADE(i), echelle: 1.0 + alea(i * 6.1) * 0.06, graine: 0.3 + i * 0.07, etapes: chemin(i === 0 ? errance(s0, s1, [x, z], 2, 120, 1.9, [0, 0]) : errance(s0, s1, [x, z], 6, 130 + i, 1.6, [0, 0])) }));
  add({ id: "barcelone.stade.arb", tenue: T_ARB, graine: 0.45, etapes: chemin(errance(s0, s1, [4, 6], 8, 150, 2.0, [0, 0])) });
  // le jeune Lionel : sur la touche (échauffement), puis il entre sur la pelouse
  add({
    id: "barcelone.stade.lm",
    tenue: T_LM_BARCA,
    echelle: 0.9,
    graine: 0.3,
    etapes: chemin([
      [s0, 1.2, -PZ - 3.4, "debout", 0],
      [ev.bcn_pied + 0.7, 1.2, -PZ - 3.4, "debout", 0],
      [ev.bcn_pose + 0.4, 1.4, -PZ + 0.6, M],
      [ev.bcn_pose + 3.0, 2.8, -PZ + 9.5, C],
      [s1, 3.2, -PZ + 26, C],
    ]),
  });
  // quatrième arbitre au bord de la touche (sans panneau chiffré)
  add({ id: "barcelone.stade.q", tenue: T_ARB, graine: 0.52, etapes: chemin([[s0, -2.2, -PZ - 3.2, "debout", 0.3], [s1, -2.2, -PZ - 3.2, "debout", 0.3]]) });
  // remplaçants assis sur le banc (côté −z)
  for (let i = 0; i < 4; i++) add({ id: `barcelone.stade.r${i}`, tenue: { ...T_BARCA(i + 12), haut: "#24407F" }, graine: 0.9 + i * 0.1, etapes: chemin([[s0, -10 - i * 1.6, -PZ - 7.2, "assis", 0, 1.2], [s1, -10 - i * 1.6, -PZ - 7.2, "assis", 0, 1.2]]) });
  return L;
}

/** Possession du ballon : à `t`, le ballon est aux pieds de `id` (entre deux possessions il roule de l'un à l'autre). */
export type Possession = [t: number, id: string];
export function possessionsMatch(ev: Record<string, number>): Possession[] {
  return [
    [ev.bcn_match - 1.0, "barcelone.match.lm"],
    [ev.bcn_match + 3.0, "barcelone.match.lm"],
    [ev.bcn_match + 3.9, "barcelone.match.n2"],
    [ev.bcn_rexach - 0.4, "barcelone.match.n2"],
    [ev.bcn_rexach + 0.4, "barcelone.match.lm"],
    [ev.bcn_part, "barcelone.match.lm"],
    [ev.bcn_part + 1.0, "barcelone.match.n4"],
    [ev.bcn_realite - 0.9, "barcelone.match.n4"],
    [ev.bcn_realite - 0.05, "barcelone.match.lm"],
    [ev.bcn_tir, "barcelone.match.lm"],
  ];
}
export function possessionsStade(ev: Record<string, number>): Possession[] {
  const o = ev.bcn_oct;
  return [
    [o - 1, "barcelone.stade.b7"],
    [o + 1.6, "barcelone.stade.b7"],
    [o + 2.5, "barcelone.stade.b9"],
    [o + 4.0, "barcelone.stade.b9"],
    [ev.bcn_derby - 0.6, "barcelone.stade.b8"],
    [ev.bcn_derby + 0.6, "barcelone.stade.b8"],
    [ev.bcn_derby + 1.5, "barcelone.stade.a6"],
    [ev.bcn_derby + 2.4, "barcelone.stade.a6"],
    [ev.bcn_derby + 3.2, "barcelone.stade.a8"],
    [ev.bcn_82 + 1.6, "barcelone.stade.a8"],
    [ev.bcn_82 + 2.4, "barcelone.stade.b5"],
    [ev.bcn_fin, "barcelone.stade.b5"],
  ];
}
