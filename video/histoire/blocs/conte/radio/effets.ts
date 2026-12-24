/** « La radio » (radio) — ce qui bouge : la radio, l'échelle, la porte, la voiture, le téléphone et ses pouces (mobile, SOLIDE) ; lueurs, neige, ondes, voyants, poussière, avant-plans flous (vie). PUR. */
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { devant, poussiere, porte, rai, repere, vapeur } from "../atelier/decors";
import { tr, pt } from "../fleurs/poses";
import { BOITE, COL, COLV, E, ER, H, HCOL, HPYL, H_PER, H_TETE_MIC, MICRO, PI, PYL, RADIO, RAD_P, S_BOITE, SZ, alea, borne, elan, enR, fen, k01, lisse, mel, type Donnees, type V3 } from "./histoire";
import { N, boite, etincelles, gateau, lueur, micro, plaqueRuban, pylone, radio, velo, voiture, type OptRadio } from "./objets";
import { MESSAGE, texBoule, texEnseigne, texOnde, texTel } from "./toile";
import { Y_ECH, autoP, autoV, boiteA, poseV, xEch } from "./acteurs";
import { rubans } from "./bandes";

/** Taille de la radio posée sur la marche. */
const ER_P = 0.8;
/** Lettres tapées dans le téléphone à l'instant T. */
export const lettres = (d: Donnees, T: number): number => { const e = E(d), n = MESSAGE.length; return T < e.mange ? Math.round(n * borne((T - e.tape) / (e.tapeFin - e.tape))) : Math.max(0, n - Math.floor((n + 0.99) * borne((T - e.mange) / (e.mangeFin - e.mange)))); };
export const allumee = (d: Donnees, T: number): number => { const e = E(d), s = H.seg(d, T); return s === "vieille" || s === "allume" || s === "annonce" ? (T < e.allume ? 0 : borne((T - e.allume) / 0.09) * (1 - 0.6 * fen(T, e.allume + 0.1, e.allume + 0.13, e.allume + 0.17, e.allume + 0.22))) : 1; };
const optR = (d: Donnees, T: number): OptRadio => { const e = E(d), s = H.seg(d, T); if (s === "vieille" || s === "allume" || s === "annonce" || s === "sort") { const on = allumee(d, T), a = lisse(borne((T - e.aiguille + 0.1) / 1.0)); return { on, T, aig: 0.1 + 0.72 * a + 0.03 * Math.sin(T * 9) * on * (1 - a) + 0.012 * Math.sin(T * 14) * on, tremble: 0.7 * fen(T, e.allume, e.allume + 0.05, e.allume + 0.4, e.allume + 0.9) + (T > e.sort ? Math.exp(-(T - e.sort) * 4) * 1.6 : 0) }; } return { on: 1, T, aig: 0.82 + 0.03 * Math.sin(T * 17) + 0.05 * Math.sin(T * 6.3), tremble: 1.8 * Math.exp(-T * 2.6) + 0.25 }; };
/** Les trois points du cadran, l'un après l'autre. */
export const troisPoints = (d: Donnees, T: number): [number, number, number] => { const u = ((T - E(d).points) % 1.35 + 1.35) % 1.35; return [0, 1, 2].map((i) => (T < E(d).points ? 0.15 : 0.15 + 0.85 * fen(u, i * 0.24, i * 0.24 + 0.1, 0.98, 1.2))) as [number, number, number]; };

export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste();
  if (ou === "mini1") { radio(L, repere(RADIO, 0, ER), { on: 1, aig: 0.6 }); return L; }
  if (ou === "mini2") { boite(L, repere(BOITE), S_BOITE, { txt: "ILYES", k: 1, lum: 2 }); return L; }
  const e = E(d), s = H.seg(d, T);
  if (ou === "cuisine") radio(L, repere(RADIO, 0, ER), optR(d, T));
  else if (ou === "perron") porte(L, [-0.72, H_PER, -0.05], 0, 1.75 * k01(T, e.dehors - 0.6, e.dehors - 0.15) + 0.02, { c: "#D8503A", l: 1.44, h: 3.26 });
  else if (ou === "aube") { porte(L, [-0.72, H_PER, -0.05], 0, s === "etreinte" ? 1.9 : 1.6 * (1 - 0.0 * T) , { c: "#D8503A", l: 1.44, h: 3.26 }); if (s === "question") radio(L, repere(RAD_P, 0, ER_P), { on: 1, aig: 0.5, points: troisPoints(d, T), T }); }
  else if (ou === "rueK") { porte(L, [-0.72, H_PER, -0.05], 0, 0, { c: "#D8503A", l: 1.44, h: 3.26 }); voiture(L, autoP().M, { phares: 0, radio: 0.3 }); }
  else if (ou === "route") { const V = poseV(d, T); velo(L, V.M, { roue: V.roue, ped: V.ped }); }
  else if (ou === "vallee") { const A = autoV(d, T); voiture(L, A.M, { roue: A.roue, stop: A.stop, braque: A.braque, radio: A.radio }); }
  else if (ou.startsWith("station")) {
    if (ou === "stationP") porte(L, [0.9, 0, SZ + 0.2], PI, -1.55 * k01(T, e.pousse - 0.35, e.pousse + 0.35), { l: 1.8, h: 3.36, c: "#D8603A" });
    // l'échelle roulante
    const x = s === "dame" ? xEch(d, T) : 3.3, P = (dx: number, u: number): V3 => [x + dx, 6.5 * u, mel(-4.1, -5.02, u)]; for (const q of [-0.4, 0.4]) tube(L, P(q, 0.01), P(q, 1), 0.11, "#C88A4A", "bois"); for (let i = 1; i < 13; i++) tube(L, P(-0.4, i / 13), P(0.4, i / 13), 0.085, "#E0A868", "bois"); for (const q of [-0.4, 0.4]) cy(L, [x + q, 0.09, -4.08], [0.18, 0.08, 0.18], "#2A2A32", "metal", [0, 0, PI / 2], null, undefined, N); bx(L, [x, Y_ECH - 0.07, -4.16], [0.96, 0.1, 0.46], "#C88A4A", "bois", undefined, null, undefined, "echelle");
    micro(L, repere(MICRO, 0.2), H_TETE_MIC, s === "parle" ? 1 : 0);
    if (s === "pose" || s === "prenom" || s === "ouvre" || s === "nuage" || s === "memes" || s === "micro" || s === "parle") { const p = s === "pose" ? boiteA(d, T) : BOITE, o = T < e.ouvre ? 0.06 + 0.02 * Math.sin(T * 7) : 0.06 + 0.94 * elan(T, e.ouvre, 0.09); boite(L, repere(p, s === "pose" ? 0.6 * (1 - k01(T, e.pose - 0.5, e.pose)) : 0), S_BOITE, { txt: "ILYES", k: o, lum: T < e.ouvre ? 0 : 1.9 }); }
  }
  return L;
}
// ------------------------------------------------------------------ Le téléphone en gros plan
const BL = "#2E54A8", PE = "#D8A078";
function grosTel(L: ListeO, d: Donnees, T: number): void {
  const e = E(d), n = lettres(d, T), ef = T >= e.mange - 0.05 && T < e.mangeFin + 0.05, y0 = 1.6 + 0.012 * Math.sin(T * 1.9), q = 0.02 * Math.sin(T * 1.3), M = tr(null, [0, y0, 0], [-0.05, q, 0.012 * Math.sin(T * 1.1)]);
  bx(L, [0, 0, -0.05], [1.62, 3.3, 0.14], "#20222C", "lisse", undefined, M, undefined, N); pq(L, [0, 0, 0.026], [1.5, 3.15], texTel(n, ef && Math.floor(T * 15) % 2 === 0, Math.floor(T * 3.2) % 2 === 0), { M, brut: 1.04 });
  // les trois petits points : quelqu'un écrit… puis ils s'éteignent
  const ec = T < e.mange ? 1 : 0; for (let i = 0; i < 3; i++) { const ex = T > e.mange + 0.25 + i * 0.28 ? 0 : 1, k = ec ? 0.5 + 0.5 * Math.sin(T * 9 - i * 1.1) : ex; sp(L, [-0.36 + i * 0.2, 0.52 + 0.03 * k * ec, 0.05], [0.12, 0.12, 0.05], ex ? "#FFE2A0" : "#3A4480", "lum", undefined, M, ex ? 0.7 + 1.0 * k : 0.5); }
  // les mains entrent par le bas du cadre
  const ta = !ef && T < e.tapeFin + 0.05, r = Math.floor(T * 11), cible = (sg: number): V3 => ta ? [sg * (0.2 + 0.34 * alea(r + (sg > 0 ? 3 : 9))), -0.5 - 0.42 * alea(r * 3 + (sg > 0 ? 1 : 5)), 0.12 + 0.1 * Math.abs(Math.sin(T * 34 + (sg > 0 ? 1.6 : 0)))] : ef && sg > 0 ? [0.6, -0.88, 0.09 + 0.06 * Math.abs(Math.sin(T * 24))] : [sg * 0.5, -1.0, 0.3];
  for (const sg of [-1, 1]) { const c = pt(M, cible(sg)), b: V3 = [sg * 0.82, y0 - 1.3, 0.34]; bx(L, [sg * 0.94, y0 - 1.55, 0.18], [0.52, 0.78, 0.5], PE, "peau", [0, sg * -0.2, sg * 0.18], null, undefined, N); for (let i = 0; i < 4; i++) bx(L, [sg * 0.86, y0 - 1.18 + i * 0.2 - 0.12, 0.05], [0.2, 0.17, 0.3], PE, "peau", undefined, null, undefined, N); doigt(L, b, c); bx(L, [sg * 1.18, y0 - 2.55, 0.3], [0.72, 1.6, 0.68], BL, "tissu", [0, 0, sg * 0.18], null, undefined, N); bx(L, [sg * 1.02, y0 - 1.92, 0.24], [0.74, 0.16, 0.7], "#86AEEA", "tissu", [0, 0, sg * 0.18], null, undefined, N); }
}
function doigt(L: ListeO, a: V3, b: V3): void { const D: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...D), rz = -Math.atan2(D[0], D[1]), rx = Math.atan2(D[2], Math.hypot(D[0], D[1])); bx(L, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 + 0.06], [0.21, l + 0.14, 0.2], PE, "peau", [rx, 0, rz], null, undefined, N); bx(L, [b[0], b[1] + 0.02, b[2] + 0.17], [0.13, 0.13, 0.03], "#F2C8A8", "peau", [rx, 0, rz], null, undefined, N); }
/** Voyant « À L'ANTENNE », suspendu dans la salle. */
function voyant(L: ListeO, k: number): void { const p: V3 = [-1.3, 4.15, -3.3]; for (const x of [-0.8, 0.8]) tube(L, [p[0] + x, 15, p[2]], [p[0] + x, p[1] + 0.3, p[2]], 0.035, "#2A2420"); bx(L, p, [2.3, 0.72, 0.3], "#2A2024", "metal", undefined, null, undefined, N); pq(L, [p[0], p[1], p[2] + 0.16], [2.1, 0.56], texEnseigne("À L'ANTENNE", k > 0.5 ? "#D8281E" : "#4A1C1C", k > 0.5 ? "#FFF6E0" : "#A8645A", 0.267), { brut: 0.5 + 0.9 * k }); }
/** Un anneau de lumière couché, qui s'agrandit. */
function anneau(L: ListeO, p: V3, r: number, o: number, rx = -PI / 2): void { const q = Math.round(borne(o) * 20) / 20; if (q > 0.03 && r > 0.05) pq(L, p, [2 * r, 2 * r], texOnde(), { r: [rx, 0, 0], additif: true, alpha: true, brut: 1.1, opac: q }); }

export function vie(d: Donnees, T: number, cam: { pos: V3; look: V3; fov: number }, ou: string): ListeO {
  const L = liste(), c = cam.pos;
  if (ou === "mini1") { lueur(L, [0.2, 1.45, 0.0], 2.6, c, 0.3); lueur(L, [-1.24, 1.5, -1.5], 1.5, c, 0.5); return L; }
  if (ou === "mini2") { lueur(L, [BOITE[0], 0.9, BOITE[2] - 0.1], 2.6, c, 0.5); etincelles(L, 1.2, 0, [BOITE[0], 0.8, BOITE[2]], 40, 3, undefined, [0.3, 1.6, 4, 0.66]); return L; }
  const e = E(d), s = H.seg(d, T);
  if (ou === "cuisine") {
    pylone(L, [-6, 11.0, -62], 9, T, { e: 1.6 }); const on = allumee(d, T) * (s === "allume" ? 0.5 : 1); if (on > 0.05) { lueur(L, enR(RADIO, 0, ER, [0.24, 0.43, 0.34]), 1.25, c, 0.38 * on); lueur(L, enR(RADIO, 0, ER, [-0.25, 0.35, 0.34]), 0.9, c, 0.32 * on * (0.8 + 0.2 * Math.sin(T * 11))); }
    if (s === "jaillit" || s === "cadran" || s === "efface0" || (s === "sort" && T > e.sort)) { lueur(L, [0.2, 1.43, 0.14], 2.5, c, 0.2); etincelles(L, T, s === "sort" ? e.sort : -0.12, [-1.2, 1.5, -1.3], 16, 1.1); }
    if (s === "vieille" || s === "allume") { rai(L, [-1.0, 3.2, -2.5], [0.4, 0.1, 0.6], 1.5, c, 0.16); poussiere(L, T, { c: [-0.4, 1.8, -0.6], s: [2.6, 2.4, 2.4] }, 26, "#C8D8FF", 0.9); }
    if (s === "vieille") for (let i = 0; i < 3; i++) { const p = devant(cam, -0.92 + i * 0.12, -0.86, 1.7); sp(L, p, [0.34, 0.4, 0.34], "#7A5A8A", "lisse"); } // une rangée de tasses, floues
  } else if (ou === "tel") grosTel(L, d, T);
  else if (ou === "chambre") { rai(L, [-1.9, 3.0, -2.7], [-0.4, 0.9, 0.2], 1.3, c, 0.12); poussiere(L, T, { c: [0, 2, -0.8], s: [3.6, 2, 2.6] }, 18, "#C8D8FF", 0.8); if (s === "honte") { const u = T - e.cache - 0.02; if (u > 0) { const q = borne(u / 0.62), M = tr(null, [mel(0.3, 1.5, q), 1.75 + 2.2 * q * (1 - q) - 0.65 * q + 0, mel(-1.25, 0.25, q)], [u < 0.62 ? u * 9 : 5.6, 0.4, u < 0.62 ? u * 4 : 2.5]); if (q < 1) { bx(L, [0, 0, 0], [0.32, 0.6, 0.05], "#20222C", "lisse", undefined, M, undefined, N); bx(L, [0, 0, 0.03], [0.28, 0.54, 0.012], "#9AB4FF", "lum", undefined, M, 1.4, N); } else { bx(L, [1.62, 0.96, -1.95], [0.32, 0.05, 0.6], "#20222C", "lisse", [0, 0.4, 0], null, undefined, N); } } } }
  else if (ou === "perron") { lueur(L, [2.35, 2.5, 0.3], 2.8, c, 0.3); for (const x of [-1.15, 1.15]) lueur(L, [x, 3.1, 0.5], 1.4, c, 0.25); }
  else if (ou === "ville") {
    const k = s === "onde" ? fen(T, e.onde - 0.1, e.onde + 0.1, e.onde + 3, e.onde + 4) : 0.35, h = pylone(L, PYL, HPYL, T, { emet: k, e: 1.25 }); lueur(L, h, 7 + 4 * k, c, 0.35 + 0.4 * k); lueur(L, [COL[0] - 1, HCOL + 1.4, COL[2] + 2], 6, c, 0.35);
    // trois étoiles alignées, comme trois petits points
    for (let i = 0; i < 3; i++) { const b = 0.7 + 0.3 * Math.sin(T * 3 - i); sp(L, [PYL[0] - 7 + i * 3, 34, -60], [0.75 * b, 0.75 * b, 0.75], "#FFFFFF", "lum", undefined, null, 2.4); }
    if (s === "onde") for (let i = 0; i < 3; i++) { const u = T - e.onde - i * 0.3; if (u > 0) anneau(L, [PYL[0], mel(HCOL + HPYL * 0.94, 2.4, borne(u / 1.6) ** 1.6), PYL[2]], 2 + 27 * u, 0.85 * (1 - borne(u / 1.9))); } else { const u = borne((T - e.c("station")) / 2.4), a = Math.sin(0.55 + u * 0.8) * 9; sp(L, [COL[0] + a * 0.7, 1.4 + 1.4 * u, COL[2] + 15.6 - u], [0.5, 0.5, 0.5], "#FFFFFF", "lum", undefined, null, 3); }
  } else if (ou === "route") { const V = poseV(d, T), p = pt(V.M, [0, 0.86, 0.7]); lueur(L, p, 1.1, c, 0.35); poussiere(L, T, { c: [0, V.z * 0.17 + 1.8, V.z + 1], s: [5, 3, 5] }, 22, "#FFE0A0", 1.3); }
  else if (ou.startsWith("station")) {
    poussiere(L, T, { c: [0, 3, 0], s: [7, 6, 6] }, 46, "#FFE0A8", 1.15); rai(L, [0, 14.8, -0.6], [0.2, 0.2, -0.2], 3.0, c, 0.12); voyant(L, s === "parle" ? 1 : 0);
    if (s === "parle") { const m: V3 = [MICRO[0], H_TETE_MIC + 0.1, MICRO[2]]; lueur(L, m, 3.0, c, 0.4); for (let i = 0; i < 3; i++) { const u = T - e.rouge - 0.1 - i * 0.28; if (u > 0) anneau(L, [m[0], m[1] + 2.4 * u, m[2]], 0.5 + 3.4 * u, 0.55 * (1 - borne(u / 1.1))); } }
    if (s === "pose" || s === "prenom") { const b = s === "pose" ? boiteA(d, T) : BOITE; lueur(L, [b[0], b[1] + 0.8, b[2]], 1.6, c, 0.3); }
    if (s === "ouvre" || s === "nuage") { const o = k01(T, e.ouvre, e.ouvre + 0.25); lueur(L, [BOITE[0], 0.9, BOITE[2] - 0.2], 3.4, c, 0.5 * o); lueur(L, [0.35, 4.6, -1.2], 8.5, c, 0.28 * k01(T, e.monte, e.haut)); rai(L, [BOITE[0], 0.7, BOITE[2] - 0.1], [0.35, 9, -0.6], 2.2, c, 0.2 * o); etincelles(L, T, e.ouvre, [BOITE[0], 0.7, BOITE[2]], 60, 5, undefined, [0.35, 1.7, 4.4, 0.62]); }
    if (s === "memes") { lueur(L, [-0.05, 1.4, 2.3], 2.6, c, 0.18 + 0.4 * fen(T, e.colle, e.colle + 0.08, e.colle + 0.25, e.colle + 0.9)); etincelles(L, T, e.colle, [-0.05, 1.4, 2.55], 30, 1.4, undefined, [-0.05, 1.62, 3.0, 0.62]); }
  } else if (ou === "globe") {
    // la neige du souvenir tourne dans la boule
    for (let i = 0; i < 90; i++) { const a = i * 2.4 + T * (0.25 + 0.2 * alea(i)), y = 5.4 - ((T * (0.35 + 0.3 * alea(i * 3)) + 5.4 * alea(i * 7)) % 5.4), r = Math.min(3.1, Math.sqrt(Math.max(0.1, 3.9 ** 2 - (y - 1.7) ** 2)) * 0.92) * Math.sqrt(alea(i * 11)), p: V3 = [Math.sin(a) * r, y, Math.cos(a) * r], b = 0.055 + 0.04 * alea(i); if (Math.abs(p[0]) < 1.4 && p[2] > 0.3 && y < 2.4 && y > 0.7) continue; sp(L, p, [b, b, b], "#F4F8FF", "lum", undefined, null, 1.25); }
    const M = tr(null, [0, 1.75, 0], [-Math.atan2(c[1] - 1.75, Math.hypot(c[0], c[2])), Math.atan2(c[0], c[2]), 0], 1, "YXZ"); pq(L, [0, 0, 3.6], [8.9, 8.9], texBoule(), { M, alpha: true, brut: 1, opac: 0.85 });
  } else if (ou === "gateau") { const f = T < e.souffle + 0.05 ? 1 - 0.4 * k01(T, e.souffle - 0.25, e.souffle) : 0, g: V3 = [0, 1.13, 0.36]; gateau(L, repere(g, 0, 0.78), T, f); if (f > 0) lueur(L, [0, 1.72, 0.5], 1.2, c, 0.4); else vapeur(L, [0, 1.72, 0.36], T, c, { n: 5, h: 0.9, r: 0.16, force: 0.35 }); lueur(L, [0, 3.12, 0.3], 3.2, c, 0.2); }
  else if (ou === "chambreK") { lueur(L, [0, 3.1, 0.4], 3.0, c, 0.2); lueur(L, [2.35, 1.3, -1.0], 1.8, c, 0.3); }
  else if (ou === "rueK") { lueur(L, [2.35, 2.5, 0.3], 3.0, c, 0.35); if (T > e.front - 0.1) lueur(L, [0.35, 3.75, 8.4], 3.0, c, 0.2); }
  else if (ou === "vallee") {
    const h = pylone(L, [COLV[0], 30, COLV[2]], 17, T, { emet: 1, e: 2.6 }); lueur(L, h, 22, c, 0.7); lueur(L, [COLV[0], 33, COLV[2] + 4], 14, c, 0.4); const A = autoV(d, T);
    for (let i = 0; i < 4; i++) { const u = T - e.c("vallee") + 0.45 - i * 0.42; if (u > 0 && u < 2.6) anneau(L, [COLV[0], mel(46, 1.2, borne(u / 1.15) ** 1.4), COLV[2]], 4 + 48 * u, 0.7 * (1 - borne(u / 2.5))); }
    for (const x of [-0.8, 0.8]) rai(L, pt(A.M, [x, 1.06, 2.75]), pt(A.M, [x * 1.3, 0.25, 8.5]), 1.5, c, 0.2); if (A.stop > 0.05) for (const x of [-0.92, 0.92]) { const p = pt(A.M, [x, 1.1, -2.8]); L.p.push({ m: tr(null, p, [0, Math.atan2(c[0] - p[0], c[2] - p[2]), 0], [2.2, 2.2, 1]), tex: texOnde(), additif: true, alpha: true, brut: 0.6, opac: 0.3 * A.stop }); }
    if (A.radio > 0.05) lueur(L, pt(A.M, [0, 1.66, 0.9]), 1.7, c, 0.4 * A.radio);
  } else if (ou === "aube") { if (s === "question") { const p = enR(RAD_P, 0, ER_P, [0.24, 0.42, 0.36]); lueur(L, p, 1.3, c, 0.35); pointsQuiVolent(L, d, T); } poussiere(L, T, { c: [0, 2, 1.6], s: [5, 3, 3] }, 26, "#FFE8C0", 1.2); pylone(L, [-34, 14, -60], 9, T, { e: 1.6 }); }
  return L;
}
/** Les trois points s'échappent du cadran, un par un, vers nous : à toi d'écrire. */
function pointsQuiVolent(L: ListeO, d: Donnees, T: number): void { const e = E(d); for (let i = 0; i < 3; i++) { const u = T - e.points - 0.9 - i * 0.22; if (u <= 0) continue; const k = lisse(borne(u / 1.1)), a = enR(RAD_P, 0, ER_P, [0.24 + (i - 1) * 0.11, 0.385, 0.27]), b: V3 = [(i - 1) * 0.42, 3.05 + 0.07 * Math.sin(T * 3 - i * 0.9), 1.5], z = mel(0.075, 0.24, k) * (1 + 0.16 * Math.sin(T * 5 - i * 1.1) * k); sp(L, [mel(a[0], b[0], k), mel(a[1], b[1], k) + 0.35 * Math.sin(k * PI), mel(a[2], b[2], k) + 0.3 * Math.sin(k * PI)], [z, z, z * 0.8], "#FFD27A", "lum", undefined, null, 1.7); } }
/** Croquis et contrôles : les bandes en planchettes (Decor.tsx dessine les vraies). */
export function plaques(L: ListeO, d: Donnees, T: number, cam: V3): void { for (const r of rubans(d, T, cam)) plaqueRuban(L, r); }
