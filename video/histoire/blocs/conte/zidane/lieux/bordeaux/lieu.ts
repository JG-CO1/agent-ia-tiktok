/** Lieu « bordeaux » : chapitre 3 (1992-1996). Décors : `jour` `bleus` `euro` `milan` `finale` (le même stade), `presse`, `vestiaire`, `vestnuit`, `rue`, `cabine`. PUR. */
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { gouttes, nuance, poussiere, vapeur } from "../../../atelier/decors";
import { ECLAIRAGES, type Eclairage } from "../../../atelier/Scene";
import type { LieuAtelier } from "../../../atelier/longue";
import type { Donnees } from "../../../atelier/temps";
import { PI, alea, borne, fen, k01, mel, pt, tr, type V3 } from "../../../fleurs/poses";
import { mainDe } from "../../../physique/mouvement";
import { R, ballon, coupe, photos } from "../../commun";
import { confettis, gerbe, haloFront, haloPied } from "../stade98/stade";
import { CABINE, FEN_V, auto, camera, combine, fixe, halo } from "./decor";
import { ASSIS94, CAMS, COACH, EMI, FACE94, FC, LP, SACRE, ballesBx, balleLob, chocs, cles, coupePasse, dessineMaillot, gensBx, maillotTendu, ouBx, plaqueEnMain, rouletteA, sacre, score, serviette, voitureX, zFin } from "./jeu";
import { dist3, filet, mel3 } from "./outils";
import { AMB, crochet, onde, plaque, publicBx, pylones, tableauNoms, type SpecPublic, type Vue } from "./stade";
import { texChrono, texMot } from "./toile";

const STADES = new Set(Object.keys(AMB)), N = false as const;

// ------------------------------------------------------------------ Lumière
const NUIT: Eclairage = { ciel: { ...ECLAIRAGES.nuit.ciel, zen: "#0A1234", mil: "#22306A", hor: "#5A62A8", nuit: 0.9, nuages: 0.25, halo: 0.3 }, envI: 0.36, hemi: ["#A4B8F2", "#56725A", 0.76], soleil: { dir: [0.35, 0.85, 0.6], c: "#FFF2DC", i: 2.3, ombre: 0.6 }, appoint: ["#FFF0E0", 0.16] };
const avec = (e: Eclairage, dir: V3, o: Partial<Eclairage> & { i?: number } = {}): Eclairage => { const { i, ...r } = o; return { ...e, soleil: { ...e.soleil, dir, i: i ?? e.soleil.i }, ...r }; };
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const { c, lampes } = cles(d);
  if (ou === "jour") return T < c(5) ? avec(ECLAIRAGES.jour, [0.35, 0.8, 0.65], { i: 2.5 }) : T < c(12) ? avec(ECLAIRAGES.jour, [-0.75, 0.75, 0.25], { i: 2.4 }) : T < c(14) ? avec(ECLAIRAGES.jour, [0.7, 0.62, -0.35], { i: 2.6 }) : T < c(17) ? avec(ECLAIRAGES.jour, [-0.5, 0.8, -0.5], { i: 2.4 }) : avec(ECLAIRAGES.jour, [0.4, 0.8, 0.6], { i: 2.4 });
  if (ou === "presse") return { ...ECLAIRAGES.interieurNuit, envI: 0.32, hemi: ["#FFF0DC", "#6A5444", 0.62], soleil: { dir: T < c(28) ? [0.35, 0.8, 0.6] : [-0.3, 0.7, -0.75], c: "#FFEBD0", i: 1.25, ombre: 0.6 }, appoint: ["#FFE8D0", 0.18], lampes: [{ p: [-3.2, 4.2, -1.4], c: "#FFF0D8", i: 14, dd: 9 }, { p: [3.2, 4.2, -1.4], c: "#FFF0D8", i: 14, dd: 9 }] };
  if (ou === "vestiaire") { const co = T >= c(56); return { ...ECLAIRAGES.interieur, envI: 0.36, hemi: ["#FFF2DC", "#8A7A68", 0.8], soleil: { dir: co ? [-0.75, 0.75, 0.3] : [-0.4, 0.85, 0.6], c: "#FFE9C8", i: 1.7, ombre: 0.62, zone: 9 }, appoint: ["#FFF0E0", 0.18], lampes: [{ p: [-3.6, 5.2, -3], c: "#FFEFD0", i: 9, dd: 10 }, { p: [3.6, 5.2, 2.6], c: "#FFEFD0", i: 9, dd: 10 }] }; }
  if (ou === "vestnuit") { // toute la nuit en deux secondes : la lune tourne, puis le petit matin
    const k = k01(T, c(60) + 0.1, c(70) - 0.1), a = mel(0.75, -0.7, k), m = k01(T, c(66) + 0.1, c(70) - 0.2); const mc = (x: string, y: string) => mixC(x, y, m);
    return { ...ECLAIRAGES.interieurNuit, envI: mel(0.2, 0.34, m), hemi: [mc("#7E90D8", "#FFD8C0"), mc("#3A3648", "#8A6A5A"), mel(0.55, 0.75, m)], soleil: { dir: [-0.72, 0.62, a], c: mc("#B8C8FF", "#FFC08A"), i: mel(1.7, 2.3, m), ombre: 0.82, zone: 10 }, appoint: [mc("#C8D4FF", "#FFE0C8"), 0.18], lampes: [{ p: [10.2, 4.0, 1.5], c: "#FFD8A0", i: 6 * (1 - 0.6 * m), dd: 8 }, { p: [5.5, 3.0, 5.0], c: "#FFE0B4", i: 2.6 * (1 - 0.5 * m), dd: 5.5 }] };
  }
  if (ou === "rue") return avec(ECLAIRAGES.jour, T < c(214) ? [0.45, 0.8, 0.65] : [-0.35, 0.85, 0.6], { i: 2.3 });
  if (ou === "cabine") return { ...ECLAIRAGES.nuit, envI: 0.3, hemi: ["#7A8CD0", "#5A4A40", 0.62], soleil: { dir: [0.35, 0.8, 0.75], c: "#C8D4FF", i: 0.8, ombre: 0.5 }, appoint: ["#FFE8D0", 0.2], lampes: [{ p: [CABINE[0] + 0.1, 3.5, CABINE[2] + 0.45], c: "#FFE2B0", i: 7, dd: 7 }, { p: [CABINE[0] + 0.5, 2.6, CABINE[2] + 2.4], c: "#FFE8D0", i: 3.2, dd: 5 }, { p: [8.8, 5.2, 1.6], c: "#FFC878", i: 28, dd: 16 }, { p: [-7.4, 5.2, 1.6], c: "#FFC878", i: 28, dd: 16 }] };
  if (ou === "bleus") {
    if (T < c(88)) return avec(NUIT, [0.8, 0.75, 0.15]); if (T < c(97)) return tablo(NUIT); if (T < c(104)) return avec(NUIT, [-0.8, 0.75, 0.2]); if (T < c(116)) return avec(NUIT, [0.8, 0.75, 0.3]);
    if (T >= c(120) && T < c(126)) return tablo(NUIT); return avec(NUIT, [T < c(130) ? -0.3 : 0.35, 0.85, 0.62]);
  }
  if (ou === "euro") { if (T < c(145)) { const k = k01(T, lampes - 0.2, lampes + 0.6); return { ...NUIT, ciel: { ...NUIT.ciel, zen: "#1E2A66", mil: "#6A5A9E", hor: "#F2A878", nuit: 0.25 }, soleil: { ...NUIT.soleil, i: 0.9 + k } }; } if (T < c(149)) return avec(NUIT, [0.35, 0.85, 0.6]); if (T < c(153)) return avec(NUIT, [-0.3, 0.8, -0.75]); if (T < c(160)) return avec(NUIT, [-0.45, 0.8, 0.5]); return avec(NUIT, T < c(164) ? [0.35, 0.85, 0.4] : [0.3, 0.85, 0.1]); }
  if (ou === "milan") return T < c(181) ? avec(NUIT, [0.3, 0.75, -0.75]) : T < c(186) ? tablo(NUIT) : avec(NUIT, [0.3, 0.85, 0.65]);
  if (ou === "finale") return T < c(197) ? avec(NUIT, [0.85, 0.7, 0.3], { i: 2.1 }) : T < c(201) ? avec(NUIT, [0.3, 0.8, 0.6]) : avec(NUIT, [-0.55, 0.8, 0.6], { i: 2.1 });
  return NUIT;
}
const tablo = (e: Eclairage): Eclairage => ({ ...avec(e, [0.35, 0.65, 0.85], { i: 1.7 }), lampes: [{ p: [-4, 21.2, -55.6], c: "#FFE8C0", i: 12, dd: 9 }, { p: [4, 21.2, -55.6], c: "#FFE8C0", i: 12, dd: 9 }] });
function mixC(a: string, b: string, k: number): string { const h = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16); return `#${[0, 1, 2].map((i) => Math.round(mel(h(a, i), h(b, i), k)).toString(16).padStart(2, "0")).join("")}`; }

// ------------------------------------------------------------------ Le public
const LUM: Record<string, number> = { jour: 1.0, bleus: 0.86, euro: 0.82, milan: 0.82, finale: 0.84 };
function ferveur(d: Donnees, T: number): SpecPublic["energie"] {
  const q = cles(d), { c } = q;
  if (T < c(5)) return 0.45; if (T < c(12)) return onde(T, q.passe + 0.45, 31, 1, 0.2, 1.1, 0.85, 14); if (T < c(14)) return 0.8; if (T < c(19)) return onde(T, q.cfN, 4, 42, 0.35, 1.2, 1.05); if (T < c(21)) return onde(T, q.voN, 1, 42, 0.6, 1.2, 1.1);
  if (T < c(80)) return 0.6; if (T < c(88)) return 0.85; if (T < c(109)) return 0.16; if (T < c(116)) return 0.5; if (T < c(126)) return 1.15; if (T < c(130)) return onde(T, q.teteN, 2.7, 42, 0.4, 1.2, 1.1); if (T < c(136)) return onde(T, q.gaucheN, -3, 42, 0.5, 1.2, 1.15); if (T < c(141)) return 1.1;
  if (T < c(153)) return 0.8; if (T < c(164)) return 0.4; if (T < c(176)) return T < q.filet + 0.16 ? mel(0.4, 0.05, k01(T, q.tir, q.tir + 0.6)) : onde(T, q.filet + 0.16, 0, 42, 0.05, 1.2, 1.2, 120);
  if (T < c(181)) return 0.3; if (T < c(186)) return 0.12; if (T < c(192)) return onde(T, q.trois[0], 0, 42, 0.5, 1.2, 1.2);
  if (T < c(201)) return 0.25; return (x: number, z: number) => { const u = T - q.vu - 0.02 - Math.hypot(x - 31, z - zFin(d, q.vu)) / 60; return 0.18 + 0.82 * k01(u, 0.1, 0.5) * (0.55 + 0.45 * alea(Math.round(x * 7 + z * 13))); };
}
function tribune(L: ListeO, d: Donnees, T: number, cam: Vue, ou: string): void {
  const q = cles(d), { c } = q, zs = T >= c(5) && T < c(12) ? [31.6, -1.45, 2.35] : ou === "bleus" && T < c(109) ? [-31.6, 4.2, 8.2] : ou === "finale" && T >= c(201) ? [31.6, zFin(d, q.vu) - 4.8, zFin(d, q.vu) - 0.9] : null;
  publicBx(L, T, cam, {
    gens: AMB[ou].gens, energie: ferveur(d, T), lum: LUM[ou], coul: ou === "bleus" ? ["#2448B0", "#F6F4EE", "#D8323A"] : undefined,
    sauf: zs ? (x, z) => Math.abs(x - zs[0]) < 0.75 && z > zs[1] - 0.95 && z < zs[2] + 0.95 : undefined,
    vers: ou === "finale" ? (T < c(201) ? () => [[SACRE[0], 1.6, SACRE[2]], 0.8] : (x, z) => { const u = T - q.vu - Math.hypot(x - 31, z - zFin(d, q.vu)) / 60, k = k01(u, 0, 0.28), p: V3 = mel3([SACRE[0], 1.6, -30], [FC.x, 2.4, zFin(d, T)], k); return [p, 0.95]; }) : ou === "euro" && T >= q.tir ? (() => { const b = balleLob(d, T).p; return () => [b, 0.8] as [V3, number]; })() : T >= c(5) && T < c(12) ? () => [[28.3, 2, 0.3 + 6.2 * (T - q.passe)], 0.85] : undefined,
  });
}

// ------------------------------------------------------------------ Vestiaire : tout vole
const VOL: Array<[V3, V3, number, number, string]> = [[[-5.6, 2.2, 3.4], [5.4, 1.4, -3.8], 1.35, 0, "#F6F4EE"], [[5.6, 1.8, -4.8], [-5.8, 1.6, 2.6], 1.6, 0.7, "#7AA0C8"], [[4.8, 2.0, 5.4], [-4.0, 1.4, -5.0], 1.5, 0.35, "#E8D8B0"], [[-6.4, 1.8, -2.2], [5.8, 1.6, 4.6], 1.8, 1.1, "#F2F0EA"]];
/** Serviette lancée, en boule qui s'ouvre. */
function lancee(L: ListeO, a: V3, b: V3, k: number, h: number, c: string, g: number, T: number): V3 {
  const f = (u: number): V3 => { const x = borne(u); return [mel(a[0], b[0], x), mel(a[1], b[1], x) + 4 * h * x * (1 - x), mel(a[2], b[2], x)]; }, p = f(k), q = f(k - 0.1); serviette(L, [p[0], p[1] + 0.12 * Math.sin(T * 10 + g), p[2]], [q[0], q[1] + 0.2 * Math.cos(T * 9 + g), q[2] + 0.1], 0.66, c, T, g, 0.1); return p;
}
function vieVestiaire(L: ListeO, d: Donnees, T: number, cam: Vue): void {
  const q = cles(d), { c, w } = q;
  VOL.forEach(([a, b, per, dec, col], i) => { const u = (T + dec) / per, k = u - Math.floor(u); if (k < 0.72) lancee(L, a, b, k / 0.72, 1.7 + 0.4 * alea(Math.floor(u) + i), col, i * 2, T); });
  for (let i = 0; i < 3; i++) { const per = 1.7 + 0.3 * i, u = (T + i * 0.6) / per, k = u - Math.floor(u); if (k < 0.55) { const x = k / 0.55, a: V3 = [[-6, 1.6, -5], [6, 1.8, 5.6], [2, 1.7, -5.6]][i] as V3, b: V3 = [[4.6, 0.8, 5.8], [-5.8, 1.0, -1.4], [-6.0, 1.2, 4.4]][i] as V3; bx(L, [mel(a[0], b[0], x), mel(a[1], b[1], x) + 5.2 * x * (1 - x), mel(a[2], b[2], x)], [0.27, 0.22, 0.64], ["#16161A", "#F2EEE2", "#D8323A"][i], "cuir", [T * 9, i, T * 5], null, undefined, N); } }
  // bulles de mousse, vapeur des douches, notes qui sortent de la radio (des éclats de lumière, pas des signes)
  for (let i = 0; i < 26; i++) { const u = (T * (0.35 + 0.25 * alea(i)) + alea(i * 3)) % 1, x = -6.8 + 13.4 * alea(i * 5) + 0.3 * Math.sin(T * 2 + i), z = -5.6 + 10.5 * alea(i * 7), y = 0.6 + 3.8 * u, e = 0.09 + 0.12 * alea(i * 9); if (dist3([x, y, z], cam.pos) > 1.8) sp(L, [x, y, z], [e, e, e], i % 3 ? "#F4FAFF" : "#CFE6F6", "verre"); }
  vapeur(L, [-6.2, 0.3, -5.2], T, cam.pos, { n: 5, h: 4, r: 1.6, force: 0.35 }); vapeur(L, [6.4, 0.3, -5.4], T, cam.pos, { n: 4, h: 3.6, r: 1.4, force: 0.3 });
  if (T < c(36)) for (let i = 0; i < 26; i++) { const u = T - c(31), v = 2 + 3 * alea(i), a = alea(i * 3) * 2 * PI, y = 1.6 + (1.2 + 2 * alea(i * 5)) * u - 4.5 * u * u; if (y > 0.05) sp(L, [-2.6 + Math.cos(a) * v * u, y, 3.2 + Math.sin(a) * v * u], [0.06, 0.08, 0.06], "#EAF6FF", "lum", undefined, null, 0.8); }
  // la serviette qui atterrit sur l'épaule de l'entraîneur
  if (T >= c(56)) { const t1 = w(59) + 0.35, k = borne((T - (t1 - 0.55)) / 0.55), co = gensBx(d, T).find((a) => a.id === "courbis")!, e = pt(co.sq.torse, [-0.44, 1.02, 0.06]); if (k > 0 && k < 1) lancee(L, [1.6, 3.4, 3.2], e, k, 0.7, "#F6F4EE", 3, T); if (k >= 1) { const M = tr(co.sq.torse, [-0.46, 1.045, 0]); bx(L, [0, 0, 0], [0.46, 0.09, 0.74], "#F6F4EE", "laine", undefined, M, undefined, N); for (const s of [-1, 1]) { const b = 0.18 * Math.exp(-(T - t1) / 0.25) * Math.sin((T - t1) * 16); bx(L, [0, -0.38, s * 0.37], [0.46, 0.78, 0.07], "#F6F4EE", "laine", [s * (0.06 + b), 0, 0], M, undefined, N); bx(L, [0, -0.66, s * 0.375], [0.465, 0.12, 0.075], "#7AA0C8", "laine", [s * (0.06 + b), 0, 0], M, undefined, N); } } }
}
/** Les aiguilles de l'horloge du vestiaire : au pas le soir, folles pendant la nuit. */
function aiguilles(L: ListeO, d: Donnees, T: number, nuit: boolean): void {
  const { c } = cles(d), h = nuit ? mel(22, 30, k01(T, c(60) + 0.1, c(70) - 0.15)) : 21.2 + (T - c(31)) / 3600, ah = (h / 12) * 2 * PI, am = (h % 1) * 2 * PI, M = tr(null, [0, 4.55, -6.67]);
  bx(L, [0.22 * Math.sin(ah), 0.22 * Math.cos(ah), 0], [0.1, 0.52, 0.05], "#16161A", "mat", [0, 0, -ah], M, undefined, N); bx(L, [0.3 * Math.sin(am), 0.3 * Math.cos(am), 0.03], [0.07, 0.7, 0.05], "#16161A", "mat", [0, 0, -am], M, undefined, N); cy(L, [0, 0, 0.05], [0.14, 0.06, 0.14], "#C8323A", "lisse", [PI / 2, 0, 0], M, undefined, N);
}
/** Chronomètre dans une main, plein cadre. */
export const CHR: V3 = [-19, 2.0, 4];
function chrono(L: ListeO, d: Donnees, T: number): void {
  const { c } = cles(d), u = borne((T - c(116) - 0.08) / 0.85), M = tr(null, CHR, [0, 0, 0.06 * Math.sin(T * 5)]), P = "#EBC09A", a = 4 * PI * u;
  cy(L, [0, 0, 0], [1.36, 0.22, 1.36], "#D8B44A", "metal", [PI / 2, 0, 0], M, undefined, N); cy(L, [0, 0.76, 0], [0.2, 0.2, 0.2], "#D8B44A", "metal", undefined, M, undefined, N); cy(L, [0, 0.9 - 0.05 * (u > 0 && u < 1 ? 1 : 0), 0], [0.3, 0.12, 0.3], "#F2EEE2", "metal", undefined, M, undefined, N); pq(L, [0, 0, 0.116], [1.22, 1.22], texChrono(2), { M, alpha: true, brut: 1.05 });
  bx(L, [0.24 * Math.sin(a), 0.24 * Math.cos(a), 0.14], [0.045, 0.62, 0.05], "#D8323A", "lisse", [0, 0, -a], M, undefined, N); cy(L, [0, 0, 0.15], [0.12, 0.05, 0.12], "#D8323A", "lisse", [PI / 2, 0, 0], M, undefined, N);
  // la main : paume derrière, quatre doigts à droite, pouce sur le bouton
  bx(L, [0.12, -0.18, -0.24], [0.98, 1.0, 0.3], P, "peau", undefined, M, undefined, N); for (let i = 0; i < 4; i++) { bx(L, [0.74, 0.34 - i * 0.24, -0.02], [0.2, 0.21, 0.5], nuance(P, 1 - 0.02 * i), "peau", undefined, M, undefined, N); bx(L, [0.63, 0.34 - i * 0.24, 0.2], [0.28, 0.2, 0.13], nuance(P, 1.02), "peau", undefined, M, undefined, N); }
  bx(L, [-0.52, 0.5, -0.16], [0.24, 0.8, 0.26], P, "peau", [0, 0, -0.5], M, undefined, N); bx(L, [-0.17, 0.99, -0.06], [0.5, 0.2, 0.24], P, "peau", [0, 0, -0.12], M, undefined, N); bx(L, [0.3, -1.0, -0.3], [0.7, 0.9, 0.5], "#2448B0", "tissu", [0, 0, 0.18], M, undefined, N); bx(L, [0.22, -0.62, -0.28], [0.74, 0.12, 0.53], "#F6F4EE", "tissu", [0, 0, 0.18], M, undefined, N);
}

// ------------------------------------------------------------------ Effets
const herbe = (L: ListeO, u: number, p: V3, dx: number, dz: number, g = 0): void => { if (u <= 0 || u > 0.7) return; for (let i = 0; i < 16; i++) { const v = 1 + 2.2 * alea(g + i * 3), y = 0.05 + v * u - 5 * u * u; if (y > 0) bx(L, [p[0] + (dx * 1.6 + (alea(g + i) - 0.5) * 1.6) * v * u, y, p[2] + (dz * 1.6 + (alea(g + i * 5) - 0.5) * 1.6) * v * u], [0.06, 0.05, 0.1], i % 3 ? "#5EA84E" : "#6E4A30", "sans", [u * 8 + i, i, 0], null, undefined, N); } };
const souffle = (L: ListeO, u: number, p: V3, cam: Vue, e = 1.6): void => { if (u >= 0 && u < 0.2) halo(L, p, cam, e * (0.5 + 4 * u), 0.7 * (1 - u / 0.2), false); };
/** Traînée fine derrière un ballon. */
function trainee(L: ListeO, f: (T: number) => V3, T: number, n: number, dt: number, c = "#FFFFFF", ep = 0.07, lum = 0.9, cam?: Vue): void { if (lum < 0.04) return; const e = ep * Math.min(1, lum * 1.6); for (let i = 1; i < n; i++) { const a = f(T - i * dt), b = f(T - (i + 1) * dt), l = dist3(a, b), pres = cam ? Math.min(1, dist3(a, cam.pos) / 11) : 1; if (l < 0.02 || l > 5 || pres < 0.24) continue; tube(L, a, b, e * pres * (1 - i / n) + 0.012, c, "lum", lum * (1 - i / n)); } }

function effetsStade(L: ListeO, d: Donnees, T: number, cam: Vue, ou: string): void {
  const q = cles(d), { c, w } = q, gens = gensBx(d, T), z = gens.find((a) => a.id === "zidane");
  tribune(L, d, T, cam, ou);
  if (ou !== "jour") { const al = ou === "euro" && T < c(145); pylones(L, cam, (i, r) => (al ? k01(T, q.lampes + r * 0.13 + i * 0.03, q.lampes + r * 0.13 + i * 0.03 + 0.07) * (T < q.lampes + r * 0.13 + 0.2 ? 0.7 + 0.3 * Math.sin(T * 90) : 1) : 1)); if (!al) photos(L, T, { c: [0, 8, 56], s: [56, 6, 12] }, 6); }
  // le tableau, ses plaques
  if (gens.some((a) => a.id === "bonhomme")) { const s = score(d, T); tableauNoms(L, s.a, s.b); plaque(L, s.na, crochet("a")); plaque(L, s.nb, crochet("b", ou === "milan" ? 0.05 * Math.exp(-Math.max(0, T - q.milan2)) * Math.sin(T * 14) : 0)); const m = plaqueEnMain(d, T); if (m) plaque(L, m.n, m.M); }
  // 1992
  if (T >= c(12) && T < c(14)) { trainee(L, (t) => rouletteA(t, q.roul).b.p, T, 16, 0.03, "#FFFFFF", 0.09, 1.0); herbe(L, T - q.roul, [0, 0, 8.6], 0.4, 0.2, 3); herbe(L, T - q.roul - 0.35, [0, 0, 9.6], -0.4, 0.2, 9); }
  if (T >= c(14) && T < c(19)) { herbe(L, T - q.cf, [3.4, 0, 20], -0.1, -0.3, 1); if (T > q.cf + 0.05) trainee(L, (t) => ballesBx(d, Math.max(t, c(14)))[0].p, Math.min(T, q.cfN), 20, 0.022, "#FFFFFF", 0.08, 0.8 * (1 - k01(T, q.cfN, q.cfN + 0.16)), cam); }
  // 1994 : la tête, le pied gauche
  if (ou === "bleus" && T >= c(116) && T < c(120)) confettis(L, T, c(116) - 4, [CHR[0], 5, CHR[2] - 7], [16, 10, 8], 110, ["#2448B0", "#F6F4EE", "#D8323A"]);
  if (ou === "bleus" && T >= c(116) && T < c(120)) chrono(L, d, T);
  if (z && ou === "bleus") {
    if (T >= c(126) && T < c(130)) { haloFront(L, z.sq, k01(T, w(127) - 0.1, q.tete - 0.1)); const b = ballesBx(d, q.tete - 1e-3)[0].p; gerbe(L, T - q.tete, [b[0] - 0.1, b[1], b[2] - 0.3], [0.2, 0.3, 0.5], 0.9, 40, 46, 1.1); souffle(L, T - q.tete, b, cam); }
    if (T >= c(130) && T < c(136)) { haloPied(L, z.sq, cam, k01(T, w(133) - 0.1, w(133) + 0.25)); const b = ballesBx(d, q.gauche - 1e-3)[0].p; herbe(L, T - q.gauche, [b[0], 0, b[2]], -0.1, 0.4, 5); souffle(L, T - q.gauche, b, cam, 1.3); }
    if (T >= c(136) && T < c(141)) { haloFront(L, z.sq, k01(T, w(138) - 0.2, w(138) + 0.1)); haloPied(L, z.sq, cam, k01(T, w(139) - 0.2, w(139) + 0.1)); confettis(L, T, c(136) - 4, [ASSIS94[0], 4.5, ASSIS94[2] - 6], [16, 9, 8], 90, ["#2448B0", "#F6F4EE", "#D8323A"]); }
  }
  // 40 m : la distance se dessine dans l'herbe, jusqu'au but
  if (ou === "euro" && T >= c(153) && T < c(164)) { const k = k01(T, w(155) - 0.15, w(158) + 0.1), n = 26; for (let i = 0; i < n; i++) if (i / n < k) bx(L, [mel(LP[0] + 0.3, 0.4, i / n), 0.05, mel(LP[2] + 2, 39.4, (i + 0.5) / n)], [0.34, 0.06, 1.25], "#FFD84A", "lum", undefined, null, 1.3, N); const m = k01(T, w(156) - 0.05, w(156) + 0.25); if (m > 0.02) pq(L, [5.2, 3.9 * m, -4.5], [6.0, 2.5 * m], texMot("40 m"), { r: [0, PI, 0], alpha: true, brut: 1.25 }); }
  if (ou === "euro" && T >= c(164)) { if (z) haloPied(L, z.sq, cam, k01(T, c(164) + 0.1, q.tir - 0.2) * (1 - k01(T, q.tir + 0.35, q.tir + 0.6))); const b = balleLob(d, q.tir - 1e-3).p; herbe(L, T - q.tir, [b[0], 0, b[2]], 0, 0.3, 7); souffle(L, T - q.tir, b, cam, 1.4); if (T > q.tir + 0.08 && T < q.filet) trainee(L, (t) => balleLob(d, Math.max(q.tir, t)).p, T, 26, 0.03, "#FFF2C8", 0.085, 1.1, cam); if (T >= q.filet) gerbe(L, T - q.filet, [0.7, 0.8, 41.9], [0, 0.6, -0.2], 1.0, 90, 40, 1.0); }
  if (ou === "milan" && T >= c(186) && T < c(192)) q.trois.forEach((t, i) => gerbe(L, T - t, [[-3.1, 0.3, 3.2][i], [1.3, 2.7, 1.2][i], 41.6], [0, 0.3, -0.3], 1, i * 90, 26, 1));
  if (ou === "milan" && T >= c(190)) confettis(L, T, q.trois[2], [0.5, 6.5, 31], [15, 9, 7], 120, ["#1E2A52", "#F6F4EE", "#E8C04A"]);
  if (ou === "milan" && T < c(181)) vapeur(L, [0, 0.1, 12], T, cam.pos, { n: 9, h: 3.2, r: 5.5, force: 0.3 });
  // la finale : la coupe qui passe, portée par des manches rouges ; puis le sacre des autres
  if (ou === "finale" && T < c(197)) {
    const p = coupePasse(d, T), M = tr(null, p, [0, PI / 2, 0.02 * Math.sin(T * 6)]); coupe(L, M, "argent", 0.62);
    // deux mains qui tiennent le socle : paume dessous, quatre doigts repliés sur le côté, pouce devant ; manches rouges
    for (const s of [-1, 1]) {
      const h: V3 = [p[0] + 0.01, p[1] - 0.075, p[2] + s * 0.17], b: V3 = [p[0] + 0.32, p[1] - 1.35, p[2] + s * 0.5], P = "#E8B48C"; bx(L, h, [0.27, 0.14, 0.19], P, "peau", [0, 0, 0], null, undefined, N);
      for (let i = 0; i < 4; i++) bx(L, [h[0] - 0.1 + i * 0.067, h[1] + 0.1, p[2] + s * 0.175], [0.056, 0.17, 0.07], nuance(P, 1 - 0.03 * (i % 2)), "peau", undefined, null, undefined, N);
      bx(L, [h[0] + 0.145, h[1] + 0.075, p[2] + s * 0.1], [0.06, 0.07, 0.15], nuance(P, 0.98), "peau", [s * 0.2, 0, 0], null, undefined, N);
      const m = mel3(h, b, 0.12), n = mel3(h, b, 0.17); tube(L, h, m, 0.15, P, "peau"); tube(L, m, n, 0.25, "#F6F4EE", "tissu"); tube(L, n, b, 0.27, "#C8262E", "tissu");
    }
    for (let i = 0; i < 7; i++) { const u = (T * 1.6 + i * 0.37) % 1, a = i * 2.3; sp(L, [p[0] - 0.05, p[1] + 0.1 + 0.4 * alea(i * 3), p[2] + 0.22 * Math.sin(a)], [0.035, 0.035, 0.035], "#FFFFFF", "lum", undefined, null, 2.4 * Math.sin(PI * u)); }
    confettis(L, T, c(192) - 5, [8, 5, 0], [14, 10, 26], 90, ["#C8262E", "#F6F4EE"]);
  }
  if (ou === "finale" && T >= c(197) && T < c(201)) { const s = sacre(T); coupe(L, s.M, "argent", 0.9); confettis(L, T, c(197) - 5, [SACRE[0], 5, SACRE[2] - 0.5], [15, 10, 7], 170, ["#C8262E", "#F6F4EE", "#E8ECF2"]); }
}

function effets(d: Donnees, T: number, cam: Vue, ou: string): ListeO {
  const L = liste(), q = cles(d), { c, w } = q;
  if (STADES.has(ou)) effetsStade(L, d, T, cam, ou);
  else if (ou === "presse") { CAMS.forEach(([p, ry]) => camera(L, p, ry, "#2A2C34", false)); poussiere(L, T, { c: [0, 2.6, -1.5], s: [9, 4, 5] }, 34); const k = Math.floor(T * 1.4), u = T * 1.4 - k; if (T > c(28) && u < 0.15) halo(L, [2.9, 2.2, -1.4], cam, 2.6, 0.8 * (1 - u / 0.15), false); for (const s of [-1, 1]) halo(L, [s * 4.3, 4.0, -1.2], cam, 2.4, 0.35); }
  else if (ou === "vestiaire") { vieVestiaire(L, d, T, cam); aiguilles(L, d, T, false); if (T >= c(52) && T < c(56)) { const per = 0.62, n = Math.round(T / per) * per, b = ballesBx(d, n)[0].p; souffle(L, T - n, [b[0], b[1] - 0.2, b[2]], cam, 0.9); gouttes(L, T, n, [b[0], b[1] - 0.22, b[2]], { n: 10, v: 1.4, e: 0.05 }); } }
  else if (ou === "vestnuit") {
    aiguilles(L, d, T, true); const m = k01(T, c(66) + 0.1, c(70) - 0.2), n = k01(T, c(60), c(70)); bx(L, [FEN_V[0] - 0.4, FEN_V[1], FEN_V[2]], [0.1, 2.2, 4.4], mixC("#24367E", "#FFB888", m), "lum", undefined, null, mel(0.8, 1.3, m), N); sp(L, [FEN_V[0] - 0.3, mel(3.7, 5.0, n), mel(-1.4, -4.2, n)], [0.1, 0.62, 0.62], mixC("#F4F2E0", "#FFE0A0", m), "lum", undefined, null, 2);
    for (let i = 0; i < 4; i++) L.p.push({ m: tr(null, [-4.6, 2.3, -2.6 + i * 0.35], [0, 0, 0.42], [7.4, 1.5, 1]), tex: raiTex(), additif: true, alpha: true, opac: 0.1, brut: 0.8 }); poussiere(L, T, { c: [-1.5, 2.2, -1.5], s: [9, 4, 6] }, 50, m > 0.5 ? "#FFE0B8" : "#C8D8FF", 1.2);
  }
  else if (ou === "rue") { if (T < c(214)) { const u = T - q.arret; if (u > -0.5) for (let i = 0; i < 14; i++) { const v = u + 0.5, r = 0.4 + 0.9 * v * alea(i * 3), x = voitureX(d, T) - 1.4 - v * (0.4 + alea(i)); if (v < 1.1) sp(L, [x, 0.15 + 0.5 * v * alea(i * 5), 3.3 + 1.6 * (alea(i * 7) - 0.5)], [r * 0.5, r * 0.4, r * 0.5], "#D8CCB4", "sans"); } } else dessineMaillot(L, maillotTendu(d, T)); poussiere(L, T, { c: [0, 2.6, 1], s: [9, 4, 5] }, 26); for (let i = 0; i < 3; i++) { const u = (T * 0.5 + i * 0.3) % 1.4, x = -9 + 15 * u, y = 6.5 + Math.sin(u * 6 + i) + i * 0.4, a = Math.sin(T * 16 + i * 2) * 0.6; bx(L, [x, y, 1 + i], [0.36, 0.14, 0.16], "#8E98A6", "sans", undefined, null, undefined, N); for (const s of [-1, 1]) bx(L, [x, y + 0.06, 1 + i + s * 0.24], [0.2, 0.05, 0.42], "#C8CCD4", "sans", [s * a, 0, 0], null, undefined, N); } }
  else if (ou === "cabine") {
    const p = gensBx(d, T)[0], m = mainDe(p.sq, "d"), t = p.sq.tete, a = pt(t, [-0.47, 0.32, 0.1]), b = pt(t, [-0.44, 0.02, 0.36]), M = tr(null, mel3(a, b, 0.5)); void m;
    const ry = p.ry + (p.pose.tete?.[0] ?? 0), Q = tr(tr(null, mel3(a, b, 0.5), [0, ry, 0]), [0, 0, 0], [-0.55, -0.12, 0]); void M; const f = combine(L, Q), tel: V3 = [CABINE[0] - 0.24, 1.75, CABINE[2] - 0.68]; for (let i = 0; i < 12; i++) { const g = (x: number): V3 => { const r = mel3(f, tel, x); return [r[0] + 0.05 * Math.cos(x * 60), r[1] - 1.5 * x * (1 - x), r[2] + 0.05 * Math.sin(x * 60)]; }; tube(L, g(i / 12), g((i + 1) / 12), 0.05, "#22242C", "lisse"); }
    halo(L, [CABINE[0], 3.7, CABINE[2] + 0.3], cam, 5.5, 0.4); for (const x of [8.8, -7.4]) halo(L, [x, 5.2, 1.4], cam, 5, 0.6);
    const bo = pt(t, [0, 0.1, 0.5]); if (T < w(228) + 0.5) vapeur(L, [bo[0], bo[1] - 0.1, bo[2]], T, cam.pos, { n: 5, h: 0.7, r: 0.35, force: 0.5 }); for (let i = 0; i < 9; i++) { const an = T * (2 + alea(i)) + i * 2, r = 0.5 + 0.5 * alea(i * 3); sp(L, [CABINE[0] + Math.cos(an) * r, 4.6 + 0.4 * Math.sin(an * 1.7), CABINE[2] + Math.sin(an) * r + 0.4], [0.045, 0.045, 0.045], "#FFF0C8", "lum", undefined, null, 1.4); }
  }
  for (const b of ballesBx(d, T)) if (dist3(b.p, cam.pos) > 0.52) ballon(L, b.p, b.rot);
  // rien de minuscule collé à l'objectif
  L.s = L.s.filter((x) => { if (x.k !== "lum" && x.k !== "verre" && x.k !== "sans") return true; const m = x.m.elements, e = Math.max(Math.hypot(m[0], m[1], m[2]), Math.hypot(m[4], m[5], m[6])); if (e > 0.35) return true; const l = Math.hypot(m[12] - cam.pos[0], m[13] - cam.pos[1], m[14] - cam.pos[2]); return l > 0.9 && e / l < 0.05; });
  L.b = L.b.filter((x) => { if (x.k !== "sans") return true; const m = x.m.elements; if (Math.hypot(m[0], m[1], m[2]) > 0.35) return true; return Math.hypot(m[12] - cam.pos[0], m[13] - cam.pos[1], m[14] - cam.pos[2]) > 1.8; });
  void fen; void COACH; void EMI; void R;
  return L;
}
import { texHalo as raiTex } from "../../../atelier/toile";

export const LIEU: LieuAtelier = {
  id: "bordeaux", ou: ouBx, acteurs: gensBx, fixe, lumiere, effets,
  mobile: (d, T, ou) => {
    const L = liste(); if (STADES.has(ou)) { filet(L, T, 40, 1, chocs(d, T)); filet(L, T, -40, -1); return L; }
    if (ou === "rue") { const x = voitureX(d, T); auto(L, tr(null, [x, 0, 3.9], [0, PI / 2, 0.02 * Math.exp(-Math.max(0, T - cles(d).arret) / 0.2) * Math.sin((T - cles(d).arret) * 18)]), x / 0.42); }
    return L;
  },
};
