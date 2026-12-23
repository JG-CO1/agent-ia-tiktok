/** « Règle n°22 » (fenetre) — ce qui bouge sans compter pour la physique : vitres noires qui deviennent or, neige soulevée, empreintes, fumées, bougie, guirlande soulevée, traînée d'or. PUR. */
import { eclats, neige, vapeur } from "../atelier/decors";
import { bx, cable, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { texHalo, texHaloChaud } from "../atelier/toile";
import { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type V3 } from "../fleurs/poses";
import { glisseVerre, sqDe, tremble } from "./acteurs";
import { BAIE, BAIES, FOND_TRACE, LUEURS, MAISONS, VITRES, assiette, avenue, empreinte, fixe, repMaison, sapinNoel, verreEau, volet } from "./decors";
import { E, FAC, FEN_MA, RENE, TABLE, seg, type Donnees, type Plan } from "./histoire";
import { CABLE, PAS, POINT, leveCable, type Cible } from "./statueA";
import { texVitre } from "./toile";
import type { Appui } from "./rig";

type Cam = { pos: V3; look: V3; fov: number };
const F = false as const;
/** Flamme de bougie. */
function bougie(L: ListeO, p: V3, T: number, k = 1): void {
  const v = 0.5 + 0.5 * Math.sin(T * 9) * Math.sin(T * 5.3); cy(L, [p[0], p[1] + 0.17, p[2]], [0.13, 0.34, 0.13], "#F4E8CC", "lisse", undefined, null, undefined, F); cy(L, [p[0], p[1] + 0.02, p[2]], [0.34, 0.05, 0.34], "#D8B44A", "metal", undefined, null, undefined, F);
  sp(L, [p[0] + 0.01 * v, p[1] + 0.44, p[2]], [0.075, 0.2 + 0.03 * v, 0.075], "#FFD070", "lum", undefined, null, 2.4 * k);
}
/** Neige soulevée par un pas géant : couronne de flocons et nuage bas. */
export function gerbe(L: ListeO, T: number, t0: number, p: V3, cam: V3, e = 1, g = 0): void {
  const u = T - t0; if (u < 0 || u > 1.5) return;
  for (let i = 0; i < 46; i++) { const a = alea(g + i * 3) * 2 * PI, v = (2.2 + 3 * alea(g + i * 7)) * e, r = 0.9 * e + v * 0.5 * (1 - Math.exp(-u * 2.6)), y = Math.max(0.02, (1.2 + 2.6 * alea(g + i * 5)) * e * u - 5.2 * u * u), s = (0.09 + 0.16 * alea(g + i * 11)) * e * (1 - 0.4 * borne(u)); bx(L, [p[0] + Math.cos(a) * r, p[1] + y, p[2] + Math.sin(a) * r], [s, s, s], "#F2F7FF", "neige", [i, i * 2, u * 4], null, undefined, F); }
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI + g, r = (1.0 + 1.9 * (1 - Math.exp(-u * 2.2))) * e, q: V3 = [p[0] + Math.cos(a) * r, p[1] + 0.35 * e + 0.5 * u, p[2] + Math.sin(a) * r], s = (1.3 + 1.6 * u) * e; L.p.push({ m: tr(null, q, [0, Math.atan2(cam[0] - q[0], cam[2] - q[2]), 0], [s, s * 0.7, 1]), tex: texHalo(), alpha: true, opac: Math.round(0.5 * (1 - borne(u / 1.4)) * 20) / 20, brut: 0.9 }); }
}
const pasNeige = (L: ListeO, T: number, A: Appui[], cam: V3, ry = 0): void => A.forEach((q, i) => { if (q.t > -50 && T >= q.t) empreinte(L, q.x, q.z, ry, q.c, 0.03); if (q.t > -50) gerbe(L, T, q.t, [q.x, 0, q.z + 0.3], cam, 1, i * 90); });
/** Paquets de neige qui glissent du toit quand la main se pose. */
function glisse(L: ListeO, T: number, t0: number, q: Cible, sol = 0): void {
  const u = T - t0; if (u < 0) return;
  const s = q === "dame" || q === "mamie" ? 1 : -1, p = POINT(q);
  for (let i = 0; i < 26; i++) {
    const t1 = 0.05 + 0.5 * alea(i * 3), z = p[2] + (alea(i * 5) - 0.5) * 3.4, e = 0.22 + 0.42 * alea(i * 7), gl = 0.35 + 0.3 * alea(i * 11), w = u - t1; if (w < 0) continue;
    const a: V3 = [s * (FAC + 0.5 - 0.2 * alea(i)), p[1] - 0.5 - 0.3 * alea(i * 9), z], c = lisse(borne(w / gl)), x = a[0] - s * 1.15 * c, y0 = a[1] - 0.75 * c, y = w > gl ? Math.max(sol + e * 0.2, y0 - 6.5 * (w - gl) ** 2) : y0;
    sp(L, [x, y, z], [e, e * 0.75, e], "#F2F7FF", "neige", undefined, null);
  }
  for (let i = 0; i < 30; i++) { const w = u - 0.2 * alea(i), z = p[2] + (alea(i * 5) - 0.5) * 3.2; if (w > 0) bx(L, [s * (FAC - 0.5 - 1.2 * alea(i * 3)), p[1] - 0.4 - 1.5 * w - 0.7 * w * w * alea(i * 7), z + 0.2 * Math.sin(w * 4 + i)], [0.06, 0.06, 0.06], "#FFFFFF", "neige", [i, w, 0], null, undefined, F); }
}
/** Or d'une fenêtre 0..1 selon le plan. */
function orDe(d: Donnees, T: number, id: string, s: Plan): number {
  const e = E(d), i = ["rene", "dame", "boul"].indexOf(id), ordre: Partial<Record<Plan, number>> = { rene: 0, dame: 1, boulanger: 2 };
  if (id === "mamie") return 0;
  if (i < 0) return 0;
  if (s === "main") return i === 0 ? k01(T, e.pose + 0.7, e.pose + 1.0) * (0.75 + 0.25 * Math.sin(T * 30) * fen(T, e.pose + 0.7, e.pose + 0.75, e.pose + 0.95, e.pose + 1.05)) : 0;
  const n = ordre[s]; if (n !== undefined) { const t0 = [e.mR, e.mD, e.mB][n]; return i < n ? 1 : i === n ? k01(T, t0 + 0.18, t0 + 0.4) : 0; }
  return ["capte", "chez", "regarde"].includes(s) ? 1 : 0;
}
/** Boum : l'instant où une lumière de la rue s'éteint (du fond vers nous, trois vagues, chacune sur un pas). */
export const VAGUES = [0.16, 0.24, 0.35, 0.47];
const eteint = (d: Donnees, P: V3): number => { const b = E(d).boums, g = P[2] < -30 ? 0 : P[2] < -14 ? 1 : 2; return b[g] + VAGUES[Math.floor(alea(Math.round(P[0] * 3 + P[1] * 7 + P[2] * 11)) * 3.99)]; };
/** Vitres de la rue. */
function vitres(L: ListeO, d: Donnees, T: number, s: Plan): void {
  fixe("rue");
  for (const v of VITRES) {
    const k = v.noir ? (v.m === "mamie" ? (v.g === 0 ? 0 : 0) : orDe(d, T, v.m, s)) : 0;
    if (!v.noir) { const c = alea(v.g * 3) > 0.28, P = pt(v.M, [0, 0, 0]), al = s === "boum" ? 1 - k01(T, eteint(d, P), eteint(d, P) + 0.07) : 1; if (c && s === "boum") { if (al <= 0.02) continue; pq(L, [0, 0, 0.32], [v.l * 2.6, v.h * 2.1], texHaloChaud(), { M: v.M, additif: true, opac: Math.round(0.34 * al * 20) / 20 }); } if (c) { bx(L, [0, 0, 0.1], [0.07, v.h * 0.92, 0.04], "#FFC060", "lum", undefined, v.M, 1.5, F); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) bx(L, [q * v.l * 0.25, -v.h * 0.27 + i * v.h * 0.27, 0.19], [v.l * 0.36, 0.035, 0.02], "#FFB850", "lum", undefined, v.M, 1.0, F); } continue; }
    if (v.m === "mamie" && s !== "regle") { // la salle à manger : une bougie ; la chambre : le bleu du téléphone resté allumé
      const y = pt(v.M, [0, 0, 0])[1], bas = y < 3, gr = y > 9; bx(L, [0, 0, -0.01], [v.l, v.h, 0.06], bas ? "#F0A048" : gr ? "#4A7AC8" : "#17244C", bas || gr ? "lum" : "lisse", undefined, v.M, bas ? 0.85 + 0.08 * Math.sin(T * 7) : 0.6, F); continue;
    }
    bx(L, [0, 0, -0.01], [v.l, v.h, 0.06], "#17244C", "lisse", undefined, v.M, undefined, F);
    if (k > 0.01) { pq(L, [0, 0, 0.035], [v.l, v.h], texVitre(0), { M: v.M, brut: 1.45 * k, alpha: true, opac: Math.round(k * 20) / 20 }); pq(L, [0, 0, 0.3], [v.l * 3.0, v.h * 2.6], texHaloChaud(), { M: v.M, additif: true, opac: Math.round(0.42 * k * 20) / 20 }); }
  }
}
const FEUX = ["#FFC24A", "#FF7A5A", "#7AD8C0", "#FFE9A8", "#8AB8FF"];
/** Guirlande entre deux façades : son milieu est soulevé à deux doigts. */
function guirlande(L: ListeO, T: number, z: number, y: number, bas: number, x = 0): void {
  const a: V3 = [-FAC + 0.1, y, z], b: V3 = [FAC - 0.1, y, z], m: V3 = [x, bas, z], n = 16; let q = a;
  for (let i = 1; i <= n; i++) { const u = i / n, g = u < 0.5, v = g ? u * 2 : (u - 0.5) * 2, p0 = g ? a : m, p1 = g ? m : b, r: V3 = [mel(p0[0], p1[0], v), mel(p0[1], p1[1], v) - (bas > y ? 0.75 : 0.35) * Math.sin(PI * v), z]; tube(L, q, r, 0.06, "#1E3A2C"); sp(L, [r[0], r[1] - 0.16, z], [0.26, 0.32, 0.26], FEUX[i % 5], "lum", undefined, null, 1.7 + 0.5 * Math.sin(T * 5 + i)); q = r; }
}
export function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  const L = liste(), e = E(d), s = seg(d, T);
  const souffle = (id: string, f = 0.3) => { const q = sqDe(d, T, id); if (q) vapeur(L, pt(q.tete, [0, 0.22, 0.62]), T, cam.pos, { n: 4, h: 0.4, r: 0.34, force: f, vite: 0.7 }); };
  if (ou === "rue") {
    vitres(L, d, T, s);
    neige(L, T, { c: [cam.pos[0] * 0.4, 7, cam.pos[2] - 12], s: [22, 15, 34] }, 230, 1.0);
    for (const q of MAISONS) { const M = repMaison(q.id), p = pt(M, [q.pignon ? q.l * 0.26 : q.l * 0.3, q.h + (q.pignon ? 2.6 : 4.4), -3.85]); if (Math.abs(p[2] - cam.look[2]) < 26) vapeur(L, p, T, cam.pos, { n: 6, h: 4.2, r: 1.5, force: 0.34, vite: 0.16 }); }
    for (const [z, y] of [[-36, 5.6], [-10, 5.2], [11.6, 5.4]] as Array<[number, number]>) for (const q of [-1, 1]) { if (q < 0 && z > -20) continue; /* ces deux-là traverseraient les toits bas de René et du boulanger */ cable(L, [q * (FAC - 0.1), y, z - 5], [q * (FAC - 0.1), y, z + 5], 0.7, 0.05, "#1E3A2C", 10).forEach((p, i) => sp(L, [p[0] - q * 0.05, p[1] - 0.1, p[2]], [0.2, 0.24, 0.2], FEUX[i % 5], "lum", undefined, null, 1.6 + 0.4 * Math.sin(T * 4 + i))); }
    if (s === "boum") pasNeige(L, T, PAS.boum(d), cam.pos);
    if (s === "suit") { pasNeige(L, T, PAS.suit(d), cam.pos); if (T > e.ouais - 0.2) souffle("nino", 0.42); }
    if (s === "maisons") { pasNeige(L, T, PAS.maisons(d), cam.pos); const k = leveCable(d, T), x = mel(0, -1.1, k); guirlande(L, T, CABLE.z, CABLE.y, mel(CABLE.bas, CABLE.haut, k), x); }
    if (s === "rene") glisse(L, T, e.mR, "rene"); if (s === "dame") glisse(L, T, e.mD, "dame"); if (s === "boulanger") glisse(L, T, e.mB, "boul"); if (s === "main") glisse(L, T, e.pose, "rene");
    if (s === "main") { const p = POINT("rene"), k = k01(T, e.pose + 0.1, e.pose + 0.8); pq(L, [p[0] + 0.05, p[1] + 0.2, p[2]], [5.4, 5.4], texHaloChaud(), { r: [-PI / 2, -0.6, 0], additif: true, opac: Math.round(0.5 * k * 20) / 20 }); }
    if (["rene", "boulanger", "capte", "chez"].includes(s)) souffle("nino", s === "capte" || s === "chez" ? 0.24 : 0.3);
    if (s === "rene" || s === "boulanger" || s === "dame") { const q = POINT(s === "boulanger" ? "boul" : s), k = orDe(d, T, s === "boulanger" ? "boul" : s, s); pq(L, [q[0] < 0 ? -FAC + 3 : FAC - 3, 0.05, q[2] + 0.5], [6, 6.5], texHaloChaud(), { r: [-PI / 2, 0, 0], additif: true, opac: Math.round(0.5 * k * 20) / 20 }); }
    if (s === "capte" || s === "chez") for (const [x, z] of [[-FAC + 3, 6.3], [-FAC + 3, RENE.z]]) pq(L, [x, 0.05, z], [6.5, 7.5], texHaloChaud(), { r: [-PI / 2, 0, 0], additif: true, opac: 0.55 });
    if (s === "regarde") { for (let i = 0; i < 26; i++) { const u = (i / 26 + T * 0.09) % 1; bx(L, [mel(7.6, 4.6, u), 2.4 + 3.6 * u + 0.4 * Math.sin(i * 3 + T), 17.4 + 2.2 * (alea(i) - 0.5)], [0.05, 0.05, 0.05], "#FFD890", "lum", [i, i, 0], null, 1.6 * Math.sin(PI * u), F); } }
  }
  if (ou === "facade") {
    neige(L, T, { c: [0, 4.4, 3.2], s: [11, 10, 7] }, 150, 1.0);
    BAIES.forEach((b, i) => {
      const t0 = e.clacs[i], k = k01(T, t0 - 0.24, t0) ** 1.6, reb = 0.1 * Math.max(0, Math.exp(-(T - t0) / 0.1) * Math.sin((T - t0) * 34)) * (T > t0 ? 1 : 0), tr0 = tremble(d, T) * (T > e.secoue ? 0.05 : 0) * Math.sin(T * 70 + i), a = mel(2.75, 0, k) + reb + Math.abs(tr0);
      for (const q of [-1, 1]) volet(L, tr(null, [b.x + q * (BAIE.l / 2 + 0.02), b.y, 0.16], [0, q > 0 ? PI + a : -a, 0]), BAIE.l / 2, BAIE.h, b.c, i === 3);
      if (k > 0.98) { bx(L, [b.x, b.y, 0.06], [0.05, BAIE.h * 0.94, 0.03], "#FFC060", "lum", undefined, null, 1.5, F); if (i === 3) for (const q of [-1, 1]) for (const [x, y, w] of [[0, -0.42, 0.14], [0, -0.36, 0.26], [-0.08, -0.3, 0.12], [0.08, -0.3, 0.12]]) bx(L, [b.x + q * BAIE.l * 0.25 + x, b.y + y, 0.235], [w, 0.07, 0.03], "#FFC868", "lum", undefined, null, 1.7, F); eclats(L, T, t0, [b.x, b.y - 0.9, 0.5], { n: 26, v: 1.6, e: 0.12, k: "neige", c: ["#F2F7FF"], g: i * 40, sol: 0.1, plat: false, dir: [0, 0.3, 0.6] }); }
      if (T > e.secoue) for (let j = 0; j < 7; j++) { const w = T - e.secoue - 0.1 * alea(i * 9 + j), g = b.y - BAIE.h / 2 + 0.05; if (w > 0) sp(L, [b.x - 0.8 + 0.27 * j, Math.max(0.15, g - 5 * w * w), 0.4 + 0.3 * w], [0.26, 0.2, 0.24], "#F2F7FF", "neige"); }
    });
  }
  if (ou === "chambre") {
    neige(L, T, { c: [0, 1.5, -4.2], s: [9, 11, 6] }, 90, 0.9);
    if (s === "oeil" || s === "pupille" || s === "elle") for (let i = 0; i < 26; i++) { const u = (alea(i * 3) + T * 0.22) % 1; bx(L, [-1.0 + 2.0 * alea(i * 5) + 0.1 * Math.sin(T + i), 4.4 - 2.6 * u, 0.3 + 1.2 * alea(i * 7)], [0.013, 0.013, 0.013], "#B8CCF0", "lum", [i, i, 0], null, 0.9, F); } // poussière de neige qui passe par les joints
    if (s === "chut" || s === "elle") { const u = (T - e.c.elle) * 0.8; pq(L, [0.05, 3.0, -0.5], [2.4, 1.8], texHalo(), { alpha: true, opac: Math.round(0.24 * (0.6 + 0.4 * Math.sin(u * 3)) * 20) / 20, brut: 0.8 }); }
    const k = s === "tel" ? 1 : 0; if (k) for (const [x, y, z] of [[2.3, 0.98, 2.2]]) verreEau(L, [x, y - 0.12, z], 0.8, 0.6 - 0.02 * tremble(d, T));
  }
  if (ou === "manger") {
    const [tx, th, tz] = TABLE, y = th + 0.03, v = tremble(d, T) * (s === "verre" ? 1 : 0), dv = (g: number, a = 0.02) => a * v * Math.sin(T * 58 + g);
    neige(L, T, { c: [0, 4, -5.4], s: [12, 9, 8.4] }, 130, 0.95);
    if (s !== "mamie") { assiette(L, [tx - 0.62, y + Math.abs(dv(1)), tz], "#F6F3EA"); assiette(L, [tx + 0.55, y + Math.abs(dv(2)), tz], "#F6F3EA"); if (s === "courant" || s === "deranger" || s === "assiettes" || s === "seule" || s === "dehors" || s === "verre") { cy(L, [tx - 0.62, y + 0.07, tz], [0.4, 0.05, 0.4], "#D8A04A", "mat", undefined, null, undefined, F); }
      for (const q of [-1, 1]) for (const w of [-1, 1]) bx(L, [tx + (q < 0 ? -0.6 : 0.55), y + 0.015, tz + w * 0.37], [0.42, 0.02, 0.05], "#DCE4EC", "metal", undefined, null, undefined, F); }
    else { bx(L, [0.42, y + 0.02, 2.5], [0.34, 0.04, 0.6], "#23262E", "lisse", undefined, null, undefined, F); bx(L, [0.42, y + 0.045, 2.5], [0.29, 0.012, 0.53], "#BFE4FF", "lum", undefined, null, 1.1, F); verreEau(L, [0.86, y, 2.75], 0.95); }
    bougie(L, [s === "mamie" ? tx - 0.62 : tx - 0.04, y + Math.abs(dv(3)), tz - 0.12], T, 1 + 0.25 * v * Math.sin(T * 40));
    if (s === "verre") { const p = glisseVerre(d, T); verreEau(L, [p[0], p[1] + 0.005 * v, p[2]], 1.5, 0.6); for (let i = 0; i < 3; i++) { const u = (T * 3.2 + i / 3) % 1, r = 0.31 * u; for (let j = 0; j < 18; j++) { const a = (j / 18) * 2 * PI; bx(L, [p[0] + Math.cos(a) * r * 0.5, p[1] + 0.02 + 0.34 * 1.5 * 0.6 + 0.022 + 0.006 * v, p[2] + Math.sin(a) * r * 0.5], [0.03, 0.012, 0.012], "#D8F2FF", "lum", [0, -a, 0], null, 0.6 + 0.5 * v * (1 - u), F); } } }
    else if (s !== "mamie" && s !== "deranger") verreEau(L, [tx - 0.28, y, tz + 0.52], 1.05);
    if (["courant", "deranger", "part", "question", "assiettes"].includes(s)) { // la bûche
      const b: V3 = [tx - 0.02, y + 0.03, tz - 0.5]; bx(L, [b[0], b[1], b[2]], [1.0, 0.05, 0.46], "#F2EDE2", "lisse", undefined, null, undefined, F); const lg = s === "part" || s === "question" ? 0.55 : 0.84; cy(L, [b[0] - (0.84 - lg) / 2, b[1] + 0.19, b[2]], [0.34, lg, 0.34], "#7A4526", "mat", [0, 0, PI / 2], null, undefined, F); cy(L, [b[0] + lg - 0.42 + 0.005, b[1] + 0.19, b[2]], [0.28, 0.02, 0.28], "#F4E2B8", "mat", [0, 0, PI / 2], null, undefined, F); for (let i = 0; i < 4; i++) bx(L, [b[0] - 0.12, b[1] + 0.35 - 0.05 * Math.abs(i - 1.5), b[2] - 0.1 + i * 0.07], [lg * 0.9, 0.015, 0.02], "#5E3218", "mat", undefined, null, undefined, F); sp(L, [b[0] - 0.25, b[1] + 0.4, b[2]], [0.12, 0.1, 0.12], "#D8493A", "lisse"); sp(L, [b[0] - 0.12, b[1] + 0.38, b[2] + 0.05], [0.14, 0.05, 0.08], "#3E8456", "lisse");
    }
    if (s === "seule" || s === "dehors") { pq(L, [0, FEN_MA, -0.4], [5.2, 4.6], texHaloChaud(), { r: [0, PI, 0], additif: true, opac: s === "seule" ? 0.3 : 0 }); }
    if (s === "dehors" || s === "assiettes") { const q = sqDe(d, T, "nino"); if (q && T > e.nez) { const h = pt(q.tete, [0, 0.18, 0.5]), a = 0.5 + 0.5 * Math.sin(T * 2.6); pq(L, [h[0], h[1] - 0.06, -0.02], [0.62 + 0.1 * a, 0.42 + 0.06 * a], texHalo(), { alpha: true, opac: Math.round((0.28 + 0.2 * a) * 20) / 20, brut: 0.85 }); } }
    if (s === "courant") { const u = k01(T, e.ouvre, e.ouvre + 0.2) * (1 - k01(T, e.ouvre + 1.0, e.ouvre + 1.6)); for (let i = 0; i < 46; i++) { const w = ((T - e.ouvre) * (0.5 + 0.5 * alea(i)) + alea(i * 3)) % 1; bx(L, [4.2 - 3.6 * w, 0.4 + 2.6 * alea(i * 5) - 0.5 * w, 5.1 - 1.4 * w + 0.8 * (alea(i * 7) - 0.5)], [0.07, 0.07, 0.07], "#FFFFFF", "neige", [i, i + T * 3, 0], null, undefined, F); if (u < 0.02) break; } }
    if (s === "question") { cy(L, [-0.95, 1.52, 0.42], [0.2, 0.24, 0.2], "#D8493A", "lisse", undefined, null, undefined, F); vapeur(L, [-0.95, 1.65, 0.42], T, cam.pos, { n: 4, h: 0.5, r: 0.2, force: 0.3 }); }
  }
  if (ou === "rene") {
    const k = k01(T, e.or, e.or + 0.35) * (1 + 0.25 * Math.sin(T * 34) * fen(T, e.or, e.or + 0.05, e.or + 0.25, e.or + 0.4)), y = 3.35;
    tube(L, [0.05, 4.4, 0.5], [0.05, y + 0.3, 0.5], 0.04, "#22201E"); cy(L, [0.05, y + 0.12, 0.5], [0.5, 0.26, 0.5], "#C8743A", "tole", undefined, null, undefined, F); cy(L, [0.05, y - 0.04, 0.5], [0.95, 0.12, 0.95], "#C8743A", "tole", undefined, null, undefined, F); sp(L, [0.05, y - 0.1, 0.5], [0.34, 0.3, 0.34], "#FFE0A0", k > 0.03 ? "lum" : "lisse", undefined, null, 0.4 + 2.4 * k);
    if (k > 0.03) pq(L, [0.05, y - 0.1, 0.56], [3.2, 3.2], texHaloChaud(), { additif: true, opac: Math.round(0.4 * Math.min(1, k) * 20) / 20 });
    vapeur(L, [0, 1.3, 0.72], T, cam.pos, { n: 4, h: 0.7, r: 0.3, force: 0.22 });
    for (let i = 0; i < 30; i++) { const w = T - e.or + 0.4 - 0.5 * alea(i); if (w > 0) bx(L, [(alea(i * 3) - 0.5) * 3.4, 4.3 - 1.1 * w - 0.4 * w * w, -1 + 2.4 * alea(i * 7)], [0.016, 0.016, 0.016], "#FFE6B0", "lum", [i, w, 0], null, 0.8, F); } // la poussière du plafond
    for (let i = 0; i < 12; i++) { const u = i / 12, a = i * 2.4, r = 1.3 * 0.27 * (1 - u * 0.88) + 0.04; sp(L, [-1.0 + Math.cos(a) * r, 1.3 * (0.2 + 0.76 * u), -1.95 + Math.sin(a) * r], [0.09, 0.09, 0.09], FEUX[i % 5], "lum", undefined, null, 0.2 + 1.7 * k); }
  }
  if (ou === "place-jour") {
    neige(L, T, { c: [0, 6, 0], s: [20, 14, 18] }, 90, 0.8);
    const D = 0.95, u = (T - e.paquet + D) / D, x = 4.49, z = -4.5; // un paquet de neige glisse de sa manche
    for (let i = 0; i < 9; i++) { const v = borne(u - 0.05 * alea(i * 3)), y = mel(9.75, 0.28, v * v), q: V3 = [x + (alea(i * 5) - 0.5) * 1.1, y + 0.3 * alea(i * 7), z + (alea(i * 9) - 0.5) * 0.9], r = 0.5 + 0.4 * alea(i * 11); if (T < e.paquet) sp(L, q, [r, r * (0.7 + 0.5 * v), r], "#F6FAFF", "neige"); }
    if (T >= e.paquet) { const k = 1 - Math.exp(-(T - e.paquet) / 0.07); for (let i = 0; i < 9; i++) sp(L, [x + (alea(i * 5) - 0.5) * (1.1 + 1.6 * k), 0.12, z + (alea(i * 9) - 0.5) * (0.9 + 1.4 * k)], [0.9, 0.5 - 0.12 * k, 0.9], "#F6FAFF", "neige"); eclats(L, T, e.paquet, [x, 0.35, z], { n: 70, v: 4.2, e: 0.24, k: "neige", c: ["#FFFFFF", "#E8F0FF"], sol: 0, plat: false, dir: [0, 0.9, 0.25] }); vapeur(L, [x, 0.3, z + 0.5], T, cam.pos, { n: 6, h: 1.6, r: 1.2, force: 0.5 * Math.exp(-(T - e.paquet) / 0.5), vite: 0.9 }); }
  }
  if (ou === "place-nuit") {
    neige(L, T, { c: [0, 7, 0], s: [22, 16, 20] }, 200, 0.9); sapinNoel(L, [5.0, 0, -9.5], 9.5, T, 1);
    for (const [a, b] of [[[-6.4, 5, -2.2], [6.4, 5, -2.2]], [[-6.4, 5, -2.2], [-7, 5, -12]], [[6.4, 5, -2.2], [7, 5, -12]]] as Array<[V3, V3]>) cable(L, a, b, 0.9, 0.05, "#1E3A2C", 14).forEach((p, i) => sp(L, [p[0], p[1] - 0.12, p[2]], [0.22, 0.27, 0.22], FEUX[i % 5], "lum", undefined, null, 1.7 + 0.4 * Math.sin(T * 4 + i)));
    for (let i = 0; i < 40; i++) { const u = (alea(i) + T * 0.12) % 1; bx(L, [(alea(i * 3) - 0.5) * 7, 0.6 + 9 * u, -4 + 3 * (alea(i * 5) - 0.5)], [0.06, 0.06, 0.06], "#FFD890", "lum", [i, i, 0], null, 1.7 * Math.sin(PI * u), F); }
  }
  if (ou === "matin") { for (let i = 0; i < 40; i++) { const u = (alea(i) + T * 0.08) % 1; bx(L, [(alea(i * 3) - 0.5) * 9, 3.6 - 3.6 * u, 3 - 9 * alea(i * 5)], [0.035, 0.035, 0.035], "#FFF0DC", "lum", [i, i, 0], null, 0.9, F); } if (T > e.assied + 0.2) { eclats(L, T, e.assied + 0.24, [0.1, FOND_TRACE + 0.4, 1.7], { n: 34, v: 2.0, e: 0.12, k: "neige", c: ["#FFF4EE", "#E8EEFF"], sol: 0, plat: false, dir: [0, 0.6, 0] }); } const cq: V3 = [0.78, FOND_TRACE + 0.72, 2.95], fl = k01(T, e.assied + 0.35, e.assied + 0.55); if (fl > 0) { sp(L, [cq[0], cq[1] - 0.06, cq[2]], [0.36 * fl, 0.28 * fl, 0.42 * fl], "#F6C534", "lisse"); sp(L, [cq[0], cq[1] + 0.16 * fl, cq[2] + 0.1], [0.24 * fl, 0.24 * fl, 0.24 * fl], "#F6C534", "lisse"); bx(L, [cq[0], cq[1] + 0.14 * fl, cq[2] + 0.25], [0.12 * fl, 0.05, 0.12 * fl], "#E8743A", "mat", undefined, null, undefined, F); for (const q of [-1, 1]) sp(L, [cq[0] + q * 0.06, cq[1] + 0.2, cq[2] + 0.2], [0.035, 0.035, 0.03], "#22201E", "lisse"); } souffle("nino", 0.25); }
  if (ou === "haut") {
    fixe("haut"); // remplit LUEURS
    const f = -0.04 + 0.92 * k01(T, e.onde, e.onde + 1.75) * 1.0;
    for (const q of LUEURS) { const k = borne((f - q.s * 0.92) / 0.02), n: V3 = [Math.sin(q.ry), 0, Math.cos(q.ry)], M = tr(null, q.p, [0, q.ry, 0]); bx(L, [0, 0, -0.04], [q.l, q.h, 0.06], "#1C2A54", "lisse", undefined, M, undefined, F); if (k <= 0.01) continue; bx(L, [0, 0, 0.02], [q.l, q.h, 0.05], "#FFC45A", "lum", undefined, M, 2.1 * k, F); if (q.p[1] < 2) pq(L, [q.p[0] + n[0] * 2.0, 0.06, q.p[2] + n[2] * 2.0], [6.4, 6.4], texHaloChaud(), { r: [-PI / 2, 0, 0], additif: true, opac: Math.round(0.6 * k * 20) / 20 }); pq(L, [q.p[0] + n[0] * 0.5, q.p[1] + 0.2, q.p[2] + n[2] * 0.5], [3.4, 3.4], texHaloChaud(), { r: [-0.5, Math.atan2(cam.pos[0] - q.p[0], cam.pos[2] - q.p[2]), 0], additif: true, opac: Math.round(0.34 * k * 20) / 20 }); }
    for (let i = 0; i < 40; i++) { const sN = i / 40, a = avenue(sN); if (sN < 0.68) empreinte(L, a.p[0] + Math.cos(a.ry) * (i % 2 ? 0.7 : -0.7), a.p[1], a.ry, i % 2 ? 1 : -1, 0.05, 1.05); }
    for (let i = 0; i < 60; i++) { const sN = alea(i * 3) * 0.75, a = avenue(sN), k = borne((f - sN * 0.92) / 0.05), u = (alea(i * 7) + T * 0.35) % 1; if (k > 0) bx(L, [a.p[0] + (alea(i * 5) - 0.5) * 9, 1 + 6 * u, a.p[1] + 3 * (alea(i * 9) - 0.5)], [0.16, 0.16, 0.16], "#FFDC90", "lum", [i, i + T, 0], null, 2 * k * Math.sin(PI * u), F); }
    neige(L, T, { c: [cam.pos[0], cam.pos[1] - 12, cam.pos[2] - 16], s: [34, 26, 34] }, 240, 1.4);
  }
  return L;
}
