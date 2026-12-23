/**
 * « Règle n°24 » (lits) — ce qui n'est pas solide : neige et vent de la course, fumées, lits qui clignotent au loin, buée, mer de nuages, lune, onde d'or,
 * pont de couettes, larme qui gèle et tombe comme une étoile, fenêtres qui s'allument. PUR.
 */
import { devant, eclats } from "../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { oiseau, vers, vie, PIGEONS } from "../atelier/oiseaux";
import { texHalo, texHaloChaud } from "../atelier/toile";
import { PI, alea, borne, fen, k01, lisse, mel, pt, sursaut, tr, type V3 } from "../fleurs/poses";
import { mainDe } from "../physique/mouvement";
import { acteurs, marche, ravioli, sqDe, tasseA } from "./acteurs";
import { MAISONS, lune, nuages, vitre, vitres } from "./decors";
import { COL_P, E, RUE_V, lits, onde, seg, trou, type Donnees, type Plan } from "./histoire";
import { HC, matLit, litLoin, plis, JUMEAU_I, JUMEAU_N } from "./lit";
import { add, chaussette, dist, mv } from "./outils";
import { RATIO_TEL, texTel } from "./toile";

export type Cam = { pos: V3; look: V3; fov: number };
export const NUAGES: Plan[] = ["nuages", "caille", "moi", "autre", "lui", "cheveux", "temps", "attendait", "revoir", "chiale", "colle", "ouvre"];
/** hauteur de la ville quand on la découvre par le trou des nuages */
export const Y_VILLE = -78;
const plaque = (L: ListeO, p: V3, cam: V3, w: number, h: number, op: number, o: { additif?: boolean; chaud?: boolean; brut?: number; pres?: number } = {}): void => {
  if (op < 0.03 || dist(p, cam) < (o.pres ?? 0.9)) return;
  const D = Math.hypot(cam[0] - p[0], cam[2] - p[2]);
  L.p.push({ m: tr(null, p, [-Math.atan2(cam[1] - p[1], D), Math.atan2(cam[0] - p[0], cam[2] - p[2]), 0], [w, h, 1], "YXZ"), tex: o.chaud ? texHaloChaud() : texHalo(), alpha: true, additif: o.additif, opac: Math.round(op * 20) / 20, brut: o.brut ?? 0.85 });
};
const devantVisage = (q: V3, h: V3, c: V3): boolean => {
  const D = dist(h, c), u: V3 = [(h[0] - c[0]) / D, (h[1] - c[1]) / D, (h[2] - c[2]) / D], a = (q[0] - c[0]) * u[0] + (q[1] - c[1]) * u[1] + (q[2] - c[2]) * u[2];
  if (a < 0.1 || a > D + 0.3) return false;
  const k = D / a; return dist([c[0] + (q[0] - c[0]) * k, c[1] + (q[1] - c[1]) * k, c[2] + (q[2] - c[2]) * k], h) < 0.95;
};
/** Neige qui tombe et vent relatif `v` (le monde défile) : flocons étirés dans le sens de la course. */
function flocons(L: ListeO, T: number, cam: Cam, n: number, tetes: V3[], o: { v?: V3; taille?: number; zone?: number } = {}): void {
  const m = mv(cam.pos, cam.look, 0.7), Z = o.zone ?? 13, v = o.v ?? [0.4, -1.1, 0], vit = Math.hypot(...v), W: V3 = [Z * 0.75, Z * 0.95, Z];
  for (let i = 0; i < n; i++) {
    const f = 0.75 + 0.5 * alea(i * 13), q: V3 = [0, 1, 2].map((a) => { const x = alea(i * 7 + a * 31) * W[a] * 2 + v[a] * f * T + (a === 0 ? 0.35 * Math.sin(T * 1.2 + i) : 0) - m[a]; return m[a] + (((x % (2 * W[a])) + 2 * W[a]) % (2 * W[a])) - W[a]; }) as V3;
    if (dist(q, cam.pos) < 1.5 || tetes.some((h) => devantVisage(q, h, cam.pos))) continue;
    const e = (0.045 + 0.06 * alea(i * 3)) * (o.taille ?? 1);
    if (vit > 5) { const l = 0.035 * vit * (0.6 + 0.6 * alea(i * 5)); tube(L, q, [q[0] - (v[0] / vit) * l, q[1] - (v[1] / vit) * l, q[2] - (v[2] / vit) * l], e * 0.8, "#EAF2FF", "lum", 0.8); } else bx(L, q, [e, e, e], "#F4F8FF", "neige", [i, T * 1.5 + i, 0], null, undefined, false);
  }
}
/** Buée devant une bouche ; `f` = force (le grand froid fait de gros nuages). */
function buee(L: ListeO, d: Donnees, T: number, id: string, cam: V3, f = 1, g = 0): void {
  const sq = sqDe(d, T, id); if (!sq) return;
  for (let i = 0; i < 4; i++) { const u = (T * 0.52 + g + i * 0.08) % 1; if (u > 0.6) continue; const k = u / 0.6, b = pt(sq.tete, [0.1 + 0.05 * i, 0.02, 0.55]), v: V3 = [cam[0] - b[0], 0, cam[2] - b[2]], n = Math.hypot(v[0], v[2]) || 1, p: V3 = [b[0] + (0.3 * k * f * v[2]) / n + (0.3 * k * f * v[0]) / n, b[1] - 0.3 * k * f, b[2] + (0.3 * k * f * v[2]) / n - (0.3 * k * f * v[0]) / n]; // elle part de côté et vers le bas : jamais devant les yeux
    plaque(L, p, cam, (0.16 + 0.42 * k) * f, (0.13 + 0.3 * k) * f, 0.34 * Math.sin(PI * k), { brut: 0.95, pres: 0.5 }); }
}
const PALETTE: Array<[string, string]> = [["#E05A6A", "#F28A94"], ["#5AA85A", "#8AD08A"], ["#7A5AC8", "#A48AE4"], ["#E8B03A", "#FFD878"], ["#3A9AC8", "#7AC8EA"], ["#E0E4F0", "#B8C4E4"], ["#D86AB0", "#F4A0D4"]];
/** Le ciel plein de lits : semés au-dessus de la ville, chacun sa lampe. */
function essaim(L: ListeO, T: number, cam: V3, n: number, z: { c: V3; s: V3 }, g = 0, evite?: V3, joie?: (i: number, p: V3) => number): void {
  for (let i = 0; i < n; i++) {
    const q = g + i, p: V3 = [z.c[0] + (alea(q * 3) - 0.5) * z.s[0] + 1.6 * Math.sin(T * 0.3 + q), z.c[1] + (alea(q * 5) - 0.5) * z.s[1], z.c[2] + (alea(q * 7) - 0.5) * z.s[2] + 1.2 * Math.sin(T * 0.4 + q * 2)];
    if (dist(p, cam) < 14 || (evite && dist(p, evite) < 9)) continue;
    const a = litLoin(L, p, alea(q * 11) * 6.28, T, q, PALETTE[q % 7], 1, joie?.(i, p) ?? 0); if (dist(p, cam) < 120) plaque(L, a, cam, 3.4, 3.4, 0.28 + 0.4 * Math.max(0, Math.sin(T * 3.2 + q * 2.1)), { additif: true, chaud: true, brut: 1 });
  }
}
/** Fumées des cheminées proches. */
function fumees(L: ListeO, T: number, cam: V3, dir: V3): void {
  let n = 0;
  for (const q of MAISONS) { if (!q.pres || q.g % 4 || n > 9) continue; const p: V3 = [q.x, q.h + 5.2, q.z]; if ((p[0] - cam[0]) * dir[0] + (p[2] - cam[2]) * dir[2] < 6 || dist(p, cam) > 60) continue; n++; for (let i = 0; i < 4; i++) { const u = (T * 0.22 + i / 4 + alea(q.g)) % 1; plaque(L, [p[0] + 1.8 * u + 0.4 * Math.sin(u * 5 + q.g), p[1] + 4.6 * u, p[2]], cam, 1.2 + 3 * u, 1.2 + 2.6 * u, 0.3 * Math.sin(PI * u), { brut: 0.55 }); } }
}
/** Étincelles dorées. */
function etincelles(L: ListeO, T: number, t0: number, p: V3, n: number, v: number, vieS = 0.9, c = ["#FFD86A", "#FFF2C0"]): void {
  const u = (T - t0) / vieS; if (u < 0 || u > 1) return;
  for (let i = 0; i < n; i++) { const q = Math.round(t0 * 50) + i, a = alea(q * 3) * 2 * PI, b = alea(q * 5) * 2 - 1, w = v * (0.3 + 0.9 * alea(q * 7)), s = T - t0, e = 0.07 * (1 - u) * (0.5 + alea(q)); sp(L, [p[0] + Math.cos(a) * w * s, p[1] + (b + 0.5) * w * s - 1.6 * s * s, p[2] + Math.sin(a) * w * s], [e, e, e], c[i % c.length], "lum", undefined, null, 1.9); }
}
/** Position de la larme de Nassim : elle roule, gèle, puis tombe comme une étoile. */
export function larme(d: Donnees, T: number): { p: V3; k: number; gel: number } | undefined {
  const e = E(d), s = seg(d, T); if (s !== "chiale" || T < e.larme) return; const t = T - e.larme, sq = sqDe(d, T, "nassim")!, roule = lisse(t / 0.75), j = pt(sq.tete, [0.27, mel(0.32, 0.06, roule), 0.44]);
  const tc = Math.max(e.larme + 0.8, e.gele); if (T < tc) return { p: j, k: 0, gel: k01(T, tc - 0.3, tc) }; const sq0 = sqDe(d, tc - 0.001, "nassim")!, p0 = pt(sq0.tete, [0.27, 0.06, 0.44]), q = T - tc; return { p: [p0[0] + 0.05 * q, p0[1] - 0.9 * q - 3.2 * q * q, p0[2] + 0.35 * q], k: q, gel: 1 };
}
/** Le fil à linge de madame Colette, sa cheminée. Positions monde. */
export const CHEM: V3 = [COL_P[0] - 2.5, 0, COL_P[2] - 2.4];

export function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  const L = liste(), s = seg(d, T), e = E(d), C = cam.pos, B = lits(d, T), A = acteurs(d, T), T0 = A.map((a) => pt(a.sq.tete, [0, 0.4, 0]) as V3), u = T - e.c[s];
  const dir: V3 = [cam.look[0] - C[0], 0, cam.look[2] - C[2]], nd = Math.hypot(dir[0], dir[2]) || 1; dir[0] /= nd; dir[2] /= nd;
  if (ou === "ville") fumees(L, T, C, dir);
  if (ou.startsWith("nuages")) { const x = s === "attendait" ? (T < e.nuit2 ? 70 : T < e.nuit3 ? -78 : 10) + 5 * (T - e.c.attendait) : s === "ouvre" ? 0 : 0; lune(L, x, s === "attendait" ? (T < e.nuit2 ? 40 : T < e.nuit3 ? 22 : 0) : 0); nuages(L, T, trou(d, T), onde(d, T)); }
  switch (s) {
    case "envol": case "vertige": {
      flocons(L, T, cam, 110, T0, { v: [0.4, -0.8, -11] });
      if (s === "envol") {
        // il vient de crever un toit de neige : paquets et poudre ; son oreiller s'arrache et passe au ras de l'objectif
        const b = B.ilyes!.p, k = T + 0.12;
        for (let i = 0; i < 46; i++) { const a = alea(i * 3) * 2 * PI, r = (0.9 + 4.6 * alea(i * 5)) * (1 - Math.exp(-k * 3.4)), v = 1 - k / (0.75 + 0.7 * alea(i * 11)), q: V3 = [r * Math.cos(a) * 1.25, 20.2 + r * Math.sin(a) * 0.75 + 1.2 * k - 3.6 * k * k, b[2] - 0.6 - 7.5 * T * (0.35 + 0.4 * alea(i * 7)) + 2.6 * alea(i * 13)]; if (v <= 0 || T0.some((h) => devantVisage(q, h, C)) || dist(q, C) < 1.3) continue; const z = (0.12 + 0.24 * alea(i * 9)) * Math.min(1, v * 2); bx(L, q, [z, z * 0.8, z], i % 4 ? "#F4F8FF" : "#DCE8FF", "neige", [i, T * 6 + i, i * 2], null, undefined, false); }
        for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 1.5 + 4.2 * (1 - Math.exp(-k * 3)); plaque(L, [r * Math.cos(a), 20 + 0.6 * r * Math.sin(a), b[2] - 2.6 - 5 * T], C, 1.8 + 3.4 * k, 1.5 + 2.8 * k, 0.55 * Math.max(0, 1 - k / 0.9), { brut: 0.9 }); }
        { const p: V3 = [0.55 + 2.7 * T + 0.6 * T * T, 21.9 + 2.6 * T - 1.6 * T * T, b[2] - 0.9 + 5.4 * T]; if (T < 0.95 && !T0.some((h) => devantVisage(p, h, C)) && dist(p, C) > 1.1) { const M = tr(null, p, [T * 5, 0.4 + T * 3, 0.5 + T * 6]); bx(L, [0, 0, 0], [1.0, 0.24, 0.6], "#FFF4E0", "tissu", undefined, M, undefined, false); sp(L, [0, 0, 0], [1.02, 0.42, 0.56], "#FFF4E0", "tissu", undefined, M); } }
        const t = T - 0.42; if (t > 0) { const sq = sqDe(d, 0.42, "ilyes")!, p0 = pt(sq.piedD, [0, 0, 0]), p: V3 = [p0[0] + 1.25 * t + 0.2 * Math.sin(t * 9), p0[1] + 0.9 * t - 0.5 * t * t, p0[2] + (T - 0.42) * 12.5 - 1.5 * t * t]; if (dist(p, C) > 0.9) { const M = tr(null, p, [t * 7, t * 5, t * 6], 0.72); chaussette(L, M, "#FFF2D8", "#FF8420"); } } essaim(L, T, C, 12, { c: [0, 34, -120], s: [110, 26, 60] }, 600); }
      break;
    }
    case "panneau": { flocons(L, T, cam, 90, T0); essaim(L, T, C, 14, { c: [0, 26, -85], s: [90, 22, 70] }, 300); etincelles(L, T, e.frole, [4.7, 13.4, 0.3], 26, 2.6, 0.7, ["#F4F8FF", "#FFFFFF"]); break; }
    case "fache": case "decolle": case "pose": {
      if (s === "decolle") { const o = k01(T, e.dehors - 0.35, e.dehors); if (o > 0) flocons(L, T, { ...cam, pos: C, look: [0, 3.2, -4] }, Math.round(70 * o), T0, { v: [0.6, -1.2, 6.2], zone: 5, taille: 0.9 }); for (let i = 0; i < 26; i++) { const g = (T * 0.9 + i / 26) % 1; if (T > e.leve + 0.2) { const p: V3 = [PLX + (alea(i * 3) - 0.5) * 2.6, 0.1 + 1.9 * g * alea(i * 5), -1.8 + (alea(i * 7) - 0.5) * 3]; bx(L, p, [0.05, 0.05, 0.02], "#E8DCC0", "sans", [i, T * 5, 0], null, undefined, false); } } }
      if (s === "pose") { for (let i = 0; i < 40; i++) { const g = (T * 0.16 + alea(i * 3)) % 1, p: V3 = [(alea(i * 5) - 0.5) * 5.4, 4.6 - 4.4 * g, -3.2 + 5 * alea(i * 7)], o = Math.sin(PI * g); if (T0.some((h) => devantVisage(p, h, C)) || dist(p, C) < 1.2) continue; sp(L, p, [0.05 * o + 0.012, 0.05 * o + 0.012, 0.05 * o + 0.012], i % 3 ? "#FFE9A8" : "#F6FAFF", "lum", undefined, null, 1.2); } const k = T - e.touche2; if (k > 0) for (const id of ["ilyes", "nassim"] as const) for (const x of [-0.8, 0.8]) for (const z of [-1.55, 1.55]) plaque(L, [B[id]!.p[0] + x, 0.12, B[id]!.p[2] + z], C, 0.5 + 1.3 * k, 0.24 + 0.4 * k, 0.4 * (1 - k / 0.7), { brut: 0.7 }); }
      break;
    }
    case "pleinciel": { flocons(L, T, cam, 80, T0); essaim(L, T, C, 58, { c: [4, 32, -48], s: [92, 34, 96] }, 40, B.ilyes!.p); break; }
    case "plane": { flocons(L, T, cam, 80, T0); essaim(L, T, C, 26, { c: [0, 30, -62], s: [80, 30, 60] }, 140); break; }
    case "voisin": case "pardon": { flocons(L, T, cam, s === "pardon" ? 34 : 60, T0); essaim(L, T, C, 16, { c: [24, 30, -72], s: [70, 26, 60] }, 200); plat(L, matLit(B.voisin!)); break; }
    case "hop": {
      flocons(L, T, cam, 90, T0); const p = B.voisin!.p; plat(L, matLit(B.voisin!)); const k = T - e.touche;
      // aux fenêtres : ils se penchent, puis lèvent les bras, l'un après l'autre
      let nf = 0; for (const v of vitres()) { const g = v.p[0] < 24; if (nf > 4 || v.p[1] < 3 || Math.abs(Math.abs(v.p[0] - 24) - 3.88) > 0.2 || v.p[2] > -11 || v.p[2] < -27 || (v.g + (g ? 0 : 1)) % 3) continue; aLaFenetre(L, v.p, g ? 1 : -1, T, nf, k01(T, e.tombe + 0.1 * nf, e.tombe + 0.3 + 0.1 * nf), k01(T, e.touche + 0.3 + 0.13 * nf, e.touche + 0.55 + 0.13 * nf)); nf++; }
      if (k > 0) { for (let i = 0; i < 26; i++) { const a = (i / 26) * 2 * PI, r = 1.7 + 5.2 * (1 - Math.exp(-k * 3.2)) * (0.7 + 0.5 * alea(i)); plaque(L, [p[0] + r * Math.cos(a), 0.4 + 0.9 * alea(i * 3) * (1 - Math.exp(-k * 4)), p[2] + r * Math.sin(a)], C, 1.4 + 2.4 * k, 1.0 + 1.6 * k, 0.5 * (1 - k / 1.3), { brut: 0.9 }); } eclats(L, T, e.touche, [p[0], 0.2, p[2]], { n: 90, v: 5.2, c: ["#F4F8FF", "#DCE8FF"], k: "neige", e: 0.16, plat: false, sol: 0.05, dir: [0, 0.7, 0.2], g: 900 }); for (let i = 0; i < 9; i++) { const g = Math.min(k * 1.2, 1), a = i * 0.7; void g; ravioli(L, tr(null, raviPos(p, i, k, a), [k < 0.5 ? k * 9 + i : 0.1, a, 0]), 0.24); } }
      else for (let i = 0; i < 12; i++) { const x = p[0] + (alea(i * 3) - 0.5) * 4.4, z = p[2] + (alea(i * 7) - 0.5) * 3.4, y = p[1] + 2.2 + 3 * alea(i); if (T > e.tombe + 0.1) tube(L, [x, y, z], [x, y + 2.4 + 2 * alea(i * 5), z], 0.05, "#DCE8FF", "lum", 0.75); }
      break;
    }
    case "colette": case "pas": {
      flocons(L, T, cam, s === "pas" ? 30 : 60, T0); essaim(L, T, C, 12, { c: [-24, 26, -80], s: [80, 24, 60] }, 260); const M = matLit(B.colette!), sq = sqDe(d, T, "colette")!;
      // le pigeon la juge
      const Mp = tr(M, [-0.5, HC + 0.42, -0.95], [0, 0.3, 0], 0.54), pe = s === "pas" ? k01(T, e.pas, e.pas + 0.1) * (1 - k01(T, e.pas + 0.5, e.pas + 0.8)) : 0; oiseau(L, Mp, PIGEONS[2], vers(Mp, pt(sq.tete, [0, 0.4, 0.3]), vie(T, 3, { gonfle: pe, bat: 0.4 * pe, aileG: 0.45 * pe, aileD: 0.45 * pe, colere: 0.5 })));
      // l'étendoir : un fil du baldaquin à la cheminée
      const a = pt(M, [1.32, 2.55, -1.5]), b: V3 = [CHEM[0] + 0.55, COL_P[1] + 2.3, CHEM[2] + 0.4], n = 9, P = Array.from({ length: n + 1 }, (_, i): V3 => { const q = i / n; return [mel(a[0], b[0], q), mel(a[1], b[1], q) - 0.34 * 4 * q * (1 - q), mel(a[2], b[2], q)]; }); for (let i = 0; i < n; i++) tube(L, P[i], P[i + 1], 0.045, "#F2ECE0");
      [["#E8769A", 2], ["#FFF6EA", 3], ["#8AC4C8", 5], ["#8AC4C8", 6], ["#F0C860", 7]].forEach(([c, i], k) => { const p = P[i as number], v = 0.14 * Math.sin(T * 2.6 + k); bx(L, [p[0], p[1] - 0.24, p[2]], [0.17, 0.46, 0.09], c as string, "laine", [v, 0, v], null, undefined, false); bx(L, [p[0] + 0.05, p[1] - 0.46, p[2] + 0.06], [0.17, 0.14, 0.26], c as string, "laine", [v, 0, v], null, undefined, false); bx(L, [p[0], p[1] + 0.02, p[2]], [0.05, 0.13, 0.07], "#D8A04A", "bois", undefined, null, undefined, false); });
      const ts = tasseA(sq); for (let i = 0; i < 3; i++) { const q = (T * 0.5 + i / 3) % 1; plaque(L, [ts[0] + 0.06 * Math.sin(q * 6 + i) + 0.1, ts[1] + 0.3 + 0.6 * q, ts[2] + 0.1], C, 0.2 + 0.22 * q, 0.24 + 0.24 * q, 0.34 * Math.sin(PI * q), { brut: 0.95 }); }
      for (let i = 0; i < 4; i++) { const q = (T * 0.25 + i / 4) % 1; plaque(L, [CHEM[0] - 0.6 * q, COL_P[1] + 3.0 + 3.2 * q, CHEM[2] - 0.4], C, 0.8 + 2 * q, 0.8 + 1.8 * q, 0.36 * Math.sin(PI * q), { brut: 0.6 }); }
      if (s === "pas") { const k = T - e.pas; if (k > 0 && k < 0.6) for (let i = 0; i < 9; i++) sp(L, [ts[0] - 0.1 + (alea(i) - 0.5) * 1.2 * k, ts[1] + 0.25 + (1.6 + alea(i * 3)) * k - 5 * k * k, ts[2] + 0.15 + (alea(i * 5) - 0.2) * k], [0.06, 0.08, 0.06], "#9A5A26", "lisse"); }
      break;
    }
    case "frere": { const p: V3 = [0, 1.18, -0.92]; cy(L, p, [0.3, 0.36, 0.3], "#FFD890", "lum", undefined, null, 1.35, false); for (const y of [-0.21, 0.21]) cy(L, [p[0], p[1] + y, p[2]], [0.36, 0.07, 0.36], "#C8402E", "lisse", undefined, null, undefined, false); tube(L, [p[0] - 0.13, p[1] + 0.24, p[2]], [p[0], p[1] + 0.42, p[2]], 0.04, "#8A3A2A"); tube(L, [p[0] + 0.13, p[1] + 0.24, p[2]], [p[0], p[1] + 0.42, p[2]], 0.04, "#8A3A2A"); break; }
    case "parti": {
      flocons(L, T, cam, 90, T0, { taille: 1.1 }); buee(L, d, T, "nassim", C, 0.9); const m = marche(d, T), sq = sqDe(d, T, "nassim")!, h = pt(mainDe(sq, "d"), [0, 0, 0]), tl = traineauA(d, T); for (const x of [-0.42, 0.42]) tube(L, h, [tl.p[0] + x * Math.cos(tl.ry), 0.42, tl.p[2] + 1.65], 0.045, "#D8B070");
      for (let i = 0; i < 16; i++) { const te = T - 0.28 - i * 0.27, a = marche(d, te); if (a.p[2] < -4.6 || dist(a.p, m.p) < 0.5) continue; const sd = i % 2 ? 1 : -1; bx(L, [a.p[0] + sd * 0.22, 0.035, a.p[2]], [0.34, 0.03, 0.62], "#7E92CC", "sans", [0, a.ry, 0], null, undefined, false); }
      for (let i = 0; i < 26; i++) { const te = T - 0.9 - i * 0.11, a = marche(d, te), b = marche(d, te - 0.11); if (b.p[2] < -5) break; if (dist(a.p, b.p) < 0.01) continue; for (const x of [-0.55, 0.55]) tube(L, [a.p[0] + x, 0.03, a.p[2] - 0.2], [b.p[0] + x, 0.03, b.p[2] - 0.2], 0.1, "#8EA2D8", "sans"); }
      break;
    }
    case "semaines": {
      flocons(L, T, cam, 40, T0); essaim(L, T, C, 9, { c: [0, 32, -90], s: [70, 20, 50] }, 420); const v = T > e.sonne && T < e.sonne + 1.5 ? 0.012 * Math.sin(T * 130) * (Math.sin((T - e.sonne) * 9) > -0.4 ? 1 : 0) : 0, on = k01(T, e.sonne - 0.03, e.sonne + 0.05), M = tr(matLit(B.ilyes!), [-0.68 + v, HC + 0.86, -0.5], [0.16, PI + 0.14, 0.05]); bx(L, [-0.68, HC + 0.24, -0.38], [0.86, 0.4, 0.5], "#FFF4E0", "tissu", [0.1, 0.14, 0], matLit(B.ilyes!), undefined, false); bx(L, [-0.68, HC + 0.24, -0.38], [0.9, 0.1, 0.54], "#FF9A3A", "tissu", [0.1, 0.14, 0], matLit(B.ilyes!), undefined, false);
      bx(L, [0, 0, 0], [0.5, 0.92, 0.07], "#1A1E2C", "lisse", undefined, M, undefined, false); if (on > 0.5) pq(L, [0, 0, 0.042], [0.44, 0.44 * RATIO_TEL], texTel(), { M, brut: 0.95 }); else bx(L, [0, 0, 0.03], [0.44, 0.83, 0.02], "#0C1226", "lisse", undefined, M, undefined, false); if (on > 0) plaque(L, pt(M, [0, 0, 0.12]), C, 1.7, 2.0, 0.22 * on, { additif: true, brut: 0.8 }); break;
    }
    case "monte": flocons(L, T, cam, 110, T0, { v: [0.3, -7.5, -2.5] }); essaim(L, T, C, 16, { c: [0, 24, -70], s: [90, 26, 60] }, 480); break;
    case "nuages": { flocons(L, T, cam, 40, T0, { v: [0.2, -4, 0] }); const k = T - e.perce; for (let i = 0; i < 34; i++) { const a = i * 2.4, r = (0.8 + 3.4 * alea(i)) * (1 - Math.exp(-Math.max(0, k + 0.15) * 3.4)) + 0.7, h = k > -0.15 ? (1.6 + 3.6 * alea(i * 3)) * (1 - Math.exp(-(k + 0.15) * 3)) - 1.6 * (k + 0.15) ** 2 : -1; sp(L, [r * Math.cos(a) * 1.25, 0.4 + h, 1 + r * Math.sin(a)], [1.7 - 0.5 * borne(k), 1.3 - 0.4 * borne(k), 1.7 - 0.5 * borne(k)], i % 3 ? "#C4D2FF" : "#E4EAFF", "sans"); } break; }
    case "caille": buee(L, d, T, "ilyes", C, 1.5); buee(L, d, T, "ilyes", C, 1.5, 0.5); cristaux(L, T, C, T0); break;
    case "moi": buee(L, d, T, "ilyes", C, 1.2); cristaux(L, T, C, T0); if (T > e.cran) { const p = B.ilyes!.p, k = T - e.cran; for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; plaque(L, [p[0] + (1 + 2 * k) * Math.cos(a), p[1] - 0.5 - k, p[2] + (1.4 + 2 * k) * Math.sin(a)], C, 0.7 + k, 0.5 + k, 0.4 * (1 - k / 0.7), { brut: 0.9 }); } } break;
    case "autre": { buee(L, d, T, "ilyes", C, 1.0); cristaux(L, T, C, T0.slice(0, 1)); const p = B.nassim!.p; plaque(L, [p[0], p[1] + 1.6, p[2] + 1.5], C, 6, 6, 0.3, { additif: true, chaud: true, brut: 1 }); break; }
    case "lui": case "cheveux": case "temps": { buee(L, d, T, "nassim", C, 1.0, 0.3); cristaux(L, T, C, T0); if (s === "cheveux" && T > e.glisse + 0.55) { const k = T - e.glisse - 0.55, p = pt(matLit(B.nassim!), [-1.3, HC + 0.1, -0.9]); for (let i = 0; i < 10; i++) plaque(L, [p[0] + (alea(i) - 0.5) * 2.4 * k, p[1] + 0.7 * k * alea(i * 3), p[2]], C, 0.4 + k, 0.35 + k, 0.45 * (1 - k / 0.6), { brut: 0.95 }); } break; }
    case "attendait": { const n = T < e.nuit2 ? 0 : T < e.nuit3 ? 1 : 2; if (n === 1) flocons(L, T, cam, 170, T0, { v: [1.6, -3.0, 0.2], taille: 1.2 }); else flocons(L, T, cam, n ? 40 : 14, T0); buee(L, d, T, "nassim", C, 1.0); break; }
    case "revoir": buee(L, d, T, "nassim", C, 0.8, 0.3); buee(L, d, T, "ilyes", C, 0.6); cristaux(L, T, C, T0); break;
    case "chiale": {
      cristaux(L, T, C, T0); const l = larme(d, T); if (l) { const g = l.gel, z = 0.075 + 0.05 * g; if (l.k === 0) sp(L, l.p, [z, z * 1.35, z * 0.8], g > 0.5 ? "#F2FAFF" : "#BFE4FF", "lisse"); else { const t = l.k; const M = tr(null, l.p, [0, 0, t * 5]); for (let i = 0; i < 4; i++) bx(L, [0, 0, 0], [0.3, 0.05, 0.05], "#FFF6D0", "lum", [0, 0, (i * PI) / 4], M, 1.6, false); sp(L, l.p, [0.13, 0.13, 0.13], "#FFFFFF", "lum", undefined, null, 1.6); for (let i = 1; i < 9; i++) sp(L, [l.p[0] - 0.02 * i, l.p[1] + 0.085 * i * (1 + 2 * t), l.p[2] - 0.02 * i], [0.075 - 0.007 * i, 0.12, 0.075 - 0.007 * i], "#FFE9A8", "lum", undefined, null, 1.3); plaque(L, l.p, C, 1.1, 1.1, 0.6, { additif: true, chaud: true, brut: 1, pres: 0.4 }); } if (g > 0 && g < 1) etincelles(L, T, T - g * 0.3, l.p, 8, 0.5, 0.5, ["#FFFFFF", "#CFEAFF"]); } break;
    }
    case "colle": {
      cristaux(L, T, C, T0); pont(L, d, T); const c = T - e.choc; etincelles(L, T, e.choc, [0, 5.0, 0.6], 60, 4.2, 1.0); if (c > 0) { const r = onde(d, T); for (let i = 0; i < 22; i++) { const a = (i / 22) * 2 * PI; plaque(L, [r * Math.cos(a), 1.6, r * Math.sin(a)], C, 5 + r * 0.45, 3.4, 0.55 * (1 - c / 1.6), { additif: true, chaud: true, brut: 1, pres: 2 }); } plaque(L, [0, 5, 0.5], C, 3 + 16 * c, 3 + 16 * c, 0.7 * (1 - c / 0.7), { additif: true, chaud: true, brut: 1, pres: 0.5 }); } break;
    }
    case "ouvre": {
      const r = onde(d, T), t = T - e.c.ouvre, R = trou(d, T), rv = 14 + 95 * t; for (const v of vitres()) { const D = Math.hypot(v.p[0], v.p[2] + 10); if (D > 105) continue; vitre(L, { ...v, m: tr(null, [0, Y_VILLE, 0]).multiply(v.m) }, D < rv ? 0.95 + 0.5 * Math.exp(-(rv - D) / 10) : 0); }
      for (let i = 0; i < 26; i++) { const a = (i / 26) * 2 * PI; if (r < 90) plaque(L, [r * Math.cos(a), 2.2, r * Math.sin(a)], C, 8 + r * 0.4, 6, 0.5 * (1 - r / 90), { additif: true, chaud: true, brut: 1, pres: 3 }); }
      // les autres dormeurs, posés au loin sur la mer de nuages : la vague passe, ils lèvent les bras, chacun un peu après l'autre
      for (let i = 0; i < 9; i++) { const a = PI * (0.62 + 0.86 * i / 8 + 0.03 * alea(i)) + (i % 2 ? 0 : 0.05), q = 27 + 13 * alea(i * 3), p: V3 = [q * Math.cos(a) * -1, 4.5 + 2 * alea(i * 5), q * -Math.abs(Math.sin(a)) - 4], v = Math.max(0, Math.sqrt(q / 26) - 0.09), j = k01(T, e.choc + v + 0.12 * alea(i * 7), e.choc + v + 0.34 + 0.12 * alea(i * 7)), l = litLoin(L, p, alea(i * 11) * 1.4 - 0.7, T, 800 + i, PALETTE[i % 7], 1.15, j); plaque(L, l, C, 4, 4, 0.25 + 0.4 * j, { additif: true, chaud: true, brut: 1 }); }
      for (let i = 0; i < 90; i++) { const g = (alea(i * 3) + t * (0.35 + 0.3 * alea(i * 5))) % 1, a = i * 2.4, q = 2.4 + (R * 0.8) * alea(i * 7), p: V3 = [q * Math.cos(a), -8 + 24 * g, q * Math.sin(a)]; if (T0.some((h) => devantVisage(p, h, C)) || dist(p, C) < 1.6) continue; const z = 0.07 + 0.1 * alea(i * 11); sp(L, p, [z, z, z], i % 3 ? "#FFE08A" : "#FFFFFF", "lum", undefined, null, 1.4); }
      break;
    }
    case "doucement": { flocons(L, T, cam, 80, T0, { v: [0.4, 1.6, 0] }); essaim(L, T, C, 13, { c: [0, 28 - 3.2 * u, -8], s: [44, 12, 46] }, 700, undefined, (i) => k01(T, e.c.doucement - 0.1 + 0.09 * i, e.c.doucement + 0.2 + 0.09 * i)); break; }
    default: break;
  }
  if (s === "abonne" || s === "question") { // poussière d'or du matin, vapeur du bol
    for (let i = 0; i < 34; i++) { const g = (T * 0.05 + alea(i * 3)) % 1, p: V3 = [(alea(i * 5) - 0.5) * 6, 0.6 + 4 * g, -3 + 5 * alea(i * 7)]; if (dist(p, C) < 1.4 || T0.some((h) => devantVisage(p, h, C))) continue; const z = 0.022 * Math.sin(PI * g); sp(L, p, [z, z, z], "#FFE8B0", "lum", undefined, null, 1.2); }
    const sq = sqDe(d, T, "nassim")!, h = pt(mainDe(sq, "g"), [0, 0, 0]); for (let i = 0; i < 3; i++) { const q = (T * 0.4 + i / 3) % 1; plaque(L, [h[0] + 0.07 * Math.sin(q * 6 + i), h[1] + 0.35 + 0.55 * q, h[2] + 0.22], C, 0.22 + 0.2 * q, 0.24 + 0.2 * q, 0.22 * Math.sin(PI * q), { brut: 0.95 }); }
    if (s === "question") flocons(L, T, { ...cam, pos: C, look: [0, 3, -12] }, 60, T0, { zone: 8 }); for (let i = L.b.length - 1; i >= 0; i--) { const m = L.b[i].m.elements; if (L.b[i].k === "neige" && m[14] > -4.4) L.b.splice(i, 1); }
  }
  void fen; void devant; void sursaut; void RUE_V;
  return L;
}
/** Quelqu'un à sa fenêtre : buste, tête, bras. `v` = il se penche, `b` = bras levés. */
function aLaFenetre(L: ListeO, p: V3, dx: 1 | -1, T: number, i: number, v: number, b: number): void {
  const M = tr(null, [p[0] + dx * (0.05 + 0.42 * v), p[1] - 0.62, p[2]], [0.22 * v, dx * (PI / 2 - 0.5 * v), 0], 0.86, "YXZ"), c = ["#E8769A", "#5AA88A", "#E8B040", "#6A8AD8", "#C8604A"][i % 5], pe = ["#F2C6A4", "#8A5A3C", "#D89A6A", "#F4D0B8", "#C88A5E"][i % 5], po = ["#3A2218", "#1E1612", "#C86A2E", "#CFC8DA", "#241612"][i % 5];
  bx(L, [0, 0.42, 0], [0.92, 0.84, 0.5], c, "tissu", undefined, M, undefined, false); const H = tr(M, [0, 0.86, 0.04], [0.1 * Math.sin(T * 5 + i) * b, dx * -0.45 * v, 0.1 * Math.sin(T * 4 + i) * b], undefined, "YXZ"); bx(L, [0, 0.36, 0], [0.74, 0.7, 0.7], pe, "peau", undefined, H, undefined, false); bx(L, [0, 0.72, -0.04], [0.82, 0.24, 0.82], po, "mat", undefined, H, undefined, false); bx(L, [0, 0.42, -0.34], [0.82, 0.56, 0.16], po, "mat", undefined, H, undefined, false);
  for (const s of [-1, 1]) { bx(L, [s * 0.17, 0.42, 0.355], [0.11, 0.15, 0.03], "#1A1410", "lum", undefined, H, 1, false); const A = tr(M, [s * 0.54, 0.74, 0.02], [-1.0 * (1 - b), 0, s * b * (2.6 + 0.25 * Math.sin(T * 9 + i + s))]); bx(L, [0, -0.36, 0], [0.24, 0.78, 0.26], c, "tissu", undefined, A, undefined, false); bx(L, [0, -0.8, 0], [0.22, 0.2, 0.24], pe, "peau", undefined, A, undefined, false); }
  bx(L, [0, 0.16, 0.355], [0.16 + 0.1 * b, 0.05 + 0.1 * Math.max(v * (1 - b), b * 0.8), 0.03], "#6A2020", "lum", undefined, H, 1, false);
}
const PLX = -0.86;
/** Cristaux de glace en suspension dans l'air très froid. */
function cristaux(L: ListeO, T: number, C: V3, tetes: V3[]): void { for (let i = 0; i < 46; i++) { const a = alea(i * 3), p: V3 = [C[0] + (alea(i * 5) - 0.5) * 9, C[1] + (((alea(i * 7) * 7 - T * (0.14 + 0.1 * a)) % 7) + 7) % 7 - 3.5, C[2] - 1.6 - 9 * alea(i * 11)]; if (tetes.some((h) => devantVisage(p, h, C))) continue; const z = (0.02 + 0.03 * a) * (0.4 + 0.6 * Math.abs(Math.sin(T * 2.4 + i * 1.7))); bx(L, p, [z, z, z], "#F2F8FF", "lum", [i, T + i, 0], null, 1.25, false); } }
/** Le plat de raviolis renversé sur la couette. */
function plat(L: ListeO, M: ReturnType<typeof matLit>): void {
  const P = tr(M, [-0.06, HC + 0.1, -0.98], [0.42, 0.5, 0.1]); sp(L, [0, 0.05, 0], [0.92, 0.44, 0.92], "#F2F6FA", "lisse", undefined, P); cy(L, [0, -0.02, 0], [0.98, 0.07, 0.98], "#3E7CC8", "lisse", undefined, P, undefined, false); cy(L, [0, 0.27, 0], [0.42, 0.06, 0.42], "#E0E6EE", "lisse", undefined, P, undefined, false);
  for (const [x, z, a, b] of [[0.3, -1.22, 0.7, 0.46], [-0.44, -1.14, 0.56, 0.4], [0.0, -1.34, 0.9, 0.3]]) sp(L, [x, HC + 0.055, z], [a, 0.05, b], "#C8341E", "lisse", undefined, M);
  for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 0.3 + 0.42 * alea(i * 3); ravioli(L, tr(M, [Math.cos(a) * r * 1.25 - 0.02, HC + 0.1, -1.12 + Math.sin(a) * r * 0.55 - 0.05], [0.15 * (alea(i) - 0.5), a, 0.2 * (alea(i * 7) - 0.5)]), 0.25); }
}
const raviPos = (p: V3, i: number, k: number, a: number): V3 => { const v = 2.4 + 1.4 * alea(i * 5), t = Math.min(k, 0.5 + 0.1 * alea(i)), y = 1.0 + 3.1 * t - 9 * t * t; return [p[0] + Math.cos(a * 2) * v * t * 1.1, Math.max(0.1, y), p[2] + 1.7 + Math.abs(Math.sin(a * 2)) * v * t * 0.9]; };
/** Le traîneau : le lit de Nassim, démonté et ficelé. */
export function traineauA(d: Donnees, T: number): { p: V3; ry: number } { const a = marche(d, T - 1.35); const m = marche(d, T); return { p: [mel(a.p[0], m.p[0], 0.25), 0, m.p[2] - 2.75], ry: 0.12 }; }
/** Les deux couettes se nouent en pont au-dessus du vide. */
function pont(L: ListeO, d: Donnees, T: number): void {
  const e = E(d), B = lits(d, T), k = k01(T, e.c.colle + 0.35, e.noue + 0.12), n = k01(T, e.noue, e.noue + 0.2); if (k < 0.02 || !B.ilyes || !B.nassim) return;
  const a = pt(matLit(B.ilyes), [-0.72, HC + 0.02, -0.25]), b = pt(matLit(B.nassim), [0.72, HC + 0.02, -0.25]), m: V3 = mv(a, b, 0.5), N = 5, dir = b[0] - a[0];
  for (const [p, sg, c1, c2, g] of [[a, 1, JUMEAU_I.c1, JUMEAU_I.c2, 0], [b, -1, JUMEAU_N.c1, JUMEAU_N.c2, 2]] as Array<[V3, number, string, string, number]>) { let q: V3 = p; for (let i = 1; i <= N; i++) { const u = i / N, bt: V3 = [mel(p[0], m[0] + sg * 0.05, u * k), p[1] + 0.5 * Math.sin(PI * u) * (1 - n) * k - 0.1 * Math.sin(PI * u * 0.5) * n + 0.1 * (1 - n) * Math.sin(T * 17 + i + g), p[2]], x = (q[0] + bt[0]) / 2, y = (q[1] + bt[1]) / 2, l = Math.hypot(bt[0] - q[0], bt[1] - q[1]) + 0.05; bx(L, [x, y, p[2]], [l, 0.15, mel(1.7, 0.75, (u * n) ** 1.5)], i % 2 ? c1 : c2, "tissu", [0, 0, Math.atan2(bt[1] - q[1], bt[0] - q[0])], null, undefined, false); q = bt; } }
  if (n > 0.1) { sp(L, [m[0], m[1] + 0.06, m[2]], [0.42 * n, 0.4 * n, 0.5 * n], JUMEAU_I.c1, "tissu"); for (const s of [-1, 1]) { sp(L, [m[0] + 0.16 * s, m[1] + 0.12, m[2] + 0.2], [0.4 * n, 0.24 * n, 0.32 * n], s > 0 ? JUMEAU_N.c2 : JUMEAU_I.c2, "tissu", [0, s * 0.5, s * 0.5]); } }
  void add; void dir; void plis; void etincelles;
}
