/** « Veto » — les huit décors fixes : le cabinet aux sabliers, la salle d'attente, le couloir, la chambre (aujourd'hui, jadis), l'immeuble (en coupe, puis fermé), l'entrée. PUR. */
import { PI, alea, pt, tr, type V3 } from "../fleurs/poses";
import { bx, cy, liste, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import { ASSISE, affiche, cadre, chaise, commode, etagere, fenetre, lit, memoLieu, mur, nuance, pileLivres, plante, radiateur, repere, sol, suspension, table, tapis, tasse } from "./kit";
import { ARMOIRE, BASSE, BASSE_H, CHAISE_N, CHATTE_P, FEN_C, FEN_J, FOND, IMM, LIT_H, LIT_J, LIT_N, PORTE_A, PORTE_E, PORTE_N, REVEIL, TABLE, ZC, ZE, ZJ, pieceDe, type Lieu } from "./histoire";
import { magazines, sablier, sablierNomme } from "./objets";
import { perchoir } from "./animaux";
import { PERCHOIR, PERCH_H } from "./histoire";
import { texDessin, texEnseigne, texLune, texPanneau } from "./toile";

const N = false as const, SAPIN = "#2C7058", BOIS = "#8A5630", CREME = "#F2E6CC";
/** Plafond (sans ombre portée) : il part du mur du fond et passe AU-DESSUS de la caméra, jamais de ciel visible en haut du cadre. */
const plafond = (L: ListeO, x: number, z: number, l: number, p: number, y: number, c: string): void => { const a = z - p / 2, b = 9.5; bx(L, [x, y + 0.1, (a + b) / 2], [l + 4, 0.2, b - a], c, "sans", undefined, null, undefined, N); };
/** Lune et étoiles derrière une fenêtre. */
export function nuit(L: ListeO, x: number, y: number, z: number, r = 1.5, n = 26, g = 0): void {
  pq(L, [x, y, z], [r, r], texLune(), { alpha: true, brut: 1.0 });
  for (let i = 0; i < n; i++) { const e = 0.05 + 0.06 * alea(g + i * 3); bx(L, [x + (alea(g + i * 5) - 0.5) * 12, y + (alea(g + i * 7) - 0.4) * 9, z - 1.5], [e, e, e], "#FFF2D0", "lum", [i, i, 0], null, 1.2, N); }
}
/** Étagères de sabliers : toutes les tailles, du sable de toutes les couleurs, une étiquette de temps en temps. */
const SABLES = ["#FFC24E", "#FF9A6A", "#8AE0C8", "#FFD98A", "#F28AB0", "#9AC8FF", "#FFE9A8"];
/** Au sol, tout devant : la balle, l'os de corde, la laisse (vie de chien ; jamais un sol vide en bas d'image). */
function jeux(L: ListeO, x: number, z: number, o: { balle?: string; os?: boolean; mules?: string } = {}): void {
  if (o.balle) { sp(L, [x, 0.24, z], [0.44, 0.44, 0.44], o.balle, "laine"); cy(L, [x, 0.24, z], [0.45, 0.06, 0.45], "#FFF3DC", "laine", [0.5, 0, 0.35], null, undefined, N); }
  if (o.os) { const M = repere([x + 0.95, 0.03, z + 0.4], 0.5); bx(L, [0, 0.08, 0], [0.42, 0.13, 0.13], "#F2E2C0", "laine", undefined, M, undefined, N); for (const a of [-1, 1]) for (const b of [-1, 1]) sp(L, [a * 0.24, 0.08, b * 0.08], [0.18, 0.16, 0.18], a > 0 ? "#E8604A" : "#4E9A80", "laine", undefined, M); }
  if (o.mules) for (const i of [0, 1]) { const M = repere([x - 1.15 + i * 0.36, 0.02, z + 0.25 + i * 0.12], 0.35 - i * 0.55); bx(L, [0, 0.03, 0], [0.24, 0.05, 0.5], "#FFF3DC", "mat", undefined, M, undefined, N); bx(L, [0, 0.13, 0.1], [0.26, 0.16, 0.28], o.mules, "laine", undefined, M, undefined, N); }
}
function rayons(L: ListeO, x0: number, x1: number, z: number, ys: number[], g = 0, noms: Record<string, string> = {}): void {
  ys.forEach((y, k) => {
    bx(L, [(x0 + x1) / 2, y - 0.05, z], [x1 - x0 + 0.1, 0.1, 0.56], BOIS, "bois", undefined, null, undefined, "etagere"); for (const x of [x0 + 0.2, x1 - 0.2]) bx(L, [x, y - 0.2, z - 0.1], [0.08, 0.22, 0.3], nuance(BOIS, 0.8), "bois", undefined, null, undefined, N);
    let x = x0 + 0.12; for (let i = 0; x < x1 - 0.24; i++) {
      const q = alea(g + k * 41 + i * 7), h = 0.3 + 0.36 * q, r = 0.09 + 0.1 * alea(g + k * 13 + i * 11), nom = noms[`${k},${i}`], c = SABLES[Math.floor(alea(g + k * 17 + i * 5) * SABLES.length)];
      if (nom) { sablierNomme(L, [x + 0.24, y, z + 0.03], 0, nom === "POISSON" ? 0.2 : h, nom === "POISSON" ? 0.055 : Math.max(0.15, r), nom, { sable: c, simple: true, nom: N, niv: 0 }); x += 0.52; continue; }
      sablier(L, repere([x + r * 1.15, y, z + 0.02], 0.4 * q), { h, r, niv: 0, simple: true, sable: c, monture: ["#C8923A", "#A86A3A", "#B8C0C8"][i % 3], lueur: 0.15, nom: N }); x += r * 2.3 + 0.07 + 0.05 * q;
    }
  });
}
/** Hublot rond avec la lune derrière. */
function hublot(L: ListeO, p: V3, r: number): void {
  const [x, y, z] = p, R: V3 = [PI / 2, 0, 0]; cy(L, [x, y, z], [2.3 * r, 0.12, 2.3 * r], "#C8923A", "metal", R, null, undefined, N); cy(L, [x, y, z + 0.05], [2 * r, 0.06, 2 * r], "#22356E", "lum", R, null, 0.75, N);
  pq(L, [x + 0.12 * r, y + 0.12 * r, z + 0.1], [1.05 * r, 1.05 * r], texLune(), { alpha: true, brut: 1.0 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = r * (0.72 + 0.16 * alea(i)); bx(L, [x + Math.cos(a) * q, y + Math.sin(a) * q, z + 0.1], [0.035, 0.035, 0.02], "#FFF2D0", "lum", [0, 0, 0.78], null, 1.3, N); }
  bx(L, [x, y, z + 0.12], [0.07, 2 * r, 0.05], "#C8923A", "metal", undefined, null, undefined, N); bx(L, [x, y, z + 0.12], [2 * r, 0.07, 0.05], "#C8923A", "metal", undefined, null, undefined, N);
}

// ------------------------------------------------------------------ 1. Le cabinet
function cabinet(): ListeO {
  const L = liste(), zb = -3.4, H = 5.5;
  sol(L, 0, 2.6, 9.2, 13, "#9A6A44"); plafond(L, 0, -0.9, 9.2, 5.6, H, "#3E3228");
  mur(L, [-4.4, zb], [4.4, zb], H, { c: SAPIN, soubassement: { h: 1.0, c: "#6E4628", k: "bois" }, corniche: "#C8923A" });
  mur(L, [-4.4, 4.6], [-4.4, zb], H, { c: nuance(SAPIN, 0.94), soubassement: { h: 1.0, c: "#6E4628", k: "bois" }, corniche: "#C8923A" }); mur(L, [4.4, zb], [4.4, 4.6], H, { c: nuance(SAPIN, 0.94), soubassement: { h: 1.0, c: "#6E4628", k: "bois" }, corniche: "#C8923A" });
  hublot(L, [-2.75, 3.55, zb + 0.2], 0.92);
  rayons(L, -1.45, 4.1, zb + 0.5, [1.5, 2.3, 3.1, 3.85], 3, { "1,1": "POISSON", "0,2": "HAMSTER", "2,3": "LAPIN", "0,7": "CHEVAL", "1,6": "CHAT", "3,2": "ÂNE" });
  pq(L, [1.15, 4.88, zb + 0.23], [4.5, 0.86], texEnseigne(["ICI, ON PRÊTE UNE VOIX"], 0.191)); bx(L, [1.15, 4.88, zb + 0.17], [4.62, 0.98, 0.06], "#C8923A", "bois", undefined, null, undefined, N);
  cadre(L, [-2.75, 1.95, zb + 0.18], 0, [1.7, 0.82], texEnseigne(["UNE MINUTE", "PAR ANIMAL"], 0.48, false), "#C8923A");
  // table d'examen ronde, basse et moelleuse
  const [tx, , tz] = TABLE.c, d = 2 * TABLE.r; cy(L, [tx, TABLE.h / 2 - 0.02, tz], [d, TABLE.h - 0.04, d], "#7A4A2A", "bois", undefined, null, undefined, "table ronde"); cy(L, [tx, 0.05, tz], [d + 0.1, 0.1, d + 0.1], "#5A3418", "bois", undefined, null, undefined, N); cy(L, [tx, TABLE.h - 0.03, tz], [d - 0.08, 0.06, d - 0.08], "#4E9A80", "tissu", undefined, null, undefined, "table ronde");
  for (let i = 0; i < 26; i++) { const a = (i / 26) * 2 * PI; sp(L, [tx + Math.cos(a) * (TABLE.r + 0.01), TABLE.h - 0.09, tz + Math.sin(a) * (TABLE.r + 0.01)], [0.07, 0.07, 0.07], "#E8BE58", "metal"); }
  tapis(L, [-0.4, 0, 1.5], [5.6, 3.2], "#7A2E34", "#C88A4A"); jeux(L, 0.95, 2.35, { balle: "#4EB0C8", os: true });
  { const M = repere([2.3, 0.02, 1.4], -0.5); bx(L, [0, 0.34, 0], [0.74, 0.66, 0.36], "#3E7CB8", "laine", [-0.12, 0, 0], M, undefined, N); bx(L, [0, 0.24, 0.24], [0.5, 0.36, 0.14], "#F0B43C", "laine", [-0.12, 0, 0], M, undefined, N); tube(L, pt(M, [-0.16, 0.66, -0.05]), pt(M, [0.16, 0.66, -0.05]), 0.06, "#2A5A8A", "laine"); } // le cartable de Nino
  // vie : comptoir, bocaux de friandises, lampe, plante, manteau, affiches
  commode(L, repere([3.55, 0, -1.3], -PI / 2), [1.9, 1.15, 0.8], "#7A4A2A", 3); for (const [z, c] of [[-1.9, "#E8A868"], [-1.45, "#C86A4A"]] as const) { cy(L, [3.55, 1.38, z], [0.36, 0.44, 0.36], "#CFEAF0", "verre", undefined, null, undefined, N); cy(L, [3.55, 1.31, z], [0.3, 0.28, 0.3], c, "mat", undefined, null, undefined, N); cy(L, [3.55, 1.64, z], [0.38, 0.08, 0.38], "#C8923A", "metal", undefined, null, undefined, N); }
  pileLivres(L, [3.55, 1.2, -0.85], 4, 2); tasse(L, [3.35, 1.61, -0.85], "#E8604A");
  plante(L, [3.75, 0, 0.7], 2.4, 0, "#C86A3E", 2); plante(L, [-3.8, 0, 1.6], 2.7, 0, "#3A6A8A", 5);
  affiche(L, [-4.22, 2.7, -0.7], PI / 2, [1.3, 1.6], texPanneau({ titre: "OÙ GRATTER ?", lignes: ["1. ICI", "2. LÀ", "3. ENCORE"], bord: "#C8604A", ratio: 1.23 })); affiche(L, [4.22, 2.8, 0.7], -PI / 2, [1.3, 1.5], texPanneau({ titre: "PRIX", lignes: ["1 MINUTE :", "1 CARESSE"], bord: "#1E5A48", ratio: 1.15 }));
  radiateur(L, repere([-4.1, 0, 0.35], PI / 2), 1.7, 1.0);
  suspension(L, [0.35, 4.55, 0.55], H, "#C8923A", 1);
  return L;
}

// ------------------------------------------------------------------ 2. La salle d'attente
function attente(): ListeO {
  const L = liste(), zb = -3.0, H = 5.0, C = "#F0E2C4";
  sol(L, 0, 2.6, 8.6, 12, "#D8C4A0", "carrelage"); plafond(L, 0, -0.9, 8.6, 4.6, H, "#E8DCC4");
  mur(L, [-4.0, zb], [4.0, zb], H, { c: C, soubassement: { h: 1.25, c: SAPIN, k: "bois" }, cadre: "#C8923A", ouv: [{ d: PORTE_A.x0 + 4.0, l: PORTE_A.l, h: 3.5 }] });
  mur(L, [-4.0, 4.2], [-4.0, zb], H, { c: nuance(C, 0.96), soubassement: { h: 1.25, c: SAPIN, k: "bois" } }); mur(L, [4.0, zb], [4.0, 4.2], H, { c: nuance(C, 0.96), soubassement: { h: 1.25, c: SAPIN, k: "bois" } });
  // derrière la porte : le cabinet et ses sabliers
  sol(L, 2.75, -4.6, 3.4, 3.2, "#9A6A44"); mur(L, [1.0, -5.9], [4.4, -5.9], H, { c: SAPIN, plinthe: null, corniche: null }); rayons(L, 1.3, 4.2, -5.5, [1.2, 2.0, 2.8, 3.6], 60);
  const CH = ["#E8604A", "#3A8AA8", "#F0B43C", "#4E9A80"]; [[CHAISE_N[0] - 1.15, 0], [CHAISE_N[0], 1], [CHAISE_N[0] + 1.15 + 0.35, 2]].forEach(([x, k]) => { if (k < 2) chaise(L, repere([x, 0, CHAISE_N[2]], 0), ASSISE(0.8) + 0.12, "#9A6236", "bois", CH[k]); });
  chaise(L, repere(CHATTE_P, PI / 2), ASSISE() + 0.12, "#9A6236", "bois", CH[0]); chaise(L, repere([CHATTE_P[0], 0, -0.75], PI / 2), ASSISE() + 0.12, "#9A6236", "bois", CH[1]); chaise(L, repere([3.2, 0, -0.4], -PI / 2), ASSISE() + 0.12, "#9A6236", "bois", CH[2]); chaise(L, repere([3.2, 0, 0.9], -PI / 2), ASSISE() + 0.12, "#9A6236", "bois", CH[3]);
  // table basse : magazines, bocal
  table(L, repere(BASSE), [1.5, BASSE_H, 1.0], "#A8743E"); magazines(L, [BASSE[0] + 0.42, BASSE_H, BASSE[2] + 0.12], 0.3);
  perchoir(L, PERCHOIR, PERCH_H);
  cadre(L, [-0.6, 3.55, zb + 0.18], 0, [2.5, 1.05], texEnseigne(["UNE MINUTE", "PAR ANIMAL"], 0.42), "#C8923A");
  cadre(L, [-2.75, 3.3, zb + 0.18], 0, [1.15, 1.15], texLune(true), "#4E9A80", 0.04); affiche(L, [-3.83, 2.9, -0.9], PI / 2, [1.2, 1.5], texPanneau({ titre: "SILENCE", lignes: ["ILS", "RÉPÈTENT"], bord: "#C8604A", ratio: 1.25 }));
  affiche(L, [3.83, 2.9, 0.2], -PI / 2, [1.2, 1.5], texPanneau({ titre: "OS & VOUS", lignes: ["LISEZ,", "RONGEZ"], bord: "#1E5A48", ratio: 1.25 }));
  suspension(L, [-0.5, 3.95, -0.3], H, "#4E9A80", 1); plante(L, [-3.5, 0, -2.4], 2.3, 0, "#C86A3E", 3); plante(L, [1.3, 0, -2.55], 1.9, 0, "#3A6A8A", 8); tapis(L, [0.2, 0, 0.4], [4.4, 3.0], "#4E9A80", "#F0D9A8");
    return L;
}

// ------------------------------------------------------------------ 3. Le couloir, la porte de Nino, la fenêtre
function couloir(): ListeO {
  const L = liste(), H = 4.7, C = "#7E8FBE", xd = 5.6; const p0 = PORTE_N.x0 - FOND, f0 = FEN_C.x - FEN_C.l / 2 - FOND;
  sol(L, (FOND + xd) / 2, 2.4, xd - FOND, 8.2, "#A8744A"); plafond(L, (FOND + xd) / 2, -0.1, xd - FOND, 3.2, H, "#5A6694");
  mur(L, [FOND, ZC], [xd, ZC], H, { c: C, soubassement: { h: 1.0, c: "#F0E6D4", k: "bois" }, cadre: "#F0E6D4", ouv: [{ d: p0, l: PORTE_N.l, h: PORTE_N.h }, { d: f0, l: FEN_C.l, h: FEN_C.h, y: FEN_C.y - FEN_C.h / 2 }] });
  mur(L, [FOND, 1.5], [-3.3, 1.5], H, { c: nuance(C, 0.94), soubassement: { h: 1.0, c: "#F0E6D4", k: "bois" } }); mur(L, [FOND, 1.5], [FOND, ZC], H, { c: nuance(C, 0.9), soubassement: { h: 1.0, c: "#F0E6D4", k: "bois" } }); mur(L, [xd, ZC], [xd, 2.4], H, { c: nuance(C, 0.96), soubassement: { h: 1.0, c: "#F0E6D4", k: "bois" } });
  bx(L, [FEN_C.x, FEN_C.y - FEN_C.h / 2 + 0.02, ZC + 0.2], [FEN_C.l + 0.3, 0.1, 0.62], "#F0E6D4", "bois", undefined, null, undefined, "appui"); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bx(L, [FEN_C.x + s * (FEN_C.l / 2 + 0.24 - i * 0.12), FEN_C.y - 0.05, ZC + 0.24 + 0.04 * (i % 2)], [0.14, FEN_C.h + 0.5, 0.08], i % 2 ? "#E8A83C" : "#F6C05A", "tissu", undefined, null, undefined, N);
  tube(L, [FEN_C.x - 1.15, FEN_C.y + FEN_C.h / 2 + 0.26, ZC + 0.26], [FEN_C.x + 1.15, FEN_C.y + FEN_C.h / 2 + 0.26, ZC + 0.26], 0.07, "#C8923A", "metal"); nuit(L, FEN_C.x + 0.3, 3.4, -9, 1.5, 30, 7);
  for (let i = 0; i < 5; i++) { const x = -1.5 + i * 2.6, h = 1.4 + 1.5 * alea(i * 9); bx(L, [x + 1, h / 2 - 1.2, -8 - i * 0.2], [2.3, h + 2.4, 1], "#26305E", "sans", undefined, null, undefined, N); }
  // la chambre de Nino derrière sa porte
  sol(L, 0, -3.3, 5.0, 3.2, "#B8824E"); mur(L, [-2.4, -4.8], [2.4, -4.8], H, { c: "#4E7AB8", corniche: null }); mur(L, [-2.4, ZC - 0.2], [-2.4, -4.8], H, { c: "#4672AE", corniche: null }); mur(L, [0.95, -4.8], [0.95, ZC - 0.2], H, { c: "#4672AE", corniche: null }); affiche(L, [-0.3, 2.4, -4.62], 0, [1.2, 0.94], texDessin(1)); cy(L, [-0.9, 3.1, -4.6], [0.7, 0.06, 0.7], "#FFE7A8", "lum", [PI / 2, 0, 0], null, 1.0, N);
  // vie : tapis long, dessins, porte des parents, veilleuse, console, chaussures
  for (let i = 0, n = 3, l = (xd - FOND - 0.6) / n; i < n; i++) { const x = FOND + 0.3 + l * (i + 0.5); bx(L, [x, 0.02, 0.1], [l, 0.05, 1.7], "#B8443E", "laine", undefined, null, undefined, N); for (const z of [-0.62, 0.82]) bx(L, [x, 0.032, z], [l, 0.052, 0.12], "#F2C878", "laine", undefined, null, undefined, N); }
  affiche(L, [PORTE_N.x0 - 0.75, 2.5, ZC + 0.17], 0, [0.94, 0.74], texDessin(0), 0.05); affiche(L, [PORTE_N.x0 - 0.82, 1.62, ZC + 0.17], 0, [0.94, 0.74], texDessin(1), -0.04);
  for (const x of [-4.4, -7.2]) { bx(L, [x, 1.65, ZC + 0.17], [1.5, 3.3, 0.08], "#F0E6D4", "bois", undefined, null, undefined, N); bx(L, [x, 1.65, ZC + 0.2], [1.26, 3.06, 0.08], "#D8B48A", "bois", undefined, null, undefined, N); sp(L, [x + 0.5, 1.5, ZC + 0.3], [0.13, 0.13, 0.13], "#D8B44A", "metal"); }
  cadre(L, [-2.9, 2.5, ZC + 0.18], 0, [0.8, 1.0], texLune(true), "#8A5A34"); commode(L, repere([-5.8, 0, ZC + 0.55]), [1.1, 1.0, 0.5], "#8A5A34", 2); plante(L, [-5.8, 1.0, ZC + 0.55], 0.9, 0, "#C86A3E", 4); cy(L, [FOND + 0.25, 2.6, 0], [1.1, 0.08, 1.1], "#8AA0E8", "lum", [0, 0, PI / 2], null, 0.7, N);
  for (const [x, c] of [[2.95, "#E8483A"], [3.22, "#E8483A"]] as const) { bx(L, [x, 0.1, ZC + 0.45], [0.2, 0.18, 0.5], c, "cuir", undefined, null, undefined, N); bx(L, [x, 0.34, ZC + 0.3], [0.2, 0.36, 0.22], c, "cuir", undefined, null, undefined, N); }
  jeux(L, 0.95, 2.3, { balle: "#E8604A", mules: "#4E9A80" });
  sp(L, [0.98, 0.45, ZC + 0.24], [0.26, 0.26, 0.12], "#FFE2A0", "lum", undefined, null, 1.2); bx(L, [0.98, 0.45, ZC + 0.18], [0.2, 0.3, 0.05], "#F6F2EA", "mat", undefined, null, undefined, N);
  return L;
}

// ------------------------------------------------------------------ 4. La chambre, aujourd'hui
function chambre(): ListeO {
  const L = liste(), zb = -2.9, H = 4.6, C = "#4E7AB8";
  sol(L, 0, 2.4, 7.4, 11, "#B8824E"); plafond(L, 0, -0.9, 7.4, 4.4, H, "#38588A"); mur(L, [-3.6, zb], [3.6, zb], H, { c: C, plinthe: "#F0E6D4", cadre: "#F0E6D4", ouv: [{ d: 1.05 + 3.6, l: 1.6, h: 3.4 }, { d: 0.5, l: 1.5, h: 1.6, y: 1.9 }] }); mur(L, [-3.6, 4.0], [-3.6, zb], H, { c: nuance(C, 0.93), plinthe: "#F0E6D4" }); mur(L, [3.6, zb], [3.6, 4.0], H, { c: nuance(C, 0.93), plinthe: "#F0E6D4" });
  fenetre(L, [-2.35, 2.7, zb], 0, 1.5, 1.6, { rideau: "#F0B43C" }); nuit(L, -3.4, 4.6, -9, 1.5, 26, 5); bx(L, [1.85, 1.68, zb + 0.02], [1.56, 3.36, 0.12], "#F0E6D4", "bois", undefined, null, undefined, "porte"); for (const y of [0.9, 2.45]) bx(L, [1.85, y, zb + 0.1], [1.1, 1.2, 0.05], "#E0D2B8", "bois", undefined, null, undefined, N); sp(L, [1.25, 1.55, zb + 0.2], [0.15, 0.15, 0.15], "#D8B44A", "metal"); bx(L, [1.85, 0.03, zb + 0.14], [1.5, 0.05, 0.05], "#FFD890", "lum", undefined, null, 1.1, N);
  lit(L, repere([LIT_N[0], 0, LIT_N[2]], PI / 2), [1.75, 3.4], "#7A4A2A", "#F2ECE0", "#D8583E", LIT_H); bx(L, [REVEIL[0], REVEIL[1] - 0.05, REVEIL[2] - 0.03], [1.16, 0.1, 0.52], "#A8743E", "bois", undefined, null, undefined, "etagere"); for (const s of [-1, 1]) bx(L, [REVEIL[0] + s * 0.4, REVEIL[1] - 0.2, REVEIL[2] - 0.12], [0.08, 0.22, 0.3], "#8A5E36", "bois", undefined, null, undefined, N);
  affiche(L, [-0.45, 3.2, zb + 0.17], 0, [1.3, 1.0], texDessin(1)); affiche(L, [0.55, 3.55, zb + 0.17], 0, [0.7, 0.55], texDessin(0), -0.08); etagere(L, repere([3.2, 0, -0.9], -PI / 2), [1.7, 3.0, 0.56], 4, "#8A5E36", 4); tapis(L, [0.3, 0, 0.5], [3.4, 2.2], "#3E6EA8", "#F0D9A8"); suspension(L, [0.7, 3.8, -0.6], H, "#F0B43C", 0); sp(L, [2.3, 0.28, 0.3], [0.5, 0.5, 0.5], "#F0B43C", "lisse"); pileLivres(L, [-2.2, 0, 0.5], 5, 3);
  jeux(L, 0.95, 0.85, { mules: "#E8604A", balle: "#4E9A80" });
  return L;
}

// ------------------------------------------------------------------ 5. La chambre d'il y a huit ans
function jadis(): ListeO {
  const L = liste(), H = 5.6, C = "#5A78C0", xg = -3.6, d0 = FEN_J.x - FEN_J.l / 2 - xg, y0 = FEN_J.y - FEN_J.h / 2;
  sol(L, 0, 2.4, 7.4, 12, "#B8824E"); mur(L, [xg, ZJ], [3.6, ZJ], H, { c: C, plinthe: "#F0E6D4", cadre: "#FFF3DC", corniche: "#FFF3DC", ouv: [{ d: d0, l: FEN_J.l, h: FEN_J.h, y: y0 }] }); mur(L, [xg, 3.6], [xg, ZJ], H, { c: nuance(C, 0.94), plinthe: "#F0E6D4", corniche: "#FFF3DC" }); mur(L, [3.6, ZJ], [3.6, 3.6], H, { c: nuance(C, 0.94), plinthe: "#F0E6D4", corniche: "#FFF3DC" }); plafond(L, 0, -1.1, 7.4, 4.8, H, "#3E568E");
  for (const s of [-1, 1]) { const M = tr(null, [FEN_J.x + s * (FEN_J.l / 2 - 0.02), FEN_J.y, ZJ + 0.16], [0, s * 1.15, 0]); bx(L, [s * -0.4, 0, 0], [0.8, FEN_J.h - 0.1, 0.07], "#FFF3DC", "bois", undefined, M, undefined, N); bx(L, [s * -0.4, 0, 0.0], [0.62, FEN_J.h - 0.3, 0.08], "#A8D0F0", "verre", undefined, M, undefined, N); }
  // le lit à barreaux
  { const [x, , z] = LIT_J, l = 1.6, p = 2.5, c = "#F2E2C2", B = (q: V3, s: V3, k = c, f: Fam = "bois", nom: string | false = N) => bx(L, q, s, k, f, undefined, null, undefined, nom); B([x, 0.42, z], [l, 0.16, p], c, "bois", "lit"); B([x, 0.62, z], [l - 0.12, 0.26, p - 0.12], "#FFFDF4", "tissu", "~matelas"); for (const a of [-1, 1]) for (const b of [-1, 1]) { B([x + a * l / 2, 0.8, z + b * p / 2], [0.12, 1.6, 0.12], c, "bois", "~montant"); sp(L, [x + a * l / 2, 1.66, z + b * p / 2], [0.2, 0.2, 0.2], "#F0B43C", "lisse"); } for (const b of [-1, 1]) { B([x, 1.2, z + b * p / 2], [l, 0.09, 0.09], c, "bois", N); for (let i = 1; i < 7; i++) B([x - l / 2 + (i * l) / 7, 0.82, z + b * p / 2], [0.055, 0.72, 0.055]); } for (const a of [-1, 1]) { B([x + a * l / 2, 1.2, z], [0.09, 0.09, p]); for (let i = 1; i < 10; i++) B([x + a * l / 2, 0.82, z - p / 2 + (i * p) / 10], [0.055, 0.72, 0.055]); } bx(L, [x, 0.84, z - 0.95], [1.0, 0.22, 0.5], "#FFFFFF", "tissu", [0.15, 0, 0], null, undefined, "~oreiller"); }
  { const [x, , z] = ARMOIRE, c = "#C88A4E", l = 2.1, h = 4.3, p = 1.2; bx(L, [x, h / 2, z - p / 2 + 0.05], [l, h, 0.1], nuance(c, 0.7), "bois", undefined, null, undefined, "armoire"); for (const s of [-1, 1]) bx(L, [x + s * (l / 2 - 0.05), h / 2, z], [0.1, h, p], c, "bois", undefined, null, undefined, "armoire"); for (const y of [0.1, h - 0.05]) bx(L, [x, y, z], [l, 0.14, p], c, "bois", undefined, null, undefined, "armoire"); bx(L, [x, h + 0.1, z + 0.03], [l + 0.24, 0.2, p + 0.2], nuance(c, 1.15), "bois", undefined, null, undefined, N); bx(L, [x, h / 2, z - 0.42], [l - 0.24, h - 0.3, 0.06], "#3A1E78", "lum", undefined, null, 0.6, N); tube(L, [x - 0.95, 3.6, z], [x + 0.95, 3.6, z], 0.06, "#C8923A", "metal"); }
  // sur le tapis, tout devant : une pantoufle d'enfant (l'échelle du chiot), un petit train, des cubes
  { const S0 = repere([0.42, 0.05, 1.35], 0.9); bx(L, [0, 0.03, 0], [0.24, 0.05, 0.5], "#FFF3DC", "mat", undefined, S0, undefined, N); bx(L, [0, 0.12, 0.1], [0.25, 0.16, 0.28], "#E8483A", "laine", undefined, S0, undefined, N); bx(L, [0, 0.09, -0.17], [0.25, 0.1, 0.14], "#E8483A", "laine", undefined, S0, undefined, N); sp(L, [0, 0.22, 0.14], [0.1, 0.1, 0.1], "#FFF3DC", "laine", undefined, S0); }
  ["#E8604A", "#4E9A80", "#3E7CB8"].forEach((c, i) => { const M = repere([0.98 + i * 0.56, 0.05, 3.42 - 0.1 * i], 1.4); bx(L, [0, 0.19, 0], [0.3, 0.2, 0.44], c, "bois", undefined, M, undefined, N); for (const x of [-1, 1]) for (const z of [-0.14, 0.14]) cy(L, [x * 0.15, 0.08, z], [0.16, 0.05, 0.16], "#F6E2B0", "bois", [0, 0, PI / 2], M, undefined, N); if (i === 2) { bx(L, [0, 0.38, -0.1], [0.28, 0.22, 0.2], "#F0B43C", "bois", undefined, M, undefined, N); cy(L, [0, 0.36, 0.12], [0.1, 0.18, 0.1], "#2A2A34", "bois", undefined, M, undefined, N); } });
  for (const [x, z, c, r] of [[-1.9, 2.3, "#F0B43C", 0.4], [-1.5, 2.45, "#8E5AC8", 1.1]] as const) bx(L, [x, 0.16, z], [0.3, 0.3, 0.3], c, "bois", [0, r, 0], null, undefined, N);
  // les rails de bois du petit train : un ovale posé sur le parquet
  for (let i = 0; i < 26; i++) { const a = (i / 26) * 2 * PI, x = 0.1 + 1.75 * Math.cos(a), z = 3.85 + 0.62 * Math.sin(a), M = repere([x, 0.03, z], Math.atan2(-1.75 * Math.sin(a), 0.62 * Math.cos(a))); bx(L, [0, 0, 0], [0.42, 0.05, 0.13], i % 2 ? "#E8C88A" : "#D8B06A", "bois", undefined, M, undefined, N); }
  // veilleuse lune, guirlande, prénom, jouets, la pantoufle qui donne l'échelle
  cy(L, [-2.75, 3.55, ZJ + 0.22], [0.98, 0.1, 0.98], "#FFE7A8", "lum", [PI / 2, 0, 0], null, 0.9, N); pq(L, [-2.75, 3.55, ZJ + 0.29], [1.0, 1.0], texLune(true), { alpha: true, brut: 1.05 });
  ["N", "I", "N", "O"].forEach((x, i) => affiche(L, [-2.72 + i * 0.52, 2.5 + 0.05 * (i % 2), ZJ + 0.17], 0, [0.46, 0.5], texPanneau({ lignes: [x], fond: ["#E8604A", "#F0B43C", "#4E9A80", "#5EB4E8"][i], encre: "#FFFFFF", bord: "#FFFFFF", ratio: 1.08, neuf: true }), 0.08 * (i % 2 ? 1 : -1)));
  tapis(L, [0.1, 0, 0.9], [4.6, 3.4], "#E8A83C", "#4E7AB8"); for (const [x, z, c, r] of [[2.4, 0.7, "#E8604A", 0.3], [2.75, 1.05, "#4E9A80", 0.8], [2.56, 0.86, "#F0B43C", 1.2]] as const) bx(L, [x, c === "#F0B43C" ? 0.5 : 0.17, z], [0.34, 0.34, 0.34], c, "bois", [0, r, 0], null, undefined, N);
  commode(L, repere([-3.15, 0, 0.75], PI / 2), [1.5, 1.05, 0.7], "#C88A4E", 2); sp(L, [-3.1, 1.32, 0.95], [0.46, 0.46, 0.42], "#B87A4A", "tissu"); sp(L, [-3.1, 1.66, 0.95], [0.36, 0.34, 0.34], "#B87A4A", "tissu"); for (const s of [-1, 1]) sp(L, [-3.1 , 1.82, 0.95 + s * 0.14], [0.14, 0.14, 0.14], "#8A5630", "tissu");
  return L;
}

// ------------------------------------------------------------------ 6. L'immeuble : en coupe, puis fermé
const MURS_P = ["#5A78B8", "#B86A6A", "#6AA08A", "#C89A5A", "#4E7AB8", "#A87AB0", "#D88A6A", "#6A8AC8", "#8AA86A", "#B87AA0", "#5AA0A8", "#C8A86A"];
function toitRue(L: ListeO): void {
  const W = 3 * IMM.l + 0.6, yt = IMM.y0 + 4 * IMM.h; sol(L, 0, 6, 46, 34, "#4A4E6A", "pave", 0); bx(L, [0, 0.12, 2.6], [46, 0.24, 2.4], "#8A8CA4", "beton", undefined, null, undefined, "trottoir");
  bx(L, [0, yt + 0.25, -IMM.p / 2 + 0.1], [W + 0.5, 0.5, IMM.p + 0.8], "#C87A5A", "beton", undefined, null, undefined, "toit"); bx(L, [0, yt + 1.0, -IMM.p / 2 - 0.2], [W - 0.6, 1.1, IMM.p - 0.6], "#4A4070", "tole", undefined, null, undefined, N); for (const [x, h] of [[-3.1, 1.6], [2.7, 2.1]] as const) { bx(L, [x, yt + 1.4 + h / 2, -1.2], [0.8, h, 0.7], "#B8604A", "brique", undefined, null, undefined, N); for (const s of [-1, 1]) cy(L, [x + s * 0.2, yt + 1.5 + h, -1.2], [0.2, 0.3, 0.2], "#D88A5A", "beton", undefined, null, undefined, N); }
  tube(L, [0.6, yt + 1.5, -1.2], [0.6, yt + 3.2, -1.2], 0.05, "#8A90A8", "metal"); for (const k of [0, 1, 2]) tube(L, [0.1 + 0.12 * k, yt + 2.5 + 0.3 * k, -1.2], [1.1 - 0.12 * k, yt + 2.5 + 0.3 * k, -1.2], 0.04, "#8A90A8", "metal");
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const h = 6 + 5 * alea(i * 7 + s), x = s * (8.6 + i * 4.2); bx(L, [x, h / 2, -4 - i], [4, h, 4], ["#3A4270", "#444A7C", "#333A66"][i], "brique", undefined, null, undefined, N); }
}
function immeuble(): ListeO {
  const L = liste(), W = 3 * IMM.l + 0.6; toitRue(L);
  bx(L, [0, IMM.y0 / 2, -IMM.p / 2], [W, IMM.y0, IMM.p], "#C8785A", "brique", undefined, null, undefined, "immeuble"); for (const x of [-1.6, 1.6]) bx(L, [x, IMM.y0 - 0.06, 0.05], [2.6, 0.12, 0.3], "#F0E0C4", "beton", undefined, null, undefined, N);
  for (let e = 0; e <= 4; e++) bx(L, [0, IMM.y0 + e * IMM.h, -IMM.p / 2 + 0.06], [W + 0.1, 0.2, IMM.p + 0.12], "#F0E0C4", "beton", undefined, null, undefined, "dalle");
  for (let c = 0; c <= 3; c++) bx(L, [(c - 1.5) * IMM.l, IMM.y0 + 2 * IMM.h, -IMM.p / 2], [0.26, 4 * IMM.h, IMM.p], "#C8785A", "brique", undefined, null, undefined, "refend"); for (const s of [-1, 1]) bx(L, [s * (W / 2 - 0.1), IMM.y0 + 2 * IMM.h, -IMM.p / 2], [0.3, 4 * IMM.h, IMM.p], "#C8785A", "brique", undefined, null, undefined, N);
  for (let i = 0; i < 12; i++) { const q = pieceDe(i), c = MURS_P[i]; bx(L, [q.x, q.y + IMM.h / 2, -IMM.p + 0.06], [IMM.l, IMM.h, 0.12], c, "platre", undefined, null, undefined, N); bx(L, [q.x - 0.75, q.y + 0.4, -IMM.p + 0.75], [1.2, 0.36, 1.1], nuance(c, 1.2), "tissu", undefined, null, undefined, N); bx(L, [q.x - 1.3, q.y + 0.62, -IMM.p + 0.75], [0.14, 0.9, 1.1], "#8A5630", "bois", undefined, null, undefined, N); bx(L, [q.x + 1.05, q.y + 1.9, -IMM.p + 0.16], [0.7, 0.55, 0.06], nuance(c, 0.6), "bois", undefined, null, undefined, N); if (i % 2) plante(L, [q.x + 1.1, q.y + 0.1, -IMM.p + 0.5], 1.0, 0, "#C86A3E", i); }
  return L;
}
/** La façade fermée : neuf fenêtres noires ; celle du milieu est la fenêtre au rideau. */
export const FEN_F = { l: 1.7, h: 2.0, dx: 2.9, dy: 3.1, y: 5.2, z: 0 };
function facade(): ListeO {
  const L = liste(), W = 9.4, HT = 12.4, C = "#A8624E", F = FEN_F; sol(L, 0, 6, 46, 34, "#3A3E5A", "pave", 0);
  const ouv = [-1, 0, 1].map((k) => ({ d: W / 2 + k * F.dx - F.l / 2, l: F.l, h: F.h, y: F.y - F.dy - F.h / 2 })); // une bande de mur par étage
  mur(L, [-W / 2, 0], [W / 2, 0], F.y - F.dy + F.h / 2 + 0.55, { c: C, k: "brique", cadre: "#E8DCC8", corniche: null, ouv });
  for (let e = 0; e < 2; e++) { const y = F.y - F.dy + F.h / 2 + 0.55 + e * F.dy; mur(L, [-W / 2, 0], [W / 2, 0], F.dy, { y, c: C, k: "brique", cadre: "#E8DCC8", corniche: null, plinthe: null, ouv: [-1, 0, 1].map((k) => ({ d: W / 2 + k * F.dx - F.l / 2, l: F.l, h: F.h, y: 0.55 })) }); }
  bx(L, [0, HT - 1.6, 0.1], [W + 0.5, 0.4, 0.9], "#E8DCC8", "beton", undefined, null, undefined, N);
  for (let e = -1; e <= 1; e++) for (let k = -1; k <= 1; k++) { const x = k * F.dx, y = F.y + e * F.dy; bx(L, [x, y, -1.3], [F.l + 1.0, F.h + 0.9, 0.1], "#141A38", "sans", undefined, null, undefined, N); if (e || k) { fenetre(L, [x, y, -0.02], 0, F.l - 0.1, F.h - 0.1, { c: "#D8CCB8" }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) bx(L, [x + s * (F.l / 2 - 0.1 - i * 0.14), y, -0.3 - 0.04 * (i % 2)], [0.15, F.h, 0.07], ["#5A6AA0", "#8A5A7A", "#5A8A80"][(e + k + 5) % 3], "tissu", undefined, null, undefined, N); } if ((e * 3 + k) % 2) for (let i = 0; i < 5; i++) { sp(L, [x - 0.6 + i * 0.3, y - F.h / 2 + 0.18, 0.28], [0.26, 0.24, 0.24], i % 2 ? "#5A8A5A" : "#C85A6A", "herbe"); } }
  return L;
}

// ------------------------------------------------------------------ 7. L'entrée de l'appartement
function entree(): ListeO {
  const L = liste(), H = 4.9, C = "#E8B878", xg = -3.5; sol(L, 0, 2.4, 7.2, 11, "#A8744A"); plafond(L, 0, -0.6, 7.2, 4.4, H, "#F0E2C8");
  mur(L, [xg, ZE], [3.5, ZE], H, { c: C, soubassement: { h: 1.05, c: "#F4EAD6", k: "bois" }, cadre: "#F4EAD6", ouv: [{ d: PORTE_E.x0 - xg, l: PORTE_E.l, h: PORTE_E.h }] }); mur(L, [xg, 3.8], [xg, ZE], H, { c: nuance(C, 0.95), soubassement: { h: 1.05, c: "#F4EAD6", k: "bois" } }); mur(L, [3.5, ZE], [3.5, 3.8], H, { c: nuance(C, 0.95), soubassement: { h: 1.05, c: "#F4EAD6", k: "bois" } });
  // le palier
  sol(L, 0, -4.6, 6, 3.4, "#C8B898", "carrelage"); mur(L, [-3, -6.2], [3, -6.2], H, { c: "#F4DCA8", soubassement: { h: 1.2, c: "#8AA878", k: "platre" }, corniche: null }); bx(L, [1.7, 1.6, -6.0], [1.5, 3.2, 0.1], "#6A8A5A", "bois", undefined, null, undefined, N); for (let i = 0; i < 6; i++) tube(L, [-2.4 + i * 0.28, 0, -5.4], [-2.4 + i * 0.28, 1.3 + i * 0.16, -5.4], 0.06, "#4A4A58", "metal"); tube(L, [-2.5, 1.26, -5.4], [-0.95, 2.14, -5.4], 0.12, "#8A5630", "bois");
  tapis(L, [0, 0, -0.55], [2.5, 3.5], "#3E7CB8", "#F0D9A8"); bx(L, [0, 0.03, ZE + 0.62], [1.5, 0.05, 0.6], "#8A6A3A", "laine", undefined, null, undefined, N);
  // patères, manteaux, banc à chaussures, miroir, plante
  bx(L, [2.45, 2.75, ZE + 0.2], [1.5, 0.16, 0.1], "#8A5630", "bois", undefined, null, undefined, N); for (const [x, c, h] of [[1.98, "#3E6EA8", 1.25], [2.92, "#8A5A8A", 1.4]] as const) { sp(L, [x, 2.7, ZE + 0.34], [0.12, 0.12, 0.12], "#D8B44A", "metal"); bx(L, [x, 2.62 - h / 2, ZE + 0.36], [0.62, h, 0.26], c, "laine", undefined, null, undefined, N); for (const s of [-1, 1]) bx(L, [x + s * 0.36, 2.42 - h / 2, ZE + 0.36], [0.18, h * 0.8, 0.22], nuance(c, 0.88), "laine", [0, 0, s * 0.1], null, undefined, N); }
  bx(L, [-2.4, 0.42, ZE + 0.5], [1.6, 0.12, 0.6], "#A8743E", "bois", undefined, null, undefined, "banc"); for (const x of [-3.1, -1.7]) bx(L, [x, 0.2, ZE + 0.5], [0.1, 0.4, 0.56], "#8A5E36", "bois", undefined, null, undefined, N); for (const [x, c] of [[-2.8, "#E8483A"], [-2.5, "#E8483A"], [-2.1, "#5A3A2A"], [-1.84, "#5A3A2A"]] as const) bx(L, [x, 0.12, ZE + 0.55], [0.2, 0.2, 0.46], c, "cuir", undefined, null, undefined, N);
  cadre(L, [-2.4, 2.35, ZE + 0.18], 0, [1.1, 1.35], texDessin(1), "#8A5630"); plante(L, [-3.0, 0, 0.6], 2.2, 0, "#4E9A80", 6); cy(L, [3.05, 0.4, -0.9], [0.42, 0.8, 0.42], "#4E9A80", "beton", undefined, null, undefined, "porte-parapluies"); tube(L, [3.0, 0.3, -0.9], [3.12, 1.35, -0.85], 0.07, "#E8483A", "tissu"); suspension(L, [0.6, 3.9, -0.5], H, "#E8604A", 1);
  jeux(L, 0.35, 2.45, { balle: "#F0B43C", os: true, mules: "#8E5AC8" });
  affiche(L, [3.32, 2.6, 0.9], -PI / 2, [1.0, 1.25], texPanneau({ titre: "VOISINS", lignes: ["CHUT !", "ON DORT"], bord: "#C8483A", ratio: 1.25 }));
  return L;
}
export const CREMEUX = CREME;
export const fixe: (ou: string) => ListeO = memoLieu((ou) => ({ cabinet, attente, couloir, chambre, immeuble, facade, entree, jadis } as Record<Lieu, () => ListeO>)[ou as Lieu]());
