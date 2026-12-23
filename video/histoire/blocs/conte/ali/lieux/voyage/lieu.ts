/**
 * Lieu « voyage » : 1960, la peur de l'avion, le parachute, Rome ; le gamin qui parlait trop ; le nom. Qui joue : `jeu.ts` ; décors : `decor-route.ts`, `decor-presse.ts`. PUR.
 */
import { devant, eclats, poussiere, vapeur } from "../../../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { ECLAIRAGES, memoLieu, type Eclairage } from "../../../atelier/Scene";
import type { LieuAtelier } from "../../../atelier/longue";
import type { Donnees } from "../../../atelier/temps";
import { PI, alea, borne, fen, k01, mel, tr, type V3 } from "../../../fleurs/poses";
import { cordes, foule, impact, photos, point, rampe } from "../../commun";
import { abeille, lucioles, papillon, paperasse } from "./betes";
import { H, K, deb, type Seg } from "./coupe";
import { AFF, APRES_NOM, AVANT_NOM, BONNETTES, CREME, RINGV, affichesL, lettre, nomL, presseL, ringL } from "./decor-presse";
import { COMPTOIR, FENTE, cabineL, helices, hublots, maisonL, pisteL, surplusL, villageL } from "./decor-route";
import { S, TOMBE, allume, coupsDe, decroche, jeu, qui } from "./jeu";
import { m3, microTendu, parachute } from "./outils";
import { texAffiche, texBande, texCarnet, texEclat, texEnveloppe, texOmbre, texPochoir, texTampon } from "./toile";

const OU: Record<Seg, string> = {
  "VOY-01": "maison", "VOY-02": "maison", "VOY-03": "maison", "VOY-04": "piste", "VOY-05": "ring", "VOY-06": "piste", "VOY-07": "cabine-orage", "VOY-08": "piste", "VOY-09": "piste", "VOY-10": "piste", "VOY-11": "surplus", "VOY-12": "surplus", "VOY-13": "cabine", "VOY-14": "village", "VOY-15": "village", "VOY-16": "village",
  "VOY-20": "affiches", "VOY-21": "ring2", "VOY-22": "presse", "VOY-23": "presse", "VOY-24": "presse", "VOY-25": "presse-bas", "VOY-26": "presse-reve", "VOY-27": "presse-reve", "VOY-30": "presse-calme", "VOY-31": "presse-calme", "VOY-32": "nom-tour", "VOY-33": "nom", "VOY-34": "nom-tour", "VOY-35": "nom",
};
const fixe = memoLieu((ou) => ou === "maison" ? maisonL() : ou === "piste" ? pisteL() : ou === "cabine" ? cabineL() : ou === "cabine-orage" ? cabineL(true) : ou === "surplus" ? surplusL() : ou === "village" ? villageL() : ou === "affiches" ? affichesL() : ou === "ring" || ou === "ring2" ? ringL(RINGV[ou]) : ou === "presse" ? presseL(false) : ou === "presse-bas" ? presseL(false, true, 0.32) : ou === "presse-reve" ? presseL(false, false) : ou === "presse-calme" ? presseL(true) : ou === "nom-tour" ? nomL(true) : nomL(false));

/** Éclairs de l'orage : 0..1. */
const foudre = (d: Donnees, T: number): number => { const a = deb(d, "VOY-07"); let e = 0; for (const t0 of [0.12, 0.26, 0.86, 1.02]) if (T > a + t0) e = Math.max(e, Math.exp(-(T - a - t0) / 0.09)); return e; };
/** Le monde devient bleu de peur. */
const bleu = (d: Donnees, T: number): number => k01(T, K(d).bleue - 0.35, K(d).bleue + 0.05);
/** Angle des hélices. */
const tourne = (seg: Seg, T: number) => (seg === "VOY-06" ? T * 5.2 : seg === "VOY-04" ? T * 2.2 : seg === "VOY-10" ? T * 1.6 : 0.35);

// ------------------------------------------------------------------ L'enveloppe qui tombe par la fente
function enveloppe(L: ListeO, d: Donnees, T: number): void {
  const a = deb(d, "VOY-01"), g = k01(T, a + 0.02, a + 0.42), u = Math.max(0, T - a - 0.46), k = borne(u / 0.4), chute = k * k, y = mel(FENTE[1] - 0.02, 0.09, chute), reb = u > 0.4 ? 0.09 * Math.exp(-(u - 0.4) / 0.08) * Math.abs(Math.sin((u - 0.4) * 22)) : 0;
  const M = tr(null, [FENTE[0] + 0.12 * chute, y + reb, mel(-3.2, -2.62, g) + 0.72 * chute], [-PI / 2 + 0.7 * Math.sin(k * PI), 0, 0.1 * chute]); bx(L, [0, 0, 0], [0.9, 0.56, 0.02], "#F0E4C8", "papier", undefined, M, undefined, false); pq(L, [0, 0, 0.014], [0.89, 0.555], texEnveloppe(), { M, rug: 0.9 });
}
/** Affiches qui claquent sur le mur au passage du champion, puis le tampon « GAGNÉ ». */
function affichage(L: ListeO, d: Donnees, T: number): void {
  const a = deb(d, "VOY-20");
  for (let i = 0; i < AFF.n; i++) {
    const t0 = a - 0.75 + i * 0.4, u = T - t0; if (u < 0) continue;
    const k = borne(u / 0.13), z = mel(1.3, AFF.z, k * k), e = 1 + 0.05 * Math.exp(-Math.max(0, u - 0.13) / 0.05) * (k >= 1 ? 1 : 0), M = tr(null, [AFF.x(i), AFF.y, z], [mel(-0.5, 0, k), 0, 0.05 * (alea(i * 3) - 0.5)], e);
    bx(L, [0, 0, -0.012], [AFF.l, AFF.h, 0.016], "#EADAB4", "papier", undefined, M, undefined, false); pq(L, [0, 0, 0.003], [AFF.l, AFF.h], texAffiche(i), { M, rug: 0.9 });
    const v = T - t0 - 0.3; if (v > 0) { const q = 1 + 0.9 * Math.exp(-v / 0.05); pq(L, [0.05, -0.32, 0.03], [1.5 * q, 0.52 * q], texTampon("GAGNÉ"), { M, r: [0, 0, 0.24], alpha: true, opac: borne(v / 0.05), rug: 0.8 }); }
    if (u > 0.13) eclats(L, T, t0 + 0.13, [AFF.x(i), AFF.y - 0.6, AFF.z + 0.1], { n: 8, v: 1.3, dir: [0, 0.4, 1], c: ["#EADAB4", "#D8C8A4"], k: "papier", e: 0.06, sol: 0.02, g: 5 });
  }
}
/** Le grand panneau : l'ancien nom qui tombe, le nouveau qui s'allume. */
function panneauNom(L: ListeO, d: Donnees, T: number, seg: Seg): void {
  const k = K(d);
  if (seg === "VOY-32" || seg === "VOY-33") for (const l of AVANT_NOM) {
    const t0 = seg === "VOY-33" ? decroche(d, l.i) : 1e9, u = T - t0; if (u < -0.12) { lettre(L, tr(null, [l.x, l.y, -0.5]), l.ch, CREME); continue; }
    if (u < 0) { lettre(L, tr(null, [l.x, l.y, -0.5], [0, 0, 0.12 * Math.sin((u + 0.12) * 60)]), l.ch, CREME); continue; }
    const h = l.y - 0.62, tf = Math.sqrt((2 * h) / 11), z = -0.42 + (0.9 + 1.5 * alea(l.i * 3)) * Math.min(u, tf + 0.35), s = l.i % 2 ? 1 : -1, p = Math.min(1, u / tf);
    const w = u - tf, y = w < 0 ? l.y - 5.5 * u * u : 0.62 * (1 - k01(w, 0, 0.3)) + 0.12 + 0.34 * Math.abs(Math.sin(borne(w / 0.36) * PI)) * (w < 0.36 ? 1 : 0), rx = w < 0 ? 0.5 * s * p : mel(0.5 * s, -PI / 2, k01(w, 0, 0.34));
    lettre(L, tr(null, [l.x + 0.3 * s * Math.min(u, tf), y, z], [rx, 0, s * (0.7 * p + 0.3 * k01(w, 0, 0.3))]), l.ch, CREME);
    if (w > 0) poussiereChoc(L, T, t0 + tf, [l.x + 0.3 * s * tf, 0.1, z], 0.8);
  }
  if (seg === "VOY-34") { const v = k01(T, k.maintenant + 0.05, k.maintenant + 0.42), M0 = APRES_NOM[0], cl = T > k.maintenant + 0.42 ? Math.exp(-(T - k.maintenant - 0.42) / 0.12) * Math.sin((T - k.maintenant) * 40) * 0.04 : 0; lettre(L, tr(null, [M0.x, M0.y + mel(-0.1, 0, v), mel(0.12, -0.5, v)], [mel(0.1, 0, v), 0, cl]), M0.ch, "#F2B93C"); }
  if (seg === "VOY-35") for (const l of APRES_NOM) { const u = T - allume(d, l.i), on = borne(u / 0.06), pic = u > 0 ? Math.exp(-u / 0.12) : 0; lettre(L, tr(null, [l.x, l.y, -0.5], undefined, 1 + 0.12 * pic), l.ch, on > 0.5 ? "#FFC23A" : "#B88A34", on > 0.5 ? 1.15 + 0.9 * pic : 0); if (u > 0 && u < 0.7) eclats(L, T, allume(d, l.i), [l.x, l.y, -0.2], { n: 6, v: 1.9, dir: [0, 0.6, 1], c: ["#FFE29A", "#FFC23A"], k: "lum", e: 0.05, sol: 0, g: 6 }); }
}
function poussiereChoc(L: ListeO, T: number, t0: number, p: V3, f: number, c = "#D8CCB4"): void {
  const u = T - t0; if (u < 0 || u > 0.7) return;
  for (let i = 0; i < 12; i++) { const a = i * 2.4, r = (0.4 + 1.5 * (1 - Math.exp(-u * 5)) * (0.6 + 0.5 * alea(i))) * f, e = (0.14 + 0.2 * u) * f * (1 - u / 0.7); sp(L, [p[0] + Math.sin(a) * r, p[1] + 0.08 + 0.5 * u * alea(i * 3) * f, p[2] + Math.cos(a) * r], [e, e * 0.8, e], c, "laine"); }
}
/** Micros tendus de tous les côtés, bras hors champ. */
function micros(L: ListeO, T: number, n: number, k: number): void {
  const M: Array<[V3, V3]> = [[[-0.98, 1.86, -0.12], [-3.0, 1.5, 1.7]], [[0.98, 1.94, -0.16], [3.2, 1.7, 1.3]], [[-1.18, 2.3, -0.42], [-3.4, 2.7, 0.9]], [[1.24, 2.38, -0.46], [3.4, 2.9, 0.5]], [[-0.6, 1.66, 0.18], [-1.7, 1.0, 2.6]], [[0.62, 1.68, 0.16], [1.9, 1.0, 2.6]], [[1.02, 2.86, -0.5], [2.9, 4.0, 0.6]], [[-1.04, 2.84, -0.52], [-2.9, 4.1, 0.6]]];
  for (let i = 0; i < Math.min(n, M.length); i++) { const [q, o] = M[i], j = k01(k, i * 0.07, i * 0.07 + 0.3), w = 0.04 * Math.sin(T * 9 + i * 2); microTendu(L, m3([q[0] * 2.1, q[1] + (q[1] - 2) * 0.8, q[2] + 0.8], [q[0] + w, q[1] + 0.6 * w, q[2]], j), o, ["#8A6A48", "#5E6A7E", "#6E7A5A", "#7A5A6A", "#4E5E8A", "#A87A4A"][i % 6], ["#F0C8A4", "#8E5E40", "#D8A070", "#7A5038"][i % 4], BONNETTES[(i + 1) % 10]); }
}
/** Au premier plan : le carnet, la main et le crayon qui fume. */
function carnetQuiFume(L: ListeO, d: Donnees, T: number, cam: { pos: V3; look: V3; fov: number }): void {
  const u = borne((T - deb(d, "VOY-24")) / 2.2), n = Math.min(6, 1 + Math.floor(u * 6)), C: V3 = [-0.92, 1.66, 3.18], M = tr(null, C, [-0.72, 0.16, 0.06], 1, "YXZ");
  bx(L, [0, 0, -0.03], [0.84, 1.06, 0.05], "#2E3E5E", "papier", undefined, M, undefined, false); pq(L, [0, 0, 0.004], [0.8, 1.02], texCarnet(n), { M, rug: 0.95 }); for (let i = 0; i < 9; i++) cy(L, [-0.36 + i * 0.09, 0.53, 0.01], [0.05, 0.12, 0.05], "#C8CCD4", "metal", [0, 0, PI / 2], M, undefined, false);
  const x = -0.3 + 0.6 * ((T * 2.1) % 1), y = 0.36 - n * 0.082 + 0.035 * Math.sin(T * 52), W = (v: V3): V3 => { const e = M.elements; return [e[0] * v[0] + e[4] * v[1] + e[8] * v[2] + e[12], e[1] * v[0] + e[5] * v[1] + e[9] * v[2] + e[13], e[2] * v[0] + e[6] * v[1] + e[10] * v[2] + e[14]]; };
  const a = W([x, y, 0.02]), b = W([x + 0.16, y - 0.16, 0.52]); tube(L, m3(a, b, 0.12), b, 0.075, "#E8A82E", "bois"); tube(L, a, m3(a, b, 0.14), 0.045, "#2A2622", "mat"); tube(L, m3(a, b, 0.92), b, 0.08, "#D8605A", "lisse");
  const h = m3(a, b, 0.36); sp(L, [h[0] + 0.05, h[1] - 0.05, h[2] + 0.04], [0.32, 0.27, 0.34], "#E8B48C", "peau"); for (let i = 0; i < 3; i++) sp(L, [h[0] - 0.08 + 0.05 * i, h[1] - 0.02 + 0.05 * i, h[2] - 0.08], [0.1, 0.1, 0.2], "#E8B48C", "peau", [0.3, 0.3, 0]); tube(L, [h[0] + 0.12, h[1] - 0.14, h[2] + 0.12], [h[0] + 0.24, h[1] - 0.3, h[2] + 0.3], 0.28, "#EDE6D6", "tissu"); tube(L, [h[0] + 0.2, h[1] - 0.25, h[2] + 0.24], [h[0] + 0.9, h[1] - 1.1, h[2] + 1.2], 0.36, "#5E6A7E", "tissu");
  vapeur(L, [a[0], a[1] + 0.05, a[2]], T, cam.pos, { n: 7, h: 1.1, r: 0.2, force: 0.65, vite: 1.6 }); if ((T * 9) % 1 < 0.5) sp(L, a, [0.09, 0.09, 0.09], "#FFB04A", "lum", undefined, null, 1.8);
}

// ------------------------------------------------------------------ Lumières
const E = (b: Eclairage, o: Partial<Eclairage>): Eclairage => ({ ...b, ...o });
const mixC = (a: string, b: string, k: number): string => { const n = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), A = n(a), B = n(b); return `#${A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join("")}`; };
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const seg = H.seg(d, T), k = K(d), J = ECLAIRAGES;
  if (ou === "maison") return E(J.interieur, { hemi: ["#FFF0DC", "#B89468", 0.95], soleil: { dir: [-0.35, 0.75, 0.75], c: "#FFE2B0", i: 1.6, ombre: 0.6 }, appoint: ["#FFF0E0", 0.42], lampes: [{ p: [0.8, 3.0, 4.4], c: "#FFE0B8", i: 6, dd: 11 }, { p: [-2.6, 2.6, -1.9], c: "#DDEBF6", i: 2.2, dd: 6 }] });
  if (ou === "piste") {
    if (seg === "VOY-06") { const b = bleu(d, T), pale = 0.5 + 0.5 * Math.sin(T * 5.2 * 4), q = J.jour; return E(q, { ciel: { ...q.ciel, zen: mixC("#3E86D8", "#0E1E5A", b), mil: mixC("#8CC4F0", "#2A4AA8", b), hor: mixC("#DCEFFA", "#5A84DC", b) }, hemi: [mixC("#CFE6FF", "#5A8CFF", b), mixC("#C8B89A", "#2E448E", b), mel(1.0, 1.05, b)], soleil: { dir: [0.45, 0.7, 0.75], c: mixC("#FFF0D2", "#7AA6FF", b), i: mel(2.4, 1.5, b) * (1 - 0.6 * b * pale), ombre: 0.6 }, appoint: [mixC("#FFF6EA", "#F2DCD0", b), 0.5], lampes: [{ p: [P6[0] + 1.4, 2.9, P6[2] + 3.4], c: mixC("#FFF0DC", "#FFDCBC", b), i: mel(2, 7.5 * (1 - 0.35 * pale), b), dd: 8 }, { p: [P6[0] - 2.2, 3.4, P6[2] - 1.4], c: "#5A8CFF", i: 5 * b, dd: 6 }] }); }
    return E(J.jour, { hemi: ["#D8E8FA", "#CDB894", 1.05], soleil: { dir: [0.5, 0.75, 0.75], c: "#FFEBC8", i: 2.35, ombre: 0.7 }, appoint: ["#FFF4E4", seg === "VOY-04" ? 0.5 : 0.42] });
  }
  if (ou === "cabine") return E(J.interieur, { hemi: ["#FFF2DE", "#B89A78", 1.05], soleil: { dir: [0.35, 0.8, 0.85], c: "#FFE8C4", i: 1.5, ombre: 0.55 }, appoint: ["#FFF0E0", 0.42], lampes: [{ p: [-0.6, 3.5, 2.8], c: "#FFE4BC", i: 5, dd: 9 }, { p: [0, 3.7, -5], c: "#FFE4BC", i: 6, dd: 9 }] });
  if (ou === "cabine-orage") { const e = foudre(d, T); return E(J.interieurNuit, { hemi: ["#8AA4E0", "#4A4A6A", 0.85 + 0.9 * e], soleil: { dir: [-0.7, 0.55, 0.7], c: "#C8D8FF", i: 0.9 + 2.2 * e, ombre: 0.6 }, appoint: ["#C8D4FF", 0.4], lampes: [{ p: [-0.5, 3.2, 3.0], c: "#FFD0A0", i: 5 * (Math.sin(T * 47) > -0.5 ? 1 : 0.25), dd: 9 }, { p: [0, 3.5, -4.5], c: "#A8C0FF", i: 5 + 8 * e, dd: 10 }] }); }
  if (ou === "surplus") return E(J.interieur, { hemi: ["#FFF0D4", "#A8885E", 0.95], soleil: { dir: [-0.3, 0.8, 0.7], c: "#FFE6BC", i: 1.5, ombre: 0.65 }, appoint: ["#FFF0DC", 0.42], lampes: [{ p: [1.2, 3.3, 1.6], c: "#FFD9A0", i: 6, dd: 9 }, { p: [-3.4, 3.2, -2.4], c: "#EAF2FF", i: 5, dd: 7 }, { p: [-1.6, 2.9, 4.6], c: "#FFE8CC", i: 6, dd: 9 }] });
  if (ou === "village") return E(J.jour, { hemi: ["#DCEAFB", "#D8B888", 1.0], soleil: { dir: [-0.5, 0.75, 0.75], c: "#FFE8BE", i: 2.3, ombre: 0.68 }, appoint: ["#FFF2E0", 0.46] });
  if (ou === "affiches") return E(J.soir, { ciel: J.soir.ciel, hemi: ["#FBD8B8", "#8A6A62", 0.95], soleil: { dir: [-0.45, 0.6, 0.85], c: "#FFD09A", i: 2.3, ombre: 0.65 }, appoint: ["#FFE4CC", 0.4] });
  if (ou === "ring" || ou === "ring2") return E(J.interieur, { envI: 0.3, hemi: ["#F0E4DC", "#8A6A5A", 0.75], soleil: { dir: [-0.25, 0.9, 0.6], c: "#FFF0D8", i: 1.9, ombre: 0.7 }, appoint: ["#FFEEDD", 0.42], lampes: [{ p: [-2.6, 5.4, 3.4], c: "#FFE6C4", i: 13, dd: 13 }, { p: [3.6, 5.6, -3.4], c: ou === "ring" ? "#FF9A6A" : "#7AC4FF", i: 12, dd: 13 }, { p: [-4.4, 4.4, -4.4], c: "#9AB4FF", i: 9, dd: 11 }] });
  if (ou === "presse-reve") {
    const v = seg === "VOY-27" ? 1 : k01(T, k.flotte - 0.35, k.flotte + 0.15), bat = 0.5 + 0.5 * Math.sin((T - k.flotte) * 9);
    return E(J.interieur, { envI: mel(0.35, 0.2, v), hemi: [mixC("#FFF0DC", "#8A7AE0", v), mixC("#A88A6A", "#3A2A6A", v), mel(0.95, 0.72, v)], soleil: { dir: [0.2, 0.8, 0.75], c: mixC("#FFE6BE", "#B8A0FF", v), i: mel(1.6, 0.55, v), ombre: 0.6 }, appoint: [mixC("#FFF0E0", "#FFD0A0", v), 0.4], lampes: [{ p: [0, 4.4, 0.8], c: "#FF9A3A", i: v * (13 + 5 * bat), dd: 13 }, { p: [0.4, 2.4, 3.0], c: "#FFD6A0", i: mel(5, 6, v), dd: 8 }, { p: [-3.2, 3.6, -2.6], c: "#7A8AFF", i: 8 * v, dd: 8 }, { p: [3.2, 3.6, -2.6], c: "#C86AFF", i: 8 * v, dd: 8 }] });
  }
  if (ou === "presse" || ou === "presse-bas") { const g = seg === "VOY-25"; return E(J.interieur, { hemi: ["#FFF0DC", "#B08E68", g ? 0.75 : 0.95], soleil: { dir: [0.3, 0.8, 0.75], c: "#FFE6BE", i: 1.55, ombre: 0.6 }, appoint: ["#FFF0E0", 0.42], lampes: [{ p: seg === "VOY-24" ? [2.6, 3.4, 1.4] : [1.6, 2.9, 3.0], c: "#FFE2B8", i: 7, dd: 9 }, { p: [-3.8, 3.8, -2.6], c: "#FFD9A0", i: 6, dd: 8 }, { p: [4.2, 3.8, -2.6], c: "#FFE8CC", i: 6, dd: 8 }] }); }
  if (ou === "presse-calme") return E(J.interieur, { hemi: ["#EDE8F0", "#8A7868", 0.8], soleil: { dir: [-0.45, 0.75, 0.7], c: "#FFE8CC", i: 1.35, ombre: 0.6 }, appoint: ["#FFF0E4", 0.4], lampes: [{ p: [-1.6, 2.9, 2.4], c: "#FFE6C8", i: 5, dd: 8 }, { p: [3.0, 4.2, -0.6], c: "#FFE2B8", i: 4.5, dd: 6 }, { p: [-3.2, 3.6, -3.0], c: "#A8C4F0", i: 5, dd: 7 }] });
  const n = seg === "VOY-35" ? k01(T, k.muhammad, k.ali + 0.2) : 0;
  return E(J.interieur, { hemi: ["#DDE4FA", "#7A7690", 0.85], soleil: { dir: [-0.3, 0.75, 0.8], c: "#FFEBD0", i: 1.5, ombre: 0.6 }, appoint: ["#FFF0E4", 0.42], lampes: [{ p: [-0.6, 3.0, 5.4], c: "#FFE8CC", i: 6, dd: 9 }, { p: [-3, 4.6, 1.6], c: "#FFC870", i: 7 * n, dd: 9 }, { p: [3, 4.6, 1.6], c: "#FFC870", i: 7 * n, dd: 9 }, { p: [4.8, 4.8, 3.8], c: "#FFE2C0", i: seg === "VOY-35" ? 0 : 6, dd: 9 }] });
}
const P6: V3 = [6.1, 0, -3.6];

export const LIEU: LieuAtelier = {
  id: "voyage",
  ou: (d, T) => OU[H.seg(d, T)],
  acteurs: (d, T) => jeu(d, T),
  fixe: (ou) => fixe(ou),
  mobile: (d, T, ou) => { const L = liste(), seg = H.seg(d, T); if (ou === "piste") helices(L, tourne(seg, T), 0); if (ou === "ring" || ou === "ring2") { cordes(L, [0, 0, 0], T, RINGV[ou]); rampe(L, [0, 0, 0], 8.4, 0.5); } return L; },
  effets: (d, T, cam, ou) => {
    const L = liste(), seg = H.seg(d, T), k = K(d), a = deb(d, seg);
    if (seg === "VOY-01") { enveloppe(L, d, T); poussiere(L, T, { c: [0.6, 2, -1], s: [5, 3, 2] }, 18, "#FFE8C0", 0.7); }
    if (ou === "maison" && seg !== "VOY-01") poussiere(L, T, { c: [0, 2.4, -1], s: [7, 3, 2.4] }, 22, "#FFE8C0", 0.7);
    if (ou === "piste") { // manche à air, drapeaux de piste : le vent
      tube(L, [-13, 0, -17], [-13, 6.4, -17], 0.14, "#E8E0CC", "metal"); for (let i = 0; i < 5; i++) { const w = 0.12 * Math.sin(T * 5 - i * 0.8); cy(L, [-12.6 + i * 0.6, 6.1 - i * 0.06 + w, -17], [0.8 - i * 0.1, 0.62, 0.8 - i * 0.1], i % 2 ? "#F4EEDF" : "#E8602E", "tissu", [0, 0, PI / 2 + w], null, undefined, false); }
      for (let i = 0; i < 5; i++) { const x = -30 + ((T * 1.4 + i * 13) % 64), y = 13 + 2.5 * i % 7; for (const s of [-1, 1]) bx(L, [x + s * 0.34, y, -34 - i], [0.74, 0.07, 0.2], "#3A4658", "mat", [0, 0, s * (0.25 + 0.4 * Math.sin(T * 7 + i))], null, undefined, false); }
    }
    if (ou === "cabine") hublots(L, T, false);
    if (seg === "VOY-07") {
      const e = foudre(d, T); hublots(L, T, true, e);
      // le chariot de tasses, qui sautent, et un sac qui tombe du filet
      const z = 1.15, dx = 0.05 * Math.sin(T * 13); bx(L, [dx, 1.02, z], [0.98, 0.06, 1.0], "#C8CCD4", "metal", undefined, null, undefined, false); bx(L, [dx, 0.5, z], [0.92, 0.98, 0.94], "#A8583E", "tole", undefined, null, undefined, false);
      for (let i = 0; i < 6; i++) { const v = (T * 2.3 + alea(i) * 0.5) % 1, h = 1.08 + (0.75 + 0.5 * alea(i * 3)) * 4 * v * (1 - v), x = dx - 0.3 + 0.3 * (i % 3) + 0.12 * Math.sin(T * 9 + i), q = z - 0.24 + 0.46 * Math.floor(i / 3), M = tr(null, [x, h, q], [0.9 * Math.sin(T * 8 + i), i, 0.9 * Math.cos(T * 7 + i)]); cy(L, [0, 0, 0], [0.22, 0.24, 0.22], ["#F0E8D6", "#D8784A", "#6AA0B0"][i % 3], "lisse", undefined, M, undefined, false); cy(L, [0, 0.122, 0], [0.17, 0.01, 0.17], "#6A3E22", "lisse", undefined, M, undefined, false); bx(L, [0.15, 0, 0], [0.09, 0.13, 0.05], ["#F0E8D6", "#D8784A", "#6AA0B0"][i % 3], "lisse", undefined, M, undefined, false); for (let g = 0; g < 4; g++) { const u = (T * 2.3 + alea(i) * 0.5 + 0.07 * g) % 1; sp(L, [x + 0.16 * (alea(i * 7 + g) - 0.5), h + 0.2 + 0.7 * u, q + 0.16 * (alea(i * 9 + g) - 0.5)], [0.06, 0.08, 0.06], "#8A5230", "lisse"); } }
      const u = Math.max(0, T - a - 0.25), y = Math.max(2.0, 3.3 - 5 * u * u); bx(L, [1.9 - 0.5 * Math.min(u, 0.6), y - (y < 2.01 ? 0 : 0), -1.0 + 0.8 * Math.min(u, 0.6)], [0.7, 0.5, 0.4], "#A8683A", "cuir", [u * 3, u * 2, u * 4], null, undefined, false);
    }
    if (ou === "surplus") {
      poussiere(L, T, { c: [0, 2.6, 0], s: [9, 3.4, 5] }, 34, "#FFE8C0", 0.8);
      if (seg === "VOY-12") { const t0 = a + 0.36, u = T - t0, y = u < 0 ? COMPTOIR[1] + 0.24 + 4.4 * (-u) * (1.6 - u) : COMPTOIR[1] + 0.24, ec = u > 0 ? 0.12 * Math.exp(-u / 0.07) : 0; parachute(L, tr(tr(null, [1.12, y, 0.26], [0, PI / 2 + 0.24, 0]), [0, 0, 0], [PI / 2 - 0.16, 0, 0], [1 + ec, 1 + ec, 1 - 1.4 * ec]), 1.0, texPochoir(["PARACHUTE"], "#7C8450", "#F2DE9E", 0.33)); poussiereChoc(L, T, t0, [1.12, 1.2, 0.26], 0.85, "#E0D0AC"); eclats(L, T, t0, [1.12, 1.35, 0.26], { n: 16, v: 2.2, dir: [0.3, 1, 0.3], c: ["#E8D8B0", "#C8B88A"], k: "papier", e: 0.05, sol: 1.2, g: 7 }); }
    }
    if (ou === "village") {
      for (let i = 0; i < 8; i++) { const an = (i * PI) / 4; for (let j = 0; j < 9; j++) { const u = (T * 1.5 + j / 9 + i * 0.13) % 1, r = 0.25 + 0.95 * u; sp(L, [Math.sin(an) * r, 2.5 + 1.5 * u - 2.4 * u * u, -6.3 + Math.cos(an) * r], [0.1, 0.13, 0.1], "#D8F0F8", "lisse"); } }
      for (let i = 0; i < 6; i++) { const x = -26 + ((T * 2.0 + i * 9) % 54), y = 9.5 + 1.8 * alea(i); for (const s of [-1, 1]) bx(L, [x + s * 0.26, y + 0.1 * Math.sin(T * 9 + i), -18], [0.56, 0.06, 0.2], "#F4F0E8", "mat", [0, 0, s * (0.2 + 0.55 * Math.sin(T * 9 + i))], null, undefined, false); }
      if (seg === "VOY-16") { const m = k01(T, a, a + 0.5); void m; for (let i = 0; i < 90; i++) { const u = T - k.maire + 0.1 - alea(i * 3) * 0.5; if (u < 0) continue; const x = (alea(i) - 0.5) * 9, y = 5.6 + 1.6 * alea(i * 5) - 1.7 * u, z = -3.7 + (alea(i * 7) - 0.5) * 4.4; if (y > 0.1) bx(L, [x + 0.24 * Math.sin(T * 4 + i), y, z], [0.13, 0.17, 0.012], ["#E8503A", "#F2B83A", "#3E9A8A", "#F0E6D0", "#8A5AA8", "#4A8AC8"][i % 6], "papier", [T * 6 + i, i, T * 4], null, undefined, false); }
        for (const s of [-1, 1]) tube(L, [s * 3.5, 0, -7.6], [s * 3.5, 5.3, -7.6], 0.13, "#EFE8D8", "metal"); const N = tr(null, [0, 4.98, -7.55], [0.03 * Math.sin(T * 2.6), 0, 0]); pq(L, [0, 0, 0.03], [6.6, 1.0], texBande("LE MAIRE DU VILLAGE", "#C8452E", "#FBEFD0", 0.1515), { M: N, rug: 0.9 }); bx(L, [0, 0, 0], [6.6, 1.0, 0.04], "#A83A28", "tissu", undefined, N, undefined, false); }
    }
    if (ou === "ring" || ou === "ring2") {
      for (const [ry, c] of [[0, [0, 0, -8]], [PI / 2, [-8, 0, 0]], [-PI / 2, [8, 0, 0]]] as Array<[number, V3]>) foule(L, T, { c, ry, rangs: 7, parRang: 22, energie: seg === "VOY-21" ? mel(0.4, 1, k01(T, TOMBE(d), TOMBE(d) + 0.3)) : 0.55, nuit: 0.4, g: ou === "ring" ? 3 : 41 }); photos(L, T, { c: [0, 3, -11], s: [18, 4, 4] }, 4);
      const A = jeu(d, T); for (const c of coupsDe(d, seg)) if (T >= c.t && T < c.t + 0.8) { const q = point(qui(jeu(d, c.t), c.vers), "tete"); impact(L, T, c.t, q, qui(A, "ali").ry, c.force); if (T - c.t < 0.1) pq(L, [q[0], q[1], q[2]], [0.9 * (c.force ?? 1), 0.9 * (c.force ?? 1)], texEclat(), { r: [0, Math.atan2(cam.pos[0] - q[0], cam.pos[2] - q[2]), c.t], alpha: true, dessus: true }); }
      if (seg === "VOY-21") poussiereChoc(L, T, TOMBE(d) + 0.72, [qui(A, "autre2").p[0] + 0.5, S, qui(A, "autre2").p[2] + 1.0], 1.2);
      poussiere(L, T, { c: [0, 4, 0], s: [9, 4, 7] }, 26, "#FFE8C0", 0.8);
    }
    if (ou === "affiches") affichage(L, d, T);
    if (ou === "presse" || ou === "presse-bas") {
      if (seg === "VOY-22") micros(L, T, 8, k01(T, a - 0.2, a + 0.5) * 1.1); if (seg === "VOY-23") { paperasse(L, T, a - 0.5, [-1.4, 0, 2.0], 2.4, 46); } if (seg === "VOY-24") { micros(L, T, 4, 1); carnetQuiFume(L, d, T, cam); }
      if (seg === "VOY-25") { micros(L, T, 4, 1); const g = k01(T, k.repete - 0.15, k.grand + 0.2), e = mel(0.5, 0.88, g); pq(L, [1.55, 0.4 + 3.05 * e, -3.7], [4.3 * e, 6.05 * e], texOmbre(), { alpha: true, opac: 0.62, rug: 1 }); }
      poussiere(L, T, { c: [0, 3.2, 0], s: [10, 4, 4] }, 24, "#FFE8C0", 0.8);
    }
    if (seg === "VOY-26") {
      const v = k01(T, k.flotte - 0.35, k.flotte + 0.5), bat = 0.2 + 0.85 * (0.5 + 0.5 * Math.sin((T - k.flotte) * 9 - 1.2)) * k01(T, k.flotte + 0.35, k.flotte + 0.6), c: V3 = [0.12 * Math.sin(T * 2.2), 4.55 + 0.22 * Math.sin((T - k.flotte) * 9), -1.9];
      papillon(L, c, mel(0.5, 1.02, v), v, bat, T, 0.08 * Math.sin(T * 2)); lucioles(L, [0, 3.7, -1.2], 3.6, T, 70, v);
    }
    if (seg === "VOY-27") {
      const u1 = k.pique + 0.02, u2 = k.abeille + 0.04, dep: V3 = [3.4, 5.2, -2.6], ab: V3 = [1.5, 3.1, -0.4], fin: V3 = [0.55, 2.35, 0.62], q = T < u1 ? m3(dep, ab, k01(T, a, u1)) : T < u2 - 0.22 ? [ab[0] + 0.5 * Math.sin((T - u1) * 9), ab[1] + 0.3 * Math.sin((T - u1) * 13), ab[2]] as V3 : m3([ab[0] + 0.5 * Math.sin((u2 - 0.22 - u1) * 9), ab[1], ab[2]], fin, k01(T, u2 - 0.22, u2));
      for (let i = 1; i < 9; i++) { const t = T - i * 0.05, w = m3(dep, q, borne(1 - i * 0.07)); void t; sp(L, [w[0] + 0.1 * Math.sin(T * 20 + i), w[1] + 0.12 * Math.sin(i * 1.7), w[2] - 0.1 * i], [0.1, 0.1, 0.1], "#FFD86A", "lum", undefined, null, 1.2 - 0.1 * i); }
      abeille(L, q, 1.0, T < u2 - 0.22 ? -0.55 : -0.2, T < u2 - 0.22 ? 0.3 : 0.75, T); lucioles(L, [0, 3.2, -1.6], 3.2, T, 46, 1);
      for (const [t0, x] of [[u1, 0.16], [u2, -0.16]]) if (T >= t0 && T < t0 + 0.2) { const e = 0.8 + 5 * (T - t0); pq(L, [x, 1.95, 0.75], [e * 1.3, e * 1.3], texEclat(), { r: [0, 0, T * 3], alpha: true, opac: 1 - borne((T - t0 - 0.1) / 0.1), dessus: true }); }
      for (const t0 of [u1, u2]) eclats(L, T, t0, [0, 1.95, 0.6], { n: 22, v: 4.2, dir: [0, 0.4, 1], c: ["#FFD84A", "#FFF2C0", "#FF8A2E"], k: "lum", e: 0.08, sol: 0, g: 6 });
    }
    if (ou === "presse-calme") poussiere(L, T, { c: [0, 3, 0], s: [10, 4, 4] }, 26, "#FFF0DC", 0.7);
    if (ou === "nom" || ou === "nom-tour") { panneauNom(L, d, T, seg); poussiere(L, T, { c: [0, 3.6, 1.6], s: [12, 5, 3] }, 26, "#FFE8C0", 0.7); }
    void devant; void fen;
    return L;
  },
  lumiere,
};
