/** « Règle n°27 » (carton) — les objets : LE carton (scotch rouge, étiquette), sa chute, son ombre ronde, sa poussière ; les lacets ; le basset très triste. PUR. */
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import { nuance } from "../atelier/decors";
import { mainDe, squelette } from "../physique/mouvement";
import { pt, tr, type M4 } from "../fleurs/poses";
import { PI, alea, borne, k01, lisse, mel, type V3 } from "./histoire";
import { texEtiq, texOmbre, type Txt } from "./toile";

export const N = false as const;
export type Sq = ReturnType<typeof squelette>;
export const loc = (p: V3, ry: number, v: V3): V3 => [p[0] + v[0] * Math.cos(ry) + v[2] * Math.sin(ry), p[1] + v[1], p[2] - v[0] * Math.sin(ry) + v[2] * Math.cos(ry)];
export const rep = (p: V3, ry = 0, e = 1): M4 => tr(null, p, [0, ry, 0], e);
export const TEINTES = ["#C08A50", "#B27A44", "#CB985E", "#A97240", "#BC8650", "#D0A068"];
export type SpecCarton = { txt?: Txt; date?: string; c?: string; /** 0 = fermé, 1 = grand ouvert */ ouvert?: number; /** lumière qui sort */ lum?: number; nom?: string | false; /** étiquette blanche sans texte (cartons lointains) */ muet?: boolean; /** largeur de l'étiquette, en part du carton */ le?: number; dos?: boolean };
/** Un carton : `M` = repère du DESSOUS, `s` = largeur, hauteur, profondeur ; étiquette sur la face +z. */
export function carton(L: ListeO, M: M4, s: V3, o: SpecCarton = {}): void {
  const [w, h, p] = s, c = o.c ?? TEINTES[0], k = o.ouvert ?? 0, nom = o.nom ?? "carton", R = "#D13A30", e = Math.min(w, p);
  if (k <= 0.01) bx(L, [0, h / 2, 0], s, c, "papier", undefined, M, undefined, nom);
  else {
    bx(L, [0, 0.04, 0], [w, 0.08, p], nuance(c, 0.8), "papier", undefined, M, undefined, nom);
    for (const x of [-1, 1]) { bx(L, [x * (w / 2 - 0.03), h / 2, 0], [0.06, h, p], c, "papier", undefined, M, undefined, nom); bx(L, [0, h / 2, x * (p / 2 - 0.03)], [w - 0.13, h, 0.06], c, "papier", undefined, M, undefined, nom); }
    for (const x of [-1, 1]) { const a = -x * k * 2.15; bx(L, [x * (w / 2 - 0.02 - Math.cos(a) * w * 0.24), h + 0.02 + Math.abs(Math.sin(a)) * w * 0.24, 0], [w * 0.48, 0.05, p * 0.98], nuance(c, 1.1), "papier", [0, 0, a], M, undefined, N); }
    if (o.lum) bx(L, [0, h * 0.62, 0], [w - 0.16, 0.06, p - 0.16], "#FFD98A", "lum", undefined, M, o.lum, N);
  }
  // scotch rouge : une bande qui fait le tour
  if (k <= 0.01) bx(L, [0, h / 2 + 0.004, 0], [e * 0.15, h + 0.022, p + 0.022], R, "lisse", undefined, M, undefined, N);
  bx(L, [0, h * 0.86, p / 2 + 0.012], [e * 0.15, h * 0.28, 0.02], nuance(R, 1.08), "lisse", undefined, M, undefined, N);
  const l = Math.min(w * (o.le ?? 0.84), h * 1.55), y = h * 0.47;
  if (o.txt !== undefined && !o.muet) { bx(L, [0, y, p / 2 + 0.014], [l + 0.02, l / 2 + 0.02, 0.022], "#FBF6E8", "papier", undefined, M, undefined, N); pq(L, [0, y, p / 2 + 0.028], [l, l / 2], texEtiq(o.txt, o.date), { M, rug: 0.8 }); }
  else if (o.muet) { bx(L, [0, y, p / 2 + 0.014], [l * 0.8, l * 0.4, 0.022], "#FBF6E8", "papier", undefined, M, undefined, N); bx(L, [0, y, p / 2 + 0.026], [l * 0.56, l * 0.08, 0.012], "#3A4A86", "papier", [0, 0, 0.03], M, undefined, N); }
  if (o.dos) bx(L, [0, h * 0.5, -p / 2 - 0.012], [l * 0.8, l * 0.4, 0.02], "#FBF6E8", "papier", undefined, M, undefined, N);
}
/** Hauteur au-dessus de l'arrivée, avant le choc (chute rapide) puis petit rebond. */
export const VCH = 15;
export const chute = (T: number, t0: number, reb = 0.1): number => { const u = T - t0; return u < 0 ? -u * VCH : u < 0.26 ? reb * 4 * (u / 0.26) * (1 - u / 0.26) : 0; };
/** Écrasement au choc : [largeur, hauteur]. */
export const ecrase = (T: number, t0: number): [number, number] => { const u = T - t0; if (u < 0) return [0.97, 1.05]; const k = 0.26 * Math.exp(-u / 0.09) * Math.cos(u * 26); return [1 + k * 0.6, 1 - k]; };
export const visible = (T: number, t0: number, avant = 0.95): boolean => T > t0 - avant;
/** Un carton qui tombe du ciel et se pose : ombre au sol, chute, choc, poussière. `p` = centre du dessous à l'arrivée. */
export function tombe(L: ListeO, T: number, t0: number, p: V3, s: V3, ry: number, o: SpecCarton & { sol?: number; rz?: number; reb?: number; pouf?: number; ombre?: number } = {}): void {
  if (!visible(T, t0)) return;
  const u = T - t0, y = chute(T, t0, o.reb), [a, b] = ecrase(T, t0), w = u < 0 ? borne(-u * 1.4) : 0;
  carton(L, tr(null, [p[0], p[1] + y, p[2]], [0.16 * w, ry + 0.5 * w, (o.rz ?? 0) + 0.22 * w], [a, b, a], "YXZ"), s, o);
  if (o.ombre !== 0) ombre(L, [p[0], o.sol ?? p[1], p[2]], Math.max(s[0], s[2]) * (o.ombre ?? 1.5), k01(T, t0 - 0.55, t0 - 0.04) * (1 - k01(T, t0, t0 + 0.12)));
  if (o.pouf !== 0) pouf(L, T, t0, p, o.pouf ?? 1);
}
/** Ombre ronde au sol, qui grandit. */
export function ombre(L: ListeO, p: V3, d: number, k: number): void {
  if (k < 0.03) return;
  pq(L, [p[0], p[1] + 0.022, p[2]], [d * mel(0.35, 1, k), d * mel(0.35, 1, k)], texOmbre(), { r: [-PI / 2, 0, 0], alpha: true, opac: Math.round((0.25 + 0.45 * k) * 20) / 20, rug: 1 });
}
/** Pouf : une couronne de poussière beige qui s'ouvre puis fond, quelques bouts de papier. */
export function pouf(L: ListeO, T: number, t0: number, p: V3, e = 1, duree = 1.15): void {
  const u = (T - t0) / duree;
  if (u < 0 || u > 1) return;
  const q = 1 - (1 - u) ** 2.6;
  for (let i = 0; i < 20; i++) {
    const a = i * 2.4, r = (0.42 + 0.95 * q * (0.6 + 0.6 * alea(i * 3))) * e, y = (0.1 + (0.16 + 0.62 * alea(i * 7)) * q) * e, d = (0.2 + 0.22 * alea(i * 5)) * e * Math.sin(PI * Math.min(1, 0.16 + u * 0.95)) ** 0.8;
    if (d > 0.02) sp(L, [p[0] + Math.sin(a) * r, p[1] + y, p[2] + Math.cos(a) * r], [d, d * 0.82, d], ["#EADBC0", "#DCC8A6", "#F4EAD6"][i % 3], "mat");
  }
  const t = T - t0;
  for (let i = 0; i < 12; i++) { const a = i * 1.7 + 0.4, v = (1.3 + 1.5 * alea(i * 11)) * e, y = p[1] + 0.25 * e + v * 1.5 * t - 5.2 * t * t; if (y > p[1] + 0.02) bx(L, [p[0] + Math.sin(a) * v * t, y, p[2] + Math.cos(a) * v * t], [0.11 * e, 0.018, 0.08 * e], i % 3 ? "#B27A44" : "#D13A30", "papier", [a + t * 7, a, t * 5], null, undefined, N); }
}
/** Repère d'un carton enfoncé sur une tête jusqu'aux yeux ; `leve` = soulevé (repère de la tête). */
export const surTete = (sq: Sq, leve = 0, bouge: [number, number] = [0, 0], bas = 0.36): M4 => tr(sq.tete, [0.02, bas + leve, 0.02], [0.05 + bouge[0], 0.1, 0.07 + bouge[1]]);
/** Carton-chapeau qui tombe à `t0` ; tailles en unités de tête. */
export function chapeau(L: ListeO, sq: Sq, T: number, t0: number, s: V3, o: SpecCarton = {}, leve = 0): void {
  if (!visible(T, t0)) return;
  const u = T - t0, [a, b] = ecrase(T, t0), w = u > 0 ? 0.1 * Math.exp(-u * 3.2) * Math.sin(u * 19) : 0, M = surTete(sq, leve, [w, w * 1.2]);
  if (u < 0) { const e = M.elements, k = Math.hypot(e[0], e[1], e[2]), p: V3 = [e[12], e[13] - u * VCH, e[14]]; carton(L, tr(null, p, [0.12, Math.atan2(e[8], e[10]), 0.16], k), s, { ...o, nom: N }); return; }
  carton(L, tr(M, [0, 0, 0], [0, 0, 0], [a, b, a]), s, { ...o, nom: N });
}
// ------------------------------------------------------------------ Les lacets
/** Lacets d'une paire de bottines. `noue` 0..1 par pied : 0 = défaits et traînants, 1 = deux belles boucles. `traine` = direction où ils traînent. */
export function lacets(L: ListeO, sq: Sq, p: V3, T: number, o: { c?: string; noue?: [number, number]; traine?: number; e?: number } = {}): void {
  const c = o.c ?? "#FFF6DC", e = o.e ?? 1;
  [sq.piedG, sq.piedD].forEach((M, i) => {
    const s = i ? -1 : 1, k = o.noue?.[i] ?? 0, A = pt(M, [0, 0.1, 0.12]), ry = Math.atan2(M.elements[8], M.elements[10]);
    const P = (x: number, y: number, z: number): V3 => [A[0] + (x * Math.cos(ry) + z * Math.sin(ry)) * e, Math.max(p[1] + 0.03, A[1] + y * e), A[2] + (-x * Math.sin(ry) + z * Math.cos(ry)) * e];
    for (let j = 0; j < 3; j++) tube(L, P(-0.09, -0.02 + 0.03 * (2 - j), 0.02 + j * 0.05), P(0.09, -0.02 + 0.03 * (2 - j), 0.05 + j * 0.05), 0.032 * e, c);
    if (k > 0.02) { // les boucles
      const r = 0.17 * k; for (const q of [-1, 1]) { let a = P(0, 0.05, 0.04); for (let j = 1; j <= 6; j++) { const t = (j / 6) * 2 * PI, b = P(q * r * (1 - Math.cos(t)) * 0.72, 0.05 + 0.5 * r * Math.sin(t) + 0.02, 0.04 + 0.09 * k); tube(L, a, b, 0.04 * e, c); a = b; } }
      sp(L, P(0, 0.06, 0.06), [0.07 * e, 0.07 * e, 0.07 * e], c, "mat");
    }
    const lon = mel(0.62, 0.2, k), z0 = (o.traine ?? 0);
    for (const q of [-1, 1]) { let a = P(q * 0.03, 0.05, 0.05); for (let j = 1; j <= 5; j++) { const t = j / 5, b = P(q * lon * t * 0.82 + 0.03 * Math.sin(t * 9 + i * 2 + q), 0.05 - 0.6 * Math.min(1, t * 1.5) * (k > 0.6 ? 0.35 : 1), mel(0.05 + 0.34 * lon * t * (0.4 + 0.6 * alea(i * 3 + q + 5)), z0 * t * 0.75, z0 ? 0.85 : 0) + 0.05 * Math.sin(t * 7 + s)); tube(L, a, b, 0.036 * e, c); a = b; } sp(L, a, [0.05 * e, 0.04 * e, 0.05 * e], nuance(c, 0.86), "mat"); }
  });
}
/** Tige des bottines (cheville montante). */
export function bottines(L: ListeO, sq: Sq, c: string): void { for (const g of [sq.genouG, sq.genouD]) { bx(L, [0, -0.27, 0.01], [0.44, 0.2, 0.46], c, "cuir", undefined, g, undefined, N); bx(L, [0, -0.17, 0.01], [0.47, 0.07, 0.49], nuance(c, 1.25), "laine", undefined, g, undefined, N); } }
/** Boucle rouge rangée dans la main : deux lacets neufs pliés, bague de papier. */
export function lacetsPlies(L: ListeO, M: M4, e = 1): void {
  for (let i = 0; i < 5; i++) bx(L, [0, 0.045 + i * 0.024, (i - 2) * 0.035], [0.5 * e, 0.034, 0.05], i % 2 ? "#E8323A" : "#C8202A", "tissu", [0, 0.05 * (i - 2), 0], M, undefined, N);
  for (const q of [-1, 1]) for (let i = 0; i < 2; i++) sp(L, [q * 0.25 * e, 0.06 + i * 0.05, (i - 0.5) * 0.08], [0.1, 0.07, 0.1], "#E8323A", "tissu", undefined, M);
  bx(L, [0, 0.09, 0], [0.12 * e, 0.14, 0.22], "#FFF6DC", "papier", undefined, M, undefined, N);
}
export const TEL = "#22304E";
/** Téléphone : coque bleu nuit, écran clair. `cote` main ; `k` = allumé. */
export function telephone(L: ListeO, sq: Sq, cote: "g" | "d", k = 1, r: V3 = [-0.5, 0, 0], d: V3 = [0, 0, 0]): void { const M = tr(mainDe(sq, cote), [d[0], d[1] - 0.02, 0.14 + d[2]], r); bx(L, [0, 0.12, 0], [0.32, 0.6, 0.055], TEL, "lisse", undefined, M, undefined, N); bx(L, [0, 0.13, -0.034], [0.27, 0.5, 0.012], k > 0.05 ? "#BFE6FF" : "#2A2E3A", k > 0.05 ? "lum" : "lisse", undefined, M, 0.4 + 0.7 * k, N); bx(L, [0.08, 0.34, 0.034], [0.09, 0.09, 0.012], "#4A5A7E", "lisse", undefined, M, undefined, N); }
export function livre(L: ListeO, M: M4, k = 0): void { for (const s of [-1, 1]) { bx(L, [s * 0.25, 0, 0.02], [0.5, 0.66, 0.045], "#C83A56", "papier", [0, s * -0.3, 0], M, undefined, N); bx(L, [s * 0.24, 0, -0.03], [0.45, 0.6, 0.05], "#FFF8E6", "papier", [0, s * -0.3, 0], M, undefined, N); } if (k > 0.02 && k < 0.98) bx(L, [Math.cos(PI * k) * 0.22, 0, -0.1 - 0.16 * Math.sin(PI * k)], [0.44, 0.58, 0.02], "#FFFDF2", "papier", [0, PI * k, 0], M, undefined, N); }

// ------------------------------------------------------------------ Le basset
export type EtatChien = { tete?: [number, number, number]; /** 0..1 : assis */ assis?: number; /** phase de course */ course?: number; joie?: number; laisse?: boolean; queue?: number; ouv?: number; oreilles?: number };
const POIL = "#C47A3E", BL = "#FBF3E4", NO = "#2C221E";
/** Repère de la tête du chien, dans le monde. */
export function repereChien(p: V3, ry: number, e: number, o: EtatChien): { corps: M4; tete: M4; as: number } {
  const as = o.assis ?? 0, g = o.course !== undefined ? 0.09 * Math.abs(Math.sin(o.course)) : 0, B = tr(rep([p[0], p[1] + g * e, p[2]], ry, e), [0, 0.5 + 0.1 * as, 0.1 * as], [-0.42 * as + (o.course !== undefined ? 0.1 * Math.sin(o.course * 2) : 0), 0, 0]);
  const h = o.tete ?? [0, 0, 0]; return { corps: B, as, tete: tr(B, [0, 0.42, 0.72], [h[1] + 0.42 * as, h[0], h[2]], 1, "YXZ") };
}
export function basset(L: ListeO, p: V3, ry: number, e: number, T: number, o: EtatChien = {}): { tete: M4; gueule: V3; collier: V3 } {
  const { corps: B, tete: H, as } = repereChien(p, ry, e, o), R0 = rep(p, ry, e), J = o.joie ?? 0, b = (M: M4, q: V3, s: V3, c: string, r?: V3, k: Fam = "mat") => bx(L, q, s, c, k, r, M, undefined, N);
  // corps long, ventre blanc, selle noire
  b(B, [0, 0.02, -0.05], [0.62, 0.52, 1.5], POIL); b(B, [0, 0.21, -0.12], [0.65, 0.2, 1.05], NO); b(B, [0, -0.2, 0.1], [0.5, 0.16, 1.16], BL); b(B, [0, 0.06, 0.64], [0.56, 0.6, 0.34], BL); b(B, [0, 0.26, 0.6], [0.5, 0.46, 0.4], POIL, [0.35, 0, 0]);
  b(B, [0, 0.33, 0.71], [0.56, 0.11, 0.42], "#D8303A", [0.35, 0, 0], "cuir"); sp(L, [0, 0.18, 0.93], [0.15, 0.15, 0.06], "#F2C84A", "metal", undefined, B);
  // pattes courtes, grosses chaussettes blanches
  for (const [x, z, i] of [[-0.22, 0.5, 0], [0.22, 0.5, 1], [-0.23, -0.55, 1], [0.23, -0.55, 0]] as Array<[number, number, number]>) {
    const s = o.course !== undefined ? Math.sin(o.course + i * PI + (z < 0 ? 0.7 : 0)) : 0;
    if (z < 0 && as > 0.5) { b(R0, [x * 1.35, 0.13, -0.18], [0.24, 0.22, 0.56], POIL); b(R0, [x * 1.35, 0.08, 0.16], [0.26, 0.16, 0.3], BL); continue; }
    const M = tr(B, [x, -0.16, z], [s * 0.75 + 0.42 * as, 0, 0]); b(M, [0, -0.08, 0], [0.2, 0.26, 0.24], POIL); b(M, [0, -0.25, 0.05], [0.24, 0.17, 0.34], BL);
  }
  const w = o.queue ?? 0; { const M = tr(B, [0, 0.16, -0.78], [mel(0.9, -0.75, J), 0.75 * w, 0]); b(M, [0, 0, -0.2], [0.13, 0.13, 0.44], POIL); b(M, [0, 0.02, -0.45], [0.1, 0.1, 0.2], BL); }
  // la tête : front ridé, babines, grands yeux humides, oreilles jusqu'au sol
  b(H, [0, 0.16, 0], [0.58, 0.52, 0.52], POIL); b(H, [0, 0.27, 0.262], [0.14, 0.3, 0.02], BL); b(H, [0, 0.0, 0.36], [0.4, 0.28, 0.42], BL); for (const s of [-1, 1]) b(H, [s * 0.16, -0.12, 0.36], [0.15, 0.24, 0.38], nuance(BL, 0.95));
  sp(L, [0, 0.12, 0.58], [0.19, 0.14, 0.12], NO, "lisse", undefined, H);
  const g = o.ouv ?? 0; if (g > 0.05) { b(H, [0, -0.19 - 0.06 * g, 0.33], [0.24, 0.07, 0.32], "#8A3A3A", [0.25 * g, 0, 0]); b(H, [0, -0.2 - 0.12 * g, 0.44], [0.16, 0.05, 0.36], "#F08A9A", [0.5 * g, 0, 0]); }
  for (const s of [-1, 1]) {
    sp(L, [s * 0.17, 0.23, 0.255], [0.19, 0.2, 0.08], "#FFFFFF", "lisse", undefined, H); sp(L, [s * 0.165, 0.215 + 0.02 * J, 0.288], [0.12, 0.14, 0.05], "#3A2216", "lisse", undefined, H); sp(L, [s * 0.165 + 0.03, 0.255, 0.312], [0.035, 0.04, 0.02], "#FFFFFF", "lum", undefined, H, 1.1);
    b(H, [s * 0.18, 0.325 + 0.05 * J, 0.27], [0.23, 0.075, 0.09], nuance(POIL, 0.86), [0, 0, s * mel(-0.5, 0.18, J)]); b(H, [s * 0.18, 0.115, 0.275], [0.2, 0.045, 0.07], mel(0, 1, J) > 0.5 ? POIL : "#D88A78", [0, 0, s * 0.18]);
    const f = o.oreilles ?? 0, E = tr(H, [s * 0.31, 0.34, -0.02], [0.05, 0, s * (0.1 + 1.25 * f)]); b(E, [0, -0.3, 0], [0.11, 0.66, 0.34], nuance(POIL, 0.72)); b(E, [s * 0.01, -0.62, 0], [0.12, 0.12, 0.36], nuance(POIL, 0.62));
  }
  const G = pt(H, [0, -0.1, 0.5]);
  if (o.laisse) { bx(L, [0, -0.09, 0.47], [0.62, 0.08, 0.08], "#2E8FD0", "cuir", undefined, H, undefined, N); for (const s of [-1, 1]) { let a = pt(H, [s * 0.31, -0.09, 0.47]); for (let i = 1; i <= 4; i++) { const c: V3 = [a[0] + 0.02 * s * e, Math.max(p[1] + 0.03, a[1] - 0.17 * e), a[2] + 0.02 * Math.sin(i + T) * e]; tube(L, a, c, 0.055 * e, "#2E8FD0", "cuir"); a = c; } } }
  void cy; void lisse; return { tete: H, gueule: G, collier: pt(B, [0, 0.42, 0.72]) };
}
