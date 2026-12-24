/** « Passer » — définition du monde : lieux, gens, et tout ce qui bouge : le bouton et son décompte, la bande de vitesse, le rideau et les confettis, le grelot, le plaid, le vol du bouton, le camion, le lama, la neige. */
import { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { neige, poussiere, tasse, vapeur } from "../atelier/decors";
import { liste, pq, repereEcran, tube, type ListeO } from "../atelier/dessin";
import type { DefMonde } from "../atelier/Scene";
import { RUE, acteurs, main, repousse } from "./acteurs";
import { BANC, BORD, E, H_SC, RAY12, RAY6, S_BANC, boutonDe, ecartSaut, lieuDe, planDe, pop, scene, type Bouton, type Donnees } from "./histoire";
import { E_TV, GUE, RY_TV, THE, TV, decor, lumiere } from "./lieux";
import { bn, bouton, camion, cn, confettis, etoile, grelot, lama, m3, rideauDouche, so, tele, vitesse, type Cam } from "./objets";

const h = (T: number, f: number, g = 0) => Math.sin(T * f + g);
const qui = (d: Donnees, T: number, id: string) => acteurs(d, T).find((x) => x.id === id);

// ------------------------------------------------------------------ La scène
/** rideau rouge étoilé : deux pans qui s'ouvrent d'un coup (0 = fermé, 1 = ouvert) */
export const rideauK = (d: Donnees, T: number): number => { const e = E(d), u = T - e.rideau; return u < 0 ? 0 : 1 - Math.exp(-u / 0.17) * (1 + u * 2); };
function rideau(L: ListeO, k: number, T: number): void { const n = 13, z = BORD - 0.75; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const w = mel(0.34, 0.1, k), x = s * (mel(0.14, 2.75, k) + i * w), on = 0.05 * h(T, 9, i) * k; bn(L, [x, 3.72, z + 0.09 * (i % 2) + on], [mel(0.36, 0.2, k), 5.24, 0.16], i % 2 ? "#D8203E" : "#B0152F", "tissu"); if (i % 2 === 0 && i < 12) for (let j = 0; j < 3; j++) etoile(L, [x, 2.0 + j * 1.55 + 0.7 * ((i / 2) % 2), z + 0.1 + on], 0.24, null, [0, 0, 0.2 * i], "#FFE24A", "lum", 0.95); } }
/** le cône du projecteur : trois voiles très légers */
function faisceau(L: ListeO, a: V3, b: V3, r: number, k: number): void { if (k < 0.03) return; for (let i = 0; i < 2; i++) { const c = m3(a, b, 0.5), dy = a[1] - b[1], dx = a[0] - b[0], l = Math.hypot(dx, dy, a[2] - b[2]); void dy; pq(L, c, [r * (1.5 - 0.5 * i), l], voile(), { r: [0, 0, -Math.atan2(dx, a[1] - b[1])], alpha: true, additif: true, brut: 1, opac: Math.round(k * (0.5 - 0.12 * i) * 20) / 20 }); } }
import { texture } from "../atelier/toile";
const voile = () => texture("pa-voile", 128, 256, (c) => { c.clearRect(0, 0, 128, 256); for (let y = 0; y < 256; y++) { const w = 10 + 50 * (y / 255), g = c.createLinearGradient(64 - w, 0, 64 + w, 0), a = 0.55 * (1 - 0.55 * (y / 255)); g.addColorStop(0, "rgba(255,236,180,0)"); g.addColorStop(0.5, `rgba(255,240,200,${a})`); g.addColorStop(1, "rgba(255,236,180,0)"); c.fillStyle = g; c.fillRect(64 - w, y, 2 * w, 1); } });

// ------------------------------------------------------------------ Le plaid, le vol du bouton
function plaid(L: ListeO, g: V3 | null, dd: V3 | null, T: number): void { const C = ["#C8303A", "#F2C84A", "#2E6AA8", "#F6EAD0"]; if (!g || !dd) { for (let i = 0; i < 7; i++) bn(L, [1.52, 0.985 + 0.004 * (i % 2), -1.25 + i * 0.19], [0.5, 0.05, 0.19], C[i % 4], "laine"); for (let i = 0; i < 7; i++) bn(L, [1.785, 0.68, -1.25 + i * 0.19], [0.05, 0.62, 0.19], C[i % 4], "laine"); return; } for (let i = 0; i <= 8; i++) { const u = i / 8, p = m3(dd, g, u); p[1] -= 0.16 * Math.sin(PI * u); for (let j = 0; j < 6; j++) bn(L, [p[0] + 0.03 * j * h(T, 11, i), p[1] - 0.1 - j * 0.185, p[2] + 0.05 * (i % 2) + 0.02 * j * h(T, 13, i + j)], [0.17, 0.19, 0.05], C[(i + (j % 2) * 2) % 4], "laine", [0.05 * j * h(T, 9, i), Math.atan2(g[2] - dd[2], g[0] - dd[0]) * -1, 0]); } }
export const xCam = (d: Donnees, T: number): number => 0.4 + 5.2 * (T - E(d).rebond);
const TOIT = 3.47;
/** le bouton lancé : de ses mains au toit du camion, deux rebonds, puis il voyage */
export function vol(d: Donnees, T: number): Bouton | null {
  const e = E(d), base = { n: 0, u: 1, appui: 0, k: 1, queue: 0 as const }; if (T < e.jette) { const r = qui(d, T, "rayan"); if (!r) return null; const p = m3(main(r.sq, "g"), main(r.sq, "d"), 0.5); return { ...base, p: [p[0], p[1] + 0.4 * k01(p[1], 1.6, 1.95) + 0.05, p[2] + 0.1], e: 0.8, rx: -0.12 }; }
  const a: V3 = [-0.62, 1.95, -1.6], b: V3 = [xCam(d, e.rebond) - 0.9, TOIT + 0.3, 2.45], u = (T - e.jette) / (e.rebond - e.jette); if (u < 1) { const p = m3(a, b, u); p[1] += 4 * 1.25 * u * (1 - u); return { ...base, p, e: 1.0, rz: -5.6 * u + 0.4, rx: 0.5 * Math.sin(u * 6) }; }
  const w = T - e.rebond, x = b[0] + 5.2 * w, r1 = 0.42, y = w < r1 ? 4 * 0.75 * (w / r1) * (1 - w / r1) : w < r1 + 0.24 ? 4 * 0.2 * ((w - r1) / 0.24) * (1 - (w - r1) / 0.24) : 0; return { ...base, p: [x, TOIT + 0.38 + y, 2.45], e: 1.05, rz: mel(-6.28 + 1.1, -6.28, lisse(borne(w / 0.6))) };
}
/** la question : il entre par la gauche, tout près de nous, plus bas que les visages ; il le repousse */
export const B12: V3 = [-0.12, 1.28, 2.0];
export function final(d: Donnees, T: number): Bouton | null { const e = E(d); if (planDe(d, T) !== "s12p2" || T < e.arrive) return null; const k = pop(T, e.arrive), g = T - e.pousse, r = e.pousse - 0.22 - T, n = r <= 0 ? 0 : Math.min(3, Math.ceil(r / 0.4)), part = g > 0 ? 1 - Math.exp(-g / 0.16) : 0; void k; return { p: [mel(-2.3, B12[0], lisse(borne((T - e.arrive) / 0.38))) - 2.6 * part, B12[1] + 0.03 * h(T, 4) - 0.5 * part, B12[2] + 0.35 * part], e: 0.78, n, u: n ? borne(1 - (r / 0.4 - (n - 1))) : 1, appui: 0, k: 1, rz: 0.06 + 0.05 * h(T, 6) + 0.9 * part, queue: 0 }; }

// ------------------------------------------------------------------ Tout ce qui bouge
function effets(d: Donnees, T: number, cam: Cam, ou: string): ListeO {
  const L = liste(), e = E(d), p = planDe(d, T), s = scene(p), mini = p.startsWith("mini"); DEF.yAccroche = Math.abs((cam.fov % 1) - 0.07) < 1e-6 ? 4 : 0.115;
  const b = boutonDe(d, T); if (b) bouton(L, b, T);
  if (!mini) { const x = ecartSaut(d, T); if (x > -0.105 && x < 0.105) vitesse(L, repereVit(cam, x), (x + 0.105) / 0.21, Math.round(T * 30) % 5); }
  if (ou.startsWith("table")) { poussiere(L, T, { c: [0, 2.8, -1.6], s: [6, 3.4, 2] }, 20, "#FFEBC0", 0.85); if (ou === "table1" || ou === "tableM") vapeur(L, [0.12, 1.5, -1.73], T, cam.pos, { n: 4, h: 0.9, r: 0.2, force: 0.26 }); }
  if (p === "s4p1") RUE.forEach(([id, q], i) => { const a = qui(d, T, id); if (!a) return; const t = pt(a.sq.tete, [0, 0.4, 0]), u = (T * 0.8 + i * 0.3) % 3; bouton(L, { p: [t[0] - Math.sign(q[0]) * 0.86, t[1] + 0.45 + 0.05 * h(T, 4, i), t[2] + 0.3], e: 0.68, n: 3 - Math.floor(u), u: u % 1, appui: 0, k: 1, queue: Math.sign(q[0]) as -1 | 1 }, T); });
  if (ou === "parc2") { const B: V3 = [-0.8, S_BANC, BANC[2] + 0.1]; cn(L, [B[0], B[1] + 0.05, B[2]], [0.78, 0.13, 0.78], "#FFFFFF", "laine"); so(L, [B[0], B[1] + 0.24, B[2]], [0.72, 0.56, 0.72], "#E8452E", "laine"); so(L, [B[0], B[1] + 0.56, B[2]], [0.24, 0.24, 0.24], "#FFFFFF", "laine"); for (let i = 0; i < 10; i++) so(L, [-1.4 + 3.2 * alea(i * 3) + 0.4 * h(T, 0.9, i), 1.2 + 2.2 * alea(i * 7) + 0.2 * h(T, 1.4, i * 2), -1.2 + 1.6 * alea(i * 5)], [0.05, 0.05, 0.05], "#FFF08A", "lum", undefined, null, 0.7 + 0.7 * Math.abs(h(T, 2, i))); }
  if (ou === "parc4") { /* jamais entre nous et les visages */ neige(L, T, { c: [0, 3.2, -2.9], s: [9, 6.4, 3.6] }, 130, 1.0); for (const s of [-1, 1]) neige(L, T + 3 * s, { c: [0.14 + s * 2.6, 3, 0.4], s: [0.7, 6.4, 2.4] }, 12, 1.0); }
  if (ou.startsWith("theatre")) {
    const k = mini ? 1 : rideauK(d, T), pr = mini ? 1 : k01(T, e.projo - 0.02, e.projo + 0.04); rideau(L, k, T); if (p !== "s6p2") faisceau(L, [0.9, 7.2, RAY6[2] - 0.62], [0, H_SC, RAY6[2] - 0.62], 2.5, 0.75 * pr); cn(L, [0, H_SC + 0.012, RAY6[2]], [2.5, 0.012, 2.5], "#FFE9B0", "lum", undefined, null, 0.62 * pr + 0.2);
    confettis(L, mini ? 2.2 : T, mini ? 0 : e.projo - 0.05, [0, 4.6, p === "s6p2" ? 1.2 : 0.4], [6.6, 4.2, 3.0], 170, H_SC, [0, RAY6[2] + 0.1, 0.74]);
    if (p === "s6p4" && T > e.grelot) { const r = qui(d, T, "rayan"); if (r) { const g = main(r.sq, "d"), a: V3 = [g[0] - 0.24, g[1] + 0.1, g[2] + 0.15], u = T - e.grelot, t1 = 0.46, H0 = a[1] - H_SC - 0.1, G = (2 * H0) / (t1 * t1), q = u - t1, y = u < t1 ? H0 - (G / 2) * u * u : q < 0.26 ? 4 * 0.28 * (q / 0.26) * (1 - q / 0.26) : q < 0.42 ? 4 * 0.09 * ((q - 0.26) / 0.16) * (1 - (q - 0.26) / 0.16) : 0; grelot(L, [a[0] - 0.42 * lisse(borne(q / 1.0)) * (q > 0 ? 1 : 0), H_SC + 0.1 + Math.max(0, y), a[2] + 0.95 * lisse(borne(q / 1.1)) * (q > 0 ? 1 : 0)], 0.2); } }
  }
  if (ou.startsWith("papy")) {
    const on = ou === "papy2"; if (on) tele(L, tr(null, TV, [0, RY_TV, 0], E_TV), T, true); if (ou === "papy1") for (const q of [-0.42, 0.42]) vapeur(L, [THE[0] + q, THE[1] + 0.3, THE[2]], T, cam.pos, { n: 4, h: 0.62, r: 0.14, force: 0.26 });
    if (ou === "papy3") { vapeur(L, [GUE[0], GUE[1] + 0.26, GUE[2]], T, cam.pos, { n: 3, h: 0.7, r: 0.16, force: 0.28 }); } const r = p === "s9p2" && T > e.souleve - 0.1 ? qui(d, T, "rayan") : undefined; if (!(p === "s9p2" && !r)) plaid(L, r ? main(r.sq, "g") : null, r ? main(r.sq, "d") : null, T); else plaid(L, null, null, T);
    poussiere(L, T, { c: [1, 2.6, -1.2], s: [4.6, 3, 1.6] }, 16, "#FFE0A8", 0.8); if (p === "s9p3" && T > e.c("s9p3") + 0.12) { const a = qui(d, T, "rayan")!, m = m3(main(a.sq, "g"), main(a.sq, "d"), 0.5), k = k01(T, e.attrape - 0.12, e.attrape + 0.04), q: V3 = m3([0.98, 2.95, 0.6], [m[0], m[1] + 0.02, m[2] + 0.1], k); bouton(L, { p: q, e: 0.82, n: 0, u: 1, appui: 0, k: pop(T, e.c("s9p3") + 0.12), rz: 0.04 * h(T, 20) * k, queue: k > 0.3 ? 0 : -1 }, T); }
    const f = final(d, T); if (f) bouton(L, f, T, false);
  }
  if (ou === "facade") { const f = vol(d, T); if (f) bouton(L, f, T, false); if (p === "s10p2") camion(L, tr(null, [xCam(d, T), 0.02 * Math.abs(h(T, 21)), 2.45], [0, PI / 2, 0]), xCam(d, T) * 2.1); if (T > e.rebond) for (let i = 0; i < 12; i++) { const u = T - e.rebond, a = i * 0.52, r = 0.5 + 2.6 * (1 - Math.exp(-u / 0.12)) * 0.4; if (u < 0.36) etoile(L, [vol(d, e.rebond)!.p[0] + 5.2 * u + r * Math.cos(a), TOIT + 0.25 + Math.abs(r * Math.sin(a)) * 0.8, 3.2], 0.2 * (1 - u / 0.36), null, [0, 0, a]); } for (let i = 0; i < 5; i++) { const u = ((T * 1.6 + i / 5) % 1); so(L, [xCam(d, T) - 3.3 - 1.4 * u, 0.4 + 0.5 * u, 2.2 + 0.2 * (i % 2)], [0.3 + 0.5 * u, 0.3 + 0.5 * u, 0.3 + 0.4 * u], "#DDE4EE", "verre"); } }
  if (ou === "douche") { const t = k01(T, e.lama, e.lama + 0.3), m = k01(T, e.macher - 0.2, e.macher); lama(L, tr(null, [0.78, 0.18, -0.85], [0, -1.0, 0], 1.06), T, t, m, false); const a = qui(d, T, "tante"); if (a) { const g = main(a.sq, "g"); rideauDouche(L, -2.85, g[0] + 0.05, 4.1, 0.42, 3.55, T, "#FF8A3A", (x) => (x < -2.15 ? 4.1 : mel(4.1, 1.62, borne((x + 2.15) / 0.24)))); } rideauDouche(L, 2.35, 2.85, 4.1, 0.42, 3.75, T, "#FF8A3A"); for (let i = 0; i < 46; i++) { const u = (alea(i * 3) + T * 1.5) % 1, r = 0.05 + 0.3 * alea(i * 5), q = i * 2.4; tube(L, [1.1 + r * Math.cos(q), 4.15 - 3.9 * u, -1.1 + r * Math.sin(q)], [1.1 + r * Math.cos(q), 4.15 - 3.9 * u - 0.24, -1.1 + r * Math.sin(q)], 0.022, "#CFF2FF", "lum", 0.95); } for (let i = 0; i < 12; i++) { const u = (alea(i * 7) + T * 0.22) % 1; so(L, [-0.2 + 2.2 * alea(i * 3) + 0.1 * h(T, 2, i), 0.5 + 3.2 * u, -0.5 + 0.7 * alea(i * 5)], [0.16, 0.16, 0.16], "#FFFFFF", "verre"); } }
  if (s === "s12" && !mini) void RAY12; void tasse; return L;
}
/** la bande de vitesse glisse de droite à gauche pendant six images */
const repereVit = (cam: Cam, x: number): M4 => repereEcran(cam, 0.62, 0.5 - x * 1.4, 0.5, 1.5, 9 / 16);
export const DEF: DefMonde<Donnees> = {
  acteurs, lieu: (d, T) => lieuDe(d, T), fixe: (ou) => decor(ou), effets, lumiere,
  sujets: (d, T) => { const p = planDe(d, T); if (p === "s10p6") return [{ id: "lama", parle: false, boites: [{ c: [0.35, 3.3, -0.6], h: [0.4, 0.45, 0.5] }, { c: [0.6, 1.2, -0.9], h: [0.9, 0.9, 0.7] }] }]; return []; },
  accroche: ["J'APPUIE ?!"], jaune: [0], yAccroche: 0.115,
};
void ({} as M4); void fen;
