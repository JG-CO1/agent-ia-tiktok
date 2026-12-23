/**
 * « Le p'tit déj » (metro) — le MONDE : quel lieu, quels solides bougent (rame, portes, poignées, petite table), quelle lumière selon l'émotion : or de la petite
 * lampe dans le noir, bleu de la nuit, chaud de la rame du matin, noir froid du lundi, or partout quand la station se réveille, soir tout simple. PUR.
 */
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { ECLAIRAGES, type DefMonde, type Eclairage, type Lampe } from "../atelier/Scene";
import { chaise, repere } from "../atelier/decors";
import { PI, borne, fen, k01, mel, pt, tr, type V3 } from "../fleurs/poses";
import { POUSSETTE, cleM, gens, sqDe } from "./acteurs";
import { effets } from "./effets";
import { E, H, HP, PAPA_D, PORTE, TAB, balance, chemin, gare, horsGrille, penche, portes, rameX, seg, tourne, vague, type Donnees, type Plan } from "./histoire";
import { ampoule, appart, cabine, cabineOuverte, cuisine, dehors, H_TC, motFrigo, portesAppart, PORTE_AP, roue, tableauBord, TABLE_C, voie } from "./lieux";
import { N, add, al, decale } from "./outils";
import { battants, eclatTunnel, poignees, porteCabine, rame, rameOuverte } from "./rame";
import { texEnseigne } from "./toile";
import { bol, gobelet, lampe, livre, petiteTable, stationFete, stationNoire, stationQuai, thermos, type SpecTable } from "./station";

const LIEU: Record<Plan, string> = {
  trinque: "quai", vitre: "rameO", part: "quai", nuit: "voie", leve: "appart", croise: "appart", mot: "cuisine", lit: "cuisine", rame: "rame", fermee: "quai", noire: "rameO", lampe: "rame", pere: "rameO", pfiou: "rame",
  matins: "rameO", duo: "rame", cafe: "quai", nappe: "quai", moustache: "quai", wagon: "rame", lundi: "rame", front: "rame", mercredi: "rame", roue: "roue", arret: "rameO", voix: "rame", reveil: "fete", lui: "fete", cabine: "cabine", rails: "cabineR", bols: "cuisine", question: "fete",
};
export const lieu = (d: Donnees, T: number): string => LIEU[seg(d, T)];
/** « rameO », « cabineR » : la même rame, la même cabine, sans la paroi derrière la caméra. */
const nu = (ou: string): string => (ou === "rameO" ? "rame" : ou === "cabineR" ? "cabine" : ou);

const cache = new Map<string, ListeO>(), VIDE = liste();
function fixe(ou: string): ListeO {
  const m = cache.get(ou); if (m) return m; let L: ListeO = VIDE;
  if (ou === "quai") L = stationNoire(); else if (ou === "rame") L = rame(); else if (ou === "rameO") L = rameOuverte(); else if (ou === "cabineR") L = cabineOuverte(); else if (ou === "voie") L = voie(); else if (ou === "appart") L = appart(); else if (ou === "cuisine") L = cuisine(); else if (ou === "cabine") L = cabine();
  else if (ou === "fete") { L = liste(); decale(L, rame(), 0); decale(L, stationFete(), 0); }
  cache.set(ou, L); return L;
}
/** La poussette du bébé. */
function poussette(L: ListeO): void {
  const M = tr(null, POUSSETTE, [0, 0.35, 0]), T = "#3E9AA8"; bx(L, [0, 0.5, 0], [0.62, 0.12, 0.6], T, "tissu", undefined, M, undefined, "~poussette"); bx(L, [0, 0.8, -0.32], [0.62, 0.6, 0.12], T, "tissu", [-0.2, 0, 0], M, undefined, N); for (const s of [-1, 1]) bx(L, [s * 0.33, 0.66, 0], [0.06, 0.28, 0.6], "#2E7A86", "tissu", undefined, M, undefined, N);
  for (let i = 0; i < 4; i++) bx(L, [0, 1.12 + 0.05 * i - 0.04 * i * i, -0.36 + 0.17 * i], [0.68, 0.07, 0.22], i % 2 ? "#F4EFE4" : T, "tissu", [0.5 - 0.35 * i, 0, 0], M, undefined, N); for (const s of [-1, 1]) { for (const z of [-0.3, 0.32]) cy(L, [s * 0.3, 0.13, z], [0.26, 0.08, 0.26], "#2A2E38", "mat", [0, 0, PI / 2], M, undefined, N); tube(L, pt(M, [s * 0.3, 0.15, 0.3]), pt(M, [s * 0.3, 1.0, -0.62]), 0.05, "#C4CBD6", "metal"); } bx(L, [0, 1.02, -0.64], [0.66, 0.07, 0.07], "#2A2E38", "cuir", undefined, M, undefined, N);
}
/** Ce qu'il y a sur la petite table selon le jour. */
function tableDe(s: Plan, d: Donnees, T: number): SpecTable & { c: V3 } | null {
  const e = E(d);
  if (s === "trinque" || s === "vitre" || s === "part") return { c: TAB.pres, lampe: 0.5, nappe: "#3E6EC0", croissants: true };
  if (s === "lampe" && horsGrille(T)) return { c: TAB.loin, lampe: 1, nappe: "#D8362E", croissants: true }; // miniature 2 : la table dressée
  if (s === "lampe" || s === "pere") return { c: TAB.loin, lampe: 1, nappe: null };
  if (s === "matins" || s === "cafe") return { c: TAB.mid, lampe: 1, nappe: null, fleurs: s === "matins" };
  if (s === "nappe") return { c: TAB.mid, lampe: undefined, nappe: "#D8362E", leve: 1 - k01(T, e.nappe, e.posee) };
  if (s === "moustache") return { c: TAB.mid, lampe: 1, nappe: "#D8362E", livre: true };
  if (s === "wagon") return { c: TAB.wag, lampe: 1, lx: 0.3, nappe: "#D8362E", livre: true };
  return null;
}
function mobile(d: Donnees, T: number, ou0: string): ListeO {
  const ou = nu(ou0);
  const L = liste(), s = seg(d, T), e = E(d), g = gare(d, T);
  if (ou === "rame") {
    battants(L, -PORTE, 1, 0); battants(L, PORTE, 1, portes(d, T)); if (!(s === "pere" && horsGrille(T))) poignees(L, (i) => balance(d, T, i)); if (["rame", "pfiou", "duo", "wagon", "lundi", "mercredi"].includes(s)) poussette(L);
    if (g !== null) decale(L, ou0 === "rameO" ? stationQuai() : stationNoire(), g);
    if (s === "rame") thermos(L, tr(null, [0.42, 1.08, 1.98], [0, 0.4, 0], 0.62), true);
  }
  if (ou === "fete") { battants(L, -PORTE, 1, 1); battants(L, PORTE, 1, 1); poignees(L, (i) => balance(d, T, i)); }
  if (ou === "fete") porteCabine(L, s === "lui" ? k01(T, e.porteC, e.porteC + 0.45) : s === "reveil" ? 0 : 1);
  if (ou === "quai" && (s === "trinque" || s === "fermee")) { const x = rameX(d, T); if (Math.abs(x) < 34) { decale(L, rame(), x); const P = liste(); for (const q of [-PORTE, PORTE]) battants(P, q, 1, 0); if (s === "trinque") poignees(P, (i) => balance(d, T, i)); decale(L, P, x); } }
  const t0 = tableDe(s, d, T);
  if (t0 && (ou === "quai" || ou === "rame")) { const c = add(t0.c, [g ?? 0, 0, 0]); petiteTable(L, c, t0, add(c, PAPA_D)); if (s === "nappe") { // deux caisses : le livre sur l'une, la lampe sur l'autre
      for (const x of [-1.42, 1.42]) { bx(L, [c[0] + x, 0.24, c[2] - 0.1], [0.92, 0.48, 0.92], "#A8743E", "bois", undefined, null, undefined, "caisse"); for (const y of [0.1, 0.38]) bx(L, [c[0] + x, y, c[2] - 0.575], [0.94, 0.1, 0.05], "#C48E54", "bois", undefined, null, undefined, N); }
      livre(L, tr(null, [c[0] - 1.42, 0.58, c[2] - 0.1], [0.0, PI - 0.3, 0])); lampe(L, [c[0] + 1.42, 0.48, c[2] - 0.05], 1); } }
  if (ou === "voie") { // la grande clé
    const c = e.cle.reduce((a, q) => a + k01(T, q, q + 0.22) - 0.75 * k01(T, q + 0.34, q + 0.7), 0), M = cleM(c); bx(L, [0, 0.72, 0], [0.12, 1.5, 0.1], "#C4CBD6", "metal", undefined, M, undefined, N); bx(L, [0, 1.2, 0], [0.16, 0.6, 0.14], "#D8443A", "cuir", undefined, M, undefined, N); for (const q of [-1, 1]) bx(L, [q * 0.13, -0.02, 0], [0.1, 0.32, 0.12], "#C4CBD6", "metal", [0, 0, q * 0.2], M, undefined, N); cy(L, [1.25, 0.2, 1.05], [0.24, 0.16, 0.24], "#8A7A5A", "metal", [PI / 2, 0, 0], null, undefined, N);
  }
  if (ou === "appart") {
    const c = e.clac, matin = s === "leve" && T < e.soir;
    const bas = s === "leve" ? (T < e.soir ? 0 : 1.35 * fen(T, e.soir + 0.02, e.soir + 0.32, 90, 91)) : 1.45 * fen(T, c - 1.3, c - 0.95, c - 0.2, c), haut = s === "leve" ? 1.45 * fen(T, e.sort + 0.35, e.sort + 0.7, e.soir + 0.2, e.soir + 0.6) : 1.45 * fen(T, c - 1.3, c - 0.9, c - 0.2, c); portesAppart(L, bas, haut);
    if (s === "leve" && !matin) { bx(L, [0.72, 1.06, -1.35], [2.0, 0.44, 1.42], "#4A6AA8", "tissu", undefined, null, undefined, N); bx(L, [1.66, 1.07, -1.35], [0.22, 0.46, 1.44], "#E8ECF2", "tissu", undefined, null, undefined, N); giletPatere(L); }
    if (s === "leve") { const r = k01(T, e.debout - 0.05, e.debout + 0.4), l = mel(1.75, 0.5, r); bx(L, [0.12 + l / 2, 4.05 + 1.0 - 0.06 * r, -1.35], [l, 0.38 - 0.12 * r, 1.4], "#F2A03A", "tissu", undefined, null, undefined, N); bx(L, [0.12 + l, 4.05 + 1.0 - 0.06 * r, -1.35], [0.2, 0.4 - 0.1 * r, 1.42], "#FFF3DC", "tissu", undefined, null, undefined, N); }
    void PORTE_AP;
  }
  if (ou === "cuisine") {
    dehors(L, 0); ampoule(L, s === "lit" ? 0 : 1);
    if (s === "lit") couloir(L);
    if (s === "mot" || s === "lit") motFrigo(L, s === "mot" ? k01(T, e.aimant - 0.14, e.aimant) : 1, T, s === "mot" ? fen(T, e.aimant, e.aimant + 0.05, e.aimant + 0.2, e.aimant + 0.8) : 0.5);
    if (s === "bols") { const y = H_TC + 0.015; bol(L, tr(null, [-1.42, y, TABLE_C[2] + 0.24], [0, 0.6, 0], 1.08), { ebreche: true, plein: "#4A2A18" }); bolEtoile(L, [-0.8, y, TABLE_C[2] + 0.24]); casquettePosee(L, [-2.02, y, TABLE_C[2] - 0.28]); cy(L, [-1.1, y + 0.02, TABLE_C[2] - 0.38], [0.6, 0.04, 0.6], "#F4EFE4", "lisse", undefined, null, undefined, N); for (let i = 0; i < 3; i++) bx(L, [-1.18 + 0.09 * i, y + 0.1 + 0.03 * i, TABLE_C[2] - 0.12 + 0.05 * i], [0.34, 0.09, 0.3], "#D89A4A", "mat", [0, 0.4 * i, 0.12], null, undefined, N); motFrigo(L, 1, T, 0.4); }
  }
  if (ou === "roue") roue(L, chemin(d, T));
  if (ou === "cabine") tableauBord(L, T, s === "rails" ? 1 : k01(T, e.c.cabine + 0.3, e.c.cabine + 0.9));
  if (s === "question") { const M = repere([8.75, 0, 5.72], PI / 2 + 0.1); chaise(L, M, undefined, "#C8604A", "bois", "#FFD84A"); pq(L, [0, 1.34, -0.37], [0.86, 0.47], texEnseigne("toi"), { M, rug: 0.8 }); pq(L, [0, 1.34, -0.52], [0.86, 0.47], texEnseigne("toi"), { M, r: [0, PI, 0], rug: 0.8 }); void al; }
  // enseignes qui racontent : FERMÉ → OUVERT, CHEZ PAPA, SANS ARRÊT → ARRÊT SURPRISE, POUR TOI
  if (ou === "fete") enseigne(L, [-3.5, 4.05, 5.7], -PI / 2, tourne(d, T), 1, T); else if (s === "fermee") enseigne(L, [1.6, 4.05, 4.6], -PI / 2, 0, 0.72, T); else if (s === "arret") enseigne(L, [(g ?? 0) + PORTE, 3.28, 5.4], PI, 0, 0.8, T);
  if (s === "lampe" && horsGrille(T)) { const c = add(TAB.loin, [g ?? 0, 0, 0]); bol(L, tr(null, [c[0] - 0.42, 1.1, c[2] + 0.2], [0, 0.5, 0], 1.15), { ebreche: true, plein: "#3A2014" }); enseigne(L, [c[0] + 0.62, 2.85, c[2] + 1.35], PI + 0.55, 0, 0.95, T); } // miniature 2
  if (t0 && !["nappe", "wagon", "lampe", "pere"].includes(s)) { const c = add(t0.c, [g ?? 0, 0, 0]); if (s === "trinque" || s === "vitre" || s === "part") pancartePapa(L, add(c, [0.3, 0.72, -0.74]), 0.62); else pancartePapa(L, add(c, [1.15, 2.05, 0.1]), 0.85); }
  if (ou === "rame" || ou === "fete" || s === "trinque") bandeaux(L, ou === "fete" || s === "voix" || (s === "arret" && T > e.stop + 0.25) ? "surprise" : "sans", ou === "quai" ? rameX(d, T) : 0, s === "arret" && T > e.stop + 0.05 && T < e.stop + 0.4 && Math.floor(T * 20) % 2 === 0);
  void HP; void H; void vague; void penche; void sp; void gobelet;
  return L;
}
/** L'enseigne émaillée pendue à la voûte : un côté FERMÉ, l'autre OUVERT ; une chaîne a lâché tant que la station dort. */
function enseigne(L: ListeO, p: V3, r0: number, a: number, k: number, T: number): void {
  const w = a > 3 ? 0 : 0.1 * (1 - a / PI), M = tr(null, p, [0, r0 + a, 0.0]), Q = tr(M, [0, 0, 0], [0, 0, w + 0.012 * Math.sin(T * 1.3)]);
  bx(L, [0, 0, 0], [2.5, 0.96, 0.1], k > 0.9 ? "#7A5A2A" : "#3E3222", "tole", undefined, Q, undefined, N); for (const [r, q] of [[0, "ferme"], [PI, "ouvert"]] as const) pq(L, [0, 0, r ? -0.056 : 0.056], [2.42, 0.9], texEnseigne(a > 3.1 && a < 3.2 ? "ouvert" : q, k), { r: [0, r, 0], M: Q, rug: 0.35 });
  for (const s of [-1, 1]) { const h = pt(Q, [s * 1.05, 0.48, 0]); tube(L, h, [h[0], 6.7, h[2]], 0.05, "#5A5A56", "metal"); }
}
/** Le carton de papa au bout d'un manche : CHEZ PAPA (des deux côtés). */
function pancartePapa(L: ListeO, p: V3, e: number): void {
  const M = tr(null, p, [0, 0, -0.05], e); tube(L, [p[0], 0, p[2] + 0.07], [p[0], p[1] + 0.3 * e, p[2] + 0.07], 0.06, "#8A5E36", "bois"); cy(L, [p[0], 0.12, p[2] + 0.07], [0.44, 0.24, 0.44], "#5A5A62", "tole", undefined, null, undefined, N);
  bx(L, [0, 0, 0], [1.02, 0.66, 0.05], "#B98A54", "papier", undefined, M, undefined, N); for (const r of [0, PI]) pq(L, [0, 0, r ? -0.03 : 0.03], [1.0, 0.64], texEnseigne("papa"), { r: [0, r, 0], M, rug: 0.9 });
}
/** Bandeaux lumineux de la rame : au plafond (dans le sens de la marche) et au-dessus de la porte. */
function bandeaux(L: ListeO, q: "sans" | "surprise", dx: number, eteint: boolean): void {
  const o = { brut: eteint ? 0.15 : 1.15 }, X = dx - 2.05; bx(L, [X, 3.6, 0], [0.12, 0.42, 1.98], "#14161C", "tole", undefined, null, undefined, N); for (const s of [-1, 1]) pq(L, [X + s * 0.066, 3.6, 0], [1.9, 0.37], texEnseigne(q), { r: [0, (s * PI) / 2, 0], ...o });
  for (const x of [-PORTE, PORTE]) { bx(L, [dx + x, 3.44, 2.0], [1.9, 0.42, 0.1], "#14161C", "tole", undefined, null, undefined, N); pq(L, [dx + x, 3.44, 1.945], [1.82, 0.36], texEnseigne(q), { r: [0, PI, 0], ...o }); }
}
/** Derrière papa, la nuit : le mur du couloir et la porte de la chambre de Jade, étoile et guirlande (elle dort). */
function couloir(L: ListeO): void {
  const z = 3.75; for (const x of [-1.6, 1.6]) bx(L, [x, 2, z], [3.2, 4, 0.2], "#D8B48A", "platre", undefined, null, undefined, "mur"); for (const x of [-1.6, 1.6]) bx(L, [x, 0.14, z - 0.12], [3.2, 0.28, 0.06], "#F4EFE4", "bois", undefined, null, undefined, N);
  bx(L, [0.35, 1.62, z - 0.12], [1.5, 3.24, 0.08], "#F4EFE4", "bois", undefined, null, undefined, N); bx(L, [0.35, 1.56, z - 0.17], [1.28, 3.0, 0.08], "#1C8E8C", "bois", undefined, null, undefined, N); for (const y of [0.85, 2.3]) bx(L, [0.35, y, z - 0.22], [0.92, 1.0, 0.03], "#187C7A", "bois", undefined, null, undefined, N); sp(L, [0.84, 1.5, z - 0.25], [0.14, 0.14, 0.14], "#D8A23A", "metal");
  for (let i = 0; i < 5; i++) { const w = (i / 5) * 2 * PI; bx(L, [0.35 + Math.sin(w) * 0.12, 2.35 + Math.cos(w) * 0.12, z - 0.26], [0.12, 0.2, 0.05], "#FFC21A", "lisse", [0, 0, -w], null, undefined, N); }
  for (let i = 0; i < 7; i++) sp(L, [-0.55 + 0.42 * i, 3.52 - 0.1 * Math.sin((i / 6) * PI), z - 0.16], [0.11, 0.11, 0.11], "#FFD98A", "lum", undefined, null, 1.1);
  bx(L, [2.25, 2.2, z - 0.13], [0.8, 0.62, 0.06], "#8A5E36", "bois", undefined, null, undefined, N); bx(L, [2.25, 2.2, z - 0.17], [0.66, 0.48, 0.03], "#F4E4C0", "papier", undefined, null, undefined, N); for (const [x, c, h] of [[2.12, "#FFC21A", 0.22], [2.36, "#FF7A1E", 0.32]] as Array<[number, string, number]>) { bx(L, [x, 2.0 + h / 2, z - 0.2], [0.15, h, 0.02], c, "mat", undefined, null, undefined, N); sp(L, [x, 2.05 + h, z - 0.2], [0.13, 0.13, 0.04], "#E8B890", "mat"); }
}
/** Le gilet et le casque pendus : il est rentré. */
function giletPatere(L: ListeO): void { bx(L, [-0.45, 2.0, -2.46], [0.7, 0.86, 0.16], "#FF7A1E", "tissu", undefined, null, undefined, N); bx(L, [-0.45, 1.86, -2.37], [0.71, 0.12, 0.03], "#F2EDBE", "lisse", undefined, null, undefined, N); for (const x of [-0.2, 0.2]) bx(L, [-0.45 + x, 2.0, -2.37], [0.1, 0.86, 0.03], "#F2EDBE", "lisse", undefined, null, undefined, N); cy(L, [0.0, 2.44, -2.42], [0.52, 0.22, 0.52], "#F4B62A", "lisse", [1.1, 0, 0], null, undefined, N); }
function bolEtoile(L: ListeO, p: V3): void { bol(L, tr(null, p, [0, -0.3, 0], 0.98), { c: "#2A3E96", plein: "#6A3A20" }); for (let i = 0; i < 6; i++) { const a = -0.9 + i * 0.62; for (const r of [0, PI / 4]) bx(L, [p[0] + Math.sin(a + PI) * 0.218, p[1] + 0.17 + 0.03 * (i % 2), p[2] + Math.cos(a + PI) * 0.218], [0.07, 0.07, 0.02], "#FFD84A", "mat", [0, a + PI, r], null, undefined, N); } }
function casquettePosee(L: ListeO, p: V3): void { cy(L, [p[0], p[1] + 0.12, p[2]], [0.62, 0.22, 0.62], "#2E4080", "tissu", undefined, null, undefined, N); cy(L, [p[0], p[1] + 0.03, p[2]], [0.6, 0.06, 0.6], "#1A2348", "lisse", undefined, null, undefined, N); bx(L, [p[0] + 0.1, p[1] + 0.03, p[2] + 0.34], [0.5, 0.04, 0.3], "#1A2348", "lisse", [0.08, 0.3, 0], null, undefined, N); }

// ------------------------------------------------------------------ Lumière
const In = ECLAIRAGES.interieur, Nu = ECLAIRAGES.interieurNuit;
const NOIR = { zen: "#03040A", mil: "#05070E", hor: "#080A14", nuages: 0 };
const QUAI: Eclairage = { ...Nu, ciel: { ...Nu.ciel, ...NOIR }, hemi: ["#7E94CC", "#3A3A52", 0.42], envI: 0.12, soleil: { dir: [-0.35, 0.8, 0.45], c: "#9AB0EA", i: 0.35, ombre: 0.6 }, appoint: ["#C8D4FF", 0.05] };
const RAME: Eclairage = { ...In, ciel: { ...Nu.ciel, ...NOIR }, hemi: ["#FFF3E0", "#9A8E84", 0.62], envI: 0.28, soleil: { dir: [0.25, 1, 0.35], c: "#FFF0D8", i: 1.35, ombre: 0.8 }, appoint: ["#FFF0E0", 0.12] };
const plaf = (x: number, i = 8): Lampe => ({ p: [x, 3.45, 0], c: "#FFEBCB", i, dd: 9 });
const deLampe = (c: V3, k = 1): Lampe[] => [{ p: [c[0] + 0.3, 2.3, c[2] - 0.35], c: "#FFB860", i: 8.5 * k, dd: 9 }, { p: [c[0] + 0.1, 1.55, c[2] - 1.0], c: "#FFC47A", i: 2.6 * k, dd: 5 }];
function lumiere(d: Donnees, T: number, ou0: string): Eclairage {
  const ou = nu(ou0);
  const e = E(d), s = seg(d, T), X = chemin(d, T), ec = eclatTunnel(X), g = gare(d, T) ?? 0, t0 = tableDe(s, d, T);
  if (ou === "quai") {
    const Lp: Lampe[] = t0 ? deLampe(t0.c, s === "trinque" ? 0.5 : s === "part" ? 0.7 : 1) : [];
    if (s === "trinque") { const x = rameX(d, T); Lp.push({ p: [x, 3.2, 0.1], c: "#FFEBCB", i: 11, dd: 8 }, { p: [x + 0.5, 2.55, 2.75], c: "#FFE2B8", i: 3.2, dd: 4 }, { p: [x * 1 - 3.5, 2.2, 3.4], c: "#FFD6A0", i: 5, dd: 7 }, { p: [x + 3.5, 2.2, 3.4], c: "#FFD6A0", i: 5, dd: 7 }); return { ...QUAI, hemi: ["#8AA0DC", "#4A4458", 0.5], lampes: Lp }; }
    if (s === "part") { const u = T - e.c.part, p = 1 - k01(T, e.seul - 0.35, e.seul + 0.1), b = ((u * 13) % 3.6) / 3.6; Lp.push({ p: [mel(-3, 3.2, b), 2.3, 2.5], c: "#FFE4B8", i: 9 * p * Math.sin(PI * b), dd: 8 }, { p: [0.4, 2.0, 1.6], c: "#FFCB90", i: 2.2, dd: 5 }); }
    if (s === "cafe" || s === "moustache" || s === "nappe") { const b = ((T * 2.6) % 1); Lp.push({ p: [mel(-3, 3, b), 2.3, 2.6], c: "#FFE4B8", i: 5 * Math.sin(PI * b), dd: 8 }, { p: [-0.6, 2.2, TAB.mid[2] - 2.4], c: "#FFD2A0", i: 4.2, dd: 6 }); }
    if (s === "fermee") { const x = rameX(d, T); Lp.push({ p: [x + 15.5, 1.8, 3.4], c: "#FFF0D0", i: 34, dd: 22 }, { p: [x + 7, 2.2, 3.6], c: "#FFE0B0", i: 13, dd: 10 }, { p: [x, 2.2, 3.6], c: "#FFE0B0", i: 13, dd: 10 }, { p: [x - 7, 2.2, 3.6], c: "#FFE0B0", i: 13, dd: 10 }); return { ...QUAI, hemi: ["#93A8E0", "#4A4C66", 0.75], soleil: { dir: [-0.5, 0.75, 0.3], c: "#A8BCF0", i: 0.9, ombre: 0.6 }, appoint: ["#C8D4FF", 0.09], lampes: Lp }; }
    return { ...QUAI, lampes: Lp };
  }
  if (ou === "rame") {
    const out = ["pfiou", "duo", "wagon", "lundi", "front"].includes(s), Lp: Lampe[] = [plaf(0), plaf(-5), plaf(5)], noir = s === "lundi" || s === "front";
    if (out) Lp.push({ p: [0.9, 2.7, 3.3], c: noir ? "#BCD0FF" : "#FFE2BC", i: (noir ? 2.4 : 3.4) + 2.6 * ec * (gare(d, T) === null ? 1 : 0), dd: 5 });
    if (t0) Lp.push(...deLampe(add(t0.c, [g, 0, 0]), s === "matins" ? 1.15 : s === "vitre" ? 0.5 : 1));
    if (s === "wagon") { Lp.length = 0; Lp.push(plaf(0, 10), { p: [0.6, 2.9, 3.4], c: "#FFCB84", i: 5.5, dd: 7 }, { p: [-2.6, 2.6, 3.4], c: "#FFCB84", i: 4, dd: 6 }, { p: [3.4, 2.6, 3.4], c: "#FFCB84", i: 4, dd: 6 }, ...deLampe(add(TAB.pres, [g, 0, 0]))); }
    if (noir) return { ...RAME, hemi: ["#C8D4F4", "#5E6478", s === "front" ? 0.54 : 0.62], soleil: { ...RAME.soleil, c: "#D8E2FF", i: 0.6 }, lampes: [plaf(0, 6.5), plaf(-5, 5), plaf(5, 5), Lp[3], { p: [-1.6, 2.2, 3.2], c: "#8AA4F0", i: 2.0, dd: 5 }], appoint: ["#D0DCFF", 0.08] };
    if (s === "arret" || s === "voix") { const lv = s === "voix" ? k01(T, e.reconnait, e.reconnait + 0.4) : 0; return { ...RAME, hemi: ["#D8DCF4", "#5E6478", 0.42], soleil: { ...RAME.soleil, i: 0.9, ombre: 0.8 }, appoint: ["#D8E0FF", 0.07], lampes: [plaf(0, 6), plaf(3.6, 6), { p: [3.6, 2.4, 4.4], c: "#8AA4E8", i: 3.5, dd: 6 }, { p: [4.4, 2.6, 3.3], c: lv > 0.5 ? "#FFD49A" : "#E0E4FF", i: 2.4 + 1.6 * lv, dd: 4 }, { p: [7.5, 3.0, 5.4], c: "#6A84C8", i: 6, dd: 9 }] }; }
    if (s === "lampe" && horsGrille(T)) return { ...RAME, hemi: ["#C8D0F0", "#6A6070", 0.6], soleil: { ...RAME.soleil, i: 0.45 }, lampes: [...Lp.slice(3).map((l) => ({ ...l, i: l.i * 0.72 })), { p: [-0.5, 2.9, 4.6], c: "#FFD9A0", i: 1.1, dd: 6 }, { p: [2.2, 2.6, 7.6], c: "#7A9AF0", i: 7, dd: 8 }], appoint: ["#FFE8D0", 0.07] }; // miniature 2 : enseigne et mur lisibles
    if (s === "pere" && horsGrille(T)) return { ...RAME, hemi: ["#FFF0E0", "#7A7080", 0.62], soleil: { ...RAME.soleil, i: 0.5 }, lampes: [plaf(0, 3), ...Lp.slice(3), { p: [-0.55, 2.9, -1.2], c: "#FFE6C8", i: 8, dd: 6 }], appoint: ["#FFF0E0", 0.08] }; // miniature 1 : visage de Jade en pleine lumière
    if (s === "noire" || s === "lampe" || s === "pere") return { ...RAME, hemi: ["#E8E4F0", "#6A6878", s === "noire" ? 0.42 : 0.34], soleil: { ...RAME.soleil, i: 0.45 }, lampes: [plaf(0, s === "noire" ? 5 : 3), ...Lp.slice(3), ...(s === "noire" ? [{ p: [-0.3, 2.3, 1.95] as V3, c: "#FFE2C0", i: 1.6, dd: 3 }] : [])], appoint: ["#E8E0F0", 0.06] };
    if (s === "mercredi") return { ...RAME, hemi: ["#F0E8E4", "#7A7480", 0.6 + 0.1 * Math.sin(T * 40) * k01(T, e.secoue, e.secoue + 0.2) * (T < e.stop ? 1 : 0)], lampes: [plaf(0, 7), plaf(-5, 7), plaf(5, 7), { p: [0.9, 2.5, -0.9], c: "#FFE2C4", i: 2.4, dd: 5 }] };
    return { ...RAME, lampes: Lp };
  }
  if (ou === "voie") return { ...QUAI, hemi: ["#7A94D8", "#3E4464", 0.62], envI: 0.2, soleil: { dir: [-0.5, 0.8, 0.3], c: "#8AA8F0", i: 0.8, ombre: 0.6 }, appoint: ["#FFE8CC", 0.08], lampes: [{ p: [2.3, 2.0, 1.6], c: "#FFD9A0", i: 11, dd: 9 }, { p: [0.9, 1.0, 1.6], c: "#FFB860", i: 3 + 6 * e.cle.reduce((a, q) => a + fen(T, q + 0.1, q + 0.13, q + 0.18, q + 0.4), 0), dd: 5 }, { p: [-2.6, 3.1, -5.8], c: "#FFC070", i: 9, dd: 9 }, { p: [2.8, 3.1, -10.8], c: "#FFC070", i: 9, dd: 9 }, { p: [-1.2, 2.9, 2.6], c: "#A8C0FF", i: 2.6, dd: 6 }] };
  if (ou === "appart") {
    const m = s === "leve" ? (T < e.soir ? 1 : 0) : 0.5 + 0.5 * Math.cos(((T - e.c.croise) / 0.9) * 2 * PI) * (T < e.clac ? 1 : 0) - (T < e.clac ? 0 : 0.5), nuit = 1 - m;
    return { ...In, ciel: { ...Nu.ciel, zen: "#0C1230", mil: "#16204A", hor: "#22306A" }, hemi: [m > 0.5 ? "#FFF0DC" : "#A8B8F0", "#7A6A78", mel(0.4, 0.78, m)], envI: 0.22, soleil: { dir: [mel(-0.6, 0.6, m), 0.7, 0.8], c: m > 0.5 ? "#FFE2B0" : "#A8BCFF", i: mel(0.5, 1.9, m), ombre: 0.7 }, appoint: ["#FFF0E0", 0.045], lampes: [{ p: [0.2, 7.0, 0.6], c: "#FFD9A0", i: 3 + 5 * nuit, dd: 7 }, { p: [0.2, 2.7, 0.8], c: s === "leve" && !m ? "#9AB4FF" : "#FFD9A0", i: 3 + 4 * nuit, dd: 7 }, { p: [-1.5, 2.3, -2.95], c: "#FFD9A0", i: 6, dd: 5 }, { p: [-1.5, 6.4, -2.95], c: "#FFD9A0", i: 6, dd: 5 }] };
  }
  if (ou === "cuisine") {
    if (s === "lit") { const h = sqDe(d, T, "papa")!.tete, v = T >= e.visage + 0.02; return { ...Nu, ciel: { ...Nu.ciel, ...NOIR }, hemi: ["#7C94E0", "#3C3E5E", 0.42], envI: 0.16, soleil: { dir: [-0.5, 0.65, v ? -0.6 : 0.4], c: "#A8BEFF", i: 0.7, ombre: 0.7 }, appoint: ["#B8C8FF", 0.05], lampes: v ? [{ p: add(pt(h, [0, 0.2, 0.4]), [-0.55, -0.35, -0.95]), c: "#FFDC9A", i: 2.2, dd: 4 }, { p: [-1.2, 2.6, -1.9], c: "#8AA8FF", i: 5, dd: 7 }, { p: [2.4, 2.8, 2.6], c: "#6A8AF0", i: 4, dd: 6 }] : [{ p: add(pt(h, [0, 0.94, 0.8]), [0.1, 0, -0.35]), c: "#FFE6B4", i: 3.6, dd: 5 }, { p: [-1.2, 2.6, -1.9], c: "#8AA8FF", i: 6, dd: 7 }, { p: [1.15, 2.1, -0.75], c: "#FFE2A8", i: 1.0 * k01(T, e.arret - 0.5, e.arret), dd: 2.6 }] }; }
    return { ...Nu, ciel: { ...Nu.ciel, ...NOIR }, hemi: ["#FFDDB8", "#6A5468", 0.6], envI: 0.24, soleil: { dir: [0.35, 0.8, 0.7], c: "#FFD9A8", i: 0.8, ombre: 0.7 }, appoint: ["#FFE8D0", 0.07], lampes: [{ p: [-1.1, 2.75, -0.95], c: "#FFC880", i: 8, dd: 8 }, { p: [1.6, 3.0, 1.6], c: "#FFD9A8", i: 7, dd: 8 }, { p: [-1.3, 2.2, -2.3], c: "#8AA4F0", i: 1.6, dd: 4 }] };
  }
  if (ou === "roue") return { ...QUAI, hemi: ["#8AA0D8", "#5A4A48", 0.6], envI: 0.3, soleil: { dir: [-0.3, 0.8, 0.7], c: "#C8D8FF", i: 1.2, ombre: 0.6 }, appoint: ["#FFE0C0", 0.06], lampes: [{ p: [-1.9, -0.6, 1.0], c: "#FF9A3A", i: 7, dd: 6 }, { p: [1.8, -0.6, 1.0], c: "#FF9A3A", i: 7, dd: 6 }, { p: [0, 2.4, 2.4], c: "#BCD0FF", i: 5, dd: 7 }] };
  if (ou === "cabine") {
    const j = s === "rails" ? k01(T, e.jour - 0.25, e.jour + 0.35) : 0, b = ((T * 2.2) % 1);
    const J = ECLAIRAGES.jour; return { ...J, ciel: j > 0.02 || s === "rails" ? { ...J.ciel, zen: "#3E8ADA", mil: "#8CC8F2", hor: "#FFE6BE", nuages: 0.4, sol: [0.35, 0.4, -0.8], halo: 0.4 } : { ...Nu.ciel, ...NOIR }, hemi: ["#FFF0DC", "#7A7484", mel(0.5, 0.95, j)], envI: mel(0.16, 0.42, j), soleil: { dir: s === "rails" ? [0.45, 0.7, mel(0.3, -0.8, j)] : [0.3, 0.8, -0.8], c: "#FFE9C0", i: mel(0.7, 2.6, j), ombre: 0.7 }, appoint: ["#FFEAD4", mel(0.07, 0.12, j)],
      lampes: s === "rails" ? [{ p: [0, 3.4, 1.2], c: "#FFE2B8", i: 5, dd: 6 }, { p: [0, 1.9, -1.0], c: "#FFE6C0", i: 2 + 5 * j, dd: 5 }] : [{ p: [0.2, 2.9, -2.6], c: "#FFE2B8", i: 4.5, dd: 6 }, { p: [mel(2.4, -2.4, b), 3.0, -2.8], c: "#FFC880", i: 5 * Math.sin(PI * b), dd: 6 }, { p: [-1.1, 1.7, -1.5], c: "#8AE0F0", i: 0.7, dd: 2.6 }, { p: [0, 3.3, 1.6], c: "#FFE2B8", i: 4, dd: 6 }] };
  }
  // la station qui se réveille
  const u = s === "reveil" ? k01(T, e.reveil, e.reveil + 1.5) : 1, vx = Math.min(12, vague(d, T)), v = s === "reveil" && T > e.reveil && T < e.reveil + 1.7 ? 1 : 0, Lp: Lampe[] = [];
  if (s === "reveil") Lp.push({ p: [Math.max(-14, vx - 1), 4.4, 5.4], c: "#FFE8C0", i: 26 * v, dd: 15 }, { p: [-9, 4.2, 5.2], c: "#FFD9A0", i: 16 * k01(T, e.reveil, e.reveil + 0.3), dd: 13 }, { p: [-1.5, 4.2, 5.4], c: "#FFD9A0", i: 16 * k01(T, e.reveil + 0.4, e.reveil + 0.75), dd: 13 }, { p: [6, 4.2, 5.4], c: "#FFD9A0", i: 16 * k01(T, e.reveil + 0.85, e.reveil + 1.2), dd: 13 }, { p: [0, 3.0, 1.4], c: "#FFEBCB", i: 7, dd: 7 }, { p: [-3.6, 2.6, 2.6], c: "#FFEBCB", i: 7, dd: 8 });
  else if (s === "question") Lp.push({ p: [11.0, 3.5, 8.2], c: "#FFE2B8", i: 9, dd: 8 }, { p: [7.4, 3.9, 5.6], c: "#FFD9A0", i: 12, dd: 10 }, { p: [2.4, 4.0, 5.8], c: "#FFD9A0", i: 13, dd: 11 }, { p: [-1.2, 2.9, 7.7], c: "#FFD9A0", i: 9, dd: 11 });
  else Lp.push({ p: [8.4, 3.4, 5.6], c: "#FFE0B0", i: 12, dd: 10 }, { p: [11.6, 3.2, 5.2], c: "#FFD9A0", i: 9, dd: 9 }, { p: [5, 4.0, 5.6], c: "#FFD9A0", i: 12, dd: 10 }, { p: [10.65, 3.2, 1.0], c: "#FFEBCB", i: 6, dd: 5 });
  return { ...In, ciel: { ...Nu.ciel, ...NOIR }, hemi: [u > 0.5 ? "#FFEFD4" : "#8AA0D8", u > 0.5 ? "#A88A66" : "#3E4058", mel(0.3, 0.86, u)], envI: mel(0.1, 0.34, u), soleil: { dir: [-0.35, 0.9, 0.4], c: "#FFEAC8", i: mel(0.15, 1.5, u), ombre: 0.62 }, appoint: ["#FFF0DC", mel(0.03, 0.09, u)], lampes: Lp };
  void borne;
}

export const DEF: DefMonde<Donnees> = { lieu, fixe: (ou) => fixe(ou), acteurs: gens, mobile, effets: (d, T, cam, ou) => effets(d, T, cam, nu(ou)), lumiere, accroche: ["2 SECONDES", "PAR JOUR"], jaune: [0], yAccroche: 0.13 };
