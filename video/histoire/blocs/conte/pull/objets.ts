/** « Règle n°23 » (pull) — les cadeaux qui rentrent tout seuls : grille-pain boudeur, trottinette vexée, réveil, grosse peluche ; et les petits objets (billet, ticket, colis, réveil de la chambre, téléphone). PUR. */
import { nuance, repere } from "../atelier/decors";
import { bx, cy, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { PI, alea, borne, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { mv } from "./outils";
import { texAppel, texBillet, texColis, texEtiquette, texTicket, texVolet } from "./toile";

const F = false as const;
const oeil = (L: ListeO, M: M4, x: number, y: number, z: number, d: number, reg: V3, paup: number, c: string): void => {
  cy(L, [x, y, z], [d, 0.06, d], "#FFFDF4", "lisse", [PI / 2, 0, 0], M, undefined, F);
  cy(L, [x + reg[0] * d * 0.24, y + reg[1] * d * 0.24, z + 0.03], [d * 0.48, 0.04, d * 0.48], "#17120F", "lisse", [PI / 2, 0, 0], M, undefined, F); bx(L, [x + reg[0] * d * 0.24 - d * 0.08, y + reg[1] * d * 0.24 + d * 0.1, z + 0.055], [d * 0.12, d * 0.12, 0.01], "#FFFFFF", "mat", undefined, M, undefined, F);
  if (paup > 0) bx(L, [x, y + d * (0.52 - 0.26 * paup), z + 0.04], [d * 1.06, d * 0.52 * paup + 0.02, 0.07], c, "lisse", undefined, M, undefined, F);
};
/** Grille-pain qui marche : `s` distance parcourue, `toast` 0..1 (tartine sortie), `boude` 0..1, `gonfle` joues. */
export function grillePain(L: ListeO, p: V3, ry: number, o: { s?: number; v?: number; toast?: number; boude?: number; gonfle?: number; regard?: V3; neige?: number; saut?: number; T?: number; fil?: V3[]; joie?: number } = {}): void {
  const f = ((o.s ?? 0) / 0.3) * PI, k = borne((o.v ?? 0) / 0.5), r = 0.1 * Math.sin(f) * k, c = "#E2483C", g = o.gonfle ?? 0, jo = o.joie ?? 0;
  const M = tr(null, [p[0], p[1] + 0.05 * Math.abs(Math.sin(f)) * k + (o.saut ?? 0), p[2]], [0, ry + 0.08 * Math.cos(f) * k, r], 1, "YXZ");
  for (const [x, z, q] of [[-0.32, 0.16, 0], [0.32, 0.16, PI], [-0.32, -0.16, PI], [0.32, -0.16, 0]]) { const h = Math.max(0, Math.sin(f + q)) * 0.1 * k; bx(L, [x, 0.12 + h, z + 0.1 * Math.cos(f + q) * k], [0.13, 0.26, 0.13], "#2A2E36", "lisse", undefined, M, undefined, F); bx(L, [x, 0.04 + h, z + 0.05 + 0.1 * Math.cos(f + q) * k], [0.2, 0.08, 0.28], "#2A2E36", "lisse", undefined, M, undefined, F); }
  bx(L, [0, 0.62, 0], [1.12 + 0.05 * g, 0.78, 0.66 + 0.06 * g], c, "lisse", undefined, M, undefined, "~grille-pain"); bx(L, [0, 0.27, 0], [1.16, 0.1, 0.7], "#D8DEE6", "metal", undefined, M, undefined, F); bx(L, [0, 1.02, 0], [1.02, 0.08, 0.56], "#D8DEE6", "metal", undefined, M, undefined, F);
  for (const z of [-0.13, 0.13]) bx(L, [0, 1.055, z], [0.82, 0.03, 0.13], "#1A1410", "mat", undefined, M, undefined, F);
  for (const s of [-1, 1]) bx(L, [s * 0.565, 0.62, 0], [0.05, 0.62, 0.5], "#D8DEE6", "metal", undefined, M, undefined, F);
  const t = o.toast ?? 0.35;
  for (const [z, q] of [[0.13, 1], [-0.13, 0.75]]) { const y = 0.92 + 0.46 * t * q; bx(L, [0.02, y, z], [0.64, 0.5, 0.1], "#A8622A", "papier", [0, 0, z * 0.4], M, undefined, F); bx(L, [0.02, y, z + 0.004], [0.54, 0.41, 0.105], "#E9B565", "papier", [0, 0, z * 0.4], M, undefined, F); for (const s of [-1, 1]) sp(L, [s * 0.2 + 0.02, y + 0.23, z], [0.27, 0.16, 0.1], "#A8622A", "papier", undefined, M); }
  // manette sur le côté : un bras croisé qui boude
  bx(L, [0.63, 0.5 + 0.28 * t, 0.08], [0.14, 0.09, 0.26], "#22262E", "lisse", undefined, M, undefined, F); bx(L, [0.6, 0.62, 0.08], [0.03, 0.46, 0.06], "#1A1410", "mat", undefined, M, undefined, F);
  // la mine
  const b = o.boude ?? 0.7, zf = 0.36 + 0.03 * g, re = o.regard ?? [0.6, -0.2, 0];
  for (const s of [-1, 1]) { oeil(L, M, s * 0.21, 0.72, zf, 0.27, re, 0.75 * b * (1 - jo), nuance(c, 0.82)); bx(L, [s * 0.21, 0.92 - 0.05 * b + 0.05 * jo, zf + 0.03], [0.32, 0.065, 0.07], "#22262E", "lisse", [0, 0, s * (0.38 * b - 0.35 * jo)], M, undefined, F); if (g > 0.05 || jo) sp(L, [s * 0.42, 0.5, zf - 0.04], [0.26 + 0.1 * g, 0.22 + 0.1 * g, 0.12 + 0.1 * g], "#F08A7A", "lisse", undefined, M); }
  for (let i = 0; i < 7; i++) { const u = i / 6 - 0.5, y = jo > 0.5 ? 0.42 + 0.34 * u * u * 1.4 : 0.47 - 0.42 * u * u * (0.6 + 0.6 * b); bx(L, [u * 0.3, y, zf + 0.01], [0.07, 0.045, 0.05], "#22262E", "lisse", [0, 0, (jo > 0.5 ? 1 : -1) * u * 0.9], M, undefined, F); }
  // cordon et prise qui traînent dans la neige
  const P = o.fil ?? [0, 1, 2, 3, 4, 5, 6].map((i): V3 => pt(M, [0.14 * Math.sin(i * 1.3 + f * 0.4) * (i > 0 ? 1 : 0), i < 1 ? 0.3 : 0.05, -0.34 - i * 0.24]));
  for (let i = 0; i < P.length - 1; i++) tube(L, P[i], P[i + 1], 0.055, "#22262E", "mat");
  const e = P[P.length - 1]; bx(L, [e[0], e[1] + 0.03, e[2]], [0.15, 0.12, 0.2], "#F1EADB", "lisse", [0, ry, 0], null, undefined, F); for (const s of [-1, 1]) tube(L, [e[0] + s * 0.04, e[1] + 0.03, e[2] - 0.08], [e[0] + s * 0.04, e[1] + 0.03, e[2] - 0.2], 0.03, "#D8B44A", "metal");
  if (o.neige) for (let i = 0; i < 7; i++) sp(L, [-0.5 + 0.165 * i, 1.05 + 0.02 * alea(i), i % 2 ? 0.24 : -0.25], [0.22, 0.1 * o.neige, 0.16], "#F4F8FF", "neige", undefined, M);
}
/** Trottinette qui rentre seule, guidon détourné (vexée). */
export function trottinette(L: ListeO, p: V3, ry: number, s: number, vexe = 0.7, T = 0): void {
  const M = tr(null, p, [0, ry, 0.05 * Math.sin(T * 5)], 1, "YXZ");
  bx(L, [0, 0.24, -0.1], [0.34, 0.09, 1.25], "#2FA8A0", "lisse", undefined, M, undefined, "~trottinette"); bx(L, [0, 0.29, -0.1], [0.26, 0.02, 1.0], "#2A2E36", "mat", undefined, M, undefined, F);
  for (const z of [-0.78, 0.62]) { const R = tr(M, [0, 0.17, z], [s / 0.17, 0, 0]); cy(L, [0, 0, 0], [0.34, 0.1, 0.34], "#2A2E36", "lisse", [0, 0, PI / 2], R, undefined, F); for (let i = 0; i < 3; i++) bx(L, [0.0, 0, 0], [0.11, 0.05, 0.26], "#E9EDF2", "metal", [(i * PI) / 3, 0, 0], R, undefined, F); }
  const G = tr(M, [0, 0.28, 0.6], [-0.16, 0.75 * vexe, 0], 1, "YXZ"); bx(L, [0, 0.72, 0], [0.1, 1.5, 0.1], "#E9EDF2", "metal", undefined, G, undefined, F); bx(L, [0, 1.46, 0], [0.86, 0.09, 0.09], "#2FA8A0", "lisse", undefined, G, undefined, F);
  for (const x of [-1, 1]) { bx(L, [x * 0.45, 1.46, 0], [0.24, 0.13, 0.13], "#EE5E9C", "mat", undefined, G, undefined, F); for (let i = 0; i < 4; i++) tube(L, pt(G, [x * 0.57, 1.46, 0]), pt(G, [x * (0.62 + 0.05 * Math.sin(T * 6 + i)), 1.22, -0.08 + 0.05 * i]), 0.022, ["#FFD24A", "#EE5E9C", "#FFFFFF", "#2FA8A0"][i], "lisse"); }
  for (const x of [-1, 1]) oeil(L, G, x * 0.13, 1.62, 0.05, 0.2, [0.7, 0, 0], 0.8 * vexe, "#2FA8A0"); sp(L, [0.24, 1.55, 0], [0.14, 0.1, 0.14], "#D8B44A", "metal", undefined, G);
  pq(L, [0, 0.9, 0.1], [0.36, 0.22], texEtiquette("5 €"), { M: G, r: [0, 0, 0.3], rug: 0.8 });
}
/** Réveil à cloches qui trottine. */
export function reveilMarche(L: ListeO, p: V3, ry: number, s: number, T: number): void {
  const f = (s / 0.2) * PI, M = tr(null, [p[0], p[1] + 0.04 * Math.abs(Math.sin(f)), p[2]], [0, ry, 0.12 * Math.sin(f)], 1, "YXZ");
  for (const x of [-1, 1]) { bx(L, [x * 0.2, 0.12 + 0.07 * Math.max(0, Math.sin(f + (x > 0 ? 0 : PI))), 0.03], [0.1, 0.26, 0.1], "#D8B44A", "metal", [0, 0, x * 0.25], M, undefined, F); bx(L, [x * 0.24, 0.04 + 0.07 * Math.max(0, Math.sin(f + (x > 0 ? 0 : PI))), 0.08], [0.16, 0.08, 0.24], "#D8B44A", "metal", undefined, M, undefined, F); cy(L, [x * 0.24, 0.98, 0], [0.34, 0.18, 0.34], "#D8B44A", "metal", [0, 0, -x * 0.5], M, undefined, F); }
  cy(L, [0, 0.56, 0], [0.8, 0.36, 0.8], "#E3A51E", "lisse", [PI / 2, 0, 0], M, undefined, F); cy(L, [0, 0.56, 0.18], [0.66, 0.04, 0.66], "#FFFDF4", "lisse", [PI / 2, 0, 0], M, undefined, F); bx(L, [0, 1.06, 0], [0.05, 0.2, 0.05], "#2A2E36", "metal", [0, 0, 0.4 * Math.sin(T * 40)], M, undefined, F);
  for (const x of [-1, 1]) { bx(L, [x * 0.13, 0.66, 0.21], [0.2, 0.04, 0.02], "#22262E", "mat", [0, 0, x * 0.4], M, undefined, F); sp(L, [x * 0.13, 0.55, 0.21], [0.1, 0.11, 0.04], "#22262E", "lisse", undefined, M); } bx(L, [0, 0.41, 0.21], [0.16, 0.03, 0.02], "#22262E", "mat", undefined, M, undefined, F);
}
/** Grosse peluche (ours violet) ; `croise` 0..1 : bras croisés, sourcils froncés ; étiquette de prix à l'oreille. */
export function peluche(L: ListeO, p: V3, ry: number, o: { s?: number; v?: number; croise?: number; regard?: V3; neige?: number; penche?: number; joie?: number } = {}): void {
  const f = ((o.s ?? 0) / 0.42) * PI, k = borne((o.v ?? 0) / 0.6), c = "#8A63C4", c2 = "#E9DCF8", cr = o.croise ?? 0;
  const M = tr(null, [p[0], p[1] + 0.07 * Math.abs(Math.sin(f)) * k, p[2]], [o.penche ?? 0, ry, 0.12 * Math.sin(f) * k], 1, "YXZ");
  const S = (q: V3, s: V3, col = c, r?: V3, R: M4 = M) => sp(L, q, s, col, "laine", r, R);
  S([0, 0.85, 0], [1.15, 1.25, 0.95]); S([0, 0.82, 0.16], [0.82, 0.95, 0.74], c2); bx(L, [0, 0.85, 0], [0.7, 0.9, 0.6], c, "laine", undefined, M, undefined, "~peluche");
  for (const x of [-1, 1]) { const q = Math.sin(f + (x > 0 ? 0 : PI)) * k; S([x * 0.32, 0.27 + 0.08 * Math.max(0, q), 0.12 + 0.12 * q], [0.48, 0.55, 0.56]); S([x * 0.32, 0.2 + 0.08 * Math.max(0, q), 0.36 + 0.12 * q], [0.36, 0.36, 0.2], c2); }
  const H = tr(M, [0, 1.72, 0.05], [0.06, 0, 0]); S([0, 0, 0], [1.05, 0.95, 0.9], c, undefined, H); for (const x of [-1, 1]) { S([x * 0.42, 0.4, 0], [0.38, 0.38, 0.22], c, undefined, H); S([x * 0.42, 0.4, 0.07], [0.24, 0.24, 0.14], c2, undefined, H); }
  S([0, -0.12, 0.36], [0.5, 0.4, 0.36], c2, undefined, H); sp(L, [0, 0.0, 0.55], [0.17, 0.12, 0.1], "#2A1A28", "lisse", undefined, H); const re = o.regard ?? [0, 0, 0], jo = o.joie ?? 0;
  for (const x of [-1, 1]) { sp(L, [x * 0.21 + re[0] * 0.02, 0.14, 0.42], [0.16, 0.17, 0.09], "#17120F", "lisse", undefined, H); sp(L, [x * 0.21 + re[0] * 0.05 - 0.03, 0.18 + re[1] * 0.03, 0.462], [0.05, 0.05, 0.03], "#FFFFFF", "lisse", undefined, H); bx(L, [x * 0.21, 0.29, 0.41], [0.24, 0.05, 0.06], "#4A2E78", "laine", [0, 0, x * mel(0.42, -0.3, jo)], H, undefined, F); }
  for (let i = 0; i < 5; i++) { const u = i / 4 - 0.5; bx(L, [u * 0.22, (jo > 0.5 ? -0.2 + 0.4 * u * u : -0.16 - 0.4 * u * u), 0.54 - 0.12 * Math.abs(u)], [0.055, 0.03, 0.03], "#4A2E78", "mat", undefined, H, undefined, F); }
  const bras = (x: 1 | -1): V3[] => { const pend: V3[] = [[x * 0.5, 1.2, 0.05], [x * 0.74, 0.92, 0.12 + 0.2 * Math.sin(f + (x > 0 ? PI : 0)) * k], [x * 0.74, 0.62, 0.2 + 0.3 * Math.sin(f + (x > 0 ? PI : 0)) * k]], q: V3[] = [[x * 0.5, 1.2, 0.1], [x * 0.62, 0.98, 0.46], [-x * 0.16, 0.95 + x * 0.08, 0.66]]; return pend.map((a, i) => mv(a, q[i], cr)); };
  for (const x of [-1, 1] as const) { const b = bras(x); for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) S(mv(b[i], b[i + 1], j / 3.2), [0.34, 0.34, 0.34], j === 3 && i === 1 ? c2 : c); }
  tube(L, pt(H, [0.5, 0.46, 0.1]), pt(H, [0.6, 0.2, 0.24]), 0.02, "#FFFFFF", "mat"); bx(L, [0.62, 0.04, 0.27], [0.46, 0.3, 0.02], "#FFE14A", "papier", [0, 0.25, -0.12], H, undefined, F); pq(L, [0.625, 0.04, 0.284], [0.46, 0.3], texEtiquette("5 €"), { M: H, r: [0, 0.25, -0.12], rug: 0.8 });
  if (o.neige) { for (let i = 0; i < 6; i++) S([-0.3 + 0.12 * i, 0.45 + 0.02 * alea(i), (alea(i * 3) - 0.5) * 0.4], [0.26, 0.1, 0.26], "#F4F8FF", undefined, H); for (const x of [-1, 1]) S([x * 0.45, 1.36, 0], [0.3, 0.1, 0.3], "#F4F8FF"); }
}
/** Billet de cinq euros (repère : centre du billet, face +z). */
export function billet(L: ListeO, M: M4, pli = 0.2, e = 1): void {
  for (const s of [-1, 1]) { const A = tr(M, [0, 0, 0], [0, s * pli, 0]); bx(L, [s * 0.15 * e, 0, 0], [0.3 * e, 0.3 * e, 0.008], "#C4D2C6", "papier", undefined, A, undefined, F); }
  pq(L, [0, 0, 0.01 + 0.15 * e * Math.sin(Math.abs(pli)) * 0.35], [0.6 * e, 0.3 * e], texBillet(), { M, rug: 0.8 }); pq(L, [0, 0, -0.012 - 0.15 * e * Math.sin(Math.abs(pli)) * 0.1], [0.6 * e, 0.3 * e], texBillet(), { M, r: [0, PI, 0], rug: 0.8 });
}
export function ticket(L: ListeO, M: M4, e = 1): void { bx(L, [0, 0, -0.006], [0.52 * e, 0.32 * e, 0.01], "#F0E2B8", "papier", undefined, M, undefined, F); pq(L, [0, 0, 0.004], [0.52 * e, 0.32 * e], texTicket(), { M, rug: 0.75 }); }
/** Carton d'envoi : `ferme` 0..1 (rabats), `scotch` 0..1. */
export function colis(L: ListeO, M: M4, s: V3, ferme = 1, scotch = 1, nom: string | false = "colis"): void {
  const c = "#C09058", e = 0.03;
  if (ferme >= 1) bx(L, [0, s[1] / 2, 0], s, c, "papier", undefined, M, undefined, nom);
  else { for (const x of [-1, 1]) bx(L, [x * (s[0] / 2 - e / 2), s[1] / 2, 0], [e, s[1], s[2]], c, "papier", undefined, M, undefined, nom); for (const z of [-1, 1]) bx(L, [0, s[1] / 2, z * (s[2] / 2 - e / 2)], [s[0], s[1], e], c, "papier", undefined, M, undefined, nom); bx(L, [0, 0.02, 0], [s[0], 0.04, s[2]], c, "papier", undefined, M, undefined, F); bx(L, [0, s[1] * 0.35, 0], [s[0] - 0.08, 0.02, s[2] - 0.08], "#3A2616", "papier", undefined, M, undefined, F); }
  for (const x of [-1, 1]) { const A = tr(M, [x * s[0] / 2, s[1], 0], [0, 0, -x * mel(2.4, 0, ferme) + 0.0]); bx(L, [-x * s[0] / 4, 0.012, 0], [s[0] / 2, 0.025, s[2]], nuance(c, 1.08), "papier", undefined, A, undefined, F); }
  if (scotch > 0.01) { bx(L, [0, s[1] + 0.03, s[2] * (0.5 - 0.5 * scotch)], [0.15, 0.012, s[2] * scotch], "#EAD9A8", "lisse", undefined, M, undefined, F); bx(L, [0, s[1] - 0.09, s[2] / 2 + 0.006], [0.15, 0.2, 0.012], "#EAD9A8", "lisse", undefined, M, undefined, F); }
  pq(L, [s[0] * 0.16, s[1] * 0.42, s[2] / 2 + 0.012], [s[0] * 0.52, s[0] * 0.32], texColis(), { M, rug: 0.8 });
}
/** Réveil à volets de la chambre ; `k` 0 → 1 : 19:59 bascule sur 20:00. */
export function reveil(L: ListeO, p: V3, ry: number, k: number, T: number): void {
  const M = repere(p, ry), b = k > 0.5 ? 0.02 * Math.sin(T * 60) * Math.exp(-(k - 0.5) * 4) : 0;
  bx(L, [b, 0.34, 0], [1.2, 0.62, 0.42], "#E3A51E", "lisse", undefined, M, undefined, F); bx(L, [b, 0.34, 0.2], [1.06, 0.48, 0.05], "#101216", "lisse", undefined, M, undefined, F); for (const x of [-0.42, 0.42]) bx(L, [x + b, 0.03, 0], [0.16, 0.07, 0.34], "#8A5E1E", "bois", undefined, M, undefined, F); bx(L, [b, 0.67, 0], [0.4, 0.06, 0.16], "#C8402E", "lisse", undefined, M, undefined, F);
  const vol = (x: number, avant: string, apres: string) => { pq(L, [x + b, 0.34, 0.232], [0.46, 0.44], texVolet(k > 0.5 ? apres : avant), { M, rug: 0.5 }); if (k > 0 && k < 1) { const a = k * PI; bx(L, [x + b, 0.34 + 0.11 * Math.cos(a), 0.24 + 0.11 * Math.sin(a)], [0.46, 0.22, 0.012], "#2A2E38", "lisse", [-a, 0, 0], M, undefined, F); } };
  vol(-0.255, "19", "20"); vol(0.255, "59", "00"); for (const y of [0.27, 0.41]) bx(L, [b, y, 0.235], [0.035, 0.05, 0.02], "#FFF3D8", "lum", undefined, M, 1.1, F);
}
/** Téléphone : cadre ouvert ; derrière, une mini-cabine où se tient le vrai papa (à l'échelle). Repère : centre de l'écran, face +z. */
export const TEL_L = 0.5, TEL_H = 0.92;
export function telephone(L: ListeO, M: M4, T: number): void {
  const l = TEL_L, h = TEL_H, e = 0.045, B = (p: V3, s: V3, c: string, k: Parameters<typeof bx>[4] = "lisse", r?: V3, lum?: number) => bx(L, p, s, c, k, r, M, lum, F);
  for (const x of [-1, 1]) B([x * (l / 2 + e / 2), 0, 0], [e, h + 2 * e, 0.06], "#15171D"); for (const y of [-1, 1]) B([0, y * (h / 2 + e / 2), 0], [l + 2 * e, e, 0.06], "#15171D"); B([0, h / 2 + e * 0.5, 0.032], [0.09, 0.012, 0.01], "#3A3F4A");
  // coque noire, mini-cabine
  for (const x of [-1, 1]) B([x * (l / 2 + 0.078), 0, -0.21], [0.012, h + 0.22, 0.44], "#15171D"); for (const y of [-1, 1]) B([0, y * (h / 2 + 0.105), -0.21], [l + 0.17, 0.012, 0.44], "#15171D");
  B([0, 0, -0.4], [l + 0.3, h + 0.2, 0.02], "#B9C9BF", "tole"); B([0, -0.3, -0.385], [l + 0.3, 0.42, 0.02], "#A8683A", "bois"); for (const x of [-1, 1]) B([x * (l / 2 + 0.06), 0, -0.2], [0.02, h + 0.2, 0.4], "#A9BBB0", "tole"); B([0, h / 2 + 0.06, -0.2], [l + 0.12, 0.02, 0.4], "#8E9C94", "tole"); B([0, -h / 2 - 0.05, -0.2], [l + 0.12, 0.02, 0.4], "#6A4426", "bois");
  const q: V3 = [-0.155, 0.27, -0.385]; cy(L, q, [0.2, 0.02, 0.2], "#4A78B8", "lum", [PI / 2, 0, 0], M, 0.9, F); bx(L, [q[0], q[1] - 0.045 + 0.02 * Math.sin(T * 1.6), q[2] + 0.012], [0.15, 0.07, 0.01], "#1E4A7E", "lum", [0, 0, 0.12 * Math.sin(T * 1.1)], M, 0.9, F);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI; bx(L, [q[0] + Math.cos(a) * 0.115, q[1] + Math.sin(a) * 0.115, q[2] + 0.015], [0.05, 0.04, 0.025], "#D8A840", "metal", [0, 0, a], M, undefined, F); }
  sp(L, [0.17, 0.33 + 0.004 * Math.sin(T * 2), -0.3], [0.06, 0.08, 0.06], "#FFD08A", "lum", undefined, M, 1.6);
  pq(L, [0, 0, 0.012], [l, h], texAppel(), { M, alpha: true, brut: 1 });
}
