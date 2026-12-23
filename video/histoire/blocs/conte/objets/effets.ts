/** « Les objets ont la rage » (humour-objets) — tout ce qui vole, brille, goutte ou déborde : le froid, les miettes, le concert, et LE DÉGIVRAGE (glaçons au ralenti, cascade, petits pois). */
import { PI, alea, borne, fen, k01, mel, pt, tr, type V3 } from "../fleurs/poses";
import { bx, cy, devant, eclats, gouttes, liste, poussiere, pq, rai, sp, tube, vapeur, type ListeO } from "./outils";
import { teteN } from "./acteurs";
import { CANAPE1, E, FRIGO1, FRIGO2, H, H_NUIT, HS, NUIT, RF1, RF2, eau, type Donnees } from "./histoire";
import { ARDOISE, BANC, BOITE, POUBELLE, REVERBERE } from "./lieux";
import { corpsFrigo } from "./vivants";
import { LAMPE_I } from "./jeu";

type Cam = { pos: V3; look: V3; fov: number };
const h = (T: number, f: number, g = 0) => Math.sin(T * f + g);
const FROID = ["#E8F8FF", "#BFE8FA", "#FFFFFF"], EAU = "#6CC6F0";
/** Petite bulle de parole sans texte : trois points (les objets se parlent). */
function bulle(L: ListeO, p: V3, cam: Cam, k: number, T: number, g: number, s: 1 | -1): void {
  if (k < 0.04) return; const M = tr(null, p, [0, Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]), 0.05 * h(T, 5, g)], k); bx(L, [0, 0, 0], [0.78, 0.46, 0.05], "#FFFDF4", "mat", undefined, M, undefined, false); bx(L, [s * 0.2, -0.28, 0], [0.16, 0.16, 0.05], "#FFFDF4", "mat", [0, 0, PI / 4], M, undefined, false); for (let i = 0; i < 3; i++) sp(L, [-0.2 + i * 0.2, 0.05 * Math.abs(h(T, 9, i * 0.8)), 0.04], [0.12, 0.12, 0.05], "#D8403A", "mat", undefined, M);
}
/** Traits de choc autour d'un point, tournés vers la caméra. */
function choc(L: ListeO, p: V3, cam: Cam, k: number, r: number, c = "#FFE27A", n = 9): void { if (k <= 0 || k >= 1) return; const M = tr(null, p, [0, Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]), 0]); for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI + 0.2, q = r * (0.75 + 0.55 * k); bx(L, [Math.cos(a) * q, Math.sin(a) * q, 0], [r * 0.34 * (1 - k), 0.05, 0.03], c, "lum", [0, 0, a], M, 1.1, false); } }
/** L'eau dans le salon : une nappe, des rides, des glaçons et des petits pois qui flottent. */
function nappe(L: ListeO, d: Donnees, T: number): void {
  const y = eau(d, T); if (y < 0.01) return; bx(L, [0, y / 2, 2.7], [6.7, y, 11.4], EAU, "verre", undefined, null, undefined, false);
  for (let i = 0; i < 34; i++) { const u = (T * 0.16 + alea(i * 3)) % 1, x = -3.1 + 6.2 * alea(i * 5), z = -2.6 + 10 * alea(i * 7), a = 0.4 * Math.sin(PI * u); bx(L, [x + 0.2 * h(T, 0.9, i), y + 0.012, z], [0.7 * a + 0.05, 0.012, 0.05], "#E4F8FF", "lum", [0, 0.4 * h(i, 3), 0], null, 0.7, false); }
  const k = k01(T, E(d).craque + 0.9, E(d).craque + 1.6); for (let i = 0; i < 26; i++) { const x = -2.7 + 5.4 * alea(i * 11), z = -0.6 + 6.0 * alea(i * 13), e = 0.17 + 0.1 * alea(i * 17); if (Math.hypot(x + 0.28, z - 1.1) < 0.6) continue; bx(L, [x + 0.12 * h(T, 0.7, i), y + 0.05 + 0.03 * h(T, 2.1, i) - 0.4 * (1 - k), z], [e, e, e], "#DDF4FF", "verre", [0.2 * h(T, 1.3, i), i + 0.3 * h(T, 0.5, i), 0.2], null, undefined, false); }
  for (let i = 0; i < 60; i++) { const x = -2.7 + 5.4 * alea(i * 19), z = -0.6 + 6.2 * alea(i * 23); sp(L, [x + 0.1 * h(T, 0.8, i), y + 0.03 + 0.02 * h(T, 2.6, i) - 0.4 * (1 - k), z], [0.1, 0.1, 0.1], i % 5 ? "#7CC84A" : "#F28A3A", "lisse"); }
}
/** Le dégivrage : cascade par la bouche et par la grande porte, glaçons au ralenti, petits pois en éventail. */
function deluge(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), t0 = e.craque, B = corpsFrigo({ p: FRIGO2, ry: RF2 + 0.12 }), dir: V3 = [Math.sin(RF2), 0, Math.cos(RF2)], P1 = pt(B, [0, 2.36, 1.25]), P2 = pt(B, [0, 1.25, 0.75]), P3 = pt(B, [0, 3.2, 0.4]);
  const k = k01(T, t0, t0 + 0.16);
  if (k > 0) {
    // la cascade : deux nappes d'eau courbes (la bouche, la grande porte) dont les bandes claires défilent, des filets d'écume par-dessus, des bouillons sur les bords
    const chute = (y0: number, z0: number, l: number, w0: number, w1: number, n: number, bosse: number, g: number): void => {
      const R = (q: number): [number, number] => [y0 + bosse * q - (y0 + bosse - 0.08) * q * q, z0 + l * q], large = (q: number) => mel(w0, w1, q) * (1 + 0.05 * h(T, 19, q * 9 + g));
      for (let i = 0; i < n; i++) { const q0 = i / n, q1 = (i + 1) / n; if (q0 > k) break; const [ya, za] = R(q0), [yb, zb] = R(q1), lo = Math.hypot(yb - ya, zb - za) * 1.12, b_ = (((i - Math.floor(T * 26)) % 4) + 4) % 4; bx(L, [0.05 * h(T, 8, q0 * 5 + g), (ya + yb) / 2, (za + zb) / 2], [large(q0), 0.12, lo], b_ === 0 ? "#8CD6F6" : b_ === 2 ? "#66C0EC" : "#78CCF2", "lisse", [Math.atan2(ya - yb, zb - za), 0, 0], B, undefined, false); for (const c of [-1, 1]) { const r = 0.14 + 0.24 * alea(i * 7 + c + g + Math.floor(T * 15)); sp(L, [c * large(q0) * (0.47 + 0.07 * alea(i * 3 + c + g)), ya + 0.08 * h(T, 14, i * 2 + c), za], [r, r * 0.85, r], (i + c) % 3 ? "#E8F8FF" : "#A6E2FA", "lisse", undefined, B); } }
      for (let j = 0; j < 38; j++) { const u = (T * (1.6 + 0.7 * alea(j * 5 + g)) + alea(j * 3 + g)) % 1; if (u > k) continue; const v = Math.min(1, u + 0.08 + 0.2 * alea(j * 11 + g)), x = (alea(j * 7 + g) - 0.5) * 0.9 + 0.03 * h(T, 9, j), A = R(u), Z = R(v); tube(L, pt(B, [x * large(u), A[0] + 0.09, A[1] + 0.05]), pt(B, [x * large(v), Z[0] + 0.09, Z[1] + 0.05]), 0.02 + 0.045 * alea(j * 13 + g), j % 3 ? "#C2EBFC" : "#F6FDFF", "lisse"); }
    };
    chute(2.26, 1.12, 1.75, 1.0, 1.9, 12, 0.34, 1); chute(1.15, 0.62, 1.15, 1.15, 1.7, 8, 0.1, 30);
    // l'écume, au pied de la cascade
    for (let i = 0; i < 26; i++) { const u = (T * 2 + alea(i * 3)) % 1, a = -1.4 + 2.8 * alea(i * 5); sp(L, pt(B, [Math.sin(a) * (0.7 + 0.9 * u), 0.12 + 0.6 * u * (1 - u) * 2, 1.9 + Math.cos(a) * (0.3 + 0.9 * u)]), [0.3 * (1 - u) + 0.06, 0.24 * (1 - u) + 0.05, 0.3 * (1 - u) + 0.06], i % 3 ? "#F2FCFF" : "#C4ECFC", "lisse"); }
  }
  // glaçons et petits pois partent en deux gerbes, de part et d'autre : la tête du frigo reste lisible au milieu
  for (const c of [-1, 1]) { const g0 = pt(B, [c * 0.72, 1.5, 0.85]), a0 = RF2 + (c > 0 ? 1.8 : -0.95), D: V3 = [Math.sin(a0), 0, Math.cos(a0)]; eclats(L, T, t0 + 0.03 * (c + 1), g0, { n: 34, v: 5.2, dir: [D[0], c > 0 ? 0.45 : 0.95, D[2]], c: ["#DDF4FF", "#A8E0FA", "#F4FCFF"], k: "lisse", e: 0.27, plat: false, temps: 0.55, g: 100 + 90 * c, sol: 0.05 }); }
  eclats(L, T, t0 + 0.05, P2, { n: 20, v: 4.4, dir: [dir[0], 0.35, dir[2]], c: ["#DDF4FF", "#A8E0FA"], k: "lisse", e: 0.24, plat: false, temps: 0.55, g: 200, sol: 0.05 });
  for (let i = 0; i < 90; i++) { const t = (T - t0 - 0.05 - 0.25 * alea(i * 3)) * 0.62; if (t < 0) continue; const c = i % 2 ? 1 : -1, a = RF2 + (c > 0 ? 1.5 + 0.5 * alea(i * 5) : -0.5 - 1.0 * alea(i * 5)), v = 2.5 + 3.6 * alea(i * 7), y = P2[1] + 0.35 + (c > 0 ? 1.4 + 2 * alea(i * 11) : 3.4 + 3 * alea(i * 11)) * t - 7 * t * t; if (y < 0.1) continue; sp(L, [P2[0] + Math.sin(a) * v * t, y, P2[2] + Math.cos(a) * v * t], [0.13, 0.13, 0.13], i % 6 ? "#7CC84A" : "#F28A3A", "lisse"); }
  gouttes(L, T, t0, P2, { n: 60, v: 6, dir: [dir[0], 0.35, dir[2]], c: "#A8E2FC", e: 0.17, duree: 0.8 }); gouttes(L, T, t0 + 0.05, P3, { n: 10, v: 4, dir: [0, 1, 0.2], c: "#C8EEFF", e: 0.13, duree: 0.5, g: 90 });
  // trois boîtes de surgelés sans marque
  for (let i = 0; i < 3; i++) { const t = (T - t0 - 0.08 * i) * 0.6; if (t < 0) continue; const x = P2[0] + [-3.8, -4.6, -2.9][i] * t, y = P2[1] + 0.2 + (6.7 - i * 0.25) * t - 7 * t * t, z = P2[2] + (3.4 + 0.8 * i) * t; if (y > 0.1) bx(L, [x, y, z], [0.5, 0.36, 0.12], ["#F6BE22", "#5AB0A8", "#E4508A"][i], "papier", [t * 7, i + t * 3, t * 4], null, undefined, false); }
  // deux glaçons passent devant l'objectif
  for (let i = 0; i < 3; i++) { const u = (T - t0 - 0.25 - 0.3 * i) / 0.75; if (u < 0 || u > 1) continue; const p = devant(cam, mel(0.75 - 0.5 * i, -0.85 + 0.5 * i, u), -0.3 - 1.0 * u * u, 1.7); bx(L, p, [0.16, 0.16, 0.16], "#E8F8FF", "verre", [u * 4 + i, u * 5, 0.3], null, undefined, false); }
}
export function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  const L = liste(), p = H.seg(d, T), e = E(d);
  if (ou === "cuisine" || ou === "bac") {
    const B = corpsFrigo({ p: FRIGO1, ry: RF1 }), ouvert = p === "s1p1" ? 1 - k01(T, 0.8, 1.0) : p === "s2p2" || p === "s2p3" ? k01(T, e.ouvre, e.ouvre + 0.3) : 0;
    if (ouvert > 0.05 && ou === "cuisine") { vapeur(L, pt(B, [-0.2, 0.25, 1.1]), T, cam.pos, { n: 5, h: 0.7, r: 0.8, force: 0.3 * ouvert, vite: 0.5 }); vapeur(L, pt(B, [0.45, 0.3, 1.2]), T + 0.4, cam.pos, { n: 4, h: 0.6, r: 0.7, force: 0.26 * ouvert, vite: 0.6 }); }
    if (p === "s1p1") { const q = teteN(d, T); choc(L, [q[0], q[1] + 0.1, q[2]], cam, k01(T, 0.0, 0.3), 0.72); choc(L, pt(B, [0, 1.3, 0.9]), cam, k01(T, 0.98, 1.16), 1.2, "#FFFFFF", 12); for (let i = 0; i < 16; i++) { const u = borne((T + 0.12 * alea(i * 3)) / (0.6 + 0.4 * alea(i * 5))), r = (0.03 + 0.05 * alea(i * 7)) * (1 - 0.7 * u); if (u >= 1) continue; sp(L, pt(B, [-0.75 + 0.95 * alea(i * 11), 2.1 + (0.2 + 0.9 * alea(i * 13)) * u - 1.7 * u * u, 1.3 + (0.5 + 0.8 * alea(i * 17)) * u]), [r, r * 1.3, r], "#DFF6FF", "lisse"); } }
    if (p === "s1p2") { eclats(L, T, e.baton + 0.02, [ARDOISE[0] + 0.24, ARDOISE[1] - 0.2, ARDOISE[2] + 0.12], { n: 26, v: 1.2, dir: [0, 0.3, 0.4], c: ["#FFFFFF", "#EDE8DC"], k: "mat", e: 0.05, g: 7 }); choc(L, [ARDOISE[0] + 0.2, ARDOISE[1] - 0.15, ARDOISE[2] + 0.1], cam, k01(T, e.baton + 0.16, e.baton + 0.4), 0.45); }
    
    poussiere(L, T, { c: [0.6, 2.4, 1.0], s: [4, 3, 3] }, 22, "#FFE8C0", 0.7);
  }
  if (ou === "rue") { const k = fen(T, e.cancan, e.cancan + 0.15, e.cancan + 0.45, e.cancan + 0.55); bulle(L, [REVERBERE[0] + 0.55, 4.5, REVERBERE[2] + 0.4], cam, k, T, 0, -1); bulle(L, [BOITE[0] + 0.1, 2.35, BOITE[2]], cam, k * 0.9, T, 1, -1); bulle(L, [BANC[0] - 0.1, 2.35, BANC[2]], cam, k * 0.95, T, 2, 1); bulle(L, [POUBELLE[0], 2.1, POUBELLE[2]], cam, k * 0.8, T, 3, 1); for (let i = 0; i < 4; i++) { const u = (T * 0.09 + i * 0.27) % 1, a = Math.sin(T * 9 + i); for (const s of [-1, 1]) bx(L, [-4 + 9 * u + s * 0.09, 5.4 + 0.4 * i + 0.2 * h(T, 2, i), -9 - i], [0.2, 0.025, 0.07], "#4A4A5A", "mat", [0, 0, s * 0.5 * a], null, undefined, false); } }
  if (ou === "salon") {
    if (p !== "s4p3") poussiere(L, T, { c: [-1.4, 2.4, 0], s: [3, 2.6, 2.4] }, 30, "#FFF0C8", 1);
    eclats(L, T, e.ressort, [CANAPE1[0] + 1.0, HS + 0.1, CANAPE1[2] + 0.42], { n: 46, v: 3.6, dir: [0, 1.0, 0.25], c: ["#F6DA9A", "#FFF2D0", "#E8B45A"], k: "mat", e: 0.12, plat: false, g: 11, sol: 0.05 }); choc(L, [CANAPE1[0] + 1.02, HS + 0.8, CANAPE1[2] + 0.42], cam, k01(T, e.ressort + 0.02, e.ressort + 0.3), 0.55);
    if (p === "s4p3") { const k = k01(T, e.pouf, e.pouf + 0.35); choc(L, [CANAPE1[0], 1.1, CANAPE1[2] + 0.6], cam, k, 1.5, "#FFF2D0", 14); for (let i = 0; i < 12; i++) { const a = i * 0.55, u = borne((T - e.pouf) / 0.6); if (u > 0 && u < 1) sp(L, [CANAPE1[0] + (0.9 + 1.0 * u) * Math.cos(a), 0.7 + 0.5 * Math.sin(a) * u, CANAPE1[2] + 0.5 + 0.5 * u], [0.26 * (1 - u), 0.26 * (1 - u), 0.26 * (1 - u)], "#FFF6E4", "mat"); } eclats(L, T, e.pouf, [0, HS + 0.15, CANAPE1[2] + 0.3], { n: 40, v: 3.2, dir: [0, 1.1, 0.5], c: ["#F6DA9A", "#FFF2D0", "#24262E"], k: "mat", e: 0.11, plat: false, g: 61, sol: 0.05 }); }
  }
  if (ou === "bain") { if (p.startsWith("s5")) { const q = LAMPE_I(T); rai(L, [q[0], q[1] - 0.2, q[2]], [0.8, 0.6, 0.4], 0.95, cam.pos, p === "s5p2" ? 0.07 : 0.16); poussiere(L, T, { c: [0.6, 2.2, 0.6], s: [1.4, 2.4, 1.2] }, 26, "#FFF0C8", 1); } if (p === "s5p3") { for (let i = 0; i < 3; i++) { const u = (T * 0.8 + i / 3) % 1; const M = tr(null, [0.5 + 0.35 * u + 0.1 * h(T, 4, i), 1.35 + 0.9 * u, -1.0], [0, 0, 0.2 * h(T, 5, i)], 0.9 * Math.sin(PI * u)); sp(L, [0, 0, 0], [0.13, 0.1, 0.06], "#2A2430", "mat", [0, 0, 0.4], M); bx(L, [0.055, 0.15, 0], [0.025, 0.3, 0.03], "#2A2430", "mat", undefined, M, undefined, false); bx(L, [0.1, 0.27, 0], [0.12, 0.04, 0.03], "#2A2430", "mat", [0, 0, -0.5], M, undefined, false); } choc(L, [0.36, 0.45, -1.05], cam, k01(T, e.slurp + 0.18, e.slurp + 0.42), 0.4, "#FFFFFF", 10); } }
  if (ou === "concert") { const q = teteN(d, T); for (let i = 0; i < 4; i++) { const x = -1.8 + i * 1.2, b = 0.5 * h(T, 5, i * 1.3); rai(L, [x, 4.7, -1.6], [x * 0.5 + b, 0.4, 0.4], 0.6, cam.pos, 0.35); } for (let i = 0; i < 60; i++) { const u = (alea(i * 3) + T * 0.5) % 1; bx(L, [-2 + 4 * alea(i * 5), 4.4 - 4.2 * u, -1 + 2.6 * alea(i * 7)], [0.09, 0.02, 0.06], ["#F6BE22", "#F0568C", "#5AB0A8", "#FBF7EE"][i % 4], "mat", [T * 5 + i, i, T * 3], null, undefined, false); } choc(L, [q[0], q[1], q[2]], cam, (T * 3.3) % 1, 0.75, "#F6BE22", 10); }
  if (ou === "chambre") { const s = p === "s7p1" ? fen(T, e.sonne, e.sonne + 0.04, e.tape - 0.06, e.tape - 0.01) : 0, P: V3 = [NUIT[0], H_NUIT + 0.75, NUIT[2] + 0.2]; if (s > 0.1) for (let j = 0; j < 2; j++) choc(L, P, cam, (T * 2.6 + j * 0.5) % 1, 0.8, "#FF8A5A", 11); choc(L, P, cam, k01(T, e.tape, e.tape + 0.22), 0.7, "#FFFFFF", 9); if (p === "s7p1" && T > e.tape) eclats(L, T, e.tape, P, { n: 8, v: 2.2, dir: [0.2, 0.9, 0.5], c: ["#D8DEE4", "#F2C46A"], k: "metal", e: 0.09, plat: false, g: 5, sol: 0.05 }); if (p === "s7p2") for (let i = 0; i < 2; i++) { const u = (T * 0.5 + i / 2) % 1; vapeur(L, [NUIT[0], H_NUIT + 0.5, NUIT[2] + 0.4], T, cam.pos, { n: 2, h: 0.3, r: 0.2, force: 0.12 * u }); } }
  if (ou === "palier" || ou === "couloir") poussiere(L, T, { c: [0, 2.2, -2.4], s: [2.6, 3, 5] }, 26, "#FFE8C0", 0.8);
  if (ou === "reunion" || ou === "seuil") {
    const al = p === "s8p2" ? k01(T, e.lampe, e.lampe + 0.06) : p === "s8p3" ? 0 : 1; if (al > 0.1 && p !== "s10p4") rai(L, [0.16, 2.9, -1.9], [-0.3, 0.5, 0.6], 0.75, cam.pos, 0.2 * al); poussiere(L, T, { c: [0, 2.2, 0.4], s: [4, 3, 3] }, 26, "#FFE8C0", 0.9);
    // sa bouilloire fume de rage
    if (p !== "s10p4") vapeur(L, [-1.24, 1.15, 1.75], T, cam.pos, { n: 4, h: 0.8, r: 0.3, force: p === "s8p2" || p === "s9p1" || p === "s8p4" ? 0.35 : 0.18, vite: 0.8 });
    if (p === "s10p2") { const P = pt(corpsFrigo({ p: FRIGO2, ry: RF2 }), [-0.45, 1.75, 1.0]); for (let i = 0; i < 6; i++) { const u = borne((T - e.m1 - 0.25 - i * 0.07) / 0.9); if (u > 0 && u < 1) coeur(L, [P[0] + (i - 2.5) * 0.16 + 0.08 * h(T, 6, i), P[1] + 1.1 * u, P[2] + 0.1], 0.2 * Math.sin(PI * u)); } }
    if (p === "s10p3" || p === "s10p4") { const q = teteN(d, T), t0 = p === "s10p3" ? e.m2 + 0.25 : e.micro + 0.1; for (let i = 0; i < 7; i++) { const u = borne((T - t0 - i * 0.08) / 0.9); if (u > 0 && u < 1) coeur(L, [q[0] + (i - 3) * 0.32, q[1] + 0.35 + 0.8 * u, q[2] + 0.1], 0.2 * Math.sin(PI * u)); } }
    if (p === "s11p1") { const q = teteN(d, T), a: V3 = [q[0] + 0.12, 3.5, q[2] + 0.36], u = borne((T - e.goutte + 0.2) / 0.2); if (T < e.goutte) sp(L, [a[0], mel(3.5, q[1] + 0.06, u * u), a[2]], [0.16, 0.24, 0.16], "#8FD6F8", "lisse"); else gouttes(L, T, e.goutte, [q[0] + 0.05, q[1] + 0.05, q[2] + 0.44], { n: 14, v: 2.2, dir: [0, 0.8, 0.5], c: "#8FD6F8", e: 0.11, duree: 0.03 }); }
  }
  if (ou === "deluge") {
    if (p === "s11p3") deluge(L, d, T, cam); nappe(L, d, T);
    if (p !== "s11p3") { for (let i = 0; i < 12; i++) { const u = (T * 0.8 + alea(i * 3)) % 1, x = -2.4 + 4.8 * alea(i * 5), z = -1 + 4 * alea(i * 7); if (Math.hypot(x + 0.28, z - 1.1) < 0.5) continue; sp(L, [x, 4.8 - 4.4 * u * u, z], [0.08, 0.15, 0.08], "#A8E2FC", "lisse"); } vapeur(L, [1.0, 0.6, 0.1], T, cam.pos, { n: 5, h: 1.2, r: 0.7, force: 0.2, vite: 0.3 }); }
    if (p === "s12p2") { const Y = pt(corpsFrigo({ p: FRIGO2, ry: RF2, pen: 0.04 }), [-0.42, 1.95, 1.55]); choc(L, Y, cam, k01(T, e.pardon + 0.02, e.pardon + 0.3), 0.6, "#FFE27A", 12); }
  }
  void cy; void pq; void FROID; return L;
}
/** Petit cœur en trois pièces. */
function coeur(L: ListeO, p: V3, e: number): void { if (e < 0.02) return; for (const s of [-1, 1]) sp(L, [p[0] + s * e * 0.32, p[1] + e * 0.18, p[2]], [e * 0.72, e * 0.72, e * 0.3], "#F0506E", "lum", undefined, null, 0.9); bx(L, [p[0], p[1], p[2]], [e * 0.72, e * 0.72, e * 0.26], "#F0506E", "lum", [0, 0, PI / 4], null, 0.9, false); }
