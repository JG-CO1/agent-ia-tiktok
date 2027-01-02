/** LE DERNIER PRÉNOM, épisode 6 « Le dernier prénom » (docs/DERNIER-PRENOM-EP6-V1.md) : LE GRAND COMBAT. Corps : le duel déjà validé (duel_minuit.py, duel_minuit2.py) et la chute (combats_final.py).
 *  toit -> le toit cède -> la chute -> les rouages -> les douze coups, les lettres s'arrachent. Les `n` sont des demi-temps (moteur.ts). Son : scripts/longue/audio_final.py. */
import chuteJ from "../../../../public/mouvement/final-chute.json";
import duel1 from "../../../../public/mouvement/duel-minuit.json";
import duel2 from "../../../../public/mouvement/duel-minuit2.json";
import { bx } from "../atelier/dessin";
import { PI, alea, k01, mel, type V3 } from "../fleurs/poses";
import { gravats } from "../niveau99/combat";
import { lueur } from "../prenom/neon";
import { arene, grandToit, lumieres, puits, tourne2, vide_ } from "./etages";
import { onoma } from "./Manga";
import paroles from "../../../../public/mouvement/paroles-final.json";
import { moteur, type Config, type SceneJouee } from "./moteur";
import { lisse, outils } from "./outils";
import type { Mine } from "./visage";

const { parle } = outils(paroles as never), DEMI = 30 / 176, ORANGE = "#FF7A1C", N = false as const, X0 = -15, Z0 = -1;
/** le montage (le même que le duel validé) : [demi-temps des corps, demi-temps de la vidéo] */
const SERRE: Array<[number, number]> = [[0, 0], [10, 12], [13, 13.5], [15, 15], [29, 29], [34, 33], [41.2, 36.5], [45, 39], [47, 41], [52.6, 45], [56.2, 49], [57, 56]];
const SERRE3: Array<[number, number]> = [[0, 0], [56.2, 1], [58.5, 3.5], [73, 18], [78.4, 21.5], [81, 23], [84, 27], [95, 62]];
const COMMUN = { ech: { mael: 1, minuit: 1.32 }, acteurs: ["mael", "minuit"], look: (q: string) => (q === "mael" ? "maelF" : "spectreN"), dedans: true, rue: { vide: true }, rond: () => false, brume: () => 0, echarpe: (q: string) => q === "mael" } satisfies Partial<Config>;
const HOMME = (n: number, ch: { v: number; force: number } | null, marques: number, fort: boolean): Mine => { const b = { marques, sueur: 0.7, regard: [0, 0.25] as [number, number] }; if (ch && ch.v < 0.45) return { ...b, oeil: 0, serre: true, sourcil: 0.7, bouche: "cri", ouv: 1 }; return fort ? { ...b, oeil: 0.95, sourcil: 1, bouche: "cri", ouv: 0.85 } : { ...b, oeil: n % 19 < 0.6 ? 0.2 : 0.9, sourcil: 1, bouche: "dents" }; };
const OMBRE = (ch: { v: number; force: number } | null, rit: boolean): Mine => ({ oeil: ch && ch.v < 0.26 ? 1.1 : 0.85, sourcil: ch && ch.v < 0.26 ? -0.6 : 1, regard: [0, -0.4], bouche: ch && ch.v < 0.26 ? "grimace" : rit ? "coin" : "ferme", ombre: 0.7 });
const SANG = lumieres(["#0E0414", "#3A0C2A", "#B02A34"], ["#FFB4B4", "#3E1230", 0.95], ["#FFC8A8", 0.9], [[-15, 4, 4, "#FFD8C8", 60, 17], [-21, 3.4, -5, "#B03CFF", 80, 15], [-9, 3.4, -5, "#FF5A3A", 80, 15], [-15, 6, -6, "#FF3A3A", 50, 14]]);
const FEU = (x: number) => lumieres(["#1A0808", "#3A1414", "#8E3A1A"], ["#FFC098", "#6A2414", 0.95], ["#FFD8B0", 0.55], [[x + 0.6, 4, 3.4, "#FFE0B8", 56, 15], [x - 6, 4, -7, "#FF7A2A", 20, 14], [x + 6, 4.5, -7, "#FFA04A", 20, 14], [x, -3, -1, "#FF5A1A", 60, 12]]);

// ================================================================== 1. le toit : il donne tout, un seul doigt l'arrête ; puis le ventre, le menton
const fissure = (L: Parameters<NonNullable<Config["special"]>>[0], u: number): void => { if (u <= 0) return; for (let i = 0; i < 30; i++) { const a = (i / 30) * 2 * PI + 0.25 * alea(i), l = (3 + 9 * alea(i * 3)) * Math.min(1, u / 0.55), h = 0.05 + 0.14 * alea(i * 7); for (let j = 0; j < 4; j++) { const r = (l * (j + 0.5)) / 4, q = a + 0.16 * (alea(i * 5 + j) - 0.5); bx(L, [-13.6 + r * Math.cos(q), 0.03, Z0 + 0.62 * r * Math.sin(q)], [l / 4 + 0.1, 0.02, h * (1 - j / 5)], "#FF8A3A", "lum", [0, -q, 0], null, 0.5 + 0.9 * Math.min(1, u), N); } } gravats(L, [-13.6, 0.3, Z0], u, { n: 50, v: 4.6, dir: [0, 5, 0.4], e: 0.26, g: 7100, reste: 3, tons: ["#5E3650", "#43283E", "#7A4A62"] }); };
export const TOIT6 = moteur({ ...COMMUN, donnees: duel1, fin: 57, serre: SERRE, ancres: [13, 34, 41.2, 52.6, 56.2], decor: grandToit, eclaire: SANG, lumiere: () => 0.5,
  faible: (c) => c.force < 1.3, bd: [[10, "TOC !", 0.9, "mael", 0.34, -0.55, 1.35, 0.3], [29, "TCHAK !", 0.95, "minuit", 0.27, -0.9, 0.95, 0.2], [47, "KRAAK !", 1.2, "mael", 0.42, -0.5, 2.0, 1]], tings: [54.4],
  aura: (q, n) => (q === "mael" ? (n < 29 ? 0.35 + 0.5 * k01(n, 4, 10) : n < 40 ? 0.1 + 1.1 * k01(n, 36, 41) : 0.9 - 0.5 * k01(n, 50, 56)) : 0.4 + 0.7 * k01(n, 53, 56)),
  mine: (q, n, _t, ch) => (q === "mael" ? HOMME(n, ch, 0.25 * k01(n, 29, 31), n > 8 && n < 48) : n >= 47 && n < 52 ? { oeil: 1.1, sourcil: -0.6, regard: [0, 0], bouche: "grimace", ombre: 0.4 } : OMBRE(ch, n < 44 || n > 53)),
  plans: ({ C, moy, P, vue, doux, B }) => [
    { a: 0, b: 13.6, c: (_T, k) => { const q = doux(k01(k, 0.3, 0.88)), a = 1.6 * k01(k, 0, 0.5); return { pos: [mel(-18.2, -15.9, q), mel(4.6, 1.0, q), mel(16 - a, 5.2, q)], look: [mel(-18.2, -15.6, q), mel(4.0, 1.5, q), mel(-3, Z0, q)], fov: mel(58, 50, q) }; } },
    { a: 13.6, b: 30.3, c: (_T, k) => vue([-15.65, 0, Z0], mel(-0.42, 0.46, doux(k)), mel(5.7, 5.0, k), 0.85, 1.5, 50) },
    { a: 30.3, b: 41.8, c: (T, k) => { const m = C("mael", Math.min(T, B(41)), 0.35), h = moy((x) => P("mael", Math.min(x, B(41)), "tete", [0, 1.9, 0]), T, 0.35)[1], q = doux(k); return { pos: [m[0] + mel(3.6, 2.9, q), mel(1.5, 0.45, q), m[2] + mel(4.6, 3.1, q)], look: [m[0] + 0.2, mel(1.0, 0.62 * h, q), m[2]], fov: 54 }; } },
    { a: 41.8, b: 52.8, c: (T, k) => { const q = doux(k), x = mel(-15.4, C("minuit", T, 0.5)[0] - 0.8, doux(k01(k, 0.3, 1))); return vue([x, 0, Z0], mel(-0.35, -0.08, q), mel(4.9, 6.2, q), 0.55, mel(1.4, 2.0, Math.sin(PI * k01(k, 0.25, 1))), 55); } },
    { a: 52.8, b: 57.1, c: (_T, k) => { const q = doux(k); return { pos: [mel(-15.2, -14.2, q), mel(0.7, 2.6, q), mel(4.4, 7.2, q)], look: [mel(-12.8, -13.6, q), mel(1.9, 1.1, q), Z0], fov: mel(50, 58, q) }; } }],
  ombres: (n, { C, B }) => (n < 29 || n > 42 ? [{ x: C("mael", B(n), 0.2)[0], z: C("mael", B(n), 0.2)[2] + 0.2, l: 9, dx: -0.6, dz: 1, e: 1.05, mot: "MAËL", c: ORANGE }] : []),
  special: (L, t, _c, _n, { seconde }) => fissure(L, t - seconde(56.25)) });
// ================================================================== 2. la chute, à travers la tour
const Vt = (t: number): number => 15 * t + 3 * t * t;
export const CHUTE = moteur({ ...COMMUN, u: 1, serre: [[0, 0], [3.4, 3.4 / DEMI]], donnees: chuteJ, fin: 3.4, decor: vide_, lumiere: () => 0.5, aura: (q) => (q === "minuit" ? 0.8 : 0.35),
  eclaire: lumieres(["#0A0418", "#241040", "#5A2A6A"], ["#D8B8FF", "#5A2A3A", 1.0], ["#FFD8C0", 0.7], [[0.5, 3.4, 3.4, "#FFE0C8", 50, 13], [-3, 1, -4, "#B03CFF", 50, 12], [3, 4, -4, "#FF8A3A", 50, 12], [0, -3, 1, "#FF6A2A", 50, 10]]),
  mine: (q, n) => (q === "mael" ? { oeil: n < 1.4 ? 1.2 : 0.95, pupille: 0.6, sourcil: n < 1.4 ? -0.8 : 1, regard: [0, 0.2], bouche: n < 1.4 ? "o" : "dents", ouv: 0.7, marques: 0.3, sueur: 1 } : OMBRE(null, true)),
  plans: () => [{ a: 0, b: 3.5, c: (_T, k) => { const a = mel(-0.35, 0.5, lisse(k)); return { pos: [0.1 + 7.4 * Math.sin(a), mel(0.6, 3.8, lisse(k)), -0.5 + 7.4 * Math.cos(a)], look: [0.1, 2.5, -0.6], fov: 62 }; } }], ombres: () => [],
  special: (L, t, cam, n) => { puits(L, Vt(n)); void t; for (let i = 0; i < 46; i++) { const a = 2 * PI * alea(i * 3), r = 1.6 + 3.4 * alea(i * 5), y = -3 + 9 * alea(i * 7) + 1.6 * n * (alea(i * 11) - 0.4), p: V3 = [0.6 + r * Math.cos(a), y, -0.8 + r * Math.sin(a)], e = 0.12 + 0.34 * alea(i * 13); if (Math.hypot(p[0] - cam.pos[0], p[2] - cam.pos[2]) < 2.4) continue; bx(L, p, [e, e * 0.35, e * 0.8], i % 4 ? ["#5E3650", "#43283E", "#7A4A62"][i % 3] : "#FFB84E", i % 4 ? "pierre" : "lum", [n * (1 + 2 * alea(i)), n * 1.3 + i, i], null, 0.7, N); } for (let i = 0; i < 26; i++) { const k = (alea(i * 17) + n * 1.3) % 1; bx(L, [-5 + 11 * alea(i * 19), -5 + 15 * k, -3.5 + 2 * alea(i * 23)], [0.02, 1.5, 0.02], "#FFD0B0", "lum", undefined, null, 0.35, N); } } });
// ================================================================== 3. les rouages : ils vont trop vite pour l'œil ; la paume ; il se relève en feu
const CHOCS_: Array<[number, V3, 0 | 1]> = [[4, [-18.2, 1.3, -1], 0], [5.4, [-16.2, 3.8, -2.6], 1], [8.3, [-18.6, 2.6, -1.6], 1], [9.5, [-14, 1.4, 0], 0]];
export const ROUAGES6 = moteur({ ...COMMUN, donnees: duel2, fin: 51, serre: [[0, 0], [3, 7], [7, 11], [11, 15], [14, 18], [18.5, 21.5], [24, 27], [26.5, 30], [28, 31], [46.5, 49], [49.5, 51.5], [51, 54]], ancres: [3, 18.5, 24, 26.5, 49.5], decor: arene, eclaire: FEU(-15), lumiere: () => 0.5,
  gel: (_c, n) => (n === 7 ? 0.2 : n === 11 ? 0.12 : n === 14 ? 0.16 : n === 46.5 ? 0.24 : undefined), faible: (c) => c.qui === "mael" && c.T > (27 * 30) / 176 && c.T < (46 * 30) / 176, bd: [[14, "BAAM !", 1.0, "minuit", 0.3, 0.9, 1.35, 0.22], [46.5, "KABAM !", 1.25, "mael", 0.46, -0.4, 1.5, 1]],
  aura: (q, n) => (q === "mael" ? (n < 14 ? 0.8 : n < 22.5 ? 0.08 : mel(0.1, 1.25, k01(n, 22.5, 25)) * (1 - 0.7 * k01(n, 47, 51))) : 0.6),
  mine: (q, n, _t, ch) => (q === "mael" ? (n >= 14 && n < 22 ? { oeil: 0, serre: true, sourcil: 0.7, regard: [0, 0], bouche: "grimace", ouv: 0.8, marques: 0.5, sueur: 1 } : HOMME(n, ch, 0.5, n > 24 || n < 13)) : OMBRE(ch, n < 27)),
  plans: ({ C, P, vue, doux, moy, B }) => [
    { a: 0, b: 12.6, c: (_T, k) => { const q = doux(k); return { pos: [mel(-13.4, -14.4, q), mel(2.8, 1.1, q), mel(9.6, 7.4, q)], look: [mel(-14.1, -14.1, q), mel(1.5, 2.7, Math.sin((PI / 2) * k01(k, 0.2, 0.7))), -1.5], fov: 58 }; } },
    { a: 12.6, b: 19.2, c: (_T, k) => { const q = doux(k01(k, 0.42, 1)); return { pos: [mel(-16.4, -13.9, q), 1.1, mel(4.6, 3.2, q)], look: [mel(-16.4, -11.8, q), 1.3, mel(Z0, -4.6, q)], fov: 52 }; } },
    { a: 19.2, b: 27.2, c: (T, k) => { const m = C("mael", Math.min(T, B(25)), 0.3), hh = moy((x) => P("mael", Math.min(x, B(26.1)), "tete", [0, 1.9, 0]), T, 0.3)[1]; return { pos: [m[0] - mel(1.6, 2.4, k), 0.5, m[2] + mel(3.3, 4.2, k)], look: [m[0], 0.58 * hh, m[2]], fov: 54 }; } },
    { a: 27.2, b: 51.2, c: (T, k) => vue([C("minuit", T, 0.7)[0] - 0.2, 0, Z0], 0.44 - 0.62 * Math.sin(PI * k01(k, 0.05, 0.82)) ** 2, mel(5.2, 5.5, k), 0.75, 1.5, 50) }],
  ombres: (n, { C, B }) => (n < 3 || n > 27.3 ? [{ x: C("mael", B(n), 0.15)[0], z: C("mael", B(n), 0.15)[2] + 0.15, l: 7, dx: -0.55, dz: 1, e: 1, mot: "MAËL", c: ORANGE }] : []),
  special: (L, t, cam, n, { seconde }) => { tourne2(L, t, cam.pos, seconde(17.6)); const a = t; if (a < 1.2) gravats(L, [-15, 0.2, Z0], a + 0.05, { n: 44, v: 4.4, dir: [0, 4.6, 0.6], e: 0.22, g: 7300, reste: 3, tons: ["#5A3A34", "#6B4438", "#8A5A3A"] }); CHOCS_.forEach(([m, p, q], i) => { const u = t - seconde(m); if (u < 0 || u > 0.5) return; lueur(L, p, cam.pos, 1.2, 0.4 * Math.exp(-u * 9), q ? "#B070FF" : "#FFB050"); for (let j = 0; j < 20; j++) { const w = (j / 20) * 2 * PI, r = 0.3 + 2 * (1 - Math.exp(-u * 9)), e = 0.05 * Math.max(0, 1 - u / 0.4); if (e > 0.003) bx(L, [p[0] + r * Math.cos(w), p[1] + r * Math.sin(w), p[2]], [0.34, e, e], j % 3 ? "#FFFFFF" : q ? "#B070FF" : "#FFB050", "lum", [0, 0, w + PI / 2], null, 1, N); } void i; });
    const u = t - seconde(17.7); if (u > 0) gravats(L, [-11.4, 0.9, -5.2], u, { n: 30, v: 3.6, dir: [0, 3.6, 2.2], e: 0.16, g: 4400, reste: 30, tons: ["#C97A3C", "#9A5A32", "#FFB45A"] }); void n; } });
// ================================================================== 4. les douze coups : une lettre s'arrache à chaque gros coup ; il ne reste que le L
const LETTRES: Array<[string, number]> = [["M", 60.5], ["A", 66.5], ["Ë", 73]], reste = (n: number): string => "MAËL".slice(LETTRES.filter(([, a]) => n >= a).length);
export const DOUZE = moteur({ ...COMMUN, donnees: duel1, fin: 95, serre: SERRE3, ancres: [56.2, 78.4], decor: arene, eclaire: FEU(-17), lumiere: () => 0.5, faible: (c) => c.force < 1.3,
  gel: (c) => (c.force >= 3 ? 0.34 : c.force >= 2 ? 0.14 : undefined), bd: [[58.5, "VLAN !", 0.95, "minuit", 0.26, -0.8, 1.25, 0.25], [73, "KRAK !", 1.0, "minuit", 0.24, -1.0, 1.45, 0.16], [81, "BOUM !", 1.35, "minuit", 0.5, -1.0, 1.75, 1]], casse: true,
  aura: (q, n) => (q === "mael" ? 0.35 * (1 - k01(n, 58, 80)) : 0.9), mine: (q, n, t, ch) => (q === "mael" ? (n > 81 ? { oeil: 0.3, oeil2: 0, serre: true, sourcil: -0.6, regard: [0, -0.3], bouche: "grimace", ouv: 0.5, marques: 0.9, sueur: 1 } : HOMME(n, ch ?? { v: 0.2, force: 1 }, 0.7, false)) : parle("minuit", T4 - Z4 + t, OMBRE(null, false))),
  plans: ({ C, vue, doux, moy, B }) => { const m = (T: number): V3 => moy((x) => C("mael", x, 0.2), T, 1.3), f = C("mael", B(80.8), 0.1); return [
    { a: 0, b: 76.6, c: (T) => { const k = k01(T / DEMI, 56, 76); return vue([m(Math.max(B(56.2), T))[0] + mel(0.7, 0.3, k), 0, Z0], mel(0.3, 0.1, doux(k)), 5.9, 0.75, 1.45, 51); } },
    { a: 76.6, b: 95, c: (T, k) => { const n = T / DEMI, q = doux(k01(n, 84, 94)), h = doux(k01(n, 76.6, 80.6)); void k; return { pos: [mel(f[0] - 1.5, f[0] - 1.9, q), mel(0.4, 2.6, q), f[2] + mel(5.4, 6.0, q)], look: [f[0] + mel(0.75, 0.7, q), mel(mel(2.9, 1.5, h), 0.7, q), f[2]], fov: 60 }; } }]; },
  ombres: (n, { C, B }) => { const k = LETTRES.filter(([, a]) => n >= a).length; return n < 56 ? [] : [{ x: C("mael", B(n), 0.2)[0], z: C("mael", B(n), 0.2)[2] + 0.2, l: [7, 5, 3.2, 1.7][k], dx: -0.55, dz: 1, e: [1, 0.95, 0.9, 0.8][k], mot: reste(n), c: ORANGE }]; },
  special: (L, t, cam, _n, { seconde, P, corpsA }) => { tourne2(L, t + 9.2, cam.pos); LETTRES.forEach(([c, a], i) => { const t0 = seconde(a), u = t - t0, D = 1.0; if (u < 0 || u > D) return; const q = P("minuit", corpsA(t), "torse"), k = lisse(k01(u, 0.5, D)), h = 1.5 + 1.2 * lisse(k01(u, 0, 0.25)), p: V3 = [mel(cam.look[0] + 0.1, q[0], k), mel(h, q[1], k), mel(1.1, q[2] + 0.5, k)]; onoma(L, c, p, cam, mel(1.25, 0.4, k), "#FF7A1E", Math.min(u, D - 0.08), D); lueur(L, p, cam.pos, 0.9 * (1 - 0.5 * k), 0.3, ORANGE); for (let j = 0; j < 12; j++) { const w = (j / 12) * 2 * PI + u * 3; bx(L, [p[0] + 0.7 * (1 - k) * Math.cos(w), p[1] + 0.7 * (1 - k) * Math.sin(w), p[2]], [0.06, 0.06, 0.06], ORANGE, "lum", [0, 0, w], null, 1.2, N); } void i; }); } });

export const SCENES_FINAL: Record<string, SceneJouee> = { toit: TOIT6, chute: CHUTE, rouages: ROUAGES6, douze: DOUZE };
/** les morceaux du combat, bout à bout : [scène, début, son zéro] */
const D1 = TOIT6.DUREE, D2 = 17 * DEMI, D3 = ROUAGES6.DUREE, Z4 = DOUZE.seconde(56.2), T2 = D1, T3 = D1 + D2, T4 = T3 + D3;
export const ORDRE_FINAL: Array<[string, number, number]> = [["toit", 0, 0], ["chute", T2, T2 - 0.35], ["rouages", T3, T3], ["douze", T4, T4 - Z4]];
export const DUREE_COMBAT = T4 + DOUZE.DUREE - Z4 - 0.05;
/** pour le son : [seconde, force, côté, qui] de chaque coup, et les repères */
export const SONS_FINAL = { coups: ORDRE_FINAL.flatMap(([nom, a, z], i) => SCENES_FINAL[nom].CHOCS.map(([t, c]): [number, number, number, string] => [t + z, c.force, Math.sign(c.u[0]), c.qui]).filter(([t]) => t >= a - 0.01 && t < (ORDRE_FINAL[i + 1]?.[1] ?? DUREE_COMBAT))), reperes: { cede: TOIT6.seconde(56.25), ting: TOIT6.seconde(54.4), chute: T2, rouages: T3, roue: T3 + ROUAGES6.seconde(17.7), feu: T3 + ROUAGES6.seconde(22.5), douze: T4, ko: T4 - Z4 + DOUZE.seconde(81), lettres: LETTRES.map(([, a]) => T4 - Z4 + DOUZE.seconde(a)), fin: DUREE_COMBAT } };
