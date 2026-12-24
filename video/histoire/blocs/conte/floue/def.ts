/** « Règle floue » — définition du monde : lieux, gens, et tout ce qui raconte : le café à côté du bol, les photos du frigo, la pellicule, l'ombre dans le sable, l'éclair et son onde. */
import { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type V3 } from "../fleurs/poses";
import { eclats, poussiere, vapeur } from "../atelier/decors";
import { liste, pq, repereEcran, type ListeO } from "../atelier/dessin";
import type { DefMonde } from "../atelier/Scene";
import { texture } from "../atelier/toile";
import { PIGEONS, oiseau, vie } from "../atelier/oiseaux";
import { MAINS8, POT, TEL6, TEL9, TEL_TABLE, acteurs, tFen, tVoisin } from "./acteurs";
import { ASSIS, BOL, E, FRIGO, H, H_BANC, H_TABLE, MP, S1, S_FRIGO, S_TABLE, TABLE, TACHE, lieuDe, scene, type Donnees, type Ev } from "./histoire";
import { BAIES, BALCON, FENETRES, L_ECR, SOURCE, aimant, chaussons, decor, lumiere, mobile } from "./lieux";
import { BEC, CAFE, bn, bol, cafe, cafetiere, chapeau, chien, cn, eclair, h, halo, m3, onde, op, so, tartine, tasse, tel, tirage, trace, type Cam } from "./objets";
import { PEAU_S, texAvecElle, texBandeau, texCadreTel, texMaman, texOmbre, texOr, texPhoto } from "./toile";

// ------------------------------------------------------------------ Le frigo et ses photos
const ZF = FRIGO[2] + S_FRIGO[2] / 2 + 0.03, COL = [1.45, 1.93, 2.41], RANG = [3.02, 2.3, 1.58], AIM = ["#E8283A", "#FFC928", "#2E7AE8", "#2EA860", "#E8508A"];
/** milieu du frigo : la place vide */
export const MILIEU: V3 = [1.93, 2.3, ZF];
function frigo(L: ListeO, d: Donnees, T: number): void {
  const e = E(d), p = H.seg(d, T), apres = p === "s12p3" || p === "s12p1"; let n = 0;
  RANG.forEach((y, j) => COL.forEach((x, i) => {
    const q = [x + 0.02 * (alea(n * 3) - 0.5), y + 0.03 * (alea(n * 5) - 0.5), ZF] as V3, rz = 0.16 * (alea(n * 7) - 0.5); if (i === 1 && j === 1) { const k = scene(p) === "s12" ? 1 : p === "s11p3" ? k01(T, e.colle - 0.02, e.colle + 0.1) : 0; if (k > 0.05) { const M = tr(null, [MILIEU[0], MILIEU[1], ZF + 0.03], [0, 0, 0.05], 0.8 + 0.2 * k + 0.08 * Math.sin(PI * k)); tirage(L, M, 0.46, texMaman(), { lum: 0.86 }); aimant(L, [0, 0.27, 0.03], "#E8283A", M); } return; }
    const M = tr(null, q, [0, 0, rz]); tirage(L, M, 0.35, apres ? texAvecElle(n) : texPhoto(n), { lum: 0.8 }); aimant(L, [0, 0.21, 0.02], AIM[n % 5], M); n++; }));
  // la place vide : deux aimants qui n'attendent qu'elle
  if (scene(p) !== "s12" && !(p === "s11p3" && T > e.colle)) for (const s of [-1, 1]) aimant(L, [MILIEU[0] + s * 0.1, MILIEU[1] + 0.05 * s, ZF], AIM[s + 1]);
}
// ------------------------------------------------------------------ La table du matin
function leBol(L: ListeO, d: Donnees, T: number): void {
  const e = E(d), s = scene(H.seg(d, T)); if (!(s === "s9" || s === "s10" || s === "s11")) { bol(L, tr(null, BOL)); return; } if (s === "s11") return; const t = Math.min(T, e.flash), u = t - e.bol; if (u < 0) { bol(L, tr(null, BOL)); return; }
  // il bascule, vole, se casse : le lait et les céréales restent en l'air jusqu'à l'éclair
  const A: V3 = [BOL[0], BOL[1], BOL[2]], B: V3 = [0.12, 0, 1.15], D = 0.42, k = borne(u / D), y = mel(A[1], 0, k * k) + 0.34 * Math.sin(PI * k); if (k < 1) bol(L, tr(null, [mel(A[0], B[0], k), y, mel(A[2], B[2], k)], [2.6 * k, 0, -1.9 * k]), 1); else { cn(L, [B[0], 0.012, B[2]], [1.3 * k01(u, D, D + 0.3), 0.014, 0.95 * k01(u, D, D + 0.3)], "#FFFDF4", "lisse"); eclats(L, t, e.bol + D, [B[0], 0.1, B[2]], { n: 16, v: 1.9, c: ["#FFFFFF", "#2E7AE8"], k: "lisse", e: 0.13, sol: 0 }); }
  if (u > 0) for (let i = 0; i < 26; i++) { const v = Math.max(0, u - 0.05 - 0.012 * i), a = alea(i * 3) * 6.28, r = 0.4 + 1.1 * alea(i * 7), vy = 2.4 + 2.2 * alea(i * 5), yy = 1.25 + vy * v - 5.2 * v * v; if (v <= 0) continue; if (yy < 0.02) { if (i % 2) cn(L, [A[0] + 0.25 + r * Math.cos(a) * 0.62, 0.012, A[2] + 0.4 + r * Math.sin(a) * 0.5], [0.12, 0.014, 0.1], "#FFFDF4", "lisse"); continue; } const q: V3 = [A[0] + 0.2 + r * Math.cos(a) * v, yy, A[2] + 0.2 + r * Math.sin(a) * v]; if (i % 2) so(L, q, [0.075, 0.09, 0.075], "#FFFFFF", "lisse"); else bn(L, q, [0.08, 0.035, 0.08], "#E8A23A", "papier", [v * 9, i, v * 7]); }
}
/** Gouttes de café suspendues : la tasse a sauté quand il a cogné la table ; l'éclair les arrête en l'air. */
function gouttesFigees(L: ListeO, e: Ev, T: number): void {
  const t0 = e.flash - 0.36, u = Math.min(T, e.flash) - t0, A: V3 = [-0.3, H_TABLE + 0.2, 0.62]; if (u < 0) { tasse(L, tr(null, A)); return; } const k = borne(u / 0.36); tasse(L, tr(null, [A[0] + 0.3 * k, A[1] + 0.62 * Math.sin(PI * 0.62 * k), A[2] + 0.12 * k], [0.4 * k, 0, -1.5 * k]));
  for (let i = 0; i < 22; i++) { const a = alea(i * 5) * 6.28, r = 0.25 + 0.95 * alea(i * 3), vy = 1.5 + 2.6 * alea(i * 11); so(L, [A[0] + 0.35 + r * Math.cos(a) * u * 2.4 * 0.7, A[1] + 0.2 + vy * u - 4 * u * u, A[2] + 0.1 + r * Math.sin(a) * u * 1.5], [0.06 + 0.05 * alea(i), 0.08 + 0.06 * alea(i * 9), 0.06 + 0.05 * alea(i)], i % 4 ? CAFE : "#8A4A22", "lisse"); }
}
function table(L: ListeO, d: Donnees, T: number): void {
  const e = E(d), p = H.seg(d, T), s = scene(p); leBol(L, d, T);
  cn(L, [-1.2, H_TABLE + 0.015, 0.52], [0.46, 0.03, 0.46], "#2E9AD8", "lisse"); for (let i = 0; i < 2; i++) tartine(L, tr(null, [-1.2 + 0.04 * i, H_TABLE + 0.07 + 0.08 * i, 0.52], [0, 0.5 + i, 0]), false); if (s !== "s9" && s !== "s10") tasse(L, tr(null, [-0.3, H_TABLE + 0.16, 0.62], [0, 0.6, 0])); else gouttesFigees(L, e, T);
  if (T < e.prend) tel(L, tr(null, TEL_TABLE, [-PI / 2, 0, 0.35]), null);
}
// ------------------------------------------------------------------ La cuisine, plan par plan
function cuisine(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), p = H.seg(d, T), s = scene(p); frigo(L, d, T); table(L, d, T); poussiere(L, T, { c: [0, 2.5, 0.6], s: [6, 3.4, 4] }, 22, "#FFEBC0", 0.85);
  const vide = (q: V3, ry: number, k: number, o = {}): void => { chien(L, tr(null, q, [0, ry, 0], k), T, o); };
  if (s === "s1") {
    const verse = p === "s1p1", b = 0.03 * h(T, 2.3), M = tr(null, [POT[0], POT[1] + b, POT[2]], [0, 0.0, verse ? -0.78 : mel(-0.78, -0.05, k01(T, e.c("s1p2") + 0.1, e.c("s1p2") + 0.4))]); cafetiere(L, M); const bec = pt(M, BEC), coule = T < e.c("s1p2") + 0.28; cafe(L, T, TACHE, TABLE[2] + S_TABLE[2] / 2, 0.45 + 0.55 * k01(T, 0, 1.2), coule ? bec : null); vapeur(L, [TACHE[0], H_TABLE + 0.05, TACHE[2] + 0.1], T, cam.pos, { n: 4, h: 1.0, r: 0.3, force: 0.28 });
    // la tartine tombe, côté confiture
    const X: V3 = [0.12, 0, 1.52]; if (T >= e.lache) { const u = borne((T - e.lache) / (e.splat - e.lache)), A: V3 = [S1[0] - 0.62, 1.86, S1[2] + 0.62]; if (u < 1) tartine(L, tr(null, [mel(A[0], X[0], u), mel(A[1], 0.05, u * u), mel(A[2], X[2], u)], [0.5 + (PI - 0.5) * u, 0.3, 0.25 * (1 - u)])); else { tartine(L, tr(null, [X[0], 0.05 + 0.1 * Math.abs(Math.sin((T - e.splat) * 13)) * Math.exp(-(T - e.splat) / 0.12), X[2]], [PI, 0.3, 0])); cn(L, [X[0], 0.012, X[2]], [0.62 * k01(T, e.splat, e.splat + 0.08), 0.014, 0.46 * k01(T, e.splat, e.splat + 0.08)], "#D8143A", "lisse"); eclats(L, T, e.splat, [X[0], 0.08, X[2]], { n: 12, v: 1.5, c: ["#E8284A", "#D8143A"], k: "lisse", e: 0.07, sol: 0 }); } }
    // le chien file vers la tartine
    const u = k01(T, e.splat + 0.1, e.splat + 0.75); vide([mel(2.35, 0.62, u), 0, mel(0.4, 1.98, u)], mel(-0.5, -2.3, u), 0.66, { court: u > 0 && u < 1 ? 1 : 0, ph: T * 17, tete: [0.1, u >= 1 ? 0.7 : -0.1, 0.1 * h(T, 3)], gueule: 0.5 + 0.5 * h(T, 9) });
  }
  if (s === "s4" || s === "s5" || p === "s6p1") { vapeur(L, [-1.2, 1.35, -2.2], T, cam.pos, { n: 5, h: 1.2, r: 0.34, force: 0.3 }); for (let i = 0; i < 9; i++) { const u = (T * 0.35 + alea(i * 3)) % 1; so(L, [-1.2 + 0.8 * (alea(i) - 0.5) + 0.12 * h(T, 2, i), 1.3 + 1.5 * u, -2.15 + 0.3 * alea(i * 5)], [0.07 + 0.05 * alea(i * 7), 0.07 + 0.05 * alea(i * 7), 0.07 + 0.05 * alea(i * 7)], "#DFF4FF", "lisse"); } vide([1.95, 0, -0.9], -0.7, 0.66, { tete: [0.3 * h(T, 1.1), -0.35, 0.18] }); }
  if (p === "s6p1") { const M = tr(null, TEL6, [-0.06, 0, 0], 1, "YXZ"); pq(L, [0, 0.12, 0.045], [0.33, 0.4125], texPhoto(1), { M, brut: 1.0 }); }
  if (p === "s8p1") vapeur(L, [0.45, 2.0, 0.08], T, cam.pos, { n: 4, h: 0.9, r: 0.26, force: 0.3 }); if (p === "s8p2") vapeur(L, [MAINS8[0], MAINS8[1] + 0.3, MAINS8[2]], T, cam.pos, { n: 4, h: 0.8, r: 0.24, force: 0.3 }); if (s === "s8") vide([1.98, 0, 1.1], -1.6, 0.66, { tete: [-0.2, -0.35, 0.3 + 0.1 * h(T, 2)] });
  if (s === "s9" || p === "s10p1") { const t = Math.min(T, e.flash), k = fen(t, e.bol, e.bol + 0.1, e.bol + 0.25, e.bol + 0.5); chien(L, tr(null, [2.35, 0.18 * k, -0.2], [0, -0.75, 0], 0.66), t, { tete: [-0.2, -0.45, 0.1], gueule: 0.6 + 0.4 * h(t, 13) }); }
  if (p === "s10p1") lEclair(L, d, T, cam);
  if (p === "s11p1") { DEF.yAccroche = 0.16; L.p.push({ m: repereEcran(cam, 1.2, 0.5, 0.5, 1.0, 9 / 16), tex: texCadreTel(), brut: 1, alpha: true, dessus: true }); for (let i = 0; i < 9; i++) so(L, [0.9 + 0.5 * alea(i), 2.1 + 0.9 * alea(i * 3), 0.9 + 0.9 * alea(i * 5)], [0.05, 0.06, 0.05], i % 2 ? CAFE : "#E8A23A", "lisse"); }
  if (p === "s11p2") { poussiere(L, T * 0.5, { c: [0, 2.2, 0.4], s: [3.4, 2.6, 2.4] }, 54, "#FFDE8A", 1.5); halo(L, M_OR, cam, 2.4, 0.42); }
  if (p === "s11p3") { const k = k01(T, e.c("s11p3") + 0.15, e.colle - 0.1); if (T < e.colle - 0.02) { const m = acteurs(d, T).find((a) => a.id === "sacha"), q = m ? pt(m.sq.coudeD, [0, -0.62, 0.08]) : MILIEU; tirage(L, tr(null, m3([q[0] + 0.05, q[1] + 0.14, q[2] + 0.12], [MILIEU[0], MILIEU[1], ZF + 0.05], k * k), [0, 0.2 * (1 - k), 0.05]), 0.46, texMaman(), { lum: 0.86 }); } else eclats(L, T, e.colle, [MILIEU[0], MILIEU[1], ZF + 0.15], { n: 14, v: 1.6, c: ["#FFE28A", "#FFFFFF"], k: "lum", e: 0.045, sol: 0, plat: false }); vide([1.72, 0, -0.75], 2.9, 0.66, { tete: [0.1, -0.5, 0.2], gueule: 0.9 }); }
  if (p === "s12p1") {
    const t = Math.min(T, e.clic), u = (t - e.chien) / 0.62; if (u > 0) { const y = -1.3 + 1.62 * Math.sin(Math.min(1.75, u * 1.75)); chien(L, tr(null, [mel(1.2, 0.36, lisse(borne(u))), y, 1.75], [0, -0.3 + 0.1 * h(t, 8), 0.12], 0.8), t, { cabre: 0.75, tete: [0.1, -0.35, 0.2], gueule: 1 }); }
    if (T > e.clic) L.p.push({ m: repereEcran(cam, 1.2, 0.5, 0.5, 1.0, 9 / 16), tex: texBord(), brut: 1, alpha: true, dessus: true });
  }
  if (p === "s12p3") { vide([1.42, 0, 0.75], -0.35, 0.72, { tete: [0.15 * h(T, 1.3), -0.3, 0.16 * h(T, 1.7)], gueule: 0.9 }); vapeur(L, [-0.55, 2.0, -0.3], T, cam.pos, { n: 4, h: 0.8, r: 0.24, force: 0.3 }); }
}
/** derrière elle, le matin d'or */
const M_OR: V3 = [-0.45, 2.9, -1.7];
const texBord = () => texture("fl-bord", 540, 960, (c) => { c.clearRect(0, 0, 540, 960); c.fillStyle = "#FFFFFF"; c.fillRect(0, 0, 540, 26); c.fillRect(0, 934, 540, 26); c.fillRect(0, 0, 26, 960); c.fillRect(514, 0, 26, 960); });
/** Tout s'arrête ; l'onde quitte le téléphone, passe à travers elle, et franchit la vitre. */
function lEclair(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), u = T - e.flash; eclair(L, [TEL9[0] + 0.05, TEL9[1] + 0.25, TEL9[2]], cam, u, 1.7); if (u < 0.06) return; const k = lisse(borne((u - 0.06) / 1.25)), r = 0.3 + 5.2 * k; onde(L, m3([TEL9[0] + 0.1, TEL9[1], TEL9[2] - 0.1], [-1.2, 2.86, -2.4], lisse(borne((u - 0.4) / 0.7))), cam, r, 1 - 0.65 * k, T, 34);
  // la vitre s'embrase quand elle passe
  const v = fen(T, e.vitre - 0.12, e.vitre, e.vitre + 0.2, e.vitre + 0.9); halo(L, [-1.2, 2.86, -2.5], cam, 1.9, 0.85 * v); for (let i = 0; i < 40; i++) { const a = i * 2.4, q = 0.6 + 2.0 * alea(i * 3), ec = 0.02 + 0.04 * alea(i); bn(L, [-0.1 + q * Math.cos(a) + 0.25 * u, 1.7 + 0.9 * q * Math.sin(a), 0.8 + 1.4 * (alea(i * 7) - 0.5)], [ec, ec, ec], "#FFE9A8", "lum", [a, a, 0], null, 0.4 + 1.1 * fen(u, 0.05, 0.25, 0.9, 1.5)); }
}
// ------------------------------------------------------------------ La rue
function rue(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), p = H.seg(d, T); [[-2.5, -2.4, 0.7], [2.5, -2.0, -0.9], [-2.9, -4.4, 2.0]].forEach(([x, z, r], i) => oiseau(L, tr(null, [x + 0.12 * h(T, 0.8, i), 0, z], [0, r + 0.5 * h(T, 0.6, i), 0], 0.62), PIGEONS[i], vie(T, i * 4, {}, 0.9)));
  if (p === "s2p3") { // il n'en reste qu'un chapeau, posé sur de l'air
    const u = T - e.plus, y0 = 2.34, sol = H_BANC, yy = u < 0 ? y0 + 0.05 * h(T, 3.1) : Math.max(sol, y0 - 7.5 * u * u) + (u > 0.5 ? 0.22 * Math.abs(Math.sin((u - 0.5) * 9)) * Math.exp(-(u - 0.5) / 0.16) : 0); trace(L, [ASSIS[2][0], 0.28, 0.1], cam, 2.3, 0.85 * (1 - k01(T, e.plus - 0.25, e.plus + 0.12))); chapeau(L, tr(null, [ASSIS[2][0], yy, 0.02], [0.05 + 0.1 * h(T, 2.3) * (u < 0 ? 1 : 0), 0, u < 0 ? 0.08 * h(T, 1.9) : 0.12])); if (u > 0.5) eclats(L, T, e.plus + 0.5, [ASSIS[2][0], sol + 0.05, 0.3], { n: 9, v: 1.0, c: ["#F4E8D0"], k: "laine", e: 0.09, sol: 0, plat: false }); }
  if (p === "s12p2") { const z = -1.75 + 1.25 * (T - e.c("s12p2")); chien(L, tr(null, [0.92, 0, z + 0.6], [0, 0.0, 0], 0.7), T, { court: 0.8, ph: T * 14, tete: [0.3 * h(T, 2), -0.2, 0], gueule: 0.9 }); }
}
// ------------------------------------------------------------------ La pellicule
/** Défilement (u) : trois coups de pouce. */
const defileY = (T: number, t0: number): number => [0, 0.42, 0.86].reduce((s, a, i) => { const u = Math.max(0, T - t0 - a); return s + (3.1 + i) * (1 - Math.exp(-u / 0.17)); }, 0);
function pouce(L: ListeO, p: V3, k: number): void { const M = tr(null, p, [0.35, -0.12, -0.5], k); bn(L, [0, -0.95, 0.25], [0.62, 1.9, 0.5], PEAU_S, "peau", undefined, M); so(L, [0, 0.02, 0.25], [0.62, 0.62, 0.5], PEAU_S, "peau", undefined, M); bn(L, [0, 0.12, 0.49], [0.34, 0.36, 0.05], "#FFDCC4", "lisse", undefined, M); }
function ecran(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), p = H.seg(d, T);
  if (p === "s4p2") {
    const y = defileY(T, e.defile), l = 1.46, ht = 1.82, px = 1.53, py = 1.89, n0 = Math.floor((y - 6.5) / py); for (let j = n0; j < n0 + 9; j++) for (let i = 0; i < 3; i++) { const k = ((j * 3 + i) % 21 + 21) % 21, f = [0, 4, 1, 4, 3, 5, 4, 2, 4, 6, 4, 0, 7, 4, 1, 3, 4, 5, 2, 4, 6][k], yy = y - j * py - 0.6; if (Math.abs(yy) > 6.6) continue; pq(L, [(i - 1) * px, yy, 0.02], [l, ht], texPhoto(f, f === 4 ? k % 4 : 0), { brut: 1.0 }); }
    pq(L, [0, 3.75, 0.09], [L_ECR + 0.04, 0.99], texBandeau(), { brut: 1.0 }); const a = [0, 0.42, 0.86].reduce((s, q) => Math.max(s, fen(T, e.defile + q - 0.06, e.defile + q, e.defile + q + 0.14, e.defile + q + 0.34) * (1 + (T - e.defile - q) * 4)), 0); pouce(L, [1.35, -2.1 + 1.25 * a, 0.5 + 0.25 * (1 - borne(a))], 1.0); return;
  }
  // une photo par mot, plein cadre ; elle arrive en claquant, puis respire
  const V = e.vues, i = V.reduce((s, t, k) => (T >= t ? k : s), 0), F: Array<[number, number]> = [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [4, 1], [4, 2]]; const u = T - V[i], k = 1 - Math.exp(-u / 0.06), M = tr(null, [(1 - k) * 3.6, 0.35, 0.05], [0, 0, (1 - k) * -0.12], 1.1 + 0.035 * u + 0.06 * Math.exp(-u / 0.1)); if (i > 0) pq(L, [-3.2 * k, 0.35, 0.02], [4.6, 5.75], texPhoto(...F[i - 1]), { brut: 0.8 }); pq(L, [0, 0, 0], [4.6, 5.75], texPhoto(...F[i]), { M, brut: 1.0 });
  bn(L, [0, 4.35, 0.1], [L_ECR + 0.1, 1.7, 0.04], "#12141C", "lisse"); pq(L, [0, 3.97, 0.14], [L_ECR, 0.99], texBandeau(), { brut: 1.0 }); bn(L, [0, -4.35, 0.1], [L_ECR + 0.1, 1.9, 0.04], "#12141C", "lisse"); for (let j = -2; j < 6; j++) { const f = F[Math.min(6, Math.max(0, i + j))]; if (i + j < 0 || i + j > 6) continue; pq(L, [j * 0.86 + 0.86 * (1 - k), -3.95, 0.14], [j === 0 ? 0.92 : 0.74, j === 0 ? 1.15 : 0.92], texPhoto(...f), { brut: j === 0 ? 1.0 : 0.55 }); } void cam;
}
// ------------------------------------------------------------------ Dans la photo
/** Les photos qui s'ouvrent autour de lui : place, inclinaison, numéro. */
export const EVENTAIL: Array<{ p: V3; ry: number; rz: number; i: number }> = [{ p: [-1.3, 1.5, -0.2], ry: 0.35, rz: 0.07, i: 0 }, { p: [-1.06, 2.86, -0.5], ry: 0.2, rz: 0.05, i: 3 }, { p: [0, 3.78, -0.7], ry: 0, rz: -0.03, i: 5 }, { p: [1.06, 2.86, -0.5], ry: -0.2, rz: -0.05, i: 6 }, { p: [1.3, 1.5, -0.2], ry: -0.35, rz: -0.07, i: 7 }];
function volante(L: ListeO, q: { p: V3; ry: number; rz: number; i: number }, l: number, k: number, or: number, T: number, n: number): void { if (k < 0.02) return; const M = tr(null, m3([0, 1.6, -0.4], [q.p[0], q.p[1] + 0.05 * h(T, 1.9, n), q.p[2]], k), [0.03 * h(T, 1.4, n), q.ry * k, q.rz + 0.03 * h(T, 1.7, n) + 1.2 * (1 - k)], k * (1 + 0.07 * or * Math.exp(-3 * or)), "YXZ"); tirage(L, M, l, texPhoto(q.i), { lum: 0.86, ep: 0.05 }); if (op(or) > 0) pq(L, [0, 0, 0.02], [l, l * 1.25], texOr(q.i), { M, alpha: true, brut: 1.1, opac: op(or) }); }
function plage(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  const e = E(d), p = H.seg(d, T);
  if (p === "s6p2" || p === "s6p3") { const P: V3 = [MP[0] - 0.05, 0.022, MP[2] - 0.35 - 2.2 + 0.55], S: [number, number] = [3.78, 5.5], k = k01(T, e.ombre, e.ombre + 0.3); pq(L, P, S, texOmbre(), { r: [-PI / 2, 0, 0], alpha: true, opac: 0.6 }); if (op(k) > 0) { pq(L, [P[0], 0.034, P[2]], S, texOmbre(true), { r: [-PI / 2, 0, 0], alpha: true, brut: 1.2, opac: op(k * (0.85 + 0.15 * h(T, 9))) }); poussiere(L, T, { c: [P[0], 0.5, P[2]], s: [2.6, 1.0, 4.2] }, 30, "#FFE07A", 1.6 * k); } }
  if (p === "s6p4") { const k = k01(T, e.c("s6p4") - 0.05, e.c("s6p4") + 0.35), or = k01(T, e.reflet, e.reflet + 0.25); volante(L, { p: [0.55, 3.42, -0.5], ry: -0.08, rz: -0.03, i: 2 }, 1.8, k, or, T, 0); if (or > 0) eclats(L, T, e.reflet, [0.9, 3.5, -0.2], { n: 16, v: 1.7, c: ["#FFE28A", "#FFFFFF"], k: "lum", e: 0.05, sol: 0, plat: false }); }
  if (p === "s7p1") { EVENTAIL.forEach((q, n) => { const t0 = e.c("s7p1") - 0.1 + 0.05 * n; volante(L, q, 0.94, k01(T, t0, t0 + 0.4), k01(T, e.or[n], e.or[n] + 0.22), T, n); if (T > e.or[n]) eclats(L, T, e.or[n], [q.p[0], q.p[1], q.p[2] + 0.2], { n: 7, v: 1.4, c: ["#FFE28A", "#FFFFFF"], k: "lum", e: 0.045, sol: 0, plat: false, g: n }); }); poussiere(L, T, { c: [0, 2.2, 0], s: [4.4, 3.6, 2.4] }, 34, "#FFE07A", 1.4); }
  if (p === "s7p2") { halo(L, [MP[0], 2.9, MP[2] + 2.2], cam, 3.8, 0.7); poussiere(L, T, { c: [0, 2.0, 4], s: [5, 3.4, 4] }, 44, "#FFDFA0", 1.5); }
}
// ------------------------------------------------------------------ L'onde dans la ville
/** Rayon de l'onde (u) autour de la maison de Sacha. */
export function rayon(d: Donnees, T: number): number { const e = E(d); return T < e.fc("s10p2") + 0.01 ? mel(1.5, 15, borne((T - e.c("s10p2") + 0.1) / (e.fc("s10p2") - e.c("s10p2")))) : mel(13, 50, borne((T - e.c("s10p4")) / (0.72 * (e.fc("s10p4") - e.c("s10p4"))))); }
function ville(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  if (!FENETRES.length) decor("ville"); // la liste des fenêtres naît avec le décor : une image rendue seule doit déjà l'avoir
  const R = rayon(d, T), G = ["#FFFFFF", "#FFC21E", "#FF8A6A", "#7ADFC0", "#FFB0D0"];
  for (const f of FENETRES) { const a = R - f.d, on = a > 0, neuf = on ? Math.exp(-a / 2.2) : 0; bn(L, f.p, [0.78, 0.98, 0.03], on ? (neuf > 0.5 ? "#FFFFFF" : "#FFE28A") : "#50708E", on ? "lum" : "lisse", undefined, null, on ? (neuf > 0.5 ? 1.7 : 1.05) : undefined); if (on && neuf < 0.5) { const q: V3 = [f.p[0], f.p[1] - 0.16 + 0.03 * h(T, 6, f.g), f.p[2] + 0.05], c = G[f.g % 5]; bn(L, [q[0], q[1] - 0.12, q[2]], [0.34, 0.4, 0.08], c, "laine"); bn(L, [q[0], q[1] + 0.2, q[2]], [0.24, 0.24, 0.1], ["#F2C6A2", "#8A5636", "#E8BC98"][f.g % 3], "peau"); if (f.g % 2) bn(L, [q[0] + 0.2, q[1] + 0.16 + 0.04 * h(T, 9, f.g), q[2]], [0.09, 0.36, 0.08], c, "laine", [0, 0, -0.4 + 0.3 * h(T, 9, f.g)]); } if (on && neuf > 0.55) halo(L, [f.p[0], f.p[1], f.p[2] + 0.2], cam, 1.6 * neuf, 0.75 * neuf); }
  onde(L, SOURCE, cam, R, 0.85 * (1 - 0.6 * borne(R / 50)), T, 40);
}
function facade(L: ListeO, d: Donnees, T: number, cam: Cam): void {
  BAIES.forEach(([x, y], i) => { const t0 = tFen(d, i), u = T - t0; eclair(L, [x + (i % 2 ? -0.3 : 0.3), y + 1.15, 0.3], cam, u, 0.8); if (u > 0) eclats(L, T, t0, [x, y + 1.1, 0.3], { n: 9, v: 1.8, c: ["#FFE28A", "#FFFFFF"], k: "lum", e: 0.05, sol: 0, plat: false, g: i }); });
  const t0 = tVoisin(d); eclair(L, [BALCON[0], 2.0, 0.9], cam, T - t0, 1.2); if (T < t0) trace(L, [BALCON[0], 0.32, 0.1], cam, 2.5, 0.8); // avant : deux chaussons et un contour de buée
}
export const DEF: DefMonde<Donnees> = {
  lieu: lieuDe, fixe: (ou) => decor(ou), mobile, acteurs,
  effets: (d, T, cam, ou) => {
    const L = liste(); DEF.yAccroche = Math.abs((cam.fov % 1) - 0.07) < 1e-6 ? 4 : 0.16;
    if (ou === "cuisine") cuisine(L, d, T, cam); if (ou === "rue") rue(L, d, T, cam); if (ou === "ecran") ecran(L, d, T, cam); if (ou === "plage") plage(L, d, T, cam); if (ou === "ville") ville(L, d, T, cam); if (ou === "facade") facade(L, d, T, cam);
    if (ou === "palier") { poussiere(L, T, { c: [0, 2.4, 1], s: [5, 3.4, 4] }, 18, "#FFEBC0", 0.85); const C = chaussons(d, T), m = m3(C[0].p, C[1].p, 0.5), e = E(d); if (T > e.ouvre + 0.1) trace(L, [m[0], 0.25, m[2] - 0.12], cam, 2.45, 0.6 + 0.12 * h(T, 7)); }
    return L;
  },
  lumiere, accroche: ["T'AS VU SON VISAGE ?"], jaune: [], yAccroche: 0.16,
};
