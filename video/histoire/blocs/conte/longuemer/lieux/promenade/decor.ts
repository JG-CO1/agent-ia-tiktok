/**
 * Lieu « promenade » : les décors FIXES, un par variante, gardés en mémoire. Vers la mer = −z. PUR.
 * `decorFete(vers)` : la promenade de la fête (mâts, guirlandes, banderole, estrade), la même pour l'ouverture et pour le chapitre 5 ; `LAMPIONS` = où les accrocher
 * (ils bougent : `lampions(L, T, k)` dans objets.ts). Le lieu « dune » peut s'en servir pour la suite de la fête.
 */
import { arbre, chaise, maison, mur, repere, table, touffes } from "../../../atelier/decors";
import { bx, cable, cy, fondre, liste, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { PI, alea, mel, type V3 } from "../../../fleurs/poses";
import { FACE_MER, PANNEAU, Y_PROM, maisonDos, plage, ville, villeSoir } from "../../commun";
import { RATIO_REGLE, texRegle } from "../../toile";
import { RATIO_BANDEROLE, RATIO_SERVICE, texBanderole, texService } from "./toile";
import type { Ou } from "./coupe";

const Y = Y_PROM;
const memo = new Map<string, ListeO>();
const garder = (cle: string, f: (L: ListeO) => void): ListeO => { let L = memo.get(cle); if (!L) { L = liste(); f(L); memo.set(cle, L); } return L; };

// ------------------------------------------------------------------ La ville, avec ou sans ses façades
const surPanneau = (p: V3): boolean => Math.abs(p[0] - PANNEAU[0]) < 0.9 && Math.abs(p[2] - PANNEAU[2]) < 0.12 && p[1] > Y + 1.4;
/** Le soir de la fête, le panneau de la règle est démonté : la foule prend toute la place. */
const pancarte = (p: V3): boolean => Math.abs(p[0] - PANNEAU[0]) < 0.95 && Math.abs(p[2] - PANNEAU[2]) < 0.2 && p[1] > Y;
/** Sans façades (la caméra est à leur place), regard vers la mer. */
const versMer = (L: ListeO, sansPanneau = false): void => { plage(L); fondre(L, sansPanneau ? ville("mer-fete", (p) => p[2] < 29.3 && !pancarte(p)) : ville("mer", (p) => p[2] < 29.3 && !surPanneau(p) && !(Math.abs(p[0] - 23.6) < 0.05 && Math.abs(p[2] - 26.7) < 0.05) && !(Math.abs(p[0] + 6) < 0.12 && Math.abs(p[2] - 21.9) < 0.6 && p[1] > Y + 0.1 && Math.abs(p[1] - Y - 1.12) > 0.02 && Math.abs(p[1] - Y - 0.6) > 0.02))); bx(L, [0, Y - 0.05, 37], [160, 0.1, 15.2], "#CDBFA6", "pave", undefined, null, undefined, "sol"); if (!sansPanneau) regle(L); };
const versVille = (L: ListeO, sansPanneau = false): void => { plage(L); fondre(L, sansPanneau ? ville("fete", (p) => !pancarte(p)) : ville("sauf-panneau", (p) => !surPanneau(p) && !(Math.abs(p[0] - 23.6) < 0.05 && Math.abs(p[2] - 26.7) < 0.05) && !(Math.abs(p[0] + 42) < 0.4 && Math.abs(p[2] - 21.9) < 0.6))); if (!sansPanneau) regle(L); arriere(L); };
/** Le panneau de la règle, lisible côté ville (on le lit en regardant la mer), posé DEVANT ses deux poteaux. */
function regle(L: ListeO): void {
  const [x, y, z] = PANNEAU;
  bx(L, [x, y + 2.35, z + 0.12], [1.72, 2.12, 0.06], "#2E3A44", "metal", undefined, null, undefined, "panneau");
  pq(L, [x, y + 2.35, z + 0.16], [1.62, 1.62 * RATIO_REGLE], texRegle(), { rug: 0.5 });
}
const PASTEL = ["#F4EEE2", "#F2DDA4", "#BFD8E8", "#F2C6BA", "#CFE3D0", "#F0D2A0", "#D8CCE6", "#E8B8A0"], TUILE = ["#5A6270", "#B4583A", "#6A5A52", "#A8644A"];
/** Maison lointaine : corps, toit, fenêtres côté mer seulement. */
function lointaine(L: ListeO, x: number, z: number, y: number, l: number, et: number, i: number): void {
  const h = et * 3 + 0.5, p = 7, c = PASTEL[i % 8], t = TUILE[(i * 3) % 4];
  bx(L, [x, y + h / 2, z + p / 2], [l - 0.1, h, p], c, "platre", undefined, null, undefined, "maison");
  for (const s of [-1, 1]) bx(L, [x, y + h + 0.98, z + p / 2 + (s * p) / 4], [l + 0.2, 0.2, p / 2 / Math.cos(0.52) + 0.3], t, t === "#B4583A" || t === "#A8644A" ? "brique" : "tole", [s * 0.52, 0, 0], null, undefined, false);
  const n = Math.max(2, Math.floor(l / 2.2));
  for (let e = 0; e < et; e++) for (let k = 0; k < n; k++) { const X = x - l / 2 + ((k + 0.5) * l) / n; bx(L, [X, y + 1.7 + e * 3, z - 0.03], [0.95, 1.35, 0.06], "#F8F6F0", "mat", undefined, null, undefined, false); bx(L, [X, y + 1.7 + e * 3, z - 0.07], [0.72, 1.12, 0.05], "#2E4054", "lisse", undefined, null, undefined, false); }
}
/** Le reste de la ville, à perte de vue : le front de mer prolongé des deux côtés, puis des rangs qui montent derrière, tous tournés du même côté. */
function arriere(L: ListeO): void {
  bx(L, [0, Y - 0.62, 88], [460, 1, 116], "#C9BC9C", "platre", undefined, null, undefined, "sol");
  for (const s of [-1, 1]) { const m = s < 0 ? -144 : 160; bx(L, [m, 0.6, 26], [150, 3.6, 10], "#B8AC96", "pierre", undefined, null, undefined, "digue"); }
  let i = 0;
  const rang = (z: number, y: number, a: number, b: number, et0: number) => { for (let x = a; x < b; ) { const l = 6 + 3 * alea(i * 7 + 1); if (Math.abs(x + l / 2) > 9 || z < 40) lointaine(L, x + l / 2, z + 0.8 * (alea(i) - 0.5), y, l, et0 + Math.floor(alea(i * 5 + 3) * 2.3), i); x += l; i++; } };
  rang(30, Y, -210, -73, 2); rang(30, Y, 85, 220, 2);
  for (let r = 0; r < 4; r++) rang(48 + r * 10.5, Y + 0.6 + 1.7 * r, -170 + 9 * r, 180 - 9 * r, 2 + (r % 2));
}

// ------------------------------------------------------------------ La fête
/** Mâts des guirlandes. Le milieu (|x| < 9) reste libre : c'est la place du garçon. */
const XM = [-33, -21, -9, 9, 21, 33], ZA = 21.95, ZB = 29.35, HM = 6.6;
type Fil = { a: V3; b: V3; creux: number; n: number };
const FILS: Fil[] = [
  ...XM.map((x): Fil => ({ a: [x, Y + HM, ZA], b: [x, Y + HM + 0.4, ZB], creux: 0.8, n: 4 })),
  ...XM.slice(1).map((x, i): Fil => ({ a: [XM[i], Y + HM, ZA], b: [x, Y + HM, ZA], creux: x === 9 ? 1.05 : 0.9, n: x === 9 ? 9 : 6 })),
  ...XM.slice(1).map((x, i): Fil => ({ a: [XM[i], Y + HM + 0.4, ZB], b: [x, Y + HM + 0.4, ZB], creux: x === 9 ? 1.05 : 0.9, n: x === 9 ? 9 : 6 })),
];
const surFil = (f: Fil, u: number): V3 => [mel(f.a[0], f.b[0], u), mel(f.a[1], f.b[1], u) - f.creux * 4 * u * (1 - u), mel(f.a[2], f.b[2], u)];
/** Points d'accroche des lampions. */
export const LAMPIONS: V3[] = FILS.flatMap((f) => Array.from({ length: f.n }, (_, i) => surFil(f, (i + 0.5) / f.n)));
export const ESTRADE: V3 = [14, Y + 0.34, 26.6];
const BANDE: V3 = [15, Y + 5.2, ZB - 0.02];
function fete(L: ListeO): void {
  for (const x of XM) for (const z of [ZA, ZB]) { const h = HM + (z === ZB ? 0.4 : 0) + 0.12; cy(L, [x, Y + h / 2, z], [0.17, h, 0.17], "#F4F2EC", "bois", undefined, null, undefined, "mat"); sp(L, [x, Y + h + 0.1, z], [0.32, 0.32, 0.32], "#E0506A", "lisse"); cy(L, [x, Y + 0.12, z], [0.5, 0.24, 0.5], "#2E3A44", "metal", undefined, null, undefined, false); }
  for (const f of FILS) cable(L, f.a, f.b, f.creux, 0.035, "#3A3230", 10);
  // la banderole, entre deux mâts, lisible des deux côtés
  const l = 10.4, h = l * RATIO_BANDEROLE;
  bx(L, BANDE, [l, h, 0.04], "#F6EEDC", "tissu", undefined, null, undefined, false);
  pq(L, [BANDE[0], BANDE[1], BANDE[2] + 0.03], [l, h], texBanderole(), { rug: 0.9 }); pq(L, [BANDE[0], BANDE[1], BANDE[2] - 0.03], [l, h], texBanderole(), { r: [0, PI, 0], rug: 0.9 });
  for (const s of [-1, 1]) for (const dy of [-0.4, 0.4]) tube(L, [BANDE[0] + s * 5.2, BANDE[1] + dy * h, BANDE[2]], [BANDE[0] + s * 6, BANDE[1] + dy * h * 1.3, BANDE[2]], 0.035, "#3A3230");
  // l'estrade de la fanfare
  bx(L, [ESTRADE[0], Y + 0.17, ESTRADE[2]], [8.6, 0.34, 3.2], "#9A6A3E", "parquet", undefined, null, undefined, "estrade");
  for (let k = 0; k < 9; k++) bx(L, [ESTRADE[0] - 4.05 + k * 1.0, Y + 0.17, ESTRADE[2] - 1.62], [0.96, 0.3, 0.04], k % 2 ? "#F4F2EC" : "#2E7AB8", "tissu", undefined, null, undefined, false);
  // guirlandes de fanions
  for (let i = 0; i < 40; i++) { const f = FILS[6 + (i % 5)], q = surFil(f, ((i * 7) % 40) / 40 + 0.012); bx(L, [q[0], q[1] - 0.16, q[2] + 0.03], [0.26, 0.26, 0.02], ["#E0506A", "#F2C21E", "#4AB8C8", "#F4F2EC"][i % 4], "papier", [0, 0, 0.785], null, undefined, false); }
}
/** Promenade de la fête : `mer` = on regarde la mer (sans façades), `ville` = on regarde la ville. */
export const decorFete = (vers: "mer" | "ville"): ListeO => garder(`fete-${vers}`, (L) => { if (vers === "mer") versMer(L, true); else { versVille(L, true); fondre(L, villeSoir()); } fete(L); });

// ------------------------------------------------------------------ Chapitre 1
/** Bancs des vieux (assise à 0,46), tous tournés vers la mer : x = −38 à −47. */
export const BANCS: V3[] = [0, 1, 2].map((i) => [-39.5 - i * 3.6, Y, 24.6]);
/** Banc du soir (une place vide). */
export const BANC_SOIR: V3 = [-27.2, Y, 24.4];
function bancs(L: ListeO, P: V3[]): void {
  for (const p of P) {
    const M = repere(p, FACE_MER);
    for (let i = 0; i < 4; i++) bx(L, [0, 0.42, -0.3 + i * 0.21], [3.0, 0.08, 0.18], "#9A6A3E", "bois", undefined, M, undefined, i ? false : "banc");
    bx(L, [0, 0.41, 0.02], [2.98, 0.05, 0.8], "#6A482A", "bois", undefined, M, undefined, "banc");
    for (let i = 0; i < 2; i++) bx(L, [0, 0.8 + i * 0.27, -0.47 - i * 0.05], [3.0, 0.2, 0.07], "#9A6A3E", "bois", [-0.18, 0, 0], M, undefined, "dossier");
    for (const x of [-1, 1]) bx(L, [x * 1.26, 0.18, 0], [0.12, 0.36, 0.78], "#2E3440", "metal", undefined, M, undefined, "pied de banc");
  }
}
const KIOSQUE_X = 22, KIOSQUE_Z = 25.5;
/** Sous l'enseigne « GLACES » : « SERVICE À RECULONS » ; un comptoir de cornets. */
function service(L: ListeO): void {
  const w = 2.8, y = Y + 2.72;
  for (const [z, r] of [[KIOSQUE_Z + 1.34, 0], [KIOSQUE_Z - 1.64, PI]] as const) { bx(L, [KIOSQUE_X, y, z - (r ? -0.04 : 0.04)], [w + 0.1, w * RATIO_SERVICE + 0.1, 0.05], "#C2245A", "lisse", undefined, null, undefined, false); pq(L, [KIOSQUE_X, y, z], [w, w * RATIO_SERVICE], texService(), { r: [0, r, 0], rug: 0.4 }); }
  for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) cy(L, [KIOSQUE_X - 1.1 + i * 0.22, Y + 1.14 + k * 0.12, KIOSQUE_Z - 1.55], [0.16, 0.2, 0.16], "#C8904A", "papier", undefined, null, undefined, false);
}
const decorVille = (): ListeO => garder("ville", (L) => { versVille(L); bancs(L, BANCS); service(L); });
const decorVilleM = (): ListeO => garder("villeM", (L) => { versMer(L); service(L); });
const decorSoir = (): ListeO => garder("soir", (L) => { versVille(L); bancs(L, [BANC_SOIR]); });

/** La maison dont on fait le tour : façade à z = 40, dos à z = 47. */
export const MAISON = { x: 0, z0: 40, l: 8.4, h: 6.7, p: 7 };
const decorMaison = (): ListeO => garder("maison", (L) => {
  bx(L, [0, Y - 0.5, 62], [120, 1, 84], "#B9C48A", "herbe", undefined, null, undefined, "sol");
  bx(L, [0, Y + 0.012, 33.5], [120, 0.03, 5.4], "#CDBFA6", "pave", undefined, null, undefined, false); bx(L, [0, Y + 0.012, 53], [120, 0.03, 4.4], "#CDBFA6", "pave", undefined, null, undefined, false); bx(L, [0, Y + 0.014, 37.8], [1.7, 0.03, 4.0], "#D8CCB4", "pierre", undefined, null, undefined, false);
  maisonDos(L, [MAISON.x, Y, MAISON.z0], { l: MAISON.l, h: MAISON.h, p: MAISON.p, c: "#F7EDE2", toit: "#B4583A", volets: "#3E8AA0", porte: "#C2452F", etages: 2, fleurs: ["#E0506A", "#F2C21E", "#F08AB0", "#FFFFFF"] });
  for (const [x, c, t] of [[-15, "#BFD8E8", "#5A6270"], [27, "#F2DDA4", "#A8644A"], [-29, "#F2C6BA", "#6A5A52"], [41, "#CFE3D0", "#B4583A"]] as const) maisonDos(L, [x, Y, 40.6], { l: 8, h: 6.4, p: 7, c, toit: t, volets: "#3E6E9A", etages: 2 });
  for (let i = 0; i < 9; i++) maison(L, repere([-48 + i * 12, Y, 64], FACE_MER), { l: 8.6, h: 6.4 + 2 * alea(i), p: 7, c: PASTEL[i % 8], toit: TUILE[i % 4], volets: "#5E8A5A", etages: 2 });
  for (const x of [-7.6, 7.6]) { for (let k = 0; k < 9; k++) bx(L, [x, Y + 0.42, 36.6 + k * 1.2], [0.1, 0.84, 0.16], "#FFFFFF", "bois", undefined, null, undefined, "cloture"); for (const y of [0.3, 0.66]) bx(L, [x, Y + y, 41.4], [0.06, 0.1, 10], "#FFFFFF", "bois", undefined, null, undefined, false); }
  touffes(L, 0, 38.2, 13, 1.4, 46, 0, "#6EA04A", Y, 3); for (let i = 0; i < 16; i++) sp(L, [(i % 2 ? 1 : -1) * (1.6 + 0.62 * Math.floor(i / 2)), Y + 0.34 + 0.12 * alea(i), 39.2], [0.24, 0.24, 0.24], ["#E0506A", "#F2C21E", "#F08AB0"][i % 3], "tissu");
  arbre(L, [-10.8, Y, 44.5], 6, 0, { g: 2 }); arbre(L, [19.5, Y, 50.5], 5.4, 0, { g: 5, c: "#6E9E44" });
});

/** La classe : sol à y = 4, la vitre à z = 10 ; dehors, la mer. */
export const CLASSE = { y: 4, zv: 10.2, xs: [-4.8, -2.4, 0, 2.4, 4.8], zs: [14.4, 16.7, 19.0], /** centre, largeur du calcul écrit sur la vitre */ calcul: [-0.4, 7.02, 10.2] as V3, l: 5.6, marche: 0.32 };
const decorEcole = (): ListeO => garder("ecole", (L) => {
  const y = CLASSE.y, z = CLASSE.zv - 0.08;
  bx(L, [0, y - 0.15, 16.4], [17, 0.3, 13], "#B98A5A", "parquet", undefined, null, undefined, "sol"); bx(L, [0, y - 2.4, 14.5], [17.4, 4.2, 9], "#B8AC96", "pierre", undefined, null, undefined, "falaise");
  mur(L, [-8.4, 22.8], [-8.4, 10], 5.4, { c: "#F2E2C2", y, soubassement: { h: 1.3, c: "#8FB0A0", k: "bois" } }); mur(L, [8.4, 10], [8.4, 22.8], 5.4, { c: "#F2E2C2", y, soubassement: { h: 1.3, c: "#8FB0A0", k: "bois" } }); mur(L, [8.4, 22.8], [-8.4, 22.8], 5.4, { c: "#F2E2C2", y, soubassement: { h: 1.3, c: "#8FB0A0", k: "bois" } });
  bx(L, [0, y + 5.5, 16.4], [17.2, 0.2, 13], "#F6EEDC", "platre", undefined, null, undefined, "plafond");
  // l'immense vitre
  bx(L, [0, y + 0.3, z], [16.8, 0.6, 0.3], "#8FB0A0", "bois", undefined, null, undefined, "mur"); bx(L, [0, y + 5.2, z], [16.8, 0.5, 0.3], "#F2E2C2", "platre", undefined, null, undefined, "mur"); bx(L, [0, y + 0.63, z + 0.1], [16.8, 0.08, 0.5], "#E8DCC4", "bois", undefined, null, undefined, "appui");
  for (const x of [-8.2, -4.6, 4.6, 8.2]) bx(L, [x, y + 2.8, z], [0.16, 4.5, 0.2], "#F4EEE2", "bois", undefined, null, undefined, "montant");
  bx(L, [0, y + 2.8, z], [16.6, 4.4, 0.02], "#D6ECF0", "verre", undefined, null, undefined, false);
  // pupitres, chaises, cartables, bocal de coquillages, marchepied
  const E = 0.72;
  CLASSE.zs.forEach((zz, r) => CLASSE.xs.forEach((x, i) => {
    table(L, repere([x, y, zz - 0.86], FACE_MER), [1.7, 1.18 * E, 0.84], "#C8995E", "bois", "pupitre"); chaise(L, repere([x, y, zz + 0.05], FACE_MER, 0.86), 0.46 * (E / 0.86), "#7A9AA8");
    bx(L, [x + 0.3, y + 1.18 * E + 0.03, zz - 0.8], [0.5, 0.05, 0.38], ["#E0506A", "#3E8AA0", "#F2C21E", "#6AAA5A"][(i + r) % 4], "papier", [0, 0.2 * (alea(i + r * 5) - 0.5), 0], null, undefined, false);
    if ((i + r) % 2) bx(L, [x - 0.78, y + 0.3, zz + 0.1], [0.26, 0.56, 0.5], ["#C2452F", "#2E5A9A", "#5A8A4A"][(i * r) % 3], "cuir", undefined, null, undefined, false);
  }));
  bx(L, [2.9, y + CLASSE.marche / 2, 11.35], [2.3, CLASSE.marche, 1.3], "#A8743E", "bois", undefined, null, undefined, "marche");
  table(L, repere([-6.1, y, 12.3], 0), [2.4, 1.18, 1.1], "#9A6236"); cy(L, [-5.5, y + 1.42, 12.3], [0.42, 0.5, 0.42], "#CFE8EC", "verre", undefined, null, undefined, false); for (let i = 0; i < 6; i++) sp(L, [-5.5 + 0.12 * Math.sin(i * 2), y + 1.24 + 0.06 * i, 12.3 + 0.1 * Math.cos(i * 2)], [0.14, 0.1, 0.12], ["#F2C6BA", "#F4EEE2", "#E8B04A"][i % 3], "lisse");
  for (let i = 0; i < 7; i++) { bx(L, [-8.2, y + 2.6 + 0.4 * (i % 2), 13.2 + i * 1.25], [0.04, 0.8, 0.9], ["#8EC3E6", "#F2DDA4", "#CFE3D0"][i % 3], "papier", [0.05 * (alea(i) - 0.5), 0, 0], null, undefined, false); bx(L, [-8.17, y + 2.52 + 0.4 * (i % 2), 13.2 + i * 1.25], [0.03, 0.22, 0.6], "#2E7AB8", "papier", undefined, null, undefined, false); } // dessins de vagues
});

/** La grande rue : pavés de z = 22 à 92, maisons des deux côtés, toutes tournées vers la mer : on n'en voit que les dos aveugles. */
export const RUE_L = 13;
const decorRue = (): ListeO => garder("rue", (L) => {
  plage(L); bx(L, [0, Y - 0.6, 62], [220, 1.2, 84], "#CDBFA6", "pave", undefined, null, undefined, "sol"); bx(L, [0, Y / 2 - 0.4, 21.5], [220, Y + 0.8, 1], "#B8AC96", "pierre", undefined, null, undefined, "digue");
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    const l = 8.4, x = s * (RUE_L / 2 + l / 2 + 0.2), z = 31 + i * 10.4, n = i * 2 + (s > 0 ? 1 : 0);
    maisonDos(L, [x, Y, z], { l, h: 6.6 + 1.6 * alea(n * 3), p: 7, c: PASTEL[(n * 3) % 8], toit: TUILE[n % 4], volets: ["#3E6E9A", "#5E8A5A", "#C2452F"][n % 3], etages: 2 });
    lointaine(L, x + s * 8.8, z + 0.6, Y, 8, 2 + (n % 2), n + 3); lointaine(L, x + s * 17.4, z + 1, Y, 8, 2 + ((n + 1) % 2), n + 5);
    // un bac fleuri contre chaque mur aveugle, une lanterne
    bx(L, [s * (RUE_L / 2 - 0.25), Y + 0.24, z + 3.4], [0.6, 0.48, 1.6], "#8A5A36", "bois", undefined, null, undefined, "bac"); for (let k = 0; k < 8; k++) sp(L, [s * (RUE_L / 2 - 0.25) + 0.16 * (alea(k + n) - 0.5), Y + 0.62 + 0.14 * alea(k * 3), z + 2.75 + k * 0.18], [0.26, 0.28, 0.26], k % 3 ? "#5E9A46" : ["#E0506A", "#F2C21E"][n % 2], "tissu");
    bx(L, [s * (RUE_L / 2 - 0.05), Y + 3.6, z + 1.2], [0.5, 0.07, 0.07], "#2E3A44", "metal", undefined, null, undefined, false); bx(L, [s * (RUE_L / 2 - 0.3), Y + 3.32, z + 1.2], [0.24, 0.4, 0.24], "#FFD890", "lum", undefined, null, 1.5, false);
  }
  for (let x = -100; x < 101; x += 1.8) if (Math.abs(x) > 6) cy(L, [x, Y + 0.55, 21.6], [0.08, 1.1, 0.08], "#F4F2EC", "lisse", undefined, null, undefined, false);
  for (const s of [-1, 1]) bx(L, [s * 53, Y + 1.12, 21.6], [94, 0.1, 0.12], "#F4F2EC", "lisse", undefined, null, undefined, false);
  for (let k = 0; k < 6; k++) { const z = 33 + k * 10.4, P = cable(L, [-RUE_L / 2, Y + 6.4, z], [RUE_L / 2, Y + 6.6, z + 1.5], 0.7, 0.03, "#3A3230", 8); P.slice(1, -1).forEach((p, i) => bx(L, [p[0], p[1] - 0.42, p[2]], [0.62, 0.72, 0.03], ["#B8B0A4", "#7AA2BC", "#C09A90", "#BCA878"][(i + k) % 4], "tissu", [0.12, 0, 0.05 * (i % 3)], null, undefined, false)); } // linge
});

/** La salle à manger : sol à y = 4, fenêtre à z = 10, la table à z = 13,2, les douze à z = 14,9 ; derrière eux, un mur nu. */
export const TABLE = { y: 4, z: 13.35, zd: 14.95, pas: 1.72, n: 12, l: 20.6, mur: 19.4, h: 1.18 };
export const xDineur = (i: number): number => -((TABLE.n - 1) * TABLE.pas) / 2 + i * TABLE.pas;
const decorTable = (): ListeO => garder("table", (L) => {
  const y = TABLE.y, X = 11.2, c = "#C88A6A";
  bx(L, [0, y - 0.15, 14.8], [2 * X + 0.4, 0.3, 9.8], "#8A5E3A", "parquet", undefined, null, undefined, "sol"); bx(L, [0, y - 2.4, 13.6], [2 * X + 1, 4.2, 7.4], "#A89C88", "pierre", undefined, null, undefined, "falaise");
  mur(L, [-X, 19.6], [-X, 10], 5.2, { c, y, soubassement: { h: 1.4, c: "#7A5236", k: "bois" } }); mur(L, [X, 10], [X, 19.6], 5.2, { c, y, soubassement: { h: 1.4, c: "#7A5236", k: "bois" } });
  mur(L, [X, 19.55], [-X, 19.55], 5.2, { c: "#B8927A", y, plinthe: "#7A5A48", corniche: null }); // le mur qu'on ne regarde jamais : nu
  bx(L, [0, y + 5.3, 14.8], [2 * X + 0.4, 0.2, 9.8], "#E8D8BC", "platre", undefined, null, undefined, "plafond");
  bx(L, [0, y + 0.42, 10], [2 * X, 0.84, 0.3], "#7A5236", "bois", undefined, null, undefined, "mur"); bx(L, [0, y + 4.85, 10], [2 * X, 0.7, 0.3], c, "platre", undefined, null, undefined, "mur"); bx(L, [0, y + 0.87, 10], [2 * X, 0.08, 0.56], "#E8DCC4", "bois", undefined, null, undefined, "appui");
  for (const k of [-6, -2, 2, 6]) bx(L, [k * TABLE.pas, y + 2.7, 10], [0.13, 3.7, 0.18], "#F0E6D2", "bois", undefined, null, undefined, "montant");
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) bx(L, [s * (X - 0.4 - i * 0.16), y + 2.6, 10.3 + 0.05 * (i % 2)], [0.18, 4.0, 0.1], i % 2 ? "#2E5A6E" : "#3A6E84", "tissu", undefined, null, undefined, false);
  // la table, sa nappe
  table(L, repere([0, y, TABLE.z], 0), [TABLE.l, TABLE.h, 1.5], "#8A5A36"); bx(L, [0, y + TABLE.h + 0.012, TABLE.z], [TABLE.l + 0.06, 0.03, 1.56], "#F4ECDC", "tissu", undefined, null, undefined, "nappe"); bx(L, [0, y + TABLE.h - 0.16, TABLE.z - 0.79], [TABLE.l + 0.06, 0.34, 0.03], "#F4ECDC", "tissu", undefined, null, undefined, false);
  for (let k = 0; k < 60; k++) bx(L, [-TABLE.l / 2 + 0.17 + k * 0.342, y + TABLE.h - 0.27, TABLE.z - 0.81], [0.17, 0.07, 0.02], "#2E7AB8", "tissu", undefined, null, undefined, false);
  for (let i = 0; i < TABLE.n; i++) {
    const x = xDineur(i), t = y + TABLE.h + 0.03;
    chaise(L, repere([x, y, TABLE.zd + 0.03], FACE_MER, 0.92), 0.5, "#7A4E30", "bois", i % 2 ? "#C2452F" : "#3E6E9A");
    cy(L, [x, t + 0.02, TABLE.z + 0.4], [0.62, 0.04, 0.62], "#FFFFFF", "lisse", undefined, null, undefined, false); cy(L, [x, t + 0.05, TABLE.z + 0.4], [0.4, 0.03, 0.4], ["#E8A03A", "#C2452F", "#8AAA4A"][i % 3], "mat", undefined, null, undefined, false);
    cy(L, [x + 0.46, t + 0.16, TABLE.z + 0.12], [0.18, 0.3, 0.18], "#BFE0EA", "verre", undefined, null, undefined, false); bx(L, [x - 0.42, t + 0.01, TABLE.z + 0.4], [0.05, 0.015, 0.46], "#C8CCD4", "metal", undefined, null, undefined, false);
  }
  for (const x of BOUGIES) { cy(L, [x, y + TABLE.h + 0.08, TABLE.z - 0.35], [0.24, 0.1, 0.24], "#B8863A", "metal", undefined, null, undefined, false); cy(L, [x, y + TABLE.h + 0.3, TABLE.z - 0.35], [0.1, 0.36, 0.1], "#F8F0DC", "mat", undefined, null, undefined, false); }
  for (const x of [-5.6, 0.9, 6.4]) { for (let i = 0; i < 6; i++) sp(L, [x + 0.16 * Math.sin(i * 1.1), y + TABLE.h + 0.12 + 0.1 * Math.floor(i / 4), TABLE.z - 0.3 + 0.14 * Math.cos(i * 1.1)], [0.22, 0.17, 0.2], ["#C8904A", "#D8A45A"][i % 2], "mat"); }
});
/** Entre deux dîneurs : jamais devant un visage. */
export const BOUGIES = [-5, -3, 0, 3, 5].map((k) => k * TABLE.pas);

export function fixe(ou: string): ListeO {
  switch (ou as Ou) {
    case "fige": case "fete": return decorFete("mer");
    case "figeV": case "figeH": case "feteV": return decorFete("ville");
    case "roches": return decorFete("ville");
    case "villeM": return decorVilleM();
    case "soir": return decorSoir();
    case "maison": return decorMaison();
    case "ecole": return decorEcole();
    case "rue": return decorRue();
    case "table": return decorTable();
    default: return decorVille();
  }
}
