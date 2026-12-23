/**
 * « Le p'tit déj » (metro) — LA RAME : plancher moucheté, banquettes corail et turquoise face à face, barres et poignées qui se balancent, grandes vitres,
 * portes coulissantes, plafond lumineux, réclames sans texte, extincteur ; dehors, le tunnel qui file (nervures, câbles, lampes étirées). Aucun nom, aucun plan. PUR.
 * Toute boîte longue est coupée en tronçons ≤ 6 u, épaisseur ≥ 0,05.
 */
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { ASSISE } from "../atelier/decors";
import { tr, type M4, type V3 } from "../fleurs/poses";
import { BOUT, CAB_X, HP, PAS, PORTE, VIT } from "./histoire";
import { N, PI, memo, nuance, op } from "./outils";
import { texJournal, texPub, texReflet } from "./toile";

export const C = { creme: "#EFE4CC", mur: "#E9DFC9", teal: "#1C8E8C", tealF: "#14605F", corail: "#F0614A", corailF: "#C2432F", sol: "#5F6B7C", acier: "#C4CBD6", joint: "#1B1F28", ext: "#F2EBDA", gris: "#8A93A2" };
const Kx = [-1, 0, 1];
/** Cloison entre la voiture et la cabine. */
export const CLOISON = 9.56;

/** Une banquette de trois places contre la paroi `s` (±1), centrée en x. Assise à la bonne hauteur, dossier rond, appui-tête. */
function banquette(L: ListeO, x: number, s: 1 | -1, g: number): void {
  const h = ASSISE(1);
  bx(L, [x, 0.2, s * 1.72], [3.66, 0.18, 0.72], C.gris, "tole", undefined, null, undefined, "banquette");
  for (const q of [-1.5, 1.5]) bx(L, [x + q, 0.07, s * 1.78], [0.16, 0.16, 0.5], "#4A5260", "metal", undefined, null, undefined, N);
  for (let i = 0; i < 3; i++) {
    const X = x + (i - 1) * 1.22, c = (i + g) % 2 ? C.corail : C.teal;
    bx(L, [X, h - 0.08, s * 1.6], [1.16, 0.18, 0.96], c, "tissu", undefined, null, undefined, "~assise");
    bx(L, [X, h + 0.55, s * 2.02], [1.16, 0.98, 0.18], c, "tissu", [s * 0.05, 0, 0], null, undefined, "~dossier");
    bx(L, [X, h + 0.98, s * 2.0], [0.8, 0.2, 0.2], nuance(c, 1.16), "cuir", undefined, null, undefined, N);
    for (const [a, b] of [[-0.3, 0.14], [0.28, 0.44], [-0.1, 0.62]]) bx(L, [X + a, h + 0.2 + b, s * 1.922], [0.16, 0.05, 0.05], "#FFD98A", "tissu", [0, 0, 0.6 + a], null, undefined, N); // motif de la moquette
  }
  for (const q of [-1.86, 1.86]) { bx(L, [x + q, 0.9, s * 1.66], [0.06, 1.0, 0.86], "#BFE0EA", "verre", undefined, null, undefined, N); tube(L, [x + q, 0, s * 1.2], [x + q, HP, s * 1.2], 0.1, C.acier, "metal"); }
}
/** Une paroi (dedans crème, dehors ivoire à bande turquoise) percée d'une grande fenêtre et d'une porte. */
function paroi(L: ListeO, k: number, s: 1 | -1): void {
  const x = k * PAS, zi = s * 2.12, ze = s * 2.31, l = VIT.l, m = PAS - 2.6; // largeur du panneau fenêtre
  const deux = (X: number, y0: number, y1: number, w: number) => { bx(L, [X, (y0 + y1) / 2, zi], [w, y1 - y0, 0.1], C.mur, "mat", undefined, null, undefined, "paroi"); bx(L, [X, (y0 + y1) / 2, ze], [w, y1 - y0, 0.12], C.ext, "tole", undefined, null, undefined, "paroi"); };
  deux(x, 0, VIT.y0, m); deux(x, VIT.y1, HP, m); for (const q of [-1, 1]) deux(x + q * (l / 2 + (m - l) / 4), VIT.y0, VIT.y1, (m - l) / 2);
  bx(L, [x, 0.42, s * 2.385], [m, 0.96, 0.05], C.teal, "tole", undefined, null, undefined, N); bx(L, [x, 0.96, s * 2.39], [m, 0.1, 0.06], C.corail, "tole", undefined, null, undefined, N); bx(L, [x, 3.66, s * 2.385], [m, 0.14, 0.05], C.teal, "tole", undefined, null, undefined, N);
  for (const [dy, h] of [[VIT.y0 - 0.02, 0.12], [VIT.y1 + 0.02, 0.12]]) bx(L, [x, dy, s * 2.215], [l + 0.16, h, 0.36], C.joint, "mat", undefined, null, undefined, "cadre");
  for (const q of [-1, 1]) bx(L, [x + q * (l / 2 + 0.03), (VIT.y0 + VIT.y1) / 2, s * 2.215], [0.12, VIT.y1 - VIT.y0 + 0.1, 0.36], C.joint, "mat", undefined, null, undefined, "cadre");
  bx(L, [x, 2.8, s * 2.2], [l, 0.06, 0.08], C.joint, "mat", undefined, null, undefined, N); // vasistas
  bx(L, [x, VIT.y0 - 0.11, s * 2.02], [m, 0.07, 0.14], C.acier, "metal", undefined, null, undefined, N);
  bx(L, [x, 0.12, s * 2.05], [m, 0.24, 0.08], C.gris, "tole", undefined, null, undefined, N);
  pq(L, [x + 0.9, 3.53, s * 2.05], [1.3, 0.6], texPub(k + (s > 0 ? 1 : 3) + 4), { r: [0, s > 0 ? PI : 0, 0], rug: 0.5 }); pq(L, [x - 0.9, 3.53, s * 2.05], [1.3, 0.6], texPub(k + (s > 0 ? 2 : 0) + 4), { r: [0, s > 0 ? PI : 0, 0], rug: 0.5 });
}
/** Encadrement d'une porte, seuil, témoin lumineux. */
function encadre(L: ListeO, x: number, s: 1 | -1): void {
  for (const [z, c, k, e] of [[2.12, C.mur, "mat", 0.1], [2.31, C.ext, "tole", 0.12]] as const) bx(L, [x, (3.34 + HP) / 2, s * z], [2.6, HP - 3.34, e], c, k, undefined, null, undefined, "paroi");
  bx(L, [x, 3.66, s * 2.385], [2.6, 0.14, 0.05], C.teal, "tole", undefined, null, undefined, N);
  bx(L, [x, 3.36, s * 2.2], [2.6, 0.08, 0.4], C.joint, "mat", undefined, null, undefined, N); bx(L, [x, 3.62, s * 2.05], [0.34, 0.12, 0.06], "#FFB03A", "lum", undefined, null, 1.1, N);
  bx(L, [x, -0.03, s * 2.42], [2.5, 0.07, 0.62], C.acier, "tole", undefined, null, undefined, "sol"); bx(L, [x, 0.012, s * 1.96], [2.5, 0.05, 0.2], "#F2B63A", "tole", undefined, null, undefined, N);
}
/** Deux battants coulissants. `o` 0..1. */
export function battants(L: ListeO, x: number, s: 1 | -1, o = 0, M: M4 | null = null): void {
  for (const q of [-1, 1]) {
    const X = x + q * (0.645 + 1.2 * o), z = s * (2.2 + 0.24 * Math.min(1, o * 6)), B = (p: V3, t: V3, c: string, k: "tole" | "mat" | "verre" = "tole", nom: string | false = N) => bx(L, [X + p[0], p[1], z + s * p[2]], t, c, k, undefined, M, undefined, nom);
    B([0, 0.62, 0], [1.28, 1.2, 0.15], C.corail, "tole", "porte"); B([0, 3.16, 0], [1.28, 0.34, 0.15], C.corail, "tole", "porte"); for (const u of [-1, 1]) B([u * 0.56, 2.1, 0], [0.17, 1.8, 0.15], C.corail, "tole", "porte");
    B([0, 0.62, 0.09], [0.98, 0.9, 0.04], C.corailF, "tole"); B([0, 0.62, -0.09], [0.98, 0.9, 0.04], C.corailF, "tole"); B([0, 2.1, 0], [0.96, 1.8, 0.05], "#BFE0EA", "verre", "vitre");
    B([-q * 0.63, 1.65, 0], [0.05, 3.3, 0.19], C.joint, "mat"); for (const [y, h] of [[1.24, 0.06], [2.97, 0.06]]) B([0, y, 0], [1.0, h, 0.18], C.joint, "mat");
  }
}
/** Porte de la cabine de conduite (côté quai) : battant vitré qui s'ouvre vers le quai. `o` 0..1. */
export function porteCabine(L: ListeO, o: number): void {
  const M = tr(null, [CAB_X + 0.72, 0, 2.31], [0, PI + 1.62 * o, 0]);
  bx(L, [0.72, 0.62, 0], [1.42, 1.2, 0.12], C.corail, "tole", undefined, M, undefined, "porte"); bx(L, [0.72, 3.08, 0], [1.42, 0.4, 0.12], C.corail, "tole", undefined, M, undefined, "porte"); for (const u of [0.1, 1.34]) bx(L, [u, 2.05, 0], [0.2, 1.7, 0.12], C.corail, "tole", undefined, M, undefined, "porte");
  bx(L, [0.72, 2.05, 0], [1.1, 1.7, 0.05], "#BFE0EA", "verre", undefined, M, undefined, N); bx(L, [1.24, 1.42, 0.12], [0.08, 0.36, 0.1], C.acier, "metal", undefined, M, undefined, N); bx(L, [0.72, 0.62, 0.075], [1.1, 0.86, 0.04], C.corailF, "tole", undefined, M, undefined, N);
}
export const rame = memo(() => {
  const L = liste();
  for (let i = 0; i < 5; i++) {
    const x = -BOUT + (i + 0.5) * (BOUT * 2 / 5), l = (BOUT * 2) / 5;
    bx(L, [x, -0.15, 0], [l, 0.3, 4.5], C.sol, "beton", undefined, null, undefined, "sol"); bx(L, [x, 0.004, 0], [l, 0.05, 1.5], "#6E7B8E", "beton", undefined, null, undefined, N);
    bx(L, [x, HP + 0.07, 0], [l, 0.14, 2.9], "#F4EEDF", "sans", undefined, null, undefined, N); for (const s of [-1, 1]) bx(L, [x, HP - 0.1, s * 1.78], [l, 0.12, 0.82], "#EDE5D2", "sans", [s * 0.42, 0, 0], null, undefined, N);
    bx(L, [x, HP + 0.3, 0], [l, 0.34, 4.3], "#D9D4C6", "sans", undefined, null, undefined, N); for (const s of [-1, 1]) { bx(L, [x, HP + 0.12, s * 2.2], [l, 0.42, 0.4], "#D9D4C6", "sans", [s * 0.5, 0, 0], null, undefined, N); bx(L, [x, -0.42, s * 2.24], [l, 0.42, 0.14], "#39404E", "tole", undefined, null, undefined, N); }
    bx(L, [x, -0.62, 0], [l - 0.2, 0.7, 3.2], "#2A2F3A", "sans", undefined, null, undefined, N);
  }
  for (const k of Kx) {
    for (const s of [1, -1] as const) { paroi(L, k, s); if (!(s > 0 && k === 0)) banquette(L, k * PAS, s, k + (s > 0 ? 1 : 0) + 2); }
    for (const z of [-1.02, 1.02]) bx(L, [k * PAS, HP - 0.03, z], [4.6, 0.07, 0.36], "#FFF1D4", "lum", undefined, null, 1.45, N);
    for (const z of [-1.18, 1.18]) { tube(L, [k * PAS - 2.3, 3.24, z], [k * PAS + 2.3, 3.24, z], 0.085, C.acier, "metal"); for (const q of [-1.9, 1.9]) tube(L, [k * PAS + q, 3.24, z], [k * PAS + q, HP, z], 0.07, C.acier, "metal"); }
  }
  for (const x of [-PORTE, PORTE]) {
    for (const s of [1, -1] as const) encadre(L, x, s); battants(L, x, -1, 0);
    cy(L, [x, HP / 2, 0], [0.12, HP, 0.12], C.acier, "metal", undefined, null, undefined, "barre"); cy(L, [x, 0.03, 0], [0.3, 0.06, 0.3], C.acier, "metal", undefined, null, undefined, N); sp(L, [x, 1.55, 0], [0.2, 0.2, 0.2], C.corail, "lisse");
    bx(L, [x, HP - 0.03, 0], [1.5, 0.06, 0.5], "#FFF1D4", "lum", undefined, null, 1.2, N);
  }
  // les deux bouts : cloison de la cabine (porte vitrée sombre, extincteur), flancs, nez
  for (const s of [-1, 1] as const) {
    const x = s * CLOISON; for (const z of [-1.45, 1.45]) bx(L, [x, HP / 2, z], [0.14, HP, 1.4], C.mur, "mat", undefined, null, undefined, "paroi"); bx(L, [x, 3.62, 0], [0.14, 0.7, 1.5], C.mur, "mat", undefined, null, undefined, "paroi");
    bx(L, [x, 1.62, 0], [0.12, 3.24, 1.46], C.tealF, "tole", undefined, null, undefined, "porte"); bx(L, [x - s * 0.08, 2.2, 0], [0.05, 1.5, 0.9], "#20304A", "lisse", undefined, null, undefined, N); sp(L, [x - s * 0.12, 1.5, 0.55], [0.14, 0.14, 0.14], C.acier, "metal");
    cy(L, [x - s * 0.24, 0.95, -1.55], [0.26, 0.8, 0.26], "#D8342C", "lisse", undefined, null, undefined, N); cy(L, [x - s * 0.24, 1.42, -1.55], [0.1, 0.16, 0.1], "#22242C", "metal", undefined, null, undefined, N); bx(L, [x - s * 0.1, 2.5, 1.5], [0.06, 0.3, 0.3], "#D8342C", "tole", undefined, null, undefined, N);
    for (const z of [1, -1] as const) {
      const ouvre = s > 0 && z > 0, g = (x0: number, x1: number, y0: number, y1: number) => { bx(L, [s * (x0 + x1) / 2, (y0 + y1) / 2, z * 2.31], [x1 - x0, y1 - y0, 0.12], C.ext, "tole", undefined, null, undefined, "paroi"); bx(L, [s * (x0 + x1) / 2, (y0 + y1) / 2, z * 2.12], [x1 - x0, y1 - y0, 0.1], C.mur, "mat", undefined, null, undefined, "paroi"); };
      const [p0, p1] = [CAB_X - 0.75, CAB_X + 0.75]; if (ouvre) { g(PAS + 2.3, p0, 0, HP); g(p1, BOUT, 0, HP); g(p0, p1, 3.3, HP); } else g(PAS + 2.3, BOUT, 0, HP);
      for (const [x0, x1] of ouvre ? [[PAS + 2.3, p0], [p1, BOUT]] : [[PAS + 2.3, BOUT]]) { bx(L, [s * (x0 + x1) / 2, 0.42, z * 2.385], [x1 - x0, 0.96, 0.05], C.teal, "tole", undefined, null, undefined, N); bx(L, [s * (x0 + x1) / 2, 0.96, z * 2.39], [x1 - x0, 0.1, 0.06], C.corail, "tole", undefined, null, undefined, N); }
      bx(L, [s * 10.85, 3.66, z * 2.385], [2.7, 0.14, 0.05], C.teal, "tole", undefined, null, undefined, N);
      if (ouvre) for (const q of [p0, p1]) bx(L, [q, 1.65, 2.22], [0.1, 3.3, 0.36], C.joint, "mat", undefined, null, undefined, "cadre");
    }
    // le nez : pare-brise noir, phares, tampon
    const X = s * (BOUT + 0.12); bx(L, [X, 0.55, 0], [0.4, 1.5, 4.5], C.teal, "tole", undefined, null, undefined, "nez"); bx(L, [X, 1.36, 0], [0.42, 0.16, 4.52], C.corail, "tole", undefined, null, undefined, N); bx(L, [X, 3.62, 0], [0.4, 0.7, 4.5], C.ext, "tole", undefined, null, undefined, "nez");
    for (const z of [-2.05, 0, 2.05]) bx(L, [X, 2.35, z], [0.4, 1.9, z ? 0.36 : 0.12], C.ext, "tole", undefined, null, undefined, N); bx(L, [X, 2.35, 0], [0.12, 1.86, 3.9], s > 0 ? "#3A4A60" : "#141A26", "lisse", undefined, null, undefined, N);
    for (const z of [-1.5, 1.5]) { cy(L, [X + s * 0.2, 0.75, z], [0.5, 0.12, 0.5], "#2A2F3A", "metal", [0, 0, PI / 2], null, undefined, N); cy(L, [X + s * 0.25, 0.75, z], [0.38, 0.1, 0.38], s > 0 ? "#FFF0C0" : "#FF4A3A", "lum", [0, 0, PI / 2], null, s > 0 ? 2.2 : 1.3, N); } bx(L, [X + s * 0.1, -0.35, 0], [0.5, 0.5, 3.4], "#2A2F3A", "metal", undefined, null, undefined, N);
  }
  // la cabine, vue par sa porte : siège, pupitre qui luit
  bx(L, [11.7, 0.62, 0.4], [0.8, 1.24, 3.0], "#3A4456", "tole", undefined, null, undefined, "pupitre"); for (let i = 0; i < 5; i++) bx(L, [11.5, 1.27, -0.6 + i * 0.5], [0.3, 0.06, 0.2], ["#5AE08A", "#FFC23A", "#F0614A", "#7AD0F0", "#FFC23A"][i], "lum", undefined, null, 1.2, N);
  bx(L, [10.0, 0.5, -0.5], [0.9, 0.2, 0.9], C.corail, "cuir", undefined, null, undefined, "~siege"); bx(L, [9.75, 1.2, -0.5], [0.2, 1.2, 0.9], C.corail, "cuir", undefined, null, undefined, "~siege");
  pq(L, [2.1, 0.034, -0.55], [0.46, 0.58], texJournal(3), { r: [-PI / 2, 0, 0.7] }); bx(L, [-2.5, 0.05, 0.62], [0.16, 0.04, 0.09], "#F6F2E4", "papier", [0, 0.6, 0], null, undefined, N); // journal oublié, ticket
  return L;
});
/** La même voiture sans sa paroi du fond (z < 0) : la caméra recule hors de la rame pour voir Jade ENTIÈRE à sa fenêtre (mur amovible, jamais visible à l'image). */
export const rameOuverte = memo(() => { const L = liste(), S = rame(), o = (q: { m: { elements: ArrayLike<number> } }) => q.m.elements[14] > -1.15 || q.m.elements[13] > 3.2 || q.m.elements[13] < 0.02, barre = (q: { m: { elements: ArrayLike<number> } }) => Math.abs(q.m.elements[14]) < 0.01 && Math.abs(Math.abs(q.m.elements[12]) - PORTE) < 0.01 && q.m.elements[13] < 2.1; // la barre centrale couperait les visages et l'enseigne
  for (const k of ["b", "c", "s"] as const) for (const q of S[k]) if (o(q) && !(k !== "b" && barre(q))) L[k].push(q); for (const q of S.p) if (o(q)) L.p.push(q); return L; });
/** Une poignée : sangle et étrier. `a` = angle le long de la voie. */
function poignee(L: ListeO, x: number, z: number, a: number, c: string): void {
  const M = tr(null, [x, 3.24, z], [0, 0, a]);
  bx(L, [0, -0.2, 0], [0.09, 0.36, 0.05], "#3A4252", "cuir", undefined, M, undefined, N); bx(L, [0, 0, 0], [0.13, 0.13, 0.12], "#3A4252", "mat", undefined, M, undefined, N);
  for (const s of [-1, 1]) bx(L, [s * 0.13, -0.5, 0], [0.06, 0.32, 0.075], c, "lisse", [0, 0, s * 0.24], M, undefined, N); bx(L, [0, -0.66, 0], [0.4, 0.08, 0.09], c, "lisse", undefined, M, undefined, N); bx(L, [0, -0.37, 0], [0.18, 0.07, 0.08], c, "lisse", undefined, M, undefined, N);
}
export function poignees(L: ListeO, angle: (g: number) => number, zs: number[] = [-1.18, 1.18]): void {
  let g = 0; for (const k of Kx) for (const z of zs) for (const q of [-1.45, -0.5, 0.45, 1.4]) { if (z > 0 && k === 0 && Math.abs(q) < 1) { g++; continue; } poignee(L, k * PAS + q, z, angle(g++), C.corail); }
}
/** Reflets en biais sur les grandes vitres (`dehors` : vus du quai). */
export function reflets(L: ListeO, dehors: boolean, force = 0.35, k = [0], dx = 0): void {
  for (const i of k) pq(L, [i * PAS + dx, (VIT.y0 + VIT.y1) / 2, VIT.z + (dehors ? 0.04 : -0.04)], [VIT.l, VIT.y1 - VIT.y0], texReflet(), { r: [0, dehors ? 0 : PI, 0], alpha: true, additif: true, brut: 0.5, opac: op(force) });
}
/** Le tunnel : parois noires, nervures qui défilent, câbles, lampes étirées par la vitesse. `x` = chemin parcouru, `v` = vitesse ; `cote` : parois dessinées. */
export function tunnel(L: ListeO, x: number, v: number, cotes: Array<1 | -1> = [1, -1]): void {
  for (const s of cotes) {
    const z = s * 3.45;
    for (let i = -4; i <= 4; i++) { bx(L, [i * 5.6, 1.6, z + s * 0.2], [5.6, 6.4, 0.3], "#232630", "beton", undefined, null, undefined, N); for (const [y, c] of [[2.72, "#4A3A34"], [2.9, "#2E4048"], [0.9, "#3A3E48"]] as const) bx(L, [i * 5.6, y, z], [5.6, 0.09, 0.09], c, "mat", undefined, null, undefined, N); }
    const etire = 1 + 0.09 * v;
    for (let i = -7; i <= 7; i++) { const X = i * 3.6 - (((x % 3.6) + 3.6) % 3.6); bx(L, [X, 1.6, z], [0.3 + 0.02 * v, 6.4, 0.24], "#343946", "beton", undefined, null, undefined, N); }
    for (let i = -2; i <= 2; i++) { const X = i * 10.8 - (((x % 10.8) + 10.8) % 10.8) + 4; bx(L, [X, 3.3, z - s * 0.14], [0.55 * etire, 0.16, 0.12], "#FFD9A0", "lum", undefined, null, 2.4, N); bx(L, [X + 5, 1.5, z - s * 0.05], [0.4 * etire, 0.4, 0.06], "#5A6E86", "mat", undefined, null, undefined, N); }
  }
}
/** Distance (0..1) de la lampe du tunnel la plus proche de la fenêtre : éclat qui passe sur les visages. */
export const eclatTunnel = (x: number): number => { const u = ((((x - 4) % 10.8) + 10.8) % 10.8) / 10.8, w = Math.min(u, 1 - u); return Math.max(0, 1 - w / 0.16) ** 1.5; };
