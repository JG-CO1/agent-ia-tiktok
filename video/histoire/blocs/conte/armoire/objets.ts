/** « Dans ma ville, quand ta mère cherche… » (humour-maman-trouve) — les objets qui jouent : piles de vêtements pliés, LE pull, corde, casque, tente, coffre, télescope, cabas, chat, pigeons. PUR. */
import { PI, alea, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { bx, cable, cy, nuance, pq, sp, tube, type Fam, type ListeO } from "./outils";
import { texBois, texCarte, texEcossais, texMotif, texNumero, texTente, type Motif } from "./toile";

const N = false as const;
export const OR = "#F6BE2E", BLEU = "#1698D6", ECLAIR = "#FFD93A", ROUGE = "#D8232F", TENTE = "#FF7A1E";
/** Les couleurs du linge : les MÊMES dans le canyon et dans la petite armoire. */
export const TISSUS = ["#E8483A", "#F2A52E", "#F6E2B8", "#3E8E6A", "#2E5EA8", "#8A4AB0", "#F27FA0", "#5AB8C8", "#D8D0C4", "#7A2E48", "#F2C84A", "#3A4668"];
/** Repère posé en `p`, +z tourné vers `q`. */
export const vers = (p: V3, q: V3, e = 1, roul = 0): M4 => { const x = q[0] - p[0], y = q[1] - p[1], z = q[2] - p[2]; return tr(null, p, [-Math.atan2(y, Math.hypot(x, z)), Math.atan2(x, z), roul], e, "YXZ"); };

// ------------------------------------------------------------------ Le linge
/** Pile de vêtements PLIÉS de `y0` à `y1` : deux plis ronds à l'avant de chaque vêtement, bords-côtes, étiquette, un col qui dépasse. `h` = épaisseur d'un vêtement. */
export function pile(L: ListeO, M: M4, l: number, p: number, y0: number, y1: number, g: number, h = 0.46, detail = true): void {
  let y = y0;
  for (let i = 0; y < y1 && i < 170; i++) {
    const a = alea(g + i * 7.3), e = h * (0.78 + 0.5 * alea(g + i * 3.1)), c = TISSUS[Math.floor(alea(g + i * 5.7) * TISSUS.length) % TISSUS.length], k: Fam = a < 0.34 ? "laine" : "tissu", dx = l * 0.05 * (alea(g + i * 2.3) - 0.5), dz = p * 0.1 * (alea(g + i * 4.9) - 0.5), w = l * (0.93 + 0.07 * alea(g + i * 1.7));
    bx(L, [dx, y + e / 2, dz - e * 0.14], [w - e * 0.5, e * 0.93, p - e * 0.4], nuance(c, 0.86), k, undefined, M, undefined, N);
    if (detail) {
      for (const s of [0.26, 0.74]) cy(L, [dx, y + e * s, dz + p / 2 - e * 0.26], [e * 0.52, w, e * 0.52], s < 0.5 ? nuance(c, 0.92) : c, k, [0, 0, PI / 2], M, undefined, N);
      if (a > 0.8) bx(L, [dx + l * 0.3 * (alea(g + i * 9) - 0.5), y + e * 0.36, dz + p / 2 + e * 0.02], [e * 0.62, e * 0.46, 0.03 * (h / 0.46)], "#FFFDF4", "tissu", undefined, M, undefined, N);
      else if (a > 0.62) for (const q of [-1, 1]) bx(L, [dx + q * w * 0.38, y + e * 0.5, dz + p / 2 - e * 0.05], [e * 0.34, e * 0.96, e * 0.24], nuance(c, 1.25), k, undefined, M, undefined, N);
    } else bx(L, [dx, y + e * 0.5, dz + p / 2 - e * 0.2], [w * 0.99, e * 0.12, e * 0.5], nuance(c, 0.6), k, undefined, M, undefined, N);
    y += e;
  }
}
/** Un t-shirt entier, pendu bien à plat (col en haut, face vers +z) : on reconnaît le vêtement au premier regard. */
export function tee(L: ListeO, M: M4, c: string, motif?: Motif, c2 = "#FFFFFF", bal = 0): void {
  const R = tr(M, [0, 0, 0], [bal, 0, 0]); bx(L, [0, -0.95, 0], [1.42, 1.86, 0.17], c, "tissu", undefined, R, undefined, N); bx(L, [0, -1.82, 0.004], [1.44, 0.13, 0.185], nuance(c, 0.84), "tissu", undefined, R, undefined, N);
  for (const s of [-1, 1]) { bx(L, [s * 0.86, -0.34, 0], [0.62, 0.62, 0.165], nuance(c, 0.95), "tissu", [0, 0, s * 0.55], R, undefined, N); bx(L, [s * 1.0, -0.56, 0], [0.62, 0.14, 0.18], c2, "tissu", [0, 0, s * 0.55], R, undefined, N); }
  cy(L, [0, -0.06, 0.01], [0.74, 0.2, 0.62], c2, "tissu", [PI / 2, 0, 0], R, undefined, N); cy(L, [0, -0.04, 0.02], [0.52, 0.21, 0.42], nuance(c, 0.42), "tissu", [PI / 2, 0, 0], R, undefined, N);
  if (motif) pq(L, [0, -0.98, 0.095], [0.92, 0.92], texMotif(motif, motif === "eclair" ? ECLAIR : c2, "#FFFFFF"), { M: R, alpha: true, rug: 0.9 });
}
/** Un pull (pendu ou qui tombe) : corps en maille, col roulé court, manches, poignets, bas côtelé. `bras` 0 = le long du corps, 1 = grands ouverts. */
export function pull(L: ListeO, M: M4, c: string, c2: string, o: { motif?: Motif; bras?: number; cintre?: boolean; vol?: number; creux?: boolean } = {}): void {
  const B = (p: V3, s: V3, q: string, R: M4 = M, r?: V3) => bx(L, p, s, q, "laine", r, R, undefined, N), a = 0.24 + 1.3 * (o.bras ?? 0);
  B([0, -0.72, 0], [1.24, 1.42, 0.4], c); B([0, -1.42, 0], [1.28, 0.24, 0.43], c2); for (const s of [-1, 1]) B([s * 0.4, -0.1, 0], [0.56, 0.24, 0.39], c, M, [0, 0, -s * 0.26]);
  if (o.creux !== true) { B([0, 0.06, 0], [0.5, 0.22, 0.42], c2); cy(L, [0, 0.172, 0], [0.34, 0.012, 0.28], nuance(c, 0.35), "laine", undefined, M, undefined, N); }
  for (const s of [-1, 1]) { const R = tr(M, [s * 0.62, -0.2, 0], [(o.vol ?? 0) * 0.5, 0, s * a]); B([0, -0.36, 0], [0.4, 0.82, 0.36], nuance(c, 0.94), R); const Q = tr(R, [0, -0.74, 0], [(o.vol ?? 0) * 0.8, 0, -s * 0.1 + (o.vol ?? 0) * s * 0.5]); B([0, -0.26, 0], [0.36, 0.6, 0.33], nuance(c, 0.94), Q); B([0, -0.6, 0], [0.39, 0.18, 0.36], c2, Q); }
  if (o.motif) pq(L, [0, -0.7, 0.212], [0.86, 0.86], texMotif(o.motif, ECLAIR, "#FFFFFF"), { M, alpha: true, rug: 0.9 });
  if (o.cintre) cintre(L, tr(M, [0, 0.12, 0]), 1);
}
/** Cintre de bois : crochet, deux bras. Origine = le milieu de la barre. */
export function cintre(L: ListeO, M: M4, e = 1, c = "#C8843E"): void { for (const s of [-1, 1]) bx(L, [s * 0.27 * e, -0.03 * e, 0], [0.6 * e, 0.09 * e, 0.09 * e], c, "bois", [0, 0, -s * 0.24], M, undefined, N); cy(L, [0, 0.2 * e, 0], [0.045 * e, 0.3 * e, 0.045 * e], "#C8CCD4", "metal", undefined, M, undefined, N); for (let i = 0; i < 6; i++) { const q = -0.4 + i * 0.72; bx(L, [0.1 * e * Math.cos(q), (0.44 + 0.1 * Math.sin(q)) * e, 0], [0.09 * e, 0.045 * e, 0.045 * e], "#C8CCD4", "metal", [0, 0, q + PI / 2], M, undefined, N); } }
/** Le pull introuvable. */
export const lePull = (L: ListeO, M: M4): void => pull(L, M, BLEU, "#0E5E92", { motif: "eclair", cintre: true });
/** Une chaussette : tige, pied, bord-côte, talon. Origine = le haut de la tige, elle pend vers −y. */
export function chaussette(L: ListeO, M: M4, c: string, c2: string): void { bx(L, [0, -0.3, 0], [0.26, 0.6, 0.24], c, "laine", undefined, M, undefined, N); bx(L, [0, -0.06, 0], [0.29, 0.14, 0.27], c2, "laine", undefined, M, undefined, N); bx(L, [0, -0.62, 0.14], [0.265, 0.24, 0.5], c, "laine", undefined, M, undefined, N); bx(L, [0, -0.62, 0.36], [0.275, 0.25, 0.14], c2, "laine", undefined, M, undefined, N); for (const y of [-0.24, -0.4]) bx(L, [0, y, 0], [0.27, 0.07, 0.25], c2, "laine", undefined, M, undefined, N); }
/** Liane : une ceinture de cuir, trous, boucle dorée au bout. */
export function ceinture(L: ListeO, p: V3, l: number, T: number, g: number, c = "#8A4A22", e = 1): void {
  const n = Math.max(3, Math.round(l / (0.62 * e))), P: V3[] = []; for (let i = 0; i <= n; i++) { const u = i / n; P.push([p[0] + 0.32 * e * u * u * Math.sin(T * 1.5 + g) + 0.12 * e * Math.sin(u * 7 + g), p[1] - l * u, p[2] + 0.2 * e * u * Math.sin(T * 1.1 + g * 2)]); }
  for (let i = 0; i < n; i++) { const a = P[i], b = P[i + 1], m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], R = tr(null, m, [0, 0.4 * Math.sin(g + i * 0.3), Math.atan2(b[0] - a[0], a[1] - b[1])]); bx(L, [0, 0, 0], [0.3 * e, Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.04, 0.075 * e], i % 2 ? c : nuance(c, 1.08), "cuir", undefined, R, undefined, N); if (i > n - 5) sp(L, [0, 0, 0.04 * e], [0.07 * e, 0.07 * e, 0.02], "#20140C", "mat", undefined, R); }
  const F = tr(null, P[n], [0, 0.4 * Math.sin(g + n * 0.3), 0]); for (const s of [-1, 1]) { bx(L, [s * 0.21 * e, -0.16 * e, 0], [0.08 * e, 0.42 * e, 0.09 * e], OR, "metal", undefined, F, undefined, N); bx(L, [0, (-0.16 + s * 0.19) * e, 0], [0.48 * e, 0.08 * e, 0.09 * e], OR, "metal", undefined, F, undefined, N); } bx(L, [0, -0.16 * e, 0.03], [0.06 * e, 0.36 * e, 0.06 * e], "#FFE08A", "metal", undefined, F, undefined, N);
}
/** Corde d'escalade à deux couleurs, fixe dans le monde : on la voit FILER quand il descend. */
export function corde(L: ListeO, x: number, z: number, y0: number, y1: number, fin = 0): void { const h = 0.42; for (let i = Math.floor(y0 / h); i * h < y1; i++) { const a = Math.max(y0, i * h), b = Math.min(y1, i * h + h); if (b - a < 0.01) continue; const q = fin * Math.sin(i * 0.5) * 0.06; tube(L, [x + q, a, z], [x + fin * Math.sin((i + 1) * 0.5) * 0.06, b, z], 0.11, i % 2 ? "#FF6A2A" : "#FFF3D8", "tissu"); } }
/** Casque d'escalade à lampe (repère de la tête) ; `on` = lampe. */
export function casque(L: ListeO, H: M4, on = 1): void {
  const J = "#FFC81E"; sp(L, [0, 0.8, -0.03], [1.08, 0.78, 1.12], J, "lisse", undefined, H); bx(L, [0, 0.76, 0.0], [1.0, 0.1, 1.06], nuance(J, 0.82), "lisse", undefined, H, undefined, N); for (const x of [-0.2, 0, 0.2]) bx(L, [x, 1.155, -0.05], [0.07, 0.06, 0.6], nuance(J, 0.78), "lisse", undefined, H, undefined, N);
  bx(L, [0, 0.9, 0.5], [0.34, 0.26, 0.16], "#2A2E38", "lisse", undefined, H, undefined, N); cy(L, [0, 0.9, 0.595], [0.23, 0.05, 0.23], on > 0.1 ? "#FFF6D0" : "#8A8E98", on > 0.1 ? "lum" : "lisse", [PI / 2, 0, 0], H, 1.1 + 1.1 * on, N); for (const s of [-1, 1]) { bx(L, [s * 0.44, 0.3, 0.1], [0.05, 0.86, 0.09], "#2A2E38", "tissu", [0.22, 0, 0], H, undefined, N); }
}
/** Baudrier : ceinture, cuissardes, mousqueton, anneaux de corde. */
export function baudrier(L: ListeO, sq: { torse: M4; bassin: M4; jambeG: M4; jambeD: M4 }): void { const C = "#D8263C"; bx(L, [0, 0.08, 0], [1.0, 0.15, 0.6], C, "tissu", undefined, sq.torse, undefined, N); for (const j of [sq.jambeG, sq.jambeD]) bx(L, [0, -0.16, 0], [0.47, 0.13, 0.49], C, "tissu", undefined, j, undefined, N); cy(L, [0, 0.06, 0.34], [0.2, 0.06, 0.28], "#D8DCE4", "metal", [PI / 2, 0, 0], sq.torse, undefined, N); for (const s of [-1, 1]) bx(L, [s * 0.24, 0.52, 0], [0.1, 0.94, 0.56], C, "tissu", [0, 0, s * 0.12], sq.torse, undefined, N); }
/** Anneau de corde lovée sur l'épaule (repère du torse). */
export function lovee(L: ListeO, T: M4): void { for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; bx(L, [0.0 + 0.58 * Math.cos(a), 0.52 + 0.5 * Math.sin(a), 0.32 * Math.sign(1)], [0.13, 0.33, 0.12], i % 2 ? "#FF6A2A" : "#FFF3D8", "tissu", [0, 0, a], T, undefined, N); } }
/** Petite tente canadienne (largeur 1,7, hauteur 1,45, profondeur 1,9), entrée vers +z. */
export function tente(L: ListeO, M: M4, c = TENTE, nom: string | false = N): void {
  const b = Math.atan2(0.85, 1.45), l = Math.hypot(0.85, 1.45); for (const s of [-1, 1]) { bx(L, [s * 0.425, 0.725, 0], [0.07, l + 0.06, 1.9], s > 0 ? c : nuance(c, 0.88), "tissu", [0, 0, s * b], M, undefined, nom); bx(L, [s * 0.44, 0.71, 0.92], [0.09, l + 0.06, 0.1], "#FFFFFF", "tissu", [0, 0, s * b], M, undefined, N); tube(L, pt(M, [s * 0.7, 0.2, 0.95]), pt(M, [s * 1.12, 0.03, 1.3]), 0.03, "#FFF3D8"); bx(L, [s * 1.12, 0.06, 1.3], [0.06, 0.16, 0.06], "#C8CCD4", "metal", [0, 0, -s * 0.4], M, undefined, N); }
  pq(L, [0, 0.72, 0.9], [1.72, 1.46], texTente(nuance(c, 0.94), nuance(c, 1.2)), { M, alpha: true }); bx(L, [0, 0.03, 0], [1.7, 0.06, 1.9], nuance(c, 0.6), "tissu", undefined, M, undefined, N); cy(L, [0, 1.66, 0.95], [0.05, 0.5, 0.05], "#C8CCD4", "metal", undefined, M, undefined, N); bx(L, [0.2, 1.78, 0.95], [0.38, 0.24, 0.05], ECLAIR, "tissu", [0, 0, -0.06], M, undefined, N);
}
/** Feu de camp : des cintres en faisceau (les flammes sont dans les effets). */
export function feuCintres(L: ListeO, p: V3): void { for (let i = 0; i < 6; i++) { const M = tr(null, [p[0], p[1] + 0.34, p[2]], [0, (i * PI) / 3, 0]); bx(L, [0, 0, 0.24], [0.09, 0.9, 0.09], i % 2 ? "#C8843E" : "#A8682E", "bois", [-0.62, 0, 0], M, undefined, N); bx(L, [0, 0.4, -0.02], [0.05, 0.16, 0.05], "#C8CCD4", "metal", [-0.6, 0, 0], M, undefined, N); } for (let i = 0; i < 8; i++) sp(L, [p[0] + 0.62 * Math.cos(i * 0.785), p[1] + 0.09, p[2] + 0.62 * Math.sin(i * 0.785)], [0.24, 0.2, 0.24], TISSUS[(i * 5) % 12], "lisse"); }

// ------------------------------------------------------------------ Les gens
/** Des lunettes rouges (repère : le milieu du pont, branches vers −z). */
export function lunettes(L: ListeO, M: M4): void { const C = "#E8283C"; for (const s of [-1, 1]) { for (const [x, y, a, b] of [[0, 0.13, 0.34, 0.06], [0, -0.13, 0.34, 0.06], [-0.15, 0, 0.06, 0.3], [0.15, 0, 0.06, 0.3]]) bx(L, [s * 0.21 + x, y, 0], [a, b, 0.07], C, "lisse", undefined, M, undefined, N); bx(L, [s * 0.21, 0, 0], [0.26, 0.22, 0.02], "#D8F0FA", "verre", undefined, M, undefined, N); bx(L, [s * 0.4, 0.05, -0.3], [0.05, 0.06, 0.62], C, "lisse", undefined, M, undefined, N); } bx(L, [0, 0.03, 0], [0.12, 0.06, 0.07], C, "lisse", undefined, M, undefined, N); }
/** Le torchon à carreaux jeté sur l'épaule gauche (repère du torse). */
export function torchon(L: ListeO, T: M4, jet = 1): void { const c = "#FFFFFF"; for (const z of [-1, 1]) { const h = z > 0 ? 0.62 : 0.5; bx(L, [0.34, 1.02 - h / 2, z * 0.31], [0.34, h, 0.06], c, "tissu", [z * 0.03 * jet, 0, 0], T, undefined, N); for (const y of [0.12, 0.24, h - 0.08]) bx(L, [0.34, 1.02 - y, z * 0.318], [0.35, 0.05, 0.062], "#2E7AC8", "tissu", [z * 0.03, 0, 0], T, undefined, N); } bx(L, [0.34, 1.03, 0], [0.34, 0.07, 0.68], c, "tissu", undefined, T, undefined, N); }
/** Pois blancs de la robe (repères du torse et du bassin). */
export function pois(L: ListeO, T: M4, B: M4, jupe = true): void { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = -0.36 + i * 0.24 + (j % 2) * 0.1 - 0.02, y = 0.24 + j * 0.2; if (Math.abs(x) > 0.42) continue; for (const z of [-1, 1]) cy(L, [x, y, z * 0.263], [0.1, 0.012, 0.1], "#FFFFFF", "tissu", [PI / 2, 0, 0], T, undefined, N); } if (jupe) for (let i = 0; i < 5; i++) for (const z of [-1, 1]) { cy(L, [-0.42 + i * 0.21, -0.38 + 0.05 * (i % 2), z * 0.363], [0.1, 0.012, 0.1], "#FFFFFF", "tissu", [PI / 2, 0, 0], B, undefined, N); if (i < 4) cy(L, [-0.32 + i * 0.21, -0.17, z * 0.303], [0.1, 0.012, 0.1], "#FFFFFF", "tissu", [PI / 2, 0, 0], B, undefined, N); } }
/** Barbe jusqu'aux genoux (repère de la tête) : boucles étagées. */
export function barbe(L: ListeO, H: M4, T: number, c = "#D8D4CC"): void { bx(L, [0, 0.03, 0.4], [0.66, 0.2, 0.2], c, "laine", undefined, H, undefined, N); for (const s of [-1, 1]) bx(L, [s * 0.36, 0.2, 0.3], [0.12, 0.42, 0.26], nuance(c, 0.92), "laine", undefined, H, undefined, N); let M = tr(H, [0, -0.02, 0.44], [0.06 + 0.03 * Math.sin(T * 1.4), 0, 0]); for (let i = 0; i < 5; i++) { const w = 0.62 - i * 0.085; bx(L, [0, -0.17, 0], [w, 0.36, 0.2 - 0.015 * i], i % 2 ? nuance(c, 0.93) : c, "laine", [0, 0, 0.05 * (i % 2 ? 1 : -1)], M, undefined, N); M = tr(M, [0, -0.3, 0], [0.02 + 0.035 * Math.sin(T * 1.4 - i * 0.6), 0, 0.02 * Math.sin(T * 1.1 + i)]); } }
/** Tricorne noir à galon doré, plume rouge (repère de la tête) : le pirate et sa mère ont le même. */
export function tricorne(L: ListeO, H: M4): void { const c = "#2A2436"; bx(L, [0, 0.88, 0], [1.02, 0.1, 1.0], c, "cuir", undefined, H, undefined, N); bx(L, [0, 1.06, 0], [0.78, 0.34, 0.74], c, "cuir", undefined, H, undefined, N); for (const [x, z, r] of [[-0.42, 0.24, -0.6], [0.42, 0.24, 0.6], [0, -0.5, PI]]) { const M = tr(H, [x as number, 1.04, z as number], [0, r as number, 0]); bx(L, [0, 0, 0.16], [0.9, 0.36, 0.09], c, "cuir", [-0.2, 0, 0], M, undefined, N); bx(L, [0, 0.18, 0.125], [0.92, 0.06, 0.11], OR, "metal", [-0.2, 0, 0], M, undefined, N); } sp(L, [0, 1.06, 0.62], [0.17, 0.17, 0.06], "#FFFFFF", "mat", undefined, H); for (let i = 0; i < 4; i++) bx(L, [-0.5 - 0.09 * i, 1.26 + 0.12 * i, -0.12 - 0.06 * i], [0.12, 0.22, 0.05], i % 2 ? "#FF5A4A" : "#D8232F", "tissu", [0, 0, 0.6], H, undefined, N); }
/** Main qui montre, index tendu vers +z local (repère de la main). */
export function indexPointe(L: ListeO, M: M4, peau: string): void {
  bx(L, [0, 0, 0], [0.33, 0.37, 0.34], peau, "peau", undefined, M, undefined, N); bx(L, [0, 0.125, 0.31], [0.115, 0.11, 0.38], peau, "peau", undefined, M, undefined, N);
  for (let i = 0; i < 3; i++) bx(L, [0, 0.015 - i * 0.088, 0.185], [0.35, 0.074, 0.13], peau, "peau", undefined, M, undefined, N);
  bx(L, [0.17, 0.09, 0.08], [0.08, 0.1, 0.24], peau, "peau", [0.35, 0, 0], M, undefined, N);
}
/** Cape rouge qui prend le vent (repère du torse) ; `v` 0 = pend, 1 = claque à l'horizontale. */
export function cape(L: ListeO, T: M4, t: number, v: number): void {
  const c = ROUGE; bx(L, [0, 0.98, 0.0], [0.86, 0.13, 0.62], c, "tissu", undefined, T, undefined, N); sp(L, [0, 0.94, 0.33], [0.16, 0.16, 0.1], OR, "metal", undefined, T);
  for (let j = 0; j < 4; j++) { let M = tr(T, [-0.39 + j * 0.26, 0.96, -0.3], [0.12 + 0.72 * v, 0, (j - 1.5) * 0.07 * (0.4 + v) - 1.0 * v]); for (let i = 0; i < 6; i++) { bx(L, [0, -0.17, 0], [0.285 + 0.02 * i * v, 0.38, 0.075], (i + j) % 2 ? nuance(c, 0.9) : c, "tissu", undefined, M, undefined, N); M = tr(M, [0, -0.34, 0], [(0.1 + 0.3 * v) * Math.sin(t * 5.2 - i * 0.85 + j * 0.35) - 0.03 * v, 0, 0.05 * v * Math.sin(t * 3.7 + j)]); } }
}
/** Tricot en cours : deux aiguilles, un petit rectangle rayé, une pelote. `M` = entre les deux mains. */
export function tricot(L: ListeO, M: M4, T: number): void { for (const s of [-1, 1]) { bx(L, [s * 0.17, 0.05, 0], [0.05, 0.72, 0.05], "#E8C88A", "bois", [0.2, 0, s * (1.05 + 0.12 * Math.sin(T * 9 + s))], M, undefined, N); } for (let i = 0; i < 4; i++) bx(L, [0, -0.09 - i * 0.12, 0.03], [0.42, 0.125, 0.09], i % 2 ? "#F2C84A" : "#8A4AB0", "laine", undefined, M, undefined, N); }

// ------------------------------------------------------------------ Bêtes
/** Chat roux assis, tourné vers +z ; `ch` = la chaussette sur l'oreille gauche. */
export function chat(L: ListeO, M: M4, T: number, ch = 0): void {
  const c = "#E8893A", d = "#C8682A", B = (p: V3, s: V3, q = c, r?: V3) => bx(L, p, s, q, "tissu", r, M, undefined, N), k = Math.sin(T * 2.2) * 0.04;
  B([0, 0.42, -0.08], [0.62, 0.74, 0.6]); B([0, 0.36, 0.2], [0.4, 0.5, 0.16], "#FFF0DC"); for (const s of [-1, 1]) { B([s * 0.17, 0.2, 0.28], [0.17, 0.42, 0.18]); B([s * 0.17, 0.05, 0.34], [0.2, 0.11, 0.24], "#FFF0DC"); B([s * 0.24, 1.42 + k, 0.02], [0.2, 0.24, 0.12], d, [0, 0, -s * 0.18]); }
  const H = tr(M, [0, 1.02 + k, 0.06], [0, 0.12 * Math.sin(T * 0.9), 0.05 * Math.sin(T * 1.3)]); bx(L, [0, 0, 0], [0.72, 0.62, 0.6], c, "tissu", undefined, H, undefined, N); for (const x of [-0.16, 0, 0.16]) bx(L, [x, 0.27, 0.2], [0.06, 0.12, 0.24], d, "tissu", undefined, H, undefined, N);
  const cl = Math.sin(T * 0.8) > 0.97 ? 0.15 : 1; for (const s of [-1, 1]) { sp(L, [s * 0.18, 0.06, 0.29], [0.17, 0.19 * cl, 0.06], "#D8F06A", "lisse", undefined, H); bx(L, [s * 0.18, 0.06, 0.322], [0.05, 0.15 * cl, 0.02], "#14101A", "mat", undefined, H, undefined, N); for (const y of [-0.13, -0.07]) bx(L, [s * 0.36, y, 0.3], [0.3, 0.02, 0.02], "#FFFFFF", "mat", [0, -s * 0.3, s * (y + 0.1) * 3], H, undefined, N); }
  bx(L, [0, -0.12, 0.31], [0.3, 0.17, 0.07], "#FFF0DC", "tissu", undefined, H, undefined, N); bx(L, [0, -0.06, 0.35], [0.09, 0.06, 0.04], "#F27F8A", "mat", undefined, H, undefined, N);
  for (let i = 0; i < 5; i++) B([0.34 + 0.12 * i, 0.12 + 0.02 * i * i, -0.2 + 0.05 * i], [0.2, 0.17, 0.17], i === 4 ? "#FFF0DC" : i % 2 ? d : c, [0, 0, 0.3 * i]);
  if (ch > 0) chaussette(L, tr(M, [0.27, 1.92 + k, 0.03], [0.1, 0.5, -0.24], 0.78), "#F2C84A", "#D8263C");
}
/** Pigeon dodu tourné vers +z ; `aile` = aile tendue vers son voisin (côté ±1), `cou` = lacet de la tête. */
export function pigeon(L: ListeO, M: M4, o: { aile?: number; cou?: number; pas?: number; noeud?: string; lever?: number } = {}): void {
  const g = "#8E9AB4", f = "#6A7694", B = (p: V3, s: V3, c = g, r?: V3, k: Fam = "mat") => bx(L, p, s, c, k, r, M, undefined, N), q = o.pas ?? 0;
  B([0, 0.5, -0.02], [0.52, 0.5, 0.74], g, [0.24, 0, 0]); B([0, 0.46, 0.24], [0.42, 0.42, 0.3], "#A8B0C8", [0.2, 0, 0]); B([0, 0.46, -0.52], [0.36, 0.1, 0.42], f, [-0.1, 0, 0]); for (const s of [-1, 1]) { B([s * 0.12, 0.13, 0.04 + 0.12 * Math.sin(q + (s > 0 ? PI : 0))], [0.06, 0.28, 0.06], "#F2785A"); B([s * 0.12, 0.03, 0.12 + 0.12 * Math.sin(q + (s > 0 ? PI : 0))], [0.16, 0.05, 0.24], "#F2785A"); }
  const H = tr(M, [0, 0.98, 0.18], [-(o.lever ?? 0) * 0.4, o.cou ?? 0, 0]); cy(L, [0, -0.17, -0.02], [0.32, 0.26, 0.32], "#3EA88A", "lisse", undefined, H, undefined, N); cy(L, [0, -0.08, -0.02], [0.33, 0.09, 0.33], "#A85AB8", "lisse", undefined, H, undefined, N); bx(L, [0, 0.12, 0], [0.4, 0.36, 0.38], g, "mat", undefined, H, undefined, N); bx(L, [0, 0.05, 0.27], [0.12, 0.1, 0.2], "#F2B23A", "lisse", [0.12, 0, 0], H, undefined, N); bx(L, [0, 0.12, 0.21], [0.16, 0.06, 0.07], "#FFFFFF", "mat", undefined, H, undefined, N);
  for (const s of [-1, 1]) { sp(L, [s * 0.15, 0.17, 0.175], [0.15, 0.16, 0.07], "#FF9A3A", "lisse", undefined, H); sp(L, [s * 0.15, 0.17, 0.205], [0.075, 0.085, 0.04], "#14101A", "lisse", undefined, H); if (o.aile === s) { const W = tr(M, [s * 0.26, 0.62, 0.06], [0, 0, s * 1.05]); bx(L, [0, -0.24, 0], [0.12, 0.54, 0.4], f, "mat", undefined, W, undefined, N); bx(L, [0, -0.5, 0.02], [0.1, 0.14, 0.32], nuance(f, 0.75), "mat", undefined, W, undefined, N); } else { B([s * 0.29, 0.52, -0.1], [0.1, 0.36, 0.62], f, [0.24, 0, 0]); B([s * 0.3, 0.44, -0.3], [0.09, 0.09, 0.4], nuance(f, 0.65), [0.24, 0, 0]); } }
  if (o.noeud) for (const s of [-1, 1]) bx(L, [s * 0.11, o.noeud === "#F27FA0" ? 0.36 : -0.12, o.noeud === "#F27FA0" ? 0.0 : 0.19], [0.18, 0.15, 0.09], o.noeud, "tissu", [0, 0, s * 0.3], H, undefined, N);
}
/** Perroquet sur son perchoir, l'écriteau au cou. */
export function perroquet(L: ListeO, M: M4, T: number, k = 0, ec = 1): void {
  cy(L, [0, 0.75, 0], [0.11, 1.5, 0.11], "#8A5A34", "bois", undefined, M, undefined, "perchoir"); bx(L, [0, 1.5, 0], [0.9, 0.1, 0.1], "#8A5A34", "bois", undefined, M, undefined, N); cy(L, [0, 0.05, 0], [0.5, 0.1, 0.5], "#6A4226", "bois", undefined, M, undefined, N);
  const R = tr(M, [0, 1.56, 0], [0, 0.18 * Math.sin(T * 1.1), 0.05 * Math.sin(T * 2.6)]), B = (p: V3, s: V3, c: string, r?: V3) => bx(L, p, s, c, "mat", r, R, undefined, N); B([0, 0.4, 0], [0.42, 0.66, 0.4], "#E8283C", [0.12, 0, 0]); B([0, -0.1, -0.24], [0.2, 0.6, 0.1], "#2E6AD8", [0.24, 0, 0]); for (const s of [-1, 1]) { B([s * 0.24, 0.4, -0.04], [0.1, 0.54, 0.34], "#2EA84A", [0.12, 0, s * (0.1 + 0.7 * k * (0.6 + 0.4 * Math.sin(T * 22)))]); B([s * 0.25, 0.2, -0.08], [0.09, 0.24, 0.26], "#F2C22E", [0.12, 0, s * 0.1]); B([s * 0.1, 0.04, 0.1], [0.1, 0.08, 0.14], "#F2B23A"); }
  const H = tr(R, [0, 0.92, 0.05], [0.05 + 0.12 * Math.sin(T * 3.1) * k, 0.3 * Math.sin(T * 0.9), 0]); bx(L, [0, 0, 0], [0.42, 0.42, 0.42], "#E8283C", "mat", undefined, H, undefined, N); for (const s of [-1, 1]) { sp(L, [s * 0.13, 0.05, 0.2], [0.15, 0.17, 0.06], "#FFFFFF", "lisse", undefined, H); sp(L, [s * 0.13, 0.05, 0.226], [0.07, 0.08, 0.04], "#14101A", "lisse", undefined, H); } bx(L, [0, -0.05, 0.27], [0.16, 0.2, 0.18], "#2A2630", "lisse", [0.3, 0, 0], H, undefined, N); for (let i = 0; i < 3; i++) bx(L, [0, 0.27, -0.02 - 0.1 * i], [0.08, 0.2, 0.08], "#F2C22E", "mat", [-0.4, 0, 0], H, undefined, N);
  // l'écriteau, pendu au perchoir
  if (ec < 0.03) return; const W = M; M = tr(W, [0, 1.48 * (1 - ec), 0], undefined, [1, ec, 1]); for (const s of [-1, 1]) tube(L, pt(M, [s * 0.36, 1.48, 0.06]), pt(M, [s * 0.5, 1.24, 0.12]), 0.03, "#E8DCB8"); bx(L, [0, 0.9, 0.14], [1.5, 0.72, 0.08], "#8A5230", "bois", undefined, M, undefined, N); pq(L, [0, 0.9, 0.186], [1.46, 0.68], texBois(["JE LUI", "AI DIT"], 0.466), { M, rug: 0.8 });
}

// ------------------------------------------------------------------ Grands accessoires
/** Coffre au trésor qui déborde (repère au sol, face vers +z) ; `ferme` = le couvercle rabattu sert de siège. */
export function coffre(L: ListeO, M: M4, h: number): void {
  const w = 1.3, d = 0.92, c = "#8A4E26"; bx(L, [0, h / 2 - 0.06, 0], [w, h - 0.12, d], c, "bois", undefined, M, undefined, "coffre"); for (const x of [-0.52, 0, 0.52]) bx(L, [x, h / 2 - 0.05, 0], [0.13, h - 0.08, d + 0.05], OR, "metal", undefined, M, undefined, N); bx(L, [0, h - 0.07, 0], [w + 0.08, 0.14, d + 0.08], nuance(c, 1.12), "bois", undefined, M, undefined, "coffre"); bx(L, [0, h - 0.25, d / 2 + 0.05], [0.28, 0.32, 0.08], OR, "metal", undefined, M, undefined, N); bx(L, [0, h - 0.27, d / 2 + 0.095], [0.07, 0.13, 0.03], "#2A1810", "mat", undefined, M, undefined, N);
  // l'or sort par les côtés, par-devant, partout
  for (let i = 0; i < 74; i++) { const a = alea(i * 3) * 2 * PI, r = 0.75 + 0.6 * alea(i * 7) ** 1.4, x = r * Math.cos(a) * 0.98, z = r * Math.sin(a) * 0.72, q = Math.max(0, 1.42 - r) * 0.6 * alea(i * 11); cy(L, [x, 0.04 + q, z], [0.21, 0.045, 0.21], i % 3 ? OR : "#FFD968", "metal", [0.9 * (alea(i) - 0.5), 0, 0.9 * (alea(i * 5) - 0.5)], M, undefined, N); }
  for (let i = 0; i < 9; i++) { const a = i * 0.7 - 0.2; sp(L, [0.8 * Math.cos(a), 0.2 + 0.1 * alea(i), 0.62 * Math.sin(a)], [0.17, 0.17, 0.17], ["#E8283C", "#2EA8E8", "#3EC87A", "#F27FE0"][i % 4], "lisse"); } for (let i = 0; i < 13; i++) sp(L, [-0.62 + i * 0.075, h - 0.18 - 0.34 * Math.sin((i / 12) * PI), d / 2 + 0.07], [0.085, 0.085, 0.085], "#FFF8EC", "lisse", undefined, M); for (const s of [-1, 1]) { cy(L, [s * 0.42, h - 0.2, d / 2 + 0.1], [0.24, 0.05, 0.24], OR, "metal", [PI / 2, 0, 0.3], M, undefined, N); }
}
/** Carte au trésor tenue à deux mains : `M` au milieu, face (dessinée) vers −z local, le dos vers nous ; `env` = à l'envers. */
export function carte(L: ListeO, M: M4): void { bx(L, [0, 0, 0], [0.92, 0.66, 0.03], "#E2C68A", "papier", undefined, M, undefined, N); pq(L, [0, 0, 0.022], [0.9, 0.64], texCarte(), { M: tr(M, [0, 0, 0], [0, 0, PI]), rug: 0.9 }); }
/** Vélo tourné vers +z ; `roue` = angle des roues. Selle à 1,28 u, pédalier à 0,5 u. */
export function velo(L: ListeO, M: M4, roue: number, c = "#2E8AD8"): void {
  const T = (a: V3, b: V3, e = 0.09, q = c, k: Fam = "lisse") => tube(L, pt(M, a), pt(M, b), e, q, k); for (const z of [-0.95, 0.95]) for (let i = 0; i < 12; i++) { const a = roue + (i * PI) / 6; bx(L, [0, 0.55 + 0.5 * Math.cos(a), z + 0.5 * Math.sin(a)], [0.1, 0.1, 0.28], "#22242C", "mat", [a, 0, 0], M, undefined, N); if (i % 2) bx(L, [0, 0.55 + 0.24 * Math.cos(a), z + 0.24 * Math.sin(a)], [0.025, 0.48, 0.025], "#D8DCE4", "metal", [a, 0, 0], M, undefined, N); }
  T([0, 0.55, -0.95], [0, 0.5, -0.1]); T([0, 0.5, -0.1], [0, 1.25, -0.42]); T([0, 0.55, -0.95], [0, 1.1, -0.36]); T([0, 0.5, -0.1], [0, 1.2, 0.62]); T([0, 1.12, -0.36], [0, 1.24, 0.6]); T([0, 0.55, 0.95], [0, 1.62, 0.52]); T([-0.42, 1.66, 0.46], [0.42, 1.66, 0.46], 0.08, "#2A2E38"); bx(L, [0, 1.28, -0.44], [0.26, 0.1, 0.5], "#3A2A22", "cuir", undefined, M, undefined, N);
  bx(L, [0, 1.3, 1.02], [0.62, 0.42, 0.44], "#C89A5A", "bois", undefined, M, undefined, N); for (let i = 0; i < 3; i++) cy(L, [-0.16 + i * 0.16, 1.68, 1.02], [0.12, 0.62, 0.12], "#E8B060", "mat", [0.1 * i, 0, 0.12 * (i - 1)], M, undefined, N);
}
/** Cabas à roulettes écossais, les poireaux dépassent (repère au sol, face vers +z). */
export function cabas(L: ListeO, M: M4): void { bx(L, [0, 0.72, 0], [0.72, 1.0, 0.5], "#C8283A", "tissu", undefined, M, undefined, N); for (const [z, r] of [[0.256, 0], [-0.256, PI]]) pq(L, [0, 0.72, z], [0.7, 0.98], texEcossais(), { M, r: [0, r, 0] }); for (const [x, r] of [[0.366, PI / 2], [-0.366, -PI / 2]]) pq(L, [x, 0.72, 0], [0.48, 0.98], texEcossais(), { M, r: [0, r, 0] }); for (const s of [-1, 1]) { cy(L, [s * 0.4, 0.16, -0.1], [0.32, 0.09, 0.32], "#22242C", "mat", [0, 0, PI / 2], M, undefined, N); tube(L, pt(M, [s * 0.28, 0.2, -0.29]), pt(M, [s * 0.2, 1.72, -0.42]), 0.05, "#B8BCC8", "metal"); } bx(L, [0, 1.73, -0.42], [0.48, 0.09, 0.09], "#2A2E38", "mat", undefined, M, undefined, N);
  for (let i = 0; i < 3; i++) { const x = -0.2 + i * 0.17, r = 0.14 * (i - 1); cy(L, [x, 1.34, 0.02], [0.12, 0.56, 0.12], "#F6F4E4", "mat", [0.05, 0, -r], M, undefined, N); for (let k = 0; k < 3; k++) bx(L, [x + r * 0.8 + 0.06 * (k - 1), 1.82, 0.03 * k], [0.09, 0.62, 0.05], k % 2 ? "#5AA84A" : "#3E8E46", "mat", [0.1 * (k - 1), 0, -r - 0.22 * (k - 1)], M, undefined, N); } sp(L, [0.24, 1.26, 0.12], [0.26, 0.26, 0.26], "#E8483A", "lisse", undefined, M); }
export const ticket = (L: ListeO, M: M4, n: string): void => { bx(L, [0, 0, -0.012], [0.42, 0.32, 0.02], "#FFFFFF", "papier", undefined, M, undefined, N); pq(L, [0, 0, 0.002], [0.41, 0.31], texNumero(n), { M, rug: 0.8 }); };
/** Barque de la mère du pirate. */
export function barque(L: ListeO, M: M4): void { const c = "#3E8EA8"; bx(L, [0, 0.2, 0], [0.9, 0.12, 2.3], nuance(c, 0.7), "bois", undefined, M, undefined, "barque"); for (const s of [-1, 1]) { bx(L, [s * 0.5, 0.44, 0], [0.12, 0.5, 2.3], c, "bois", [0, 0, -s * 0.22], M, undefined, "barque"); bx(L, [s * 0.55, 0.69, 0], [0.14, 0.08, 2.36], "#FFF3D8", "bois", undefined, M, undefined, N); bx(L, [0, 0.44, s * 1.16], [0.96, 0.5, 0.12], c, "bois", [s * 0.2, 0, 0], M, undefined, "barque"); bx(L, [s * 1.0, 0.72, 0.1], [1.3, 0.07, 0.09], "#C8843E", "bois", [0, 0, -s * 0.24], M, undefined, N); } bx(L, [0, 0.5, -0.3], [0.96, 0.08, 0.36], "#C8843E", "bois", undefined, M, undefined, N); }
/** Guirlande de linge : un fil tendu, des chaussettes et des fanions. */
export function filALinge(L: ListeO, a: V3, b: V3, T: number, n: number, g: number, creux = 0.4): void { const P = cable(L, a, b, creux, 0.05, "#FFF3D8", 10); for (let i = 0; i < n; i++) { const u = (i + 0.7) / (n + 0.4), k = Math.min(9, Math.floor(u * 10)), v = u * 10 - k, p: V3 = [P[k][0] + (P[k + 1][0] - P[k][0]) * v, P[k][1] + (P[k + 1][1] - P[k][1]) * v, P[k][2] + (P[k + 1][2] - P[k][2]) * v]; chaussette(L, tr(null, p, [0.12 * Math.sin(T * 1.7 + i + g), 0.5 * (alea(g + i) - 0.5), 0.1 * Math.sin(T * 1.3 + i * 2)], 1.0), TISSUS[Math.floor(alea(g + i * 3) * 12)], TISSUS[Math.floor(alea(g + i * 5) * 12)]); } }
