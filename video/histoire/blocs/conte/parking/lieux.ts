/** « Le parking des derniers voyages » (parking-voiture) — LES LIEUX (décors fixes, gardés en mémoire) : le box de la verte, l'allée et l'ascenseur, la route, la suite des rétroviseurs, la cuisine. PUR. */
import { ALLEE, BOX, CUI, PI, alea, tr, type Lieu, type V3 } from "./histoire";
import { bx, cadre, cy, fenetre, liste, mur, nuance, plante, pq, sp, suspension, tube, type Fam, type ListeO } from "./outils";
import { S, TEINTE, flotte, retro, vieille, vitre, type Lv } from "./voiture";
import { texAsc, texDessin, texFleche, texNiveau, texNumero, texPapier, texSept } from "./toile";

const B = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "beton", nom: string | false = false, r?: V3, lum?: number): void => bx(L, p, s, c, k, r, null, lum, nom);
const GRIS = "#8E949E", GRIS_F = "#6C727C", GRIS_C = "#A8AEB8", JAUNE = "#F2B21E";
/** Longue pièce découpée en tronçons (aucune boîte démesurée : les arêtes scintillent). */
function long(L: ListeO, axe: "x" | "z", a: number, b: number, p: V3, s: [number, number], c: string, k: Fam = "beton", nom: string | false = false, pas = 5): void {
  const n = Math.max(1, Math.ceil((b - a) / pas)), d = (b - a) / n; for (let i = 0; i < n; i++) { const m = a + (i + 0.5) * d; if (axe === "x") B(L, [m, p[1], p[2]], [d, s[0], s[1]], c, k, nom); else B(L, [p[0], p[1], m], [s[1], s[0], d], c, k, nom); }
}
function pilier(L: ListeO, x: number, z: number, h: number, n: string, faces: number[]): void {
  B(L, [x, h / 2, z], [0.62, h, 0.62], GRIS_C, "beton", "pilier"); B(L, [x, 0.55, z], [0.68, 1.1, 0.68], JAUNE, "beton", "pilier"); for (let i = 0; i < 3; i++) B(L, [x, 0.24 + i * 0.36, z], [0.695, 0.13, 0.695], "#22242A", "beton");
  for (const a of faces) pq(L, [x + Math.sin(a) * 0.325, 2.25, z + Math.cos(a) * 0.325], [0.5, 0.5], texNumero(n), { r: [0, a, 0], rug: 0.8 });
}
/** Tube au néon sous le plafond. */
const neon = (L: ListeO, p: V3, l: number, ry: number, on = 1): void => { B(L, [p[0], p[1] + 0.07, p[2]], [0.3, 0.08, l + 0.2], "#D8DCE4", "tole", false, [0, ry, 0]); B(L, p, [0.13, 0.07, l], "#E8F2FF", "lum", false, [0, ry, 0], 0.5 + 0.75 * on); };

function box(): ListeO {
  const L: Lv = liste(), h = BOX.plafond;
  for (let i = -4; i < 4; i++) for (let k = 0; k < 6; k++) B(L, [i * 5 + 2.5, -0.15, BOX.mur + 2.5 + k * 5], [5, 0.3, 5], (i + k) % 2 ? "#7C828C" : "#787E88", "beton", "sol");
  for (let i = -4; i < 4; i++) for (let k = 0; k < 6; k++) B(L, [i * 5 + 2.5, h + 0.2, BOX.mur + 2.5 + k * 5], [5, 0.4, 5], "#7A808A", "beton", "plafond");
  long(L, "x", -20, 20, [0, h / 2, BOX.mur - 0.15], [h, 0.3], "#868C96", "beton", "mur"); long(L, "x", -20, 20, [0, 0.6, BOX.mur + 0.02], [1.2, 0.06], "#3E6EA8", "beton"); long(L, "x", -20, 20, [0, 1.24, BOX.mur + 0.03], [0.09, 0.07], "#F4F0E4", "beton");
  // poutres et tuyaux sous le plafond
  for (let i = -3; i <= 3; i++) long(L, "z", BOX.mur, 24, [(i + 0.5) * BOX.pas, h - 0.18, 0], [0.36, 0.5], GRIS, "beton");
  long(L, "x", -20, 20, [0, h - 0.5, BOX.mur + 0.55], [0.2, 0.2], "#C2473A", "tole"); long(L, "x", -20, 20, [0, h - 0.34, BOX.mur + 1.0], [0.13, 0.13], "#B8C0CA", "metal"); long(L, "x", -20, 20, [0, h - 0.34, 3.4], [0.16, 0.16], "#B8C0CA", "metal");
  for (const x of [-11.4, -5.7, 5.7, 11.4]) neon(L, [x, h - 0.16, 2.2], 2.6, 0, 0.6); neon(L, [0, h - 0.16, 4.6], 2.4, PI / 2, 0.75);
  for (let i = -3; i <= 3; i++) { const x = (i + 0.5) * BOX.pas - (i < 0 ? 0 : 0); pilier(L, x, BOX.pilZ, h, `${String.fromCharCode(68 + i)}7`, [0]); pilier(L, x, 12.5, h, `${i + 5}`, [0, PI]); }
  // lignes peintes et butées
  for (let i = -3; i <= 3; i++) { long(L, "z", -3.6, 3.6, [(i + 0.5) * BOX.pas, 0.006, 0], [0.012, 0.13], "#F0EDE0", "sans"); }
  for (let i = -3; i <= 3; i++) if (i) { B(L, [i * BOX.pas, 0.09, -3.4], [2.4, 0.18, 0.24], JAUNE, "beton"); vieille(L, tr(null, [i * BOX.pas, 0, -0.35 + 0.2 * alea(i + 9)], [0, 0.03 * (alea(i + 3) - 0.5), 0]), flotte([0, 7, 1, 4, 2, 4, 3][i + 3])); }
  // taches d'huile, flaque, feuilles mortes
  for (let i = 0; i < 9; i++) cy(L, [(alea(i * 3) - 0.5) * 13, 0.005, 1 + alea(i * 5) * 7], [0.4 + alea(i) * 0.9, 0.01, 0.3 + alea(i * 7) * 0.6], "#5E646E", "sans", undefined, null, undefined, false);
  pq(L, [0.9, 3.2, BOX.mur + 0.08], [2.1, 1.2], texSept(), { rug: 0.9, alpha: true });
  return L;
}

/** L'allée : dix-huit voitures nez à nez, douze autres derrière ; l'ascenseur au bout (z > 0). */
function allee(): ListeO {
  const L: Lv = liste(), A = ALLEE, h = A.plafond, fond = A.z0 - A.pas * (A.n - 0.4);
  for (let k = 0; k < 9; k++) { const z = 4.5 - 5 * (k + 0.5); for (let i = -4; i < 4; i++) { B(L, [i * 5 + 2.5, -0.15, z], [5, 0.3, 5], (i + k) % 2 ? "#747A84" : "#707680", "beton", "sol"); B(L, [i * 5 + 2.5, h + 0.2, z], [5, 0.4, 5], "#767C86", "beton", "plafond"); } }
  long(L, "x", -20, 20, [0, h / 2, fond - 1.4], [h, 0.3], "#868C96", "beton", "mur"); long(L, "x", -20, 20, [0, 0.6, fond - 1.22], [1.2, 0.05], "#3E6EA8", "beton");
  for (const x of [-1, 1]) { long(L, "z", fond, 3, [x * 3.35, h - 0.16, 0], [0.32, 0.46], GRIS, "beton"); long(L, "z", fond, 3, [x * 2.3, h - 0.3, 0], [0.13, 0.13], x > 0 ? "#C2473A" : "#B8C0CA", "metal"); }
  for (let i = 0; i < A.n + 1; i++) { const z = A.z0 + A.pas * 0.5 - i * A.pas; long(L, "x", -20, 20, [0, h - 0.13, z], [0.26, 0.4], GRIS_F, "beton"); if (i % 2 === 0) for (const x of [-1, 1]) pilier(L, x * 3.35, z, h, `${i / 2 + 1}`, [0, x > 0 ? -PI / 2 : PI / 2, PI]); for (const x of [-1, 1]) B(L, [x * 5.4, 0.006, z + 0.4], [4.6, 0.012, 0.13], "#F0EDE0", "sans", false, [0, x * EPI, 0]); if (i % 2) neon(L, [0, h - 0.16, z + A.pas / 2], 2.2, 0, 0.75); }
  for (let i = 0; i < A.n; i++) for (const x of [-1, 1]) { const q = placeAllee(i, x as 1 | -1); vieille(L, q.M, q.v); }
  // les rangées du fond : on n'en voit que les vitres
  for (let i = 0; i < 6; i++) for (const x of [-1, 1]) { const s = (i * 5 + (x > 0 ? 3 : 0)) % 10, z = A.z0 - 2 - i * 6; B(L, [x * 13.2, 0.8, z], [4.6, 0.9, 2.7], nuance(TEINTE[(s + 4) % 10], 0.7), "lisse", "voiture"); B(L, [x * 13.4, 2.2, z], [2.6, 0.1, 2.4], nuance(TEINTE[(s + 4) % 10], 0.7), "lisse"); vitre(L, null, [x * 11.9, 1.7, z], 2.3, 0.95, [0, (-x * PI) / 2, 0], s, { sens: 2, dec: i * 2.3 }); }
  // panneau suspendu, flèche au sol
  const zp = A.z0 - 4.6; pq(L, [0, h - 0.74, zp + 0.035], [2.9, 1.26], texNiveau(), { rug: 0.5, brut: 0.8 }); B(L, [0, h - 0.74, zp - 0.02], [3.02, 1.36, 0.08], "#0E1E40", "tole"); pq(L, [0, h - 0.74, zp - 0.075], [2.9, 1.26], texNiveau(), { r: [0, PI, 0], rug: 0.5, brut: 0.8 }); for (const x of [-1.2, 1.2]) tube(L, [x, h, zp], [x, h - 0.08, zp], 0.05, "#B8C0CA", "metal");
  pq(L, [0, 0.012, -3.4], [2.3, 3.9], texFleche(), { r: [-PI / 2, 0, 0], alpha: true, rug: 0.9 });
  // l'ascenseur (face vers −z) : mur percé, cabine, plaque
  const z = A.asc; long(L, "x", -20, -1.35, [0, h / 2, z], [h, 0.36], "#969CA6", "beton", "mur"); long(L, "x", 1.35, 20, [0, h / 2, z], [h, 0.36], "#969CA6", "beton", "mur"); B(L, [0, (h + 3.3) / 2, z], [2.7, h - 3.3, 0.36], "#969CA6", "beton", "mur");
  for (const x of [-1, 1]) B(L, [x * 1.3, 1.65, z - 0.05], [0.16, 3.3, 0.42], "#C4CCD6", "metal", "cadre"); B(L, [0, 3.34, z - 0.05], [2.76, 0.16, 0.42], "#C4CCD6", "metal");
  B(L, [0, -0.04, z + 1.35], [2.5, 0.08, 2.5], "#4A4E58", "tissu"); B(L, [0, 1.65, z + 2.55], [2.7, 3.3, 0.12], "#B8862E", "bois", "cabine"); for (const x of [-1, 1]) B(L, [x * 1.32, 1.65, z + 1.4], [0.12, 3.3, 2.3], "#C8963A", "bois", "cabine"); B(L, [0, 3.32, z + 1.4], [2.7, 0.1, 2.4], "#FFF0CC", "lum", false, undefined, 0.95);
  for (const x of [-1, 1]) B(L, [x * 1.2, 1.15, z + 1.4], [0.06, 0.09, 1.9], "#E8D8A0", "metal"); B(L, [0, 1.15, z + 2.44], [2.2, 0.09, 0.06], "#E8D8A0", "metal");
  pq(L, [0, 3.86, z - 0.2], [2.95, 0.93], texAsc(), { r: [0, PI, 0], rug: 0.5, brut: 0.75 }); B(L, [0, 3.86, z - 0.17], [3.05, 1.02, 0.05], "#0E1E40", "tole");
  return L;
}
const ORDRE = [[0, 4, 5, 7, 1, 2, 8, 6, 3], [2, 1, 3, 6, 8, 4, 0, 5, 7]];
/** Voitures en épi : le nez tourné vers l'ascenseur, on voit les pare-brise dès l'arrivée. */
export const EPI = 0.72;
/** La voiture de l'allée : repère, fiche. */
export const placeAllee = (i: number, x: 1 | -1) => ({ M: tr(null, [x * ALLEE.x, 0, ALLEE.z0 - i * ALLEE.pas], [0, -x * (PI / 2 - EPI), 0]), v: flotte(ORDRE[x < 0 ? 0 : 1][i]) });

/** La route : la chaussée et l'herbe ne bougent pas (elles sont unies) ; tout ce qui les peuple défile (effets.ts). */
function route(): ListeO {
  const L = liste(); for (let k = -12; k < 16; k++) { const z = 14 - k * 6; B(L, [0, -0.15, z], [8.4, 0.3, 6], "#6A6E78", "sans", "sol"); for (const x of [-1, 1]) { B(L, [x * 4.34, -0.13, z], [0.5, 0.3, 6], "#D8C48A", "sans", "sol"); for (let i = 0; i < 4; i++) B(L, [x * (7.6 + i * 6), -0.16 - i * 0.02, z], [6.1, 0.3, 6], ["#7DAA3A", "#8CB23C", "#A8BA40", "#C2C04A"][i], "sans", "sol"); } }
  for (let i = 0; i < 9; i++) sp(L, [(i - 4) * 19 + 6 * alea(i), -4, -92 - 10 * alea(i * 3)], [34 + 14 * alea(i * 5), 20 + 9 * alea(i * 7), 20], ["#8AB04A", "#A8B848", "#7A9E48"][i % 3], "sans"); return L;
}

/** La suite des rétroviseurs : cinq grandes plaques percées, un cadre autour de chaque trou ; la caméra les enfile l'une après l'autre. */
export const RET = { n: 5, pas: 7.2, z0: 0, l: 3.3, h: 1.42, yc: 2.12, s: [S.mer, S.nuit, S.pluie, S.tunnel, S.station] } as const;
export const zRet = (i: number): number => RET.z0 - i * RET.pas;
/** Décalage de chaque rétroviseur : on tourne un peu pour aller de l'un à l'autre. */
export const cRet = (i: number): V3 => [[0, 0.55, -0.5, 0.45, -0.3, 0][Math.min(5, i)], RET.yc + [0, 0.22, 0.1, 0.26, 0.05, 0.1][Math.min(5, i)], zRet(i)];
function suite(): ListeO {
  const L: Lv = liste(), W = 13, Hh = 17;
  for (let i = 0; i <= RET.n; i++) { const [x, y, z] = cRet(i), s = i === 0 ? S.ete : RET.s[i - 1], l = RET.l / 2, h = RET.h / 2, e = 3.4, o = (u: number, v: number) => ({ u0: u, v0: v + 2.2, sens: i % 2 ? 1 : -1, ech: e, dec: i * 5, lum: 1 });
    if (i === RET.n) { vitre(L, null, [x, y, z], W, Hh, undefined, s, o(0, 0)); break; } // la dernière n'est pas percée
    vitre(L, null, [x - l - (W / 2 - l) / 2, y, z], W / 2 - l, Hh, undefined, s, o(-l - (W / 2 - l) / 2, 0)); vitre(L, null, [x + l + (W / 2 - l) / 2, y, z], W / 2 - l, Hh, undefined, s, o(l + (W / 2 - l) / 2, 0));
    vitre(L, null, [x, y + h + (Hh / 2 - h) / 2, z], RET.l, Hh / 2 - h, undefined, s, o(0, h + (Hh / 2 - h) / 2)); vitre(L, null, [x, y - h - (Hh / 2 - h) / 2, z], RET.l, Hh / 2 - h, undefined, s, o(0, -h - (Hh / 2 - h) / 2)); { const q = (RET.l / 0.86) * 1.02; retro(L, tr(null, [x, y, z + 0.06]), q, "#2A2624", (RET.h * 1.04) / q); } }
  return L;
}

/** La cuisine d'aujourd'hui, le soir. Murs à 11 u, papier peint sur deux étages de panneaux. */
function cuisine(): ListeO {
  const L = liste(), z = CUI.mur, h = CUI.h, X0 = -3.6, X1 = 3.6; for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) B(L, [X0 - 1 + 2.3 * (i + 0.5), -0.15, z - 2.6 + 3.2 * (k + 0.5)], [2.3, 0.3, 3.2], "#B87A48", "parquet", "sol");
  mur(L, [X0, z], [X1, z], h, { c: "#F3D9A4", ep: 0.24, ouv: [{ d: CUI.pX0 - X0, l: CUI.pX1 - CUI.pX0, h: CUI.pH }, { d: CUI.evX - 1.0 - X0, l: 2.0, h: 1.55, y: 2.15 }], cadre: "#FFF8EA", corniche: null }); mur(L, [X0, z + 8], [X0, z], h, { c: "#EBCB92", ep: 0.24, corniche: null }); mur(L, [X1, z], [X1, z + 8], h, { c: "#EBCB92", ep: 0.24, corniche: null });
  const pap = (x0: number, x1: number, y0: number, y1: number) => { const n = Math.ceil((x1 - x0) / 1.25), m = Math.ceil((y1 - y0) / 1.25); for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) pq(L, [x0 + ((i + 0.5) * (x1 - x0)) / n, y0 + ((k + 0.5) * (y1 - y0)) / m, z + 0.13], [(x1 - x0) / n, (y1 - y0) / m], texPapier(), { rug: 0.95 }); };
  pap(X0 + 0.14, CUI.evX - 1.1, 1.3, 3.75); pap(CUI.evX + 1.1, CUI.pX0 - 0.1, 1.3, 3.75); pap(CUI.pX1 + 0.1, X1 - 0.14, 0.3, 3.75); pap(X0 + 0.14, X1 - 0.14, 3.8, 6.3); pap(X0 + 0.14, X1 - 0.14, 6.3, 8.8);
  // la nuit derrière la fenêtre, le couloir derrière la porte
  B(L, [CUI.evX, 2.92, z - 0.4], [2.4, 1.9, 0.04], "#22386E", "lum", false, undefined, 0.8); for (let i = 0; i < 7; i++) B(L, [CUI.evX - 0.9 + 1.8 * alea(i * 3), 2.3 + 0.8 * alea(i * 5), z - 0.36], [0.12, 0.16, 0.02], ["#FFD88A", "#FFC45A"][i % 2], "lum", false, undefined, 1.1); fenetre(L, [CUI.evX, 2.92, z], 0, 1.86, 1.45, { c: "#FFF8EA", rideau: "#E8604A" });
  mur(L, [CUI.pX0 - 1.2, z - 2.8], [CUI.pX1 + 1.2, z - 2.8], h, { c: "#8AA8B8", ep: 0.2, corniche: null }); mur(L, [CUI.pX0 - 0.9, z - 0.2], [CUI.pX0 - 0.9, z - 2.8], h, { c: "#8AA8B8", ep: 0.2, corniche: null }); mur(L, [CUI.pX1 + 0.9, z - 2.8], [CUI.pX1 + 0.9, z - 0.2], h, { c: "#8AA8B8", ep: 0.2, corniche: null }); cadre(L, [1.66, 2.6, z - 2.68], 0, [0.9, 0.68], texDessin());
  // l'évier : meuble, plan, bac, robinet, égouttoir
  const ev = CUI.evX, zp = z + 0.12 + CUI.evP / 2, H = CUI.evH; for (let i = 0; i < 3; i++) { const x = ev - CUI.evL / 2 + (CUI.evL / 3) * (i + 0.5); B(L, [x, H / 2 - 0.06, zp], [CUI.evL / 3 - 0.02, H - 0.12, CUI.evP - 0.1], "#3E8A9A", "bois", "meuble"); B(L, [x, H / 2 - 0.06, zp + CUI.evP / 2 - 0.04], [CUI.evL / 3 - 0.14, H - 0.36, 0.04], "#4E9EAE", "bois"); sp(L, [x + 0.28, H * 0.62, zp + CUI.evP / 2], [0.09, 0.09, 0.09], "#F2D28A", "metal"); }
  B(L, [ev - 0.98, H - 0.03, zp], [0.56, 0.12, CUI.evP + 0.06], "#F4EEE0", "carrelage", "plan"); B(L, [ev + 0.88, H - 0.03, zp], [0.76, 0.12, CUI.evP + 0.06], "#F4EEE0", "carrelage", "plan"); B(L, [ev - 0.1, H - 0.03, zp + CUI.evP / 2 - 0.05], [1.24, 0.12, 0.16], "#F4EEE0", "carrelage", "plan"); B(L, [ev - 0.1, H - 0.03, zp - CUI.evP / 2 + 0.08], [1.24, 0.12, 0.2], "#F4EEE0", "carrelage"); B(L, [ev - 0.1, H - 0.32, zp], [1.2, 0.05, 0.66], "#C8D0D8", "metal");
  tube(L, [ev - 0.1, H, z + 0.3], [ev - 0.1, H + 0.52, z + 0.3], 0.07, "#DCE4EC", "metal"); tube(L, [ev - 0.1, H + 0.52, z + 0.3], [ev - 0.1, H + 0.5, z + 0.62], 0.07, "#DCE4EC", "metal"); B(L, [ev - 0.1, 1.55, z + 0.15], [2.4, 0.62, 0.05], "#DDEBE8", "carrelage");
  // égouttoir plein d'assiettes, à droite de papa
  for (let i = 0; i < 5; i++) cy(L, [ev + 0.74 + i * 0.09, H + 0.26, zp - 0.1], [0.5, 0.035, 0.5], ["#FFFFFF", "#F4C24A", "#FFFFFF", "#7AC0D8", "#FFFFFF"][i], "lisse", [0, 0, PI / 2 - 0.18], null, undefined, false); B(L, [ev + 0.9, H + 0.05, zp - 0.05], [0.66, 0.05, 0.6], "#D8483A", "metal");
  // placard, frigo, plante, horloge
  B(L, [-2.72, 1.75, z + 0.62], [1.1, 3.5, 1.0], "#F2F4F2", "lisse", "frigo"); B(L, [-2.72, 2.3, z + 1.135], [1.04, 0.03, 0.03], "#B8C0C8", "mat"); B(L, [-2.28, 1.7, z + 1.16], [0.06, 0.7, 0.06], "#B8C0C8", "metal"); pq(L, [-2.76, 2.86, z + 1.13], [0.74, 0.56], texDessin(), { rug: 0.9 }); for (const [x, y, c] of [[-3.0, 1.9, "#F04A3A"], [-2.55, 1.98, "#3A9AE8"], [-2.86, 1.6, "#FFC21E"]] as Array<[number, number, string]>) B(L, [x, y, z + 1.14], [0.12, 0.12, 0.04], c, "lisse");
  plante(L, [CUI.evX + 1.12, H + 0.03, z + 0.36], 0.7, 0, "#D86A3E", 2); suspension(L, [-0.1, 4.35, -1.1], h, "#E8604A", 1); cy(L, [0.54, 3.62, z + 0.16], [0.62, 0.06, 0.62], "#FFFFFF", "lisse", [PI / 2, 0, 0], null, undefined, false); B(L, [0.54, 3.71, z + 0.21], [0.04, 0.2, 0.02], "#22242A", "mat"); B(L, [0.62, 3.6, z + 0.21], [0.16, 0.04, 0.02], "#22242A", "mat");
  B(L, [0.2, 0.025, 0.2], [3.4, 0.05, 2.0], "#D8563E", "laine"); B(L, [0.2, 0.035, 0.2], [2.8, 0.05, 1.5], "#F2C25A", "laine");
  return L;
}
const memo = new Map<string, ListeO>();
const FAIRE: Record<Lieu, () => ListeO> = { box, allee, ete: route, bouchon: route, retro: suite, cuisine };
export function fixe(ou: string): ListeO { const k = ou === "bouchon" ? "ete" : ou; let L = memo.get(k); if (!L) memo.set(k, (L = FAIRE[k as Lieu]())); return L; }
