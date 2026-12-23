/** « Gaston » (pinces) — les lieux : la fête foraine sous la neige (machine pleine, vide, puis montagne de peluches), la brocante d'été, la chambre des deux frères. */
import { PI, alea, mel, tr, type V3 } from "../fleurs/poses";
import { banc, affiche, arbre, bx, cable, carton, commode, cy, etagere, liste, maison, mur, nuance, pq, repere, sol, sp, table, tapis, tube, type ListeO } from "./outils";
import { machine } from "./machine";
import { BANC, MZ, PELS, PLANCHER } from "./histoire";
import { couche, peluche, so } from "./peluches";
import { texAffiche, texDessin, texNeon, texPrix } from "./toile";
import { texPanneau } from "../atelier/toile";

const GUIRL = ["#FFD27A", "#FF7A6A", "#7AE0FF", "#FFE9B0", "#8CF09A", "#FF9AD0"];
/** Guirlande d'ampoules entre deux points. */
export function guirlande(L: ListeO, a: V3, b: V3, creux: number, n: number, e = 0.13, lum = 1.6): void {
  cable(L, a, b, creux, 0.028, "#1E2430", 8);
  for (let i = 0; i <= n; i++) { const u = i / n; so(L, [mel(a[0], b[0], u), mel(a[1], b[1], u) - creux * 4 * u * (1 - u) - 0.09, mel(a[2], b[2], u)], [e, e * 1.25, e], GUIRL[i % 6], "lum", undefined, null, lum); }
}
/** Sapin enneigé aux petites lumières. */
export function sapin(L: ListeO, p: V3, h: number, g = 0, lum = true): void {
  bx(L, [p[0], p[1] + h * 0.09, p[2]], [0.3, h * 0.2, 0.3], "#5A3E2A", "bois", undefined, null, undefined, "tronc");
  for (let i = 0; i < 6; i++) {
    const u = i / 6, l = h * 0.56 * (1 - u) + 0.16, y = p[1] + h * (0.2 + 0.78 * u);
    for (const a of [0, PI / 4]) bx(L, [p[0], y, p[2]], [l, h * 0.12, l], i % 2 ? "#23503C" : "#1C4434", "herbe", [0, a + g + i * 0.3, 0], null, undefined, "~sapin");
    bx(L, [p[0], y + h * 0.065, p[2]], [l * 0.86, 0.07, l * 0.86], "#EAF2FF", "neige", [0, g + i * 0.3 + 0.4, 0], null, undefined, false);
    if (lum) for (let k = 0; k < 7 - i; k++) { const a = g + k * 2.4 + i, r = l * 0.6; so(L, [p[0] + Math.sin(a) * r, y - 0.02, p[2] + Math.cos(a) * r], [0.11, 0.11, 0.11], GUIRL[(i + k) % 6], "lum", undefined, null, 1.5); }
  }
}
type Stand = { l: number; c: string; c2: string; nom: [string, string]; quoi: "barbe" | "gaufre" | "canard" | "ticket" };
/** Stand forain : comptoir, auvent rayé, enseigne, lampes, marchandise. Face vers +z local. */
export function stand(L: ListeO, p: V3, ry: number, s: Stand): void {
  const M = repere(p, ry), w = s.l;
  bx(L, [0, 1.75, -1.5], [w, 3.5, 0.16], nuance(s.c, 0.62), "bois", undefined, M, undefined, "stand");
  for (const x of [-1, 1]) bx(L, [x * (w / 2 - 0.07), 1.75, -0.7], [0.14, 3.5, 1.6], nuance(s.c, 0.8), "bois", undefined, M, undefined, "stand");
  bx(L, [0, 0.62, 0.08], [w, 1.24, 0.3], s.c, "bois", undefined, M, undefined, "comptoir");
  bx(L, [0, 1.27, 0.1], [w + 0.16, 0.1, 0.6], "#E8D2A8", "bois", undefined, M, undefined, "comptoir");
  for (let i = 0; i < 9; i++) bx(L, [-w / 2 + (w * (i + 0.5)) / 9, 3.42, 0.35], [w / 9 - 0.01, 0.07, 1.5], i % 2 ? "#FFF6EA" : s.c2, "tissu", [0.42, 0, 0], M, undefined, false);
  for (let i = 0; i < 9; i++) bx(L, [-w / 2 + (w * (i + 0.5)) / 9, 2.98, 1.05], [w / 9 - 0.02, 0.3, 0.05], i % 2 ? "#FFF6EA" : s.c2, "tissu", undefined, M, undefined, false);
  bx(L, [0, 3.78, 0.1], [w + 0.1, 0.14, 1.4], "#EDF3FF", "neige", [0.36, 0, 0], M, undefined, false);
  bx(L, [0, 4.32, -0.3], [w * 0.86, 0.9, 0.12], "#2A1838", "lisse", undefined, M, undefined, false);
  pq(L, [0, 4.32, -0.22], [w * 0.82, w * 0.24], texNeon(s.nom[0], s.nom[1], "#FFB86A", "#FFE08A", "#2A1424"), { M, lum: 1.05 });
  for (let i = 0; i < 6; i++) sp(L, [-w / 2 + 0.3 + (i * (w - 0.6)) / 5, 2.78, 0.95], [0.15, 0.17, 0.15], GUIRL[i % 6], "lum", undefined, M, 1.7);
  bx(L, [0, 2.9, -0.7], [w * 0.7, 0.05, 0.3], "#FFE8C0", "lum", undefined, M, 1.3, false);
  for (let i = 0; i < 5; i++) {
    const x = -w / 2 + 0.55 + (i * (w - 1.1)) / 4;
    if (s.quoi === "barbe") { tube(L, ...([[x, 1.35, 0.1], [x, 1.78, 0.1]].map((q) => trp(M, q as V3)) as [V3, V3]), 0.05, "#F6EAD2", "bois"); so(L, [x, 1.98, 0.1], [0.5, 0.56, 0.46], i % 2 ? "#FFB4DC" : "#A8DCFF", "neige", undefined, M); so(L, [x + 0.1, 2.2, 0.12], [0.3, 0.3, 0.3], i % 2 ? "#FFC8E6" : "#C0E8FF", "neige", undefined, M); }
    else if (s.quoi === "gaufre") for (let k = 0; k < 3; k++) bx(L, [x, 1.36 + k * 0.08, 0.1], [0.36, 0.07, 0.3], k % 2 ? "#D89A4A" : "#E8B060", "papier", [0, 0.3 * k, 0], M, undefined, false);
    else if (s.quoi === "canard") { so(L, [x, 1.48, 0.1], [0.3, 0.24, 0.34], "#FFD23A", "lisse", undefined, M); so(L, [x, 1.66, 0.2], [0.2, 0.2, 0.2], "#FFD23A", "lisse", undefined, M); so(L, [x, 1.64, 0.32], [0.12, 0.05, 0.1], "#F08A2A", "lisse", undefined, M); }
    else peluche(L, tr(M, [x, 1.32, 0.05], [0, 0.4 * (i - 2) * 0.3, 0], 0.55), i % 6, i * 7);
  }
  for (let i = 0; i < 4; i++) peluche(L, tr(M, [-w / 2 + 0.7 + (i * (w - 1.4)) / 3, 2.2, -1.25], [0, 0, 0], 0.5), (i + 2) % 6, i * 5 + 3);
}
const trp = (M: ReturnType<typeof tr>, v: V3): V3 => { const e = M.elements; return [e[0] * v[0] + e[4] * v[1] + e[8] * v[2] + e[12], e[1] * v[0] + e[5] * v[1] + e[9] * v[2] + e[13], e[2] * v[0] + e[6] * v[1] + e[10] * v[2] + e[14]]; };
/** Empreintes de petites bottes, du bord de l'allée à la trappe. */
function empreintes(L: ListeO, P: V3[], ech: number): void {
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.round(l / (0.5 * ech)), ry = Math.atan2(b[0] - a[0], b[2] - a[2]);
    for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, s = k % 2 ? 1 : -1; bx(L, [mel(a[0], b[0], u) + Math.cos(ry) * 0.17 * ech * s, 0.004, mel(a[2], b[2], u) - Math.sin(ry) * 0.17 * ech * s], [0.3 * ech, 0.012, 0.52 * ech], "#93A6CE", "neige", [0, ry, 0], null, undefined, false); }
  }
}
function decorFoire(L: ListeO): void {
  sol(L, 0, 0, 110, 110, "#C9D6EE", "neige");
  // congères et allée tassée
  for (let i = 0; i < 60; i++) { const a = i * 2.4, r = 9 + 13 * alea(i * 3), x = Math.sin(a) * r, z = Math.cos(a) * r; bx(L, [x, 0.06, z], [1.6 + 2 * alea(i), 0.24 + 0.4 * alea(i * 5), 1.2 + 1.4 * alea(i * 7)], "#DCE7FA", "neige", [0, a, 0], null, undefined, false); }
  for (const [x, z, l, p, ry] of [[-3.5, -4, 3.4, 16, 0.05], [0, 4.4, 9, 3.4, 0], [5.4, 0, 2.8, 12, -0.04]]) bx(L, [x, 0.001, z], [l, 0.008, p], "#B6C6E4", "neige", [0, ry, 0], null, undefined, false);
  empreintes(L, [[-2.6, 0, -0.4], [-2.3, 0, 2.4], [0.7, 0, 3.4], [-0.5, 0, 2.6], [-0.95, 0, 1.9]], 0.62);
  empreintes(L, [[-3.8, 0, -7], [-3.7, 0, -0.6], [-2.4, 0, 4.4]], 0.88);
  stand(L, [-8.4, 0, -5.4], 0.75, { l: 4.4, c: "#C84A5A", c2: "#E0526A", nom: ["BARBE", "À PAPA"], quoi: "barbe" });
  stand(L, [5.6, 0, -8.6], -0.3, { l: 4.6, c: "#3A7A9A", c2: "#3AA0C0", nom: ["PÊCHE AUX", "CANARDS"], quoi: "canard" });
  stand(L, [8.8, 0, 2.6], -PI / 2, { l: 4.8, c: "#B8562E", c2: "#E8803A", nom: ["GAUFRES", "CHAUDES"], quoi: "gaufre" });
  stand(L, [5.2, 0, 13.2], PI + 0.25, { l: 4.8, c: "#7A4A9A", c2: "#A86AD0", nom: ["TOUT LE", "MONDE GAGNE"], quoi: "ticket" });
  stand(L, [-9.6, 0, 4.6], PI / 2 + 0.1, { l: 4.4, c: "#C84A5A", c2: "#E0526A", nom: ["POMMES", "D'AMOUR"], quoi: "gaufre" });
  // la cabine du forain, à droite
  stand(L, [5.0, 0, -1.6], -PI / 2 + 0.35, { l: 2.6, c: "#2E6A5A", c2: "#3A9A7A", nom: ["CAISSE", ""], quoi: "ticket" });
  for (const [x, z, h, g] of [[-6.2, -11, 5.4, 0], [9.6, -5.2, 5.8, 1], [-12.5, 0, 6.2, 2], [-1.6, 15.5, 5.6, 3], [11.4, 8.6, 6, 4], [-8.6, 11.6, 5.6, 5], [0.8, -13.4, 5.2, 6]]) sapin(L, [x, 0, z], h, g);
  // mâts et guirlandes
  const P: V3[] = [[-5.6, 5.4, -6.2], [3.4, 5.4, -6.4], [6.9, 5.4, 5.6], [-6.4, 5.4, 7.2], [1.2, 5.6, 10.4], [-5.8, 5.4, 0.6]];
  for (const p of P) { cy(L, [p[0], p[1] / 2, p[2]], [0.14, p[1], 0.14], "#2E3650", "metal", undefined, null, undefined, "mât"); so(L, [p[0], p[1] + 0.1, p[2]], [0.3, 0.3, 0.3], "#FFE2A0", "lum", undefined, null, 1.7); }
  for (const [a, b, n] of [[0, 1, 15], [1, 2, 20], [2, 4, 12], [4, 3, 14], [3, 5, 11], [5, 0, 11], [0, 2, 24], [5, 4, 20]]) guirlande(L, P[a], P[b], 0.9, n);
  banc(L, repere([BANC.x, 0, BANC.z], BANC.ry), 2.4, "#8A5A3A");
  for (const [x, l] of [[-0.86, 0.6], [0.84, 0.62]]) bx(L, [x, 0.47, 0.02], [l, 0.07, 0.72], "#E6EEFC", "neige", undefined, repere([BANC.x, 0, BANC.z], BANC.ry), undefined, false);
  // petites choses : caisse, câble électrique, poubelle, luge
  bx(L, [3.15, 0.3, -2.9], [0.8, 0.6, 0.6], "#9A6A3E", "bois", [0, 0.3, 0], null, undefined, "caisse");
  cable(L, [1.7, 0.2, -1.3], [4.2, 0.1, -2.4], -0.02, 0.06, "#1E1A28");
  cy(L, [-5.6, 0.55, 3.2], [0.7, 1.1, 0.7], "#3A6A5A", "tole", undefined, null, undefined, "poubelle");
  bx(L, [-5.6, 1.14, 3.2], [0.74, 0.1, 0.74], "#EEF4FF", "neige", undefined, null, undefined, false);
}
/** Le tas dans la machine : un fond uni, puis des peluches serrées, dont Gaston (dessiné à part). */
function dedans(L: ListeO, bas = false): void {
  bx(L, [0, PLANCHER + 0.14, 0], [3.0, 0.28, 2.6], "#A8527E", "laine", undefined, null, undefined, false);
  if (bas) { couche(L, [0, -0.2], [2.8, 1.9], 1.02, [5, 3], 0.5, 11); return; }
  couche(L, [0, 0], [2.75, 2.35], 1.06, [6, 5], 0.55, 5, (x, z) => x < -1.0 && z > 0.2 && z < 1.0);
  couche(L, [0, 0], [2.4, 2.0], 1.3, [5, 4], 0.52, 77, (x, z) => Math.hypot(x, z) < 0.42 || (x < -0.7 && z > 0.1 && z < 1.0));
}
const foire = (etat: "plein" | "vide" | "apres"): ListeO => {
  const L = liste();
  decorFoire(L);
  machine(L, etat !== "plein");
  dedans(L, etat !== "plein");
  if (etat === "apres") {
    for (const q of PELS) peluche(L, tr(null, q.p1, q.r, q.e, "YXZ"), q.k, q.c);
    for (let i = 0; i < 90; i++) { const x = (alea(i * 3) - 0.5) * 8, z = 1.8 + alea(i * 5) * 6.4, e = 0.05 + 0.16 * alea(i * 7); bx(L, [x, 0.02, z], [e, 0.015, e * (0.5 + 0.6 * alea(i * 11))], "#E4F6FF", i % 4 ? "lisse" : "lum", [0.1 * alea(i), alea(i * 13) * 6, 0.1], null, 0.9, false); }
  }
  return L;
};
// ------------------------------------------------------------------ La brocante
const brocante = (): ListeO => {
  const L = liste();
  sol(L, 0, 0, 80, 60, "#86B45A", "herbe");
  bx(L, [0, 0.004, 1.6], [40, 0.012, 4.6], "#D8C49A", "beton", undefined, null, undefined, false);
  // notre table : nappe à carreaux, objets de famille
  table(L, repere([0, 0, 0]), [2.7, 1.0, 1.15], "#B8824A", "bois", "table");
  bx(L, [0, 1.004, 0], [2.76, 0.012, 1.2], "#F2EAD8", "tissu", undefined, null, undefined, false);
  bx(L, [0, 0.82, 0.6], [2.76, 0.36, 0.015], "#E8604A", "tissu", undefined, null, undefined, false);
  for (let i = 0; i < 7; i++) bx(L, [-1.18 + i * 0.395, 0.82, 0.612], [0.2, 0.36, 0.012], "#F6EFE0", "tissu", undefined, null, undefined, false);
  for (let i = 0; i < 5; i++) bx(L, [1.02 + 0.02 * i, 1.05 + i * 0.085, -0.3], [0.52, 0.08, 0.38], ["#3A6A9A", "#D8A03A", "#B84A3A", "#4A8A5A", "#7A4A8A"][i], "papier", [0, 0.2 * (i % 3) - 0.2, 0], null, undefined, false);
  cy(L, [0.62, 1.14, -0.4], [0.3, 0.26, 0.3], "#C8D4DC", "lisse", undefined, null, undefined, false); cy(L, [0.62, 1.42, -0.4], [0.48, 0.32, 0.48], "#F2C86A", "tissu", undefined, null, undefined, false);
  bx(L, [0.92, 1.13, 0.3], [0.5, 0.16, 0.24], "#E0483A", "lisse", [0, 0.4, 0], null, undefined, false); bx(L, [0.9, 1.25, 0.3], [0.26, 0.14, 0.2], "#BFE0EA", "lisse", [0, 0.4, 0], null, undefined, false);
  for (const [x, z] of [[0.76, 0.48], [1.1, 0.33], [0.74, 0.26], [1.08, 0.11]]) cy(L, [x, 1.06, z], [0.12, 0.06, 0.12], "#22222A", "mat", [PI / 2, 0, 0.4], null, undefined, false);
  sp(L, [-1.1, 1.19, 0.3], [0.36, 0.36, 0.36], "#F2F2EE", "cuir"); for (let i = 0; i < 5; i++) sp(L, [-1.1 + 0.13 * Math.cos(i * 1.3), 1.19 + 0.12 * Math.sin(i * 1.3), 0.44], [0.09, 0.09, 0.05], "#22262E", "cuir");
  carton(L, [-1.1, 0, 1.15], [0.8, 0.5, 0.6], 0.2, true);
  peluche(L, tr(null, [-1.22, 0.36, 1.15], [0.2, 0.5, 0.2], 0.5), 4, 9);
  // parasol
  cy(L, [1.95, 2.1, -1.25], [0.09, 4.2, 0.09], "#F2EEE4", "metal", undefined, null, undefined, "parasol");
  for (let i = 0; i < 8; i++) bx(L, [1.95 + Math.sin((i * PI) / 4) * 1.0, 4.02, -1.25 + Math.cos((i * PI) / 4) * 1.0], [0.84, 0.05, 2.0], i % 2 ? "#FFF6E4" : "#F2A03A", "tissu", [0.28, (i * PI) / 4, 0], null, undefined, false);
  // les voisins
  for (const [x, z, ry, c] of [[-6.4, -3.6, 0.3, "#5A8AB8"], [5.8, -4.4, -0.25, "#B8628A"], [-0.6, -7.2, 0, "#6A9A5A"], [9.4, 0.4, -1.1, "#C8963A"], [-9.2, 1.0, 1.1, "#8A6AB0"]] as Array<[number, number, number, string]>) {
    const M = repere([x, 0, z], ry); table(L, M, [3.0, 1.1, 1.1], "#A8743E", "bois", "étal"); bx(L, [0, 0.86, 0.57], [3.04, 0.5, 0.02], c, "tissu", undefined, M, undefined, false);
    for (let i = 0; i < 8; i++) { const q = alea(i * 7 + x); bx(L, [-1.3 + i * 0.37, 1.1 + 0.12 + 0.12 * q, 0.2 * (alea(i) - 0.5)], [0.2 + 0.1 * q, 0.24 + 0.24 * q, 0.24], ["#E8604A", "#F2C23C", "#4AA0D8", "#F2EDE0", "#58B87A"][i % 5], i % 2 ? "papier" : "lisse", [0, q, 0], M, undefined, false); }
    for (const s of [-1, 1]) cy(L, [s * 1.5, 1.7, -0.6], [0.07, 3.4, 0.07], "#E8E4DA", "metal", undefined, M, undefined, "piquet");
    for (let i = 0; i < 6; i++) bx(L, [-1.35 + i * 0.54, 3.4, 0], [0.53, 0.05, 1.7], i % 2 ? "#FFF6E8" : c, "tissu", [0.12, 0, 0], M, undefined, false);
  }
  for (const [x, h, c, t] of [[-11, 6.6, "#E8C08A", "#B85A3E"], [-3.2, 7.2, "#F0E2C4", "#8A4A3A"], [5.4, 6.4, "#E0A880", "#A84A36"], [13, 7, "#D8D4C4", "#6A5A5A"]] as Array<[number, number, string, string]>) maison(L, repere([x, 0, -13]), { l: 7.4, h, p: 6, c, toit: t, volets: "#4A7A8A" });
  arbre(L, [-7.6, 0, -8.4], 6.4, 0, { g: 2 }); arbre(L, [9.4, 0, -8.2], 7, 0, { g: 5, c: "#5E9A46" }); arbre(L, [-12, 0, 3], 6.6, 0, { g: 1 });
  // fanions
  for (const [a, b] of [[[-8, 5.0, -5], [3, 5.2, -5.6]], [[3, 5.2, -5.6], [11, 5.0, -3.4]], [[-9, 4.8, 3], [-8, 5.0, -5]]] as Array<[V3, V3]>) { const P = cable(L, a, b, 0.5, 0.025, "#F2EEE4", 14); P.forEach((p, i) => bx(L, [p[0], p[1] - 0.17, p[2]], [0.28, 0.28, 0.02], GUIRL[i % 6], "tissu", [0, 0.1 * i, PI / 4], null, undefined, false)); }
  affiche(L, [-1.72, 2.5, -6.2], 0, [2.4, 1.2], texPanneau({ lignes: ["BROCANTE"], fond: "#FFF2D0", bord: "#C2402E", encre: "#C2402E", ratio: 0.5 }));
  return L;
};
/** Étiquette « 2 € » posée au pied de Gaston. */
export function etiquette(L: ListeO, p: V3, ry: number): void {
  const M = tr(null, p, [-0.35, ry, 0]);
  bx(L, [0, 0.13, -0.012], [0.42, 0.28, 0.02], "#F6E8C4", "papier", undefined, M, undefined, false);
  pq(L, [0, 0.13, 0.002], [0.4, 0.26], texPrix("2 €"), { M, rug: 0.9 });
}
// ------------------------------------------------------------------ La chambre
export const LIT = { x0: -1.75, x1: 1.7, z0: -2.95, z1: -0.35, bas: 0.66, haut: 2.8, zh: -1.4 };
const chambre = (haut: boolean): ListeO => {
  const L = liste(), P = 5.6;
  sol(L, 0, 0.3, 9.2, 7.6, "#8A5E3C", "parquet");
  mur(L, [-4.4, -3.2], [4.4, -3.2], P, { c: "#3E5A8A", soubassement: { h: 1.2, c: "#E8E0D0", k: "bois" } });
  mur(L, [-4.4, 3.8], [-4.4, -3.2], P, { c: "#466496", soubassement: { h: 1.2, c: "#E8E0D0", k: "bois" } });
  mur(L, [4.4, -3.2], [4.4, 3.8], P, { c: "#466496", soubassement: { h: 1.2, c: "#E8E0D0", k: "bois" } });
  mur(L, [4.4, 3.8], [-4.4, 3.8], P, { c: "#466496", ouv: [{ d: 2.75, l: 3.3, h: 2.75, y: 0.62 }], cadre: "#F4F0E6" });
  bx(L, [0, P + 0.08, 0.3], [9.2, 0.16, 7.6], "#5A6A94", "platre", undefined, null, undefined, "plafond");
  tapis(L, [0.1, 0, 1.2], [4.2, 2.6], "#C8553D", "#F2DDB0");
  // les lits superposés : large en bas, étroit en haut
  const B = "#C08A54", l = LIT.x1 - LIT.x0, xc = (LIT.x0 + LIT.x1) / 2, bas = (z0: number, z1: number, y: number, c: string) => {
    const zc = (z0 + z1) / 2, p = z1 - z0;
    bx(L, [xc, y - 0.33, zc], [l, 0.14, p], B, "bois", undefined, null, undefined, "lit");
    bx(L, [xc, y - 0.13, zc], [l - 0.12, 0.26, p - 0.1], "#F2ECE0", "tissu", undefined, null, undefined, "~matelas");
    bx(L, [xc, y - 0.24, z1 + 0.02], [l + 0.1, 0.3, 0.09], c, "bois", undefined, null, undefined, "lit");
  };
  bas(LIT.z0, LIT.z1, LIT.bas, nuance(B, 1.1));
  for (const x of [LIT.x0 - 0.04, LIT.x1 + 0.04]) for (const z of haut ? [LIT.z0, LIT.zh + 0.03] : [LIT.z0]) bx(L, [x, haut ? 1.8 : 0.8, z], [0.13, haut ? 3.6 : 1.6, 0.13], B, "bois", undefined, null, undefined, "lit");
  bx(L, [LIT.x0 - 0.05, 0.85, (LIT.z0 + LIT.z1) / 2], [0.1, 1.1, LIT.z1 - LIT.z0], nuance(B, 0.94), "bois", undefined, null, undefined, "lit");
  if (haut) {
    bas(LIT.z0, LIT.zh, LIT.haut, nuance(B, 1.1));
    for (const y of [3.14, 3.42]) bx(L, [xc + 0.75, y, LIT.zh + 0.03], [l - 1.5, 0.1, 0.07], B, "bois", undefined, null, undefined, "barrière");
    bx(L, [LIT.x0 - 0.05, 3.2, (LIT.z0 + LIT.zh) / 2], [0.1, 0.9, LIT.zh - LIT.z0], nuance(B, 0.94), "bois", undefined, null, undefined, "lit");
    for (const x of [1.1, 1.6]) bx(L, [x, 1.4, LIT.zh + 0.16], [0.08, 2.9, 0.08], nuance(B, 0.85), "bois", undefined, null, undefined, "échelle");
    for (let i = 0; i < 5; i++) bx(L, [1.35, 1.0 + i * 0.42, LIT.zh + 0.16], [0.5, 0.08, 0.1], nuance(B, 0.9), "bois", undefined, null, undefined, false);
  }
  // en bas, un seul grand oreiller pour deux, tassé sous les têtes, bombé entre elles
  bx(L, [-1.28, LIT.bas + 0.05, -1.6], [0.84, 0.24, 2.3], "#F4F1EA", "tissu", undefined, null, undefined, "~oreiller");
  for (const [z, l] of [[-1.6, 0.62], [-0.56, 0.34], [-2.68, 0.3]]) { sp(L, [-1.28, LIT.bas + 0.1, z], [0.8, 0.34, l], "#F4F1EA", "tissu", undefined, null); L.s[L.s.length - 1].nom = false; }
  if (haut) bx(L, [-1.5, LIT.haut + 0.32, -2.2], [0.28, 0.66, 1.0], "#CFE0F6", "tissu", [0, 0, 0.2], null, undefined, "~oreiller");
  // vie : affiches, étoiles, bureau, jouets, manteau jaune et bottes, guirlande
  affiche(L, [-3.2, 3.2, -3.04], 0, [1.1, 1.46], texAffiche(0)); affiche(L, [3.05, 3.5, -3.04], 0, [1.1, 1.46], texAffiche(1), -0.03);
  affiche(L, [-4.24, 3.0, -0.8], PI / 2, [1.0, 1.36], texAffiche(2)); affiche(L, [2.95, 2.0, -3.04], 0, [1.0, 0.75], texDessin(), 0.05);
  for (let i = 0; i < 22; i++) so(L, [-4 + 8 * alea(i * 3), 4.4 + 1.0 * alea(i * 5), -3.02], [0.09, 0.09, 0.02], "#E8F6B0", "lum", undefined, null, 0.9);
  commode(L, repere([3.4, 0, -2.6]), [1.5, 1.3, 0.8], "#B07A46");
  for (let i = 0; i < 3; i++) peluche(L, tr(null, [2.95 + i * 0.42, 1.3, -2.6], [0, 0.2 - i * 0.2, 0], 0.42), [1, 4, 2][i], i * 9 + 4);
  etagere(L, repere([-3.7, 0, -2.75]), [1.2, 2.2, 0.6], 6, "#B07A46", 3);
  for (let i = 0; i < 4; i++) bx(L, [2.2 + 0.32 * (i % 2) + 0.1 * i, 0.13 + 0.26 * Math.floor(i / 3), 0.6 + 0.35 * (i % 3)], [0.26, 0.26, 0.26], ["#E8604A", "#F2C23C", "#4AA0D8", "#58B87A"][i], "bois", [0, i, 0], null, undefined, false);
  bx(L, [4.2, 2.7, 1.2], [0.1, 0.12, 1.4], "#E8E0D0", "bois", undefined, null, undefined, false);
  bx(L, [4.06, 1.95, 0.95], [0.3, 1.3, 0.7], "#F2BE2A", "tissu", undefined, null, undefined, false); bx(L, [4.04, 1.9, 1.65], [0.32, 1.5, 0.66], "#2B3A63", "lisse", undefined, null, undefined, false);
  for (const z of [0.82, 1.08]) { bx(L, [3.9, 0.16, z], [0.22, 0.32, 0.2], "#C8402E", "lisse", undefined, null, undefined, false); bx(L, [3.78, 0.07, z], [0.4, 0.14, 0.2], "#C8402E", "lisse", undefined, null, undefined, false); }
  guirlande(L, [-4.2, 4.5, -3.0], [4.2, 4.5, -3.0], 0.35, 20, 0.1, 1.5);
  // table de nuit : veilleuse en forme de lune
  bx(L, [-2.35, 0.4, -0.75], [0.7, 0.8, 0.7], "#B07A46", "bois", undefined, null, undefined, "chevet");
  so(L, [-2.35, 1.06, -0.75], [0.44, 0.44, 0.44], "#FFD690", "lum", undefined, null, 1.35);
  cy(L, [-2.35, 0.84, -0.75], [0.3, 0.08, 0.3], "#F2ECE0", "lisse", undefined, null, undefined, false);
  // dehors : façade, neige, volets, guirlande autour de la fenêtre
  const F = 3.98;
  for (const [x, y, w, h] of [[-3.55, 2.8, 2.7, 6.8], [3.65, 2.8, 2.5, 6.8], [0.05, 4.9, 5, 2.6], [0.05, 0.1, 5, 1.0]]) bx(L, [x, y, F], [w, h, 0.12], "#B4604A", "brique", undefined, null, undefined, false);
  bx(L, [0.0, 0.62, 4.16], [3.7, 0.12, 0.5], "#D8D0C0", "pierre", undefined, null, undefined, false); bx(L, [0, 0.74, 4.16], [3.66, 0.16, 0.46], "#F2F7FF", "neige", undefined, null, undefined, false);
  for (const s of [-1, 1]) { bx(L, [s * 2.12 , 2.0, 4.1], [0.86, 2.86, 0.1], "#2E6A5A", "bois", undefined, null, undefined, false); for (let i = 0; i < 9; i++) bx(L, [s * 2.12, 0.85 + i * 0.29, 4.17], [0.68, 0.06, 0.05], "#24564A", "bois", undefined, null, undefined, false); }
  guirlande(L, [-1.75, 3.55, 4.2], [1.75, 3.55, 4.2], 0.12, 13, 0.12, 1.6);
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) so(L, [s * (1.72 + 0.05 * Math.sin(i * 2)), 0.95 + i * 0.29, 4.18], [0.11, 0.13, 0.11], GUIRL[(i + (s > 0 ? 3 : 0)) % 6], "lum", undefined, null, 1.5);
  bx(L, [0, 6.35, 4.3], [10, 0.3, 1.3], "#EDF3FF", "neige", [0.4, 0, 0], null, undefined, false);
  for (let i = 0; i < 24; i++) bx(L, [-4.4 + i * 0.38, 5.98 - 0.12 * alea(i), 4.75], [0.07, 0.3 + 0.34 * alea(i * 3), 0.07], "#D8ECFF", "lisse", undefined, null, undefined, false);
  sapin(L, [-3.7, -0.6, 6.4], 3.6, 1); bx(L, [0, -0.7, 9], [40, 0.2, 14], "#C9D6EE", "neige", undefined, null, undefined, false);
  return L;
};
const memo = new Map<string, ListeO>();
export type Lieu = "foire" | "foireVide" | "foireApres" | "brocante" | "chambre" | "chambreHaut";
export function fixe(ou: string): ListeO {
  let L = memo.get(ou);
  if (!L) {
    L = ou === "foire" ? foire("plein") : ou === "foireVide" ? foire("vide") : ou === "foireApres" ? foire("apres") : ou === "brocante" ? brocante() : chambre(ou === "chambre");
    memo.set(ou, L);
  }
  return L;
}
export { MZ };
