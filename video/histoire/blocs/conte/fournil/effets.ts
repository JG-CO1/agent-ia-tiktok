/** « Au pain d'hier » (fournil-souvenirs) — ce qui bouge : la porte, les sièges, et LES SOUVENIRS qui sortent du pain (une seule horloge : `deplie`), la buée, les onze soirs, les lueurs. PUR. */
import { personnage } from "../atelier/persos";
import { BOULES, angPorte, anis, croissantFete, painMordu, painsPoses, surBanc, veloDame } from "./acteurs";
import { ARDOISE, BANC_BAS, BANC_COUR, BANC_RUE, BAS, COMPTOIR, E, FACADE, H, IMM_A, IMM_R, METEO, MINI, P0, PI, POIGNEE, VITRE, alea, borne, deplie, fen, k01, lisse, mel, page, pt, soirDe, t, tr, type Donnees, type M4, type V3 } from "./histoire";
import { FEN_A, FEN_A_LOIN, FEN_R, FOUR, LUEURS, PORTE_L, SONNETTE, fixe, poseArdoise } from "./lieux";
import { B, BALLONS, S, Y, arbrePapier, ballon, ballonFoot, bonhomme, but, coupe, fanions, fraise, gateau, nappe, pain, panier, paquet, petit, tarte, velo } from "./objets";
import { bx, cy, liste, neige, pluie, porte, poussiere, pq, rai, repere, table, vapeur, type ListeO } from "./outils";
import { F } from "../atelier/persos";
import { HALOS, ROND, texArdoise, texBuee, texLueur, texLune, texRayons, texReflet } from "./toile";

type Cam = { pos: V3; look: V3; fov: number };
type Teinte = keyof typeof HALOS;
const face = (p: V3, cam: Cam): number => Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]);
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
/** Halo tourné vers la caméra (opacité par pas de 5 %). */
function halo(L: ListeO, p: V3, cam: Cam, e: number, c: Teinte, op: number, z = 0): void { const q = Math.round(op * 20) / 20; if (q < 0.05) return; const a = face(p, cam); L.p.push({ m: tr(null, [p[0] + Math.sin(a) * z, p[1], p[2] + Math.cos(a) * z], [0, a, 0], [e, e, 1]), tex: texLueur(c), alpha: true, additif: true, opac: q, brut: 1 }); }
function rayons(L: ListeO, p: V3, cam: Cam, e: number, rot: number, op: number): void { const q = Math.round(op * 20) / 20; if (q < 0.05) return; L.p.push({ m: tr(null, p, [0, face(p, cam), rot], [e, e, 1]), tex: texRayons(), alpha: true, additif: true, opac: q, brut: 1 }); }
/** Les miettes d'or : elles jaillissent du pain (`sens` 1) ou y rentrent (−1), en tournant. Mêmes trajets dans les deux sens. */
function miettes(L: ListeO, T: number, t0: number, sens: 1 | -1, c: V3, R: V3, n: number, coul: string[], duree = 0.95): void {
  const u = (T - t0) / duree; if (u <= 0 || u >= 1.25) return;
  for (let i = 0; i < n; i++) { const v = borne((u - 0.22 * alea(i * 3)) / 0.95), k = sens > 0 ? 1 - (1 - v) ** 2.4 : 1 - lisse(v); if (v <= 0 && sens > 0) continue; const a = alea(i * 5) * 2 * PI + (sens > 0 ? 0.9 * v : 2.6 * v), r = Math.sqrt(alea(i * 7)), y = alea(i * 11), e = (0.05 + 0.07 * alea(i * 13)) * (sens > 0 ? 1 - v * v * 0.9 : 1 - 0.55 * v); if (e < 0.012 || (sens < 0 && v >= 1)) continue; B(L, [c[0] + Math.sin(a) * r * R[0] * k, c[1] + (y - 0.35) * R[1] * k + 0.5 * Math.sin(PI * v) - (sens > 0 ? 0.5 * v * v : 0), c[2] + Math.cos(a) * r * R[2] * k], [e, e * 0.8, e], coul[i % coul.length], i % 3 ? "lum" : "mat", null, [i + T * 3, i * 2 + T * 2, 0], 1.35); }
}
const OR = ["#FFD36A", "#FFB53A", "#FFF0B8", "#E89A3A"];
/** La lumière qui déborde du pain ouvert. */
const deborde = (L: ListeO, p: V3, cam: Cam, k: number, T: number, c: Teinte, e = 1): void => { halo(L, p, cam, 2.6 * e * k, c, 0.75 * k, 0.12); rayons(L, [p[0], p[1], p[2] - 0.12], cam, 4.6 * e * k, T * 0.35, 0.6 * k); };

// ------------------------------------------------------------------ Objets solides qui bougent
export const H_TABLE = 0.8, TABLE_F: V3 = [0, 0, 6.95];
const RONDINS: V3[] = [[0, 0, 5.1], [-1.62, 0, 5.75], [-1.5, 0, 4.1], [1.5, 0, 4.1], [1.64, 0, 5.8]];
export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), e = E(d), p = T >= MINI ? "mini" : H.seg(d, T);
  if (ou === "porte") porte(L, pt(tr(null, FACADE.p, [0, FACADE.ry, 0]), [PORTE_L / 2, 0, -0.16]), FACADE.ry + PI, -angPorte(d, T), { l: PORTE_L, h: 3.6, c: "#D8453A" });
  if (ou === "boutique") {
    if (["craque", "chapeau", "souffle", "bougies", "tarte", "personne"].includes(p)) { const k = deplie(T, e.craque, p === "personne" ? e.replie : 1e9, 3), z = p === "personne" ? 7.5 : TABLE_F[2]; if (k > 0.05) table(L, page([p === "personne" ? 0.0 : 0, 0, z], 0, k), [2.7, H_TABLE, 0.95], "#F0A24A"); }
    if (p === "pique") RONDINS.forEach((q, i) => { const k = deplie(T, e.pique, 1e9, i); if (k > 0.05) cy(L, [q[0], 0.17 * k, q[2]], [0.84 * k, 0.34 * k, 0.7 * k], "#A8703E", "bois", undefined, null, undefined, "rondin"); });
    if (p === "copains") { const k = deplie(T, e.copains, 1e9, 0); bx(L, [0.2, 0.25 * k, 4.93], [4.3, 0.5 * Math.min(1, k), 0.72], "#D8794A", "brique", undefined, null, undefined, "muret"); B(L, [0.2, 0.47 * k, 5.32], [4.3, 0.07, 0.06], "#F2C49A", "pierre"); }
  }
  return L;
}
// ------------------------------------------------------------------ La fête
const BALL: Array<[number, number, number, number]> = [[-2.2, 3.2, 5.6, 1.05], [-1.5, 4.2, 4.6, 1.15], [-0.62, 3.55, 3.7, 1.0], [0.55, 4.45, 4.4, 1.15], [1.45, 3.45, 4.9, 1.05], [2.25, 4.1, 5.5, 1.1], [-2.35, 5.3, 4.2, 1.2], [0.0, 5.6, 3.6, 1.15], [2.0, 5.5, 4.0, 1.2], [-1.15, 5.9, 5.2, 1.05], [1.05, 6.3, 5.0, 1.0], [-2.5, 2.35, 4.5, 0.9], [2.55, 2.7, 4.6, 0.95], [-0.3, 7.2, 4.4, 1.1], [1.9, 7.0, 4.6, 1.05], [-2.0, 7.0, 4.6, 1.1]];
function fete(L: ListeO, d: Donnees, T: number, cam: Cam, p: string): void {
  const e = E(d), t1 = p === "personne" ? e.replie : 1e9, D = (i: number): number => deplie(T, e.craque, t1, i), src: V3 = [P0[0], 1.3, P0[2] + 0.6];
  BALL.forEach(([x, y, z, s], i) => { const k = D(i * 0.7 + 1); if (k < 0.03) return; const q = Math.min(1, k), a: V3 = [x + 0.12 * Math.sin(T * 1.3 + i), y + 0.14 * Math.sin(T * 1.7 + i * 2) + 0.35 * (k - q), z], b = m3(src, a, q); ballon(L, b, s * (0.2 + 0.8 * k), BALLONS[i % 6], T, i, q > 0.6 ? [mel(b[0], x * 0.8, 0.5), b[1] - 1.5 * q, z] : undefined); });
  const f = D(4); if (f > 0.05) { fanions(L, [-3.1, 5.0, 3.0], [3.1, 5.2, 3.0], 11, Math.min(1, f), T); fanions(L, [-3.1, 6.6, 2.4], [3.1, 6.3, 2.4], 11, Math.min(1, f), T); }
  // la table : gâteau, tarte, paquets au pied
  const k = D(5), centre = p === "souffle" || p === "bougies", gx = centre ? 0 : 0.82, M = page([gx, H_TABLE, p === "personne" ? 7.5 : TABLE_F[2]], 0, k, 0.76);
  if (k > 0.05) {
    const v = p === "souffle" ? fen(T, e.souffle - 0.08, e.souffle + 0.12, e.eteint + 0.3, e.eteint + 0.6) : 0, fl = (i: number): number => (p === "souffle" ? 1 - k01(T, e.eteint + 0.045 * i, e.eteint + 0.25 + 0.045 * i) : p === "bougies" ? k01(T, e.rallume + 0.15 * i, e.rallume + 0.28 + 0.15 * i) : 1);
    if (p !== "tarte") gateau(L, M, fl, T, [0.35 * v * Math.sin(T * 14), 0, -1.3 * v]); if (p !== "personne") tarte(L, page([centre ? -1.0 : p === "tarte" ? -0.95 : -0.82, H_TABLE, TABLE_F[2] + 0.02], 0.3, k, centre ? 0.5 : 0.64)); if (centre) paquet(L, page([1.0, H_TABLE, TABLE_F[2]], 0.3, k), [0.5, 0.42, 0.42], "#38B6FF", "#FFF6E0");
    if (p === "souffle") { const c: V3 = [gx, H_TABLE + 0.86, TABLE_F[2]]; if (T > e.eteint + 0.12) for (let i = 0; i < 3; i++) vapeur(L, [c[0] - 0.2 + 0.2 * i, c[1], c[2] - 0.05], T + i, cam.pos, { n: 3, h: 1.1, r: 0.3, force: 0.4, vite: 0.6 });
      // le souffle : de petites bouffées et des filets blancs, des quatre bouches jusqu'à son visage
      const dep: V3[] = [[-1.2, 1.55, 6.15], [1.22, 1.62, 6.2], [-0.95, 2.1, 4.15], [0.95, 2.2, 4.1]], w = T - e.souffle; if (w > 0 && w < 0.85) dep.forEach((q, n) => { for (let i = 0; i < 7; i++) { const u = (w * 2.1 + i / 7 + n * 0.13) % 1, op = Math.sin(PI * u) * fen(w, 0, 0.1, 0.5, 0.85), z = m3(q, [0.1 * (i % 3) - 0.1, 1.75 + 0.1 * (i % 2), 5.5], u); if (op > 0.1) { halo(L, z, cam, 0.34 + 0.3 * u, "blanc", 0.6 * op); if (i % 2) B(L, z, [0.34, 0.022, 0.022], "#FFFFFF", "lum", null, [0, -Math.atan2(5.5 - q[2], 0.0001 - q[0]), 0.1 * (i - 3)], 1.1 * op); } } }); }
  }
  for (const [x, z, s, i] of [[-2.05, 7.5, 0.62, 0], [2.1, 7.6, 0.7, 1], [-1.5, 8.2, 0.5, 2], [1.45, 8.3, 0.48, 3]] as const) { const q = D(6 + i); if (q > 0.05) paquet(L, page([x, 0, z], 0.4 * (i - 1.5), q), [s, s * 0.8, s * 0.9], BALLONS[(i * 2 + 1) % 6], BALLONS[(i * 3 + 4) % 6]); }
  // confettis : ils retombent, il en reste par terre
  for (let i = 0; i < 90; i++) { const s = (T * (0.5 + 0.4 * alea(i * 3)) + 7 * alea(i * 7)) % 7, q = Math.min(1, D(2)); if (q < 0.3) break; const x = (alea(i * 5) - 0.5) * 6.4 * q, z = 3.2 + 5.6 * alea(i * 11), au = i % 3 === 0, y = au ? 0.02 : 7 - s; B(L, [x + (au ? 0 : 0.2 * Math.sin(T * 2 + i)), y * (au ? 1 : q), z], [0.11, 0.018, 0.08], BALLONS[i % 6], "lisse", null, au ? [0, i, 0] : [T * 3 + i, i, T * 2]); }
  if (p === "craque") { const c = croissantFete(d, T), M2 = tr(null, [P0[0], c.y - 0.42, P0[2] + c.z + 0.04], [0, 0.04, 0]); pain(L, M2, "croissant", 1.22, c.k, "#FFD36A"); const q: V3 = [P0[0], c.y + 0.02, P0[2] + c.z + 0.2]; deborde(L, q, cam, c.k * (1 - 0.35 * k01(T, 0.5, 1.1)), T, "or", 1.2); miettes(L, T, -0.12, 1, q, [2.6, 3.4, 2.2], 120, [...OR, "#C97B2E"], 1.3); }
  if (p === "chapeau") { const M2 = tr(null, [P0[0], 0.74, P0[2] + 0.68], [0.1, 0.04, 0]); pain(L, M2, "croissant", 1.0, 0.85, "#FFD36A"); deborde(L, [P0[0], 1.12, P0[2] + 0.85], cam, 0.5, T, "or", 0.8); }
  if (p === "tarte" && T > e.fraise) { const u = borne((T - e.fraise) / 0.42), a: V3 = [0.62, 1.52, 5.85], b: V3 = [0.12, 1.66, 5.4], q = m3(a, b, u); if (u < 1) fraise(L, tr(null, [q[0], q[1] + 1.0 * 4 * u * (1 - u) * 0.9, q[2]], [u * 7, 0, u * 5]), 0.24); }
  if (p === "personne") miettes(L, T, e.replie - 0.05, -1, [0, 1.0, 5.4], [2.8, 4.2, 2.0], 170, OR, 0.6);
}
// ------------------------------------------------------------------ Au comptoir : le premier vélo, la finale, la fournée
function vitrineChaude(L: ListeO, d: Donnees, T: number, cam: Cam, p: string): void {
  const e = E(d), h = COMPTOIR.h, Q = painsPoses(d, T);
  if (p === "velo" || p === "finale") {
    Q.forEach((q, i) => { if ((p === "velo" && i) || T < q.t0 + 0.34) return; const actif = p === (i ? "finale" : "velo"), k = actif ? deplie(T, i ? e.ouvre2 : e.ouvre1) : 0.25, x: V3 = actif ? q.p : [q.p[0] - 0.12, h, q.p[2] - 1.0]; pain(L, tr(null, x, [0, 0.4, 0]), i ? "couronne" : "boule", 0.66, i ? 0 : 0.9 * k, "#8AD0FF"); const c: V3 = [x[0], h + 0.36, x[2]]; halo(L, c, cam, 1.7 * k, i ? "vert" : "bleu", 0.7 * k, 0.1); if (actif) { rayons(L, c, cam, 2.6 * k, T * 0.4, 0.5 * k); miettes(L, T, i ? e.ouvre2 : e.ouvre1, 1, c, [0.9, 1.3, 0.8], 40, i ? ["#D8FF8A", "#FFF0B8", "#FFD36A"] : ["#8AD0FF", "#FFF0B8", "#FFD36A"], 0.9); } });
    if (p === "velo") { const k = deplie(T, e.ouvre1, 1e9, 1), u = T - e.ouvre1, a = -0.6 + 2.6 * Math.max(0, u); if (k > 0.04) { const r = 0.52 * Math.min(1, k), y = h + 0.72 + 0.1 * Math.sin(a), c: V3 = [Q[0].p[0], y, Q[0].p[2]]; for (let i = 0; i < 18; i++) { const b = a - 0.12 * i; B(L, [c[0] + Math.sin(b) * r, y - 0.02 - 0.1 * (Math.sin(a) - Math.sin(b)), c[2] + Math.cos(b) * r * 0.75], [0.09, 0.02, 0.09], "#8AD0FF", "lum", null, [0, b, 0], 1.2 * (1 - i / 18)); } velo(L, tr(null, [c[0] + Math.sin(a) * r, y, c[2] + Math.cos(a) * r * 0.75], [0, a + PI / 2, 0.12]), 0.52 * Math.min(1.05, k), T * 8, "#FF4F5E"); } }
    if (p === "finale") { const k = deplie(T, e.ouvre2, 1e9, 1), k2 = deplie(T, e.ouvre2, 1e9, 4), x = Q[1].p; if (k > 0.04) { const u = Math.max(0, T - e.ouvre2 - 0.1), g = borne(u / 0.42); but(L, page([x[0] - 0.14, h + 0.62, x[2] - 0.42], 0.2, k, 0.62), 1); const b: V3 = g < 1 ? [mel(x[0] + 0.4, x[0] - 0.1, g), h + 0.5 + 1.7 * g * (1.25 - g), mel(x[2] + 0.3, x[2] - 0.5, g)] : [x[0] - 0.1, h + 0.86 + 0.16 * Math.abs(Math.sin((u - 0.42) * 7)) * Math.exp(-(u - 0.42) * 2), x[2] - 0.5]; ballonFoot(L, b, 0.3 * Math.min(1, k), T * 10 * (1 - g * 0.8)); if (k2 > 0.04) coupe(L, page([x[0] + 0.02, h + 0.44, x[2] + 0.02], 0.2, k2, 0.6), 1.05); for (let i = 0; i < 26; i++) { const w = u - 0.5; if (w < 0) break; const a = i * 2.4, v = 1.5 + alea(i), y = h + 1.5 + v * w - 2.6 * w * w; if (y > h) B(L, [x[0] + Math.sin(a) * v * 0.5 * w, y, x[2] + Math.cos(a) * v * 0.5 * w], [0.06, 0.012, 0.045], BALLONS[i % 6], "lisse", null, [T * 5 + i, i, T * 4]); } } }
  }
  if (p === "chaud") { [[-0.22, 0.42, "boule", "bleu", 0], [0.24, -0.1, "couronne", "vert", 0.3], [-0.2, -0.75, "croissant", "rose", 0], [0.25, -1.2, "brioche", "or", 0]].forEach(([x, z, s, c, k]) => { pain(L, tr(null, [x as number, h, z as number], [0, 0.4, 0]), s as "boule", 0.62, k as number); halo(L, [x as number, h + 0.34, z as number], cam, 0.9, c as Teinte, 0.45, 0.2); }); const c: V3 = [0.42, 2.2, 0.86], s = T > e.souffle3 && T < e.souffle3 + 0.8; halo(L, [c[0], 2.12, c[2]], cam, 1.5, "feu", 0.65, 0.25); vapeur(L, [c[0], c[1], c[2]], T, cam.pos, { n: 6, h: 1.4, r: 0.5, force: 0.55, vite: 0.7 }); if (s) for (let i = 0; i < 6; i++) { const u = ((T - e.souffle3) * 2.2 + i / 6) % 1; halo(L, [mel(0.98, 0.0, u), 2.36 - 0.05 * Math.sin(i), mel(0.62, 0.95, u)], cam, 0.2 + 0.4 * u, "blanc", 0.5 * Math.sin(PI * u)); } }
}
// ------------------------------------------------------------------ Tous les soirs : trois souvenirs
function soirees(L: ListeO, d: Donnees, T: number, cam: Cam, p: string): void {
  const e = E(d), src: V3 = [0, 1.1, 5.7];
  if (p === "soirs") { const h = COMPTOIR.h, m = k01(T, e.mord5, e.mord5 + 0.3); [["boule", "vert", 0.1], ["brioche", "bleu", -0.5], ["tresse", "feu", -1.1]].forEach(([s, c, z]) => { pain(L, tr(null, [-0.1, h, z as number], [0, 0.3, 0]), s as "boule", 0.62); halo(L, [-0.1, h + 0.34, (z as number) + 0.3], cam, 1.1, c as Teinte, 0.45 + 0.1 * Math.sin(T * 3 + (z as number) * 4)); }); if (m > 0) halo(L, [-1.1, 1.5, 0.95], cam, 1.9 * m, "vert", 0.7 * m, 0.3); return; }
  if (p === "pique") {
    const D = (i: number): number => deplie(T, e.pique, 1e9, i), k = D(0); if (k < 0.04) return; const q = Math.min(1, k); cy(L, [0, 0.03, 5.2], [6.6 * q, 0.05, 6.4 * q], "#7CC24E", "herbe", undefined, null, undefined, false); cy(L, [0, 0.06, 5.2], [6.0 * q, 0.05, 5.8 * q], "#9AD85E", "herbe", undefined, null, undefined, false); nappe(L, page([0, 0.09, 6.95], 0, D(1)), [2.5, 1.7]); panier(L, page([0.62, 0.14, 6.9], -0.4, D(2), 1.0)); tarte(L, page([-0.5, 0.14, 7.0], 0, D(3), 0.55)); for (let i = 0; i < 3; i++) Y(L, [-0.05 + 0.24 * i, 0.27, 7.45], [0.15, 0.24, 0.15], ["#FF6A7A", "#FFD24A", "#6AC8F2"][i], "lisse");
    ([[-2.5, 3.0, 3.6, 2], [2.5, 2.9, 3.9, 3], [-0.9, 2.2, 4.6, 4], [1.1, 1.9, 5.0, 5], [-2.6, 1.6, 5.4, 6], [2.9, 1.5, 5.6, 7]] as const).forEach(([x, z, h, i]) => { const w = D(i); if (w > 0.04) arbrePapier(L, page([x, 0, z], -x * 0.1, w), h, i % 2 ? "#4FA84A" : "#6FC25A"); }); const s = D(6); if (s > 0.04) { S(L, [1.5, 6.6 * Math.min(1, s), 1.6], [1.5 * s, 1.5 * s, 0.3], "#FFE05A", "lum", null, undefined, 1.35); halo(L, [1.5, 6.6 * Math.min(1, s), 1.8], cam, 4.2, "or", 0.55); } for (let i = 0; i < 5; i++) { const x = -1.4 + 0.7 * i + 0.4 * Math.sin(T * 1.8 + i * 2), y = 2.7 + 0.45 * Math.sin(T * 2.4 + i), b = 0.7 * Math.sin(T * 16 + i); for (const g of [-1, 1]) B(L, [x + g * 0.08, y, 6.0], [0.16, 0.012, 0.13], ["#FFF0A0", "#FF9AB0", "#8AD0FF"][i % 3], "papier", null, [0, 0, g * (0.3 + b)]); }
    deborde(L, src, cam, 0.42, T, "vert", 0.9); miettes(L, T, e.pique, 1, src, [2.8, 3.2, 2.2], 80, ["#D8FF8A", ...OR], 1.0);
  }
  if (p === "neige") {
    const D = (i: number): number => deplie(T, e.neige, 1e9, i), q = Math.min(1, D(0)); if (q < 0.04) return; cy(L, [0, 0.04, 5.2], [6.8 * q, 0.08, 6.6 * q], "#DCEBFF", "neige", undefined, null, undefined, false); for (let i = 0; i < 9; i++) S(L, [-2.6 + 0.65 * i, 0.06, 7.6 + 0.5 * Math.sin(i * 2)], [0.9 * q, 0.34 * q, 0.6], "#F4F9FF", "neige"); bonhomme(L, page([0.35, 0, 3.05], 0.1, D(1), 1.12));
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const k = D(2 + (i % 3)); if (k > 0.04) S(L, [s * (1.5 + 0.42 * (i % 3)), 0.24 * k + 0.4 * Math.floor(i / 3), 6.65 - 0.06 * (i % 3)], [0.5 * k, 0.44 * k, 0.46 * k], i % 2 ? "#FFFFFF" : "#E2EEFF", "neige"); } ([[-2.5, 2.6, 4.6, 2], [2.4, 2.5, 5.0, 3], [-1.1, 1.8, 5.6, 4], [1.6, 1.6, 6.0, 5]] as const).forEach(([x, z, h, i]) => { const w = D(i); if (w > 0.04) arbrePapier(L, page([x, 0, z], -x * 0.1, w), h, i % 2 ? "#4A8AA8" : "#5AA0B0", 1); });
    for (const b of BOULES(d)) { const u = (T - b.t0) / 0.5; if (u > 0 && u < 1) { const a = m3(b.de, b.a, u); S(L, [a[0], a[1] + 1.5 * u * (1 - u) * 2.2, a[2] + 0.1], [0.26, 0.26, 0.26], "#FFFFFF", "neige"); } else if (u >= 1 && u < 1.8) for (let i = 0; i < 12; i++) { const w = (u - 1) * 0.5, g = i * 2.4; S(L, [b.a[0] + Math.sin(g) * 1.2 * w, b.a[1] + (1.4 * alea(i) - 0.2) * w - 3 * w * w, b.a[2] + 0.4 + Math.cos(g) * w], [0.1, 0.1, 0.1], "#FFFFFF", "neige"); } } neige(L, T, { c: [0, 3.4, 5], s: [6.6, 7, 5] }, Math.round(150 * q), 1.3); deborde(L, [0, 1.2, 4.6], cam, 0.35, T, "glace", 1.1); miettes(L, T, e.neige, 1, src, [2.8, 3.2, 2.2], 70, ["#CFE6FF", "#FFFFFF", ...OR], 1.0);
  }
  if (p === "copains") {
    const D = (i: number): number => deplie(T, e.copains, e.seul5, i), q = Math.min(1, D(0)); if (q > 0.04) { S(L, [0.7, 4.7, 1.0], [3.4 * q, 3.4 * q, 0.3], "#FFB04A", "lum", null, undefined, 1.3); halo(L, [0.7, 4.7, 1.3], cam, 7.5 * q, "feu", 0.6 * q); for (let i = 0; i < 4; i++) B(L, [0, 0.35 + 0.42 * i, 1.7 + 0.3 * (3 - i)], [7.4 * q, 0.5, 0.1], ["#E8845A", "#D86A5A", "#B8567A", "#8A4E8E"][i], "papier", null, [0, 0, 0.05 * (i % 2 ? 1 : -1)]); ([[-2.3, 2.7, 4.6, 1], [2.7, 2.6, 5.2, 2]] as const).forEach(([x, z, h, i]) => arbrePapier(L, page([x, 0, z], 0, D(i)), h, "#B8603A")); for (let i = 0; i < 4; i++) { const x = -2.4 + 1.5 * i + 0.5 * T % 1.5, y = 6.4 + 0.3 * Math.sin(T * 2 + i); for (const g of [-1, 1]) B(L, [x + g * 0.13, y + 0.05, 1.9], [0.3 * q, 0.04, 0.05], "#5A3050", "papier", null, [0, 0, g * (0.3 + 0.35 * Math.sin(T * 7 + i))]); } }
    for (let i = 0; i < 16; i++) { const w = Math.min(1, D(3)); if (w > 0.05) S(L, [-2.2 + 0.3 * i, 0.12, 6.4 + 0.5 * Math.sin(i * 3)], [0.42 * w, 0.24 * w, 0.4 * w], i % 3 ? "#D8924A" : "#E8B05A", "herbe"); } miettes(L, T, e.copains, 1, src, [2.8, 3.2, 2.2], 70, OR, 1.0); miettes(L, T, e.seul5 - 0.02, -1, [-0.9, 1.0, 5.7], [2.6, 4.0, 1.8], 170, OR, 0.72); if (T > e.seul5) pain(L, tr(null, [-1.28, 0.86, 5.55], [0.2, 0.2, 0]), "boule", 0.34, 0.4); for (let i = 0; i < 40; i++) { const w = k01(T, e.seul5 + 0.1 + 0.3 * alea(i), e.seul5 + 0.5 + 0.3 * alea(i)); if (w > 0.05) B(L, [-0.9 + 3.0 * (alea(i * 3) - 0.35), 0.03, 6.0 + 1.6 * alea(i * 5)], [0.09 * w, 0.03, 0.08 * w], OR[i % 4], "mat", null, [0, i, 0]); }
  }
}
// ------------------------------------------------------------------ La fenêtre qui sort du petit pain
export const FEN7: V3 = [1.12, 0, 4.35], RY7 = -0.16, L7 = 1.96, H7 = 2.58, Y7 = 0.42;
/** La vitre debout dans la boutique : dedans, la cour, la nuit bleue, le garçon et son écharpe. `rond` 0..16 de la buée. */
export function vitre7(L: ListeO, M: M4, T: number, rond: number, leve: number, rouge = 1): void {
  for (const x of [-1, 1]) B(L, [x * (L7 / 2 + 0.08), Y7 + H7 / 2, 0], [0.17, H7 + 0.32, 0.2], "#F4F8FF", "bois", M); for (const y of [Y7 - 0.08, Y7 + H7 + 0.08]) B(L, [0, y, 0], [L7 + 0.32, 0.17, 0.2], "#F4F8FF", "bois", M); B(L, [0, Y7 - 0.18, 0.06], [L7 + 0.56, 0.1, 0.42], "#E2EAFA", "bois", M); S(L, [L7 / 2 + 0.06, Y7 + 1.2, 0.17], [0.1, 0.28, 0.1], "#E2B344", "metal", M);
  B(L, [0, Y7 + H7 / 2, -1.15], [L7 + 1.7, H7 + 1.1, 0.06], "#2A4AA0", "lum", M, undefined, 0.62); B(L, [0, Y7 + 0.02, -0.6], [L7 + 0.1, 0.06, 1.1], "#5A74C0", "pave", M); for (const x of [-1, 1]) B(L, [x * (L7 / 2 + 0.04), Y7 + H7 / 2, -0.6], [0.05, H7, 1.1], "#22387E", "mat", M); B(L, [0, Y7 + H7 + 0.02, -0.6], [L7, 0.05, 1.1], "#22387E", "mat", M);
  // l'immeuble d'en face, la lune, l'arbre, le banc
  B(L, [0.52, Y7 + 0.75, -1.05], [0.95, 1.5, 0.12], "#5568B4", "platre", M); for (let i = 0; i < 4; i++) B(L, [0.3 + 0.42 * (i % 2), Y7 + 0.52 + 0.56 * Math.floor(i / 2), -0.98], [0.22, 0.32, 0.03], "#22346E", "lisse", M); S(L, [-0.52, Y7 + 2.05, -1.05], [0.42, 0.42, 0.06], "#FFF3CC", "lum", M, undefined, 1.25); S(L, [-0.42, Y7 + 2.12, -1.0], [0.38, 0.38, 0.06], "#2A4AA0", "lum", M, undefined, 0.62);
  B(L, [-0.76, Y7 + 0.5, -0.86], [0.08, 0.96, 0.08], "#4A3E5E", "bois", M); for (let i = 0; i < 5; i++) B(L, [-0.76 + 0.13 * (i % 2 ? 1 : -1), Y7 + 0.95 + 0.12 * i, -0.86], [0.05, 0.42, 0.05], "#4A3E5E", "bois", M, [0, 0, (i % 2 ? -1 : 1) * 0.7]);
  const e = 0.46, G = tr(M, [0.02, Y7 + 0.05, -0.5]), b: V3 = [0, 0, 0], q = surBanc(T, b, 0, 0.82), z: V3 = [0.02, Y7 + 0.05, -0.5]; for (let i = 0; i < 3; i++) B(L, [0, 0.4 * e * 0.92 - 0.02, (-0.24 + 0.24 * i) * e], [1.5, 0.045, 0.1], "#C88446", "bois", G); for (let i = 0; i < 2; i++) B(L, [0, (0.72 + 0.28 * i) * e, -0.46 * e], [1.5, 0.09, 0.035], "#C88446", "bois", G); for (const x of [-0.6, 0.6]) B(L, [x, 0.09, 0], [0.06, 0.18, 0.34], "#2E3850", "metal", G);
  const petitL = liste(), a = anis([0, 0, 0], 0, { ...q.pose, torse: mel(0.28, 0.02, leve), tete: [0, mel(0.6, -0.12, leve), 0], bg: [-0.75, -0.18, -1.35], bd: [-0.75, -0.18, -1.35] }, leve > 0.5 ? F("grand", "inquiet", "ferme") : F("bas", "triste", "ferme"), { rouge, ombre: 0.12 }, {}, "vu"); personnage(petitL, a, T); const K = tr(M, z, undefined, e);
  for (const n of ["b", "c", "s"] as const) for (const x of petitL[n]) L[n].push({ ...x, m: K.clone().multiply(x.m), nom: false }); for (const x of petitL.p) L.p.push({ ...x, m: K.clone().multiply(x.m) });
  if (rond >= 0) pq(L, [0, Y7 + H7 / 2, 0.03], [L7, H7], texBuee(rond), { M, alpha: true, brut: 0.95 }); B(L, [0, Y7 + H7 / 2, 0.0], [L7, H7, 0.02], "#BFDCF4", "verre", M);
}
/** Le bout du doigt sur la vitre : il suit le rond. */
const surRond = (M: M4, k: number, z = 0.1): V3 => { const a = -PI / 2 + 2 * PI * k, r = ROND.r * L7; return pt(M, [(ROND.u - 0.5) * L7 + Math.cos(a) * r, Y7 + H7 * (1 - ROND.v) - Math.sin(a) * r, z]); };
function septieme(L: ListeO, d: Donnees, T: number, cam: Cam, p: string): void {
  const e = E(d), m = painMordu(d, T), c: V3 = [p === "mordu" ? m.p[0] : -0.55, p === "mordu" ? m.p[1] + 0.3 : p === "moi" ? 1.18 : 1.34, 5.72], k = p === "mordu" ? m.k : 1, souffle = 0.9 + 0.1 * Math.sin(T * 2.2); halo(L, c, cam, 2.0 * k, "bleu", 0.7 * k * souffle, 0.2);
  // une brume bleue coule du pain, sans bruit
  const v = p === "mordu" ? T - e.mord - 0.2 : 5; for (let i = 0; i < 9; i++) { const u = (T * 0.32 + i / 9) % 1; if (u * 1.6 > v) continue; halo(L, [c[0] + 0.55 * Math.sin(i * 2.1) * u + 0.1, c[1] - 1.05 * u * u, c[2] + 0.35 * u], cam, 0.4 + 1.1 * u, "bleu", 0.42 * Math.sin(PI * u)); }
  if (p === "pasfete") { const u = T - e.oeil - 0.36, q: V3 = [c[0] + 0.3, Math.max(0.03, c[1] - 0.2 - 6 * Math.max(0, u) ** 2), 5.9]; if (u > 0) S(L, q, [0.08, 0.06, 0.08], "#D79A4C", "mat"); }
  if (p === "fenetre" || p === "moi") { const o = p === "moi" ? 1 : deplie(T, e.vitre), M = page(FEN7, RY7, o), r = p === "moi" ? 16 : Math.floor(16 * k01(T, e.rond, e.rondFin)); if (o > 0.04) { vitre7(L, M, T, r, p === "moi" ? 1 : 0, p === "moi" ? 1 : 0.15); halo(L, pt(M, [0, Y7 + H7 / 2, 0.1]), cam, 4.4 * o, "bleu", 0.35 * o); }
    if (p === "fenetre" && T > e.rond - 0.42) { // une manche verte entre par le bord droit de l'image, l'index suit le rond
      const x = k01(T, e.rond - 0.4, e.rond), b = surRond(M, k01(T, e.rond, e.rondFin)), a: V3 = [4.4, 2.0, 5.5], f = m3([3.4, 1.9, 5.2], b, x), dir = [f[0] - a[0], f[1] - a[1], f[2] - a[2]] as V3, l = Math.hypot(...dir), n = dir.map((q) => q / l) as V3, at = (s: number): V3 => [f[0] - n[0] * s, f[1] - n[1] * s, f[2] - n[2] * s], ry = -Math.atan2(n[2], n[0]), rz = Math.asin(n[1]), G = (s: number): M4 => tr(null, at(s), [0, ry, rz]); B(L, [0, 0, 0], [0.24, 0.085, 0.085], "#F4CEAA", "peau", G(0.12)); B(L, [0, -0.02, 0], [0.26, 0.24, 0.24], "#F4CEAA", "peau", G(0.34)); B(L, [0, 0, 0], [0.1, 0.32, 0.33], "#A8E0B4", "laine", G(0.52)); for (let i = 0; i < 9; i++) B(L, [0, 0, 0], [0.3, 0.33, 0.34], i % 2 ? "#2E9A5A" : "#38AE68", "laine", G(0.7 + 0.29 * i)); } }
}
// ------------------------------------------------------------------ La chambre : la vitre et les onze soirs
function chambre(L: ListeO, d: Donnees, T: number, cam: Cam, p: string): void {
  const e = E(d), { n, k } = p === "cour" ? { n: 0, k: 1 } : soirDe(d, T), LV = VITRE.x1 - VITRE.x0, HV = VITRE.y1 - VITRE.y0, xc = (VITRE.x0 + VITRE.x1) / 2, yc = (VITRE.y0 + VITRE.y1) / 2, fin = p === "effet" ? k01(T, e.finNuits - 0.3, e.finNuits) : 0;
  // le ciel : la lune avance et grossit de soir en soir
  const lune = (i: number, op: number): void => { const q = Math.round(op * (METEO[i] === "clair" ? 1 : 0.35) * 20) / 20; if (q < 0.05) return; const P: V3 = [-6.6 + 1.16 * i, 8.0 + 1.5 * Math.sin((PI * (i + 1)) / 12), -40]; L.p.push({ m: tr(null, P, undefined, [5.4, 5.4, 1]), tex: texLune(i), alpha: true, opac: q, brut: 1.15 }); halo(L, [P[0], P[1], -39.8], cam, 11, "blanc", 0.35 * q); };
  lune(n, k); if (k < 1 && n) lune(n - 1, 1 - k); const part = (q: string): number => (METEO[n] === q ? k : 0) + (n && METEO[n - 1] === q ? 1 - k : 0), pl = Math.min(1, part("pluie")), ng = Math.min(1, part("neige"));
  if (pl > 0.05) { pluie(L, T, { c: [-0.4, 1.0, -4.0], s: [6, 8, 5] }, Math.round(150 * pl), "#CFE4FF", 0.14, 11); for (let i = 0; i < 22 * pl; i++) { const u = (T * 0.55 + alea(i)) % 1; S(L, [VITRE.x0 + 0.1 + (LV - 0.2) * alea(i * 3), VITRE.y1 - (HV - 0.1) * u, -0.06], [0.05, 0.12, 0.03], "#DCEEFF", "lisse"); } } if (ng > 0.05) neige(L, T, { c: [-0.4, 0.4, -5.5], s: [8, 9, 8] }, Math.round(170 * ng), 1.5);
  // la neige tient un peu sur le banc, l'appui, la cour
  const tapis = p === "cour" ? 0 : fen(n + k, 7, 9, 10, 11.5) * 0.7 + 0.3 * k01(n + k, 7, 9); if (tapis > 0.03) { B(L, [xc, VITRE.y0 + 0.06, -0.24], [LV, 0.03 + 0.12 * tapis, 0.24], "#FFFFFF", "neige"); B(L, [BANC_BAS[0], BAS + 0.4 + 0.86, BANC_BAS[2] - 0.6], [3.0, 0.12 * tapis, 0.16], "#FFFFFF", "neige"); for (let i = 0; i < 30; i++) S(L, [-6 + 11 * alea(i * 3), BAS + 0.01, -11 - 11 * alea(i * 5)], [2.6 * tapis * (0.5 + alea(i)), 0.09 * tapis, 1.5 * tapis], "#EAF2FF", "neige"); }
  // la lampe de la cour, la fenêtre d'Anis (éteinte ; elle s'allume avec la dernière image)
  halo(L, [-3.5, BAS + 4.3, -12.4], cam, 5.2, "or", 0.65, 0.4); halo(L, [-2.2, BAS + 0.5, -12.6], cam, 5.5, "or", 0.3); const fa = 0.18 + 0.82 * fin; B(L, FEN_A_LOIN, [0.98, 1.48, 0.06], "#FFC468", "lum", null, undefined, 1.3 * fa); halo(L, [FEN_A_LOIN[0], FEN_A_LOIN[1], -23.6], cam, 4.4, "or", 0.55 * fin);
  // la vitre, la buée, le compte des soirs du bout du doigt
  const buee = p === "cour" ? 1 : p === "demain" ? 0.85 : (() => { const q = e.nuits, a = q[n], b = q[n + 1] ?? e.finNuits, u = borne((T - a) / Math.max(0.1, b - a)); return 0.5 + 0.5 * Math.sin(PI * borne(u * 1.05)); })(), op = Math.round(Math.max(0.35, buee) * 20) / 20; pq(L, [xc, yc, 0.04], [LV, HV], texBuee(16, p === "cour" ? 0 : n + 1), { alpha: true, opac: op, brut: 0.92 });
  // la poignée de laiton
  B(L, [POIGNEE[0] + 0.06, POIGNEE[1], 0.12], [0.13, 0.42, 0.06], "#E2B344", "metal"); B(L, [POIGNEE[0], POIGNEE[1] - 0.06, 0.24], [0.42, 0.1, 0.1], "#F6CC5A", "metal"); halo(L, [POIGNEE[0], POIGNEE[1] - 0.05, 0.34], cam, 0.8, "or", 0.4);
  // sa petite lampe, et la veste sur la patère quand elle l'a ôtée
  if (p !== "cour") { cy(L, [4.6, 4.3, 0.75], [0.7, 0.55, 0.7], "#FFE0A8", "lum", undefined, null, 1.1, false); halo(L, [4.6, 4.2, 1.0], cam, 4.0, "or", 0.45); poussiere(L, T, { c: [0.6, 2.6, 2.4], s: [4, 4, 2] }, 18); if (p === "effet" && (n === 3 || n === 7)) { B(L, [2.5, 2.1, 0.42], [0.8 * k, 1.5, 0.24], "#F6B02A", "tissu"); B(L, [2.5, 2.62, 0.42], [1.2 * k, 0.4, 0.26], "#D8921A", "tissu"); } }
}
// ------------------------------------------------------------------ La cour, d'en bas
function cour(L: ListeO, d: Donnees, T: number, cam: Cam, p: string): void {
  const e = E(d), A = tr(null, IMM_A.p, [0, IMM_A.ry, 0]), R = tr(null, IMM_R.p, [0, IMM_R.ry, 0]), on = p === "deux" ? k01(T, e.allume, e.allume + 0.5) : p === "gout" || p === "remplis" ? 1 : 0;
  L.p.push({ m: tr(null, [-0.35, 15.5, -34], undefined, [5, 5, 1]), tex: texLune(p === "seul" || p === "garcon" ? 1 : 10), alpha: true, brut: 1.15 });
  const veille = p === "seul" || p === "garcon" ? 0.16 : 0.1; for (const [M, f] of [[A, FEN_A], [R, FEN_R]] as Array<[M4, V3]>) { B(L, [f[0], f[1], 0.125], [0.98, 1.48, 0.03], "#FFC468", "lum", M, undefined, mel(veille, 1.45, on)); B(L, [f[0], f[1], 0.15], [0.06, 1.48, 0.03], "#E4E8F6", "bois", M); if (on > 0) { const q = pt(M, [f[0], f[1], 0.5]); halo(L, q, cam, 5.2, "or", 0.75 * on); } }
  if (on > 0) { const a = pt(A, [FEN_A[0], FEN_A[1], 0.4]), b = pt(R, [FEN_R[0], FEN_R[1], 0.4]); if (p === "deux") rai(L, b, [a[0], a[1], a[2]], 0.7, cam.pos, 0.3 * on); for (let i = 0; i < 46; i++) { const u = (alea(i) + T * 0.12) % 1, q = m3(i % 2 ? a : b, [0, 1.6, 0], u), z = Math.sin(PI * u) * on; S(L, [q[0] + 0.5 * Math.sin(i * 3 + T), q[1] + 0.8 * Math.sin(PI * u) + 0.2 * Math.sin(T * 1.3 + i), q[2]], [0.07 * z, 0.07 * z, 0.07 * z], "#FFE2A0", "lum", null, undefined, 1.5); } }
  halo(L, [-2.7, 4.75, 0.1], cam, 3.8, "or", 0.7, 0.3); halo(L, [-1.6, 0.4, 0.5], cam, 5.0, "or", 0.25); halo(L, [0, 2.0, -12.4], cam, 5.0, "or", 0.5);
  // un peu de neige après les onze soirs
  if (on > 0 || p === "deux") { neige(L, T, { c: [0, 4, 1], s: [8, 9, 7] }, 60, 0.8); for (let i = 0; i < 24; i++) S(L, [-4 + 8 * alea(i * 3), 0.01, -2.4 + 9 * alea(i * 5)], [1.5 * (0.5 + alea(i)), 0.09, 0.8], "#E8F0FF", "neige"); B(L, [BANC_COUR[0], 1.38, -0.62], [3.0, 0.07, 0.13], "#FFFFFF", "neige"); }
  const F1 = p === "seul" || p === "garcon"; if (F1) for (let i = 0; i < 7; i++) { const u = (T * 0.2 + alea(i * 3)) % 1; B(L, [2.4 - 3.6 * u + 0.4 * Math.sin(T * 1.6 + i), 5.4 * (1 - u) + 0.05, -1.2 + 2.5 * alea(i)], [0.2, 0.016, 0.14], ["#D8893A", "#E8B84A"][i % 2], "mat", null, [T * 1.8 + i, i, T]); }
  if (p === "gout" || p === "remplis") { const k = k01(T, e.lueur, e.lueur + 0.7); if (k > 0) for (const x of [-0.385, 0.385]) { const c: V3 = [x, 1.1, 0.86]; halo(L, c, cam, 1.5 * k, "or", 0.8 * k, 0.12); rayons(L, [c[0], c[1], c[2] - 0.05], cam, 1.7 * k, T * 0.3 + x, 0.4 * k); for (let i = 0; i < 12; i++) { const u = (T * 0.4 + alea(i * 3 + (x > 0 ? 50 : 0))) % 1; S(L, [c[0] + 0.36 * Math.sin(i * 2.1 + T), c[1] + 0.85 * u, c[2] + 0.1], [0.04, 0.04, 0.04], "#FFE2A0", "lum", null, undefined, 1.7 * Math.sin(PI * u) * k); } } }
}
// ------------------------------------------------------------------ La rue
function rueVie(L: ListeO, d: Donnees, T: number, cam: Cam, p: string): void {
  const e = E(d), fin = p === "question" || p === "ardoise"; pq(L, [-0.7, 0.026, 4.9], [5.6, 5.6], texReflet(), { r: [-PI / 2, 0, 0], alpha: true, additif: true, brut: 1, opac: 0.8 }); pq(L, [-0.8, 0.1, 1.5], [5.0, 2.4], texReflet(), { r: [-PI / 2, 0, 0], alpha: true, additif: true, brut: 1, opac: 0.6 }); pq(L, [2.4, 0.024, 4.6], [2.0, 4.6], texReflet(), { r: [-PI / 2, 0, 0], alpha: true, additif: true, brut: 1, opac: 0.5 });
  halo(L, [-0.8, 2.3, 0.3], cam, 7.0, "or", 0.35); halo(L, [0, 4.9, 0.5], cam, 6.4, "feu", 0.3);
  const k = p === "ardoise" ? Math.max(0, Math.min(9, Math.round(9 * borne((T - e.ecrit) / (e.ecritFin - e.ecrit))))) : 0; pq(L, [0, 0, 0], [1.24, 1.6], texArdoise(p === "ardoise" ? Math.max(1, k) : p === "question" ? 1 : 0), { M: poseArdoise(), rug: 0.9 }); void ARDOISE;
  if (p === "garde") { veloDame(L, d, T); const c: V3 = [-0.95, 1.75, -1.0]; halo(L, c, cam, 2.4 * k01(T, e.dame, e.dame + 0.4), "bleu", 0.55); }
  if (fin) { neige(L, T, { c: [0, 4, 6], s: [8, 9, 6] }, 60, 0.8); for (const x of [-0.385, 0.385]) halo(L, [BANC_RUE[0] + x, 1.1, BANC_RUE[2] + 0.86], cam, 1.0, "or", 0.55, 0.12); }
  L.p.push({ m: tr(null, [-9, 21, -30], undefined, [6, 6, 1]), tex: texLune(2), alpha: true, brut: 1.1 });
}
/** Lueurs des pains : elles respirent, chacune à son rythme (jamais un clignotement). */
function lueurs(L: ListeO, ou: string, T: number, cam: Cam, f = 1): void { fixe(ou); (LUEURS[ou] ?? []).forEach((q, i) => halo(L, [q.p[0], q.p[1] + 0.02 * Math.sin(T * 1.6 + i), q.p[2]], cam, q.e * (0.95 + 0.12 * Math.sin(T * 1.5 + i * 1.7)), q.c, f * (0.42 + 0.12 * Math.sin(T * 1.9 + i * 2.3)))); }
function braises(L: ListeO, T: number, cam: Cam, f: number): void { for (let i = 0; i < 9; i++) { const h = 0.32 + 0.14 * Math.sin(T * 5.2 + i * 1.9); S(L, [FOUR[0] - 0.76 + i * 0.19, 1.42 + h * 0.4, FOUR[2] + 1.2], [0.2, h, 0.05], i % 2 ? "#FFB03A" : "#FF8A2A", "lum", null, undefined, 1.7 * f); } halo(L, [FOUR[0], 1.75, FOUR[2] + 1.5], cam, 4.2, "feu", 0.6 * f); }

/** Miniature : reconnue à son champ, dont la décimale est « ,07 » (aucun autre plan n'en a). */
export const miniature = (cam: { fov?: number }): boolean => Math.abs(((cam.fov ?? 0) % 1) - 0.07) < 1e-6;
function mini(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  if (Math.round(T) === 201) {
    BALL.forEach(([x, y, z, s], i) => { if (Math.abs(x) < 1.0 && y < 4.8) return; ballon(L, [x * 0.95, y * 0.8 + 0.3, z - 0.6], s * 0.8, BALLONS[i % 6], 0.4, i); });
    const q: V3 = [0, 1.08, 5.95]; pain(L, tr(null, [0, 0.62, 5.8], [0, 0, 0]), "croissant", 1.5, 1.1, "#FFD36A"); halo(L, q, cam, 3.6, "or", 0.95, 0.1); rayons(L, [0, 1.1, 5.45], cam, 7.5, 0.2, 1); rayons(L, [0, 1.1, 5.5], cam, 5.0, 0.55, 0.7); miettes(L, 0.62, 0, 1, q, [2.4, 3.4, 1.6], 170, [...OR, "#C97B2E"], 1.3); void d; return;
  }
  // 2 : LE petit pain, ouvert ; la fenêtre bleue s'en échappe, le garçon à l'écharpe rouge est dedans
  const M = tr(null, [0, 0, 5], [0, 0, 0]); B(L, [0, 0.5, 5.2], [7, 1.0, 3.6], "#8A4E2C", "bois"); B(L, [0, 1.02, 5.2], [7.2, 0.1, 3.8], "#FFF0D6", "lisse"); petit(L, tr(M, [0, 1.06, 0.5], [0.04, -0.12, 0]), 3.0, 1.0, "#7CC4FF"); halo(L, [0, 2.4, 5.6], cam, 6.0, "bleu", 0.7); rayons(L, [0, 2.3, 4.5], cam, 8.5, 0.3, 0.55);
  const V = tr(M, [0, 2.02, 0.42], undefined, 1.18), W2 = 2.3, HH = 2.5; for (const x of [-1, 1]) B(L, [x * (W2 / 2 + 0.08), HH / 2, 0], [0.18, HH + 0.32, 0.2], "#F4F8FF", "bois", V); for (const y of [-0.08, HH + 0.08]) B(L, [0, y, 0], [W2 + 0.34, 0.18, 0.2], "#F4F8FF", "bois", V); B(L, [0, HH / 2, -1.3], [W2 + 2, HH + 1.4, 0.06], "#2A50B4", "lum", V, undefined, 0.8); S(L, [0.72, HH - 0.42, -1.2], [0.5, 0.5, 0.06], "#FFF3CC", "lum", V, undefined, 1.3); S(L, [0.84, HH - 0.34, -1.14], [0.45, 0.45, 0.06], "#2A50B4", "lum", V, undefined, 0.8); for (let i = 0; i < 9; i++) S(L, [-1 + 2 * alea(i * 3), HH - 0.2 - 1.0 * alea(i * 5), -1.2], [0.05, 0.05, 0.03], "#FFFFFF", "lum", V, undefined, 1.4); B(L, [-0.85, 0.7, -1.1], [0.95, 1.4, 0.1], "#5568B4", "platre", V);
  const pl = liste(), a = anis([0, 0, 0], 0, { torse: 0.02, tete: [0.12, -0.02, 0.05], bg: [-0.5, 0.0, -1.0], bd: [-0.5, 0.0, -1.0], jg: [0, 0, 0], jd: [0, 0, 0] }, F("grand", "inquiet", "ferme"), {}, {}, "vu"); personnage(pl, a, 0.3); const K = tr(V, [0, -1.42, -0.62], undefined, 1.36); for (const n of ["b", "c", "s"] as const) for (const x of pl[n]) L[n].push({ ...x, m: K.clone().multiply(x.m), nom: false }); for (const x of pl.p) L.p.push({ ...x, m: K.clone().multiply(x.m) });
}
export function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  const L = liste(), e = E(d); if (T >= MINI || miniature(cam)) { if (T >= MINI) { lueurs(L, "boutique", 0.4, cam, 0.8); braises(L, 0.4, cam, 0.8); mini(L, d, T, cam); return L; } }
  const p = H.seg(d, T);
  if (ou === "boutique") {
    const sombre = ["mordu", "pasfete", "fenetre", "moi"].includes(p); lueurs(L, "boutique", T, cam, sombre ? 0.55 : ["craque", "chapeau", "souffle", "bougies", "tarte", "personne", "pique", "neige", "copains"].includes(p) ? 0.6 : 1); braises(L, T, cam, sombre ? 0.6 : 1);
    if (["craque", "chapeau", "souffle", "bougies", "tarte", "personne"].includes(p)) fete(L, d, T, cam, p); else if (["velo", "finale", "chaud"].includes(p)) vitrineChaude(L, d, T, cam, p); else if (["soirs", "pique", "neige", "copains"].includes(p)) soirees(L, d, T, cam, p); else if (sombre) septieme(L, d, T, cam, p); if (!sombre) poussiere(L, T, { c: [0, 3.4, 3.4], s: [6, 5, 5] }, 26);
    if (p === "moche" || p === "pourtoi") petit(L, tr(null, (() => { const h = COMPTOIR.h, u = k01(T, e.pousse, e.pousseFin); return [mel(0.24, -0.26, u), h, 0.62] as V3; })(), [0, -0.3 + 0.25 * k01(T, e.pousse, e.pousseFin), 0]), 0.62);
  }
  if (ou === "rue") { lueurs(L, "rue", T, cam, 1); rueVie(L, d, T, cam, p); }
  if (ou === "ecole") poussiere(L, T, { c: [0, 2.4, 2], s: [6, 4, 6] }, 16);
  if (ou === "chambre") chambre(L, d, T, cam, p);
  if (ou === "cour") cour(L, d, T, cam, p);
  if (ou === "porte") { const M = tr(null, FACADE.p, [0, FACADE.ry, 0]), l = pt(M, [-1.42, 2.86, 0.7]); halo(L, l, cam, 2.6, "or", 0.75); halo(L, pt(M, [0, 6.6, 0.5]), cam, 4.0, "or", 0.35); const s = pt(M, [SONNETTE[0] + 0.13, SONNETTE[1] + 0.27, SONNETTE[2] + 0.12]), u = T - e.sonne; halo(L, s, cam, 0.6 + 0.7 * fen(T, e.sonne - 0.05, e.sonne + 0.1, e.sonne + 0.5, e.sonne + 0.9), "or", 0.7); if (u > 0 && u < 0.9) for (let i = 0; i < 3; i++) { const v = borne(u * 1.8 - 0.25 * i); if (v > 0 && v < 1) for (let j = 0; j < 10; j++) { const a = (j / 10) * 2 * PI; B(L, [SONNETTE[0] + 0.13 + Math.cos(a) * (0.2 + 0.7 * v), SONNETTE[1] + 0.27 + Math.sin(a) * (0.2 + 0.7 * v), SONNETTE[2] + 0.1], [0.12, 0.03, 0.02], "#FFE08A", "lum", M, [0, 0, a + PI / 2], 1.4 * (1 - v)); } }
    const o = k01(T, e.ouvre, e.ouvre + 0.3); if (o > 0) halo(L, pt(M, [0, 1.9, -0.9]), cam, 5.0, "or", 0.5 * o); neige(L, T, { c: [0, 4, 3], s: [8, 9, 6] }, 46, 0.8); }
  void t; return L;
}
