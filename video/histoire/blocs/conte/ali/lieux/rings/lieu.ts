/**
 * Lieu « rings » : Rome 1960, Miami 1964, Atlanta 1970, New York 1971. Qui joue : `jeu.ts` ; salles : `decor.ts` ; outils : `salle.ts`. PUR.
 */
import { devant, eclats, poussiere } from "../../../atelier/decors";
import { bx, cy, liste, pq, sp, type ListeO } from "../../../atelier/dessin";
import { ECLAIRAGES, type Eclairage } from "../../../atelier/Scene";
import type { LieuAtelier } from "../../../atelier/longue";
import type { Donnees } from "../../../atelier/temps";
import { PI, alea, borne, fen, k01, mel, tr, type V3 } from "../../../fleurs/poses";
import { ceinture } from "../kinshasa/gants";
import { cordes, impact, point, tabouret, type Appui } from "../../commun";
import { H, K, deb, tau, type Seg } from "./coupe";
import { AFFICHE, CLOCHE, O, PLACES, RINGS, SCENE, TABLEAU, decor } from "./decor";
import { S, coupsDe, jeu, qui } from "./jeu";
import { chapeaux, cloche, cone, eclairs, fumee, panneau, publicB, rayon, seau, bouteille, velo, cercle, type Cam3, type SpecPublic } from "./salle";
import { texAmpoules, texLumiere, texRound, texToise } from "./toile";

const ouDe = (d: Donnees, T: number): string => { const s = H.seg(d, T); return s === "ROM-09" ? "rome-podium" : s[0] === "R" ? "rome" : s[0] === "M" ? "miami" : s[0] === "A" ? "atlanta" : "newyork"; };
const PUBLIC: Record<string, Omit<SpecPublic, "energie">> = {
  rome: { teintes: ["#F2EDE0", "#E8DCC0", "#AFC8DC", "#E0AA90", "#CBD6B8", "#EACB78", "#86AAC8", "#D07C64"], chapeau: 0.16, chapeaux: ["#E8D8A8", "#D2BE88", "#F0EADA"], costume: 0.12 },
  miami: { teintes: ["#3A3E4A", "#4A4238", "#2E3A4E", "#5A5248", "#6A6458", "#2A2A30", "#54323A"], chapeau: 0.52, costume: 0.75, k: 0.78 },
  atlanta: { teintes: ["#D8632E", "#C8A02E", "#7A2E5A", "#2E6A5A", "#E8DCC0", "#A8323A", "#5A3A7A", "#3A5A9A", "#E89A4A"], chapeau: 0.24, chapeaux: ["#7A2E5A", "#2A2622", "#E8DCC0", "#A8323A", "#2E6A5A"], costume: 0.3, pres: 12, loin: 18 },
  newyork: { teintes: ["#3A4A8A", "#7A3A5A", "#8A8AA0", "#B8A888", "#2E3050", "#A8443A", "#4A6A7A", "#5A4A7A", "#C87A3A"], chapeau: 0.12, costume: 0.35, k: 0.85, pres: 12, loin: 17 },
};
PUBLIC["rome-podium"] = PUBLIC.rome;
/** Miami vu depuis le fond de la salle : l'allée centrale est libre devant la caméra. */
const DEGAGE = PLACES.miami.filter((q) => !(q.p[2] > 8 && Math.abs(q.p[0]) < 3.4));
/** Lumière de face, par plan : les visages restent lisibles, même à contre-jour ; faible quand un objet est tout près de l'objectif (cordes, cloche, têtes). */
const FACE: Partial<Record<Seg, number>> = {
  "MIA-01": 0.55, "MIA-05": 0.4, "MIA-06": 0.55, "MIA-07": 0.2, "MIA-08": 0.5, "MIA-11": 0.35, "MIA-13": 0.05, "MIA-14": 0.24, "MIA-09": 1.1, "MIA-10": 1.1, "MIA-15": 1.7, "MIA-18": 0.3,
  "ATL-01": 0.12, "ATL-02": 0.35, "ATL-03": 0.3, "NYC-01": 0.17, "NYC-04": 0.2, "NYC-08": 0.55, "NYC-09": 0.5, "NYC-10": 0.2, "NYC-11": 0.4,
};
/** Humeur du public, 0 (silence) à 1 (délire). */
function humeur(d: Donnees, T: number, s: Seg): number {
  const k = K(d);
  if (s === "ROM-08") return mel(0.3, 0.85, k01(T, k.trois, k.boxeur));
  if (s === "ROM-04" || s === "ROM-09") return 0.9;
  if (s[0] === "R") return 0.3;
  if (s === "MIA-13" || s === "MIA-14" || s === "MIA-15") return 0.03;
  if (s === "MIA-16" || s === "MIA-17" || s === "MIA-18") return mel(0.1, 1, k01(T, k.fini, k.fini + 0.25));
  if (s[0] === "M") return s === "MIA-11" || s === "MIA-10" ? 0.4 : 0.16;
  if (s[0] === "A") return s === "ATL-01" ? 0.4 : mel(0.4, 1, k01(T, k.rouvre, k.rouvre + 0.4));
  if (s === "NYC-06") return mel(0.4, 1, k01(T, k.gauche + 0.35, k.gauche + 0.9));
  return s === "NYC-11" ? 0.35 : s === "NYC-08" || s === "NYC-09" ? mel(0.4, 0.95, k01(T, k.victoire, k.aFrazier)) : s === "NYC-07" ? 1 : 0.55;
}
/** Dos appuyés dans les cordes, selon le plan. */
const appuisDe = (s: Seg, d: Donnees, T: number): Appui[] => {
  if (s !== "ROM-07") return [];
  let v = 0.3;
  for (const c of coupsDe(d, s)) if (T > c.t - 0.02) v += 0.2 * (c.force ?? 1) * Math.exp(-(T - c.t) / 0.14);
  return [{ cote: 3, u: 0, d: v }];
};
/** Pans du rideau d'Atlanta : `k` 0 fermé, 1 ouvert. */
function rideau(L: ListeO, T: number, k: number): void {
  const N = 13, bord = mel(0.0, 4.5, k);
  for (const s of [-1, 1]) for (let i = 0; i < N; i++) {
    const u = (i + 0.5) / N, x = s * mel(bord, 6.1, u), on = 0.03 * Math.sin(T * 1.6 + i * 0.9) + 0.12 * k * (1 - k) * 4 * Math.sin(T * 9 + i);
    bx(L, [x + on, SCENE.y + 3.35, SCENE.rideau + (i % 2 ? 0.1 : -0.06)], [(6.1 - bord) / N + 0.1, 6.7, 0.24], i % 2 ? "#B01E2A" : "#8C1420", "tissu", [0, 0, 0.02 * s * k], null, undefined, false);
    bx(L, [x + on, SCENE.y + 0.16, SCENE.rideau + (i % 2 ? 0.12 : -0.04)], [(6.1 - bord) / N + 0.1, 0.24, 0.26], "#D8A83A", "tissu", undefined, null, undefined, false);
  }
}
/** Tableau des victoires (Rome) : trois lampes, puis le numéro du round. */
function tableauRome(L: ListeO, d: Donnees, T: number, s: Seg): void {
  const p: V3 = s === "ROM-04" ? [3.5, 0, -8.0] : [0, 0, 0], k = K(d);
  if (s !== "ROM-04") return;
  panneau(L, p, -0.12, [4.2, 2.0], texAmpoules([["VICTOIRES", "#FFE9A8", 1], [" ", "#000000", 1.1]], 0.476, "#18345C"), 6.0, { lum: 1, cadre: "#F2EEE2" });
  k.gagne.forEach((t0, i) => { const on = T > t0, e = 0.56 * (1 + (on ? 0.5 * Math.exp(-(T - t0) / 0.1) : 0)); sp(L, [p[0] - 1.15 + i * 1.15, 5.52, p[2] + 0.16 + 0.14 * (1 - i)], [e, e, 0.3], on ? "#FFD24A" : "#2A4A78", on ? "lum" : "lisse", undefined, null, 2.2); });
}

export const LIEU: LieuAtelier = {
  id: "rings",
  ou: ouDe,
  acteurs: (d, T) => jeu(d, T).acts,
  fixe: (ou) => decor(ou),
  mobile: (d, T, ou) => {
    const L = liste(), s = H.seg(d, T);
    if (ou !== "rome-podium") cordes(L, O, T, RINGS[ou], appuisDe(s, d, T));
    if (s === "MIA-12" || s === "MIA-13" || s === "MIA-14" || s === "MIA-15") tabouret(L, [-2.95, S, -2.95], 0.5);
    return L;
  },
  effets: (d, T, cam, ou) => {
    const L = liste(), s = H.seg(d, T), k = K(d), j = jeu(d, T), lent = s === "NYC-05" || s === "NYC-06" ? tau(d, T) : T, a = deb(d, s), C = cam as Cam3;
    publicB(L, lent, s === "MIA-01" || s === "MIA-18" ? DEGAGE : PLACES[ou], C, { ...PUBLIC[ou], ...(s === "MIA-16" || s === "MIA-17" || s === "MIA-18" ? { k: 1.15 } : s === "MIA-01" ? { k: 1.25 } : {}), energie: humeur(d, T, s), garde: s === "MIA-01" ? 1.5 : s === "MIA-18" || s === "NYC-08" ? 2.6 : 2.3 });
    // sueur au contact des coups
    for (const c of j.coups) if (!c.rate && c.vers !== "x" && c.vers !== "vide") { const v = qui(j, c.vers), e = qui(j, c.de); if (v.id === c.vers) impact(L, j.u, c.t, c.genre === "corps" ? point(v, "torse") : point(v, "tete"), Math.atan2(v.p[0] - e.p[0], v.p[2] - e.p[2]), c.genre === "corps" ? 0.4 : 0.6 + 0.7 * (c.force ?? 0.7)); }
    if (ou === "rome" || ou === "rome-podium") {
      if (s === "ROM-01" || s === "ROM-04" || s === "ROM-09") for (let i = 0; i < 5; i++) { const az = PI - 0.9 + i * 0.44; rayon(L, cercle(16.4, az, 10.2), cercle(9.2, az + 0.05, 1.6), 2.1, C.pos, 0.18); }
      poussiere(L, T, { c: [0, 4, 0], s: [9, 6, 8] }, 46, "#FFF6DC", 1.0);
      tableauRome(L, d, T, s);
      if (s === "ROM-02") {
        // la toise : 1,90 m, le repère descend sur sa tête
        const h = 2.9 / 1.9, x = 1.02, up = k01(T, a - 0.1, a + 0.4), M = tr(null, [x, S, 0.02], [0, 0.1, 0]), yt = mel(2.0, 1.89, k01(T, a + 0.35, a + 0.75)) * h;
        bx(L, [0, h, -0.05], [0.5, h * 2.06, 0.08], "#8A5A34", "bois", undefined, M, undefined, false); pq(L, [0, h * 1.5, 0.0], [0.4, h], texToise(), { M, rug: 0.7 }); bx(L, [0, h * 0.5, -0.0], [0.4, h, 0.02], "#F2E4C0", "bois", undefined, M, undefined, false);
        bx(L, [-0.62, yt, 0.06], [1.5, 0.08, 0.3], "#C8323A", "lisse", undefined, M, undefined, false);
        if (up > 0.05) pq(L, [0.86, yt + 0.02, 0.12], [1.2 * up, 0.5 * up], texAmpoules([["1,90 m", "#FFE9A8", 1]], 0.417, "#18345C"), { M, brut: 1 });
      }
      if (s === "ROM-08") { const q = loinDerriere(C, 8.4, -0.62); panneau(L, q, Math.atan2(C.pos[0] - q[0], C.pos[2] - q[2]), [2.0, 2.2], texRound("3", "#F6F2E6", "#C8323A"), 3.75, { lum: 0.95, cadre: "#18345C" }); }
      if (s === "ROM-09") {
        const CO = ["#F2C040", "#E8604A", "#4E9AC8", "#FFFFFF", "#5AA88A"];
        for (const q of [-1, 1]) for (let i = 0; i < 2; i++) eclats(L, T, k.or - 0.12 + i * 0.3, [q * 3.9, 0.5, 0.9 - i * 0.8], { n: 90, v: 8.2, dir: [-q * 0.34, 1.15, 0.05], c: CO, k: "papier", e: 0.17, sol: 0.22, g: 200 * i + (q > 0 ? 97 : 0), temps: 0.8 });
      }
    }
    if (ou === "miami") {
      const joie = s === "MIA-16" || s === "MIA-17" || s === "MIA-18", grave = s === "MIA-13" || s === "MIA-14" || s === "MIA-15";
      // le cône n'existe que dans le plan large, caméra loin dehors : ailleurs il voilerait les visages
      if (s === "MIA-01") cone(L, [0, 9.15, 0], 0.7, 13.5, C.pos, 0.2);
      const net = Math.hypot(C.look[0] - C.pos[0], C.look[2] - C.pos[2]) + 1.6; // aucune fumée devant le sujet
      fumee(L, T, C.pos, [0, 5.4, 0], [22, 5.5, 20], s === "MIA-11" || joie ? 0 : 13, grave ? 0.08 : 0.18, 5.5, net); fumee(L, T + 40, C.pos, [0, 2.6, 0], [26, 2.4, 24], s === "MIA-11" || joie ? 0 : 8, 0.08, 5, net);
      // braises de cigarettes dans le noir
      PLACES.miami.forEach((q, i) => { if (i % 13 === 0) { const b = 0.5 + 0.5 * Math.sin(T * 1.3 + i); if (Math.hypot(q.p[0] - C.pos[0], q.p[2] - C.pos[2]) > 3) sp(L, [q.p[0] + Math.sin(q.ry) * 0.42 + 0.1, q.p[1] + 1.14, q.p[2] + Math.cos(q.ry) * 0.42], [0.06, 0.06, 0.06], "#FF7A2E", "lum", undefined, null, 0.7 + 1.5 * b); } });
      cloche(L, CLOCHE, T, [k.cloche1, k.cloche7], PI / 2);
      if (grave) { const q14 = s === "MIA-14"; seau(L, q14 ? [-1.5, S, -3.3] : [-2.25, S, -3.72], T); bouteille(L, q14 ? [-1.12, S, -3.45] : [-1.86, S, -3.62]); if (s === "MIA-14") for (let i = 0; i < 3; i++) { const u = (T * 0.9 + i * 0.37) % 1; sp(L, [-2.42 + 0.1 * i, S + 0.75 - 0.75 * u * u, -2.5 + 0.08 * i], [0.045, 0.06, 0.045], "#CFE8F8", "lisse"); } }
      if (s === "MIA-11") k.rounds.forEach((r, i) => { const fin = i < 2 ? k.rounds[i + 1] : 1e9; if (T >= r - 0.06 && T < fin - 0.06) { const u = T - r + 0.06, e = 3.5 * (1 + 0.5 * Math.exp(-u / 0.07)); pq(L, [0, S + 0.02, 0], [e, e], texLumiere(String(i + 1)), { r: [-PI / 2, 0, 0], alpha: true, brut: 1.15 }); } });
      if (s === "MIA-12") { const q = loinDerriere(C, 6.3, 0.5); panneau(L, q, Math.atan2(C.pos[0] - q[0], C.pos[2] - q[2]), [1.6, 1.76], texRound("7"), 3.95, { lum: 1.05, cadre: "#8E1E22" }); }
      if (joie) {
        eclairs(L, T, PLACES.miami, 16, 0.24); chapeaux(L, T, k.fini + 0.05, [2, 2.2, 0], [16, 1, 17], 34, 7.5); chapeaux(L, T, k.fini + 1.6, [0, 2.2, -8], [18, 1, 8], 22, 7);
        if (s !== "MIA-16") { const v = qui(j, "ali"), g = point(v, "gantG"), q = point(v, "gantD"); ceinture(L, tr(null, [(g[0] + q[0]) / 2 + Math.sin(v.ry) * 0.12, (g[1] + q[1]) / 2 + 0.36, (g[2] + q[2]) / 2 + Math.cos(v.ry) * 0.12], [0, v.ry, 0.04 * Math.sin(T * 5)]), 1.1); }
        if (s === "MIA-18") velo(L, tr(null, [1.62, 0, 8.45], [0.04, PI + 0.05, 0]));
      }
    }
    if (ou === "atlanta") {
      const o = k01(T, k.rouvre - 0.22, k.rouvre + 0.62);
      rideau(L, T, s === "ATL-01" ? 0 : o);
      // (la poursuite qui balaie le rideau fermé est une vraie lampe : voir `lumiere`)
      if (s !== "ATL-01") {
        for (let i = 0; i < 5; i++) { const x = -3.6 + i * 1.8; cy(L, [x, 7.2, -13.6], [0.95, 0.3, 0.95], "#20222A", "sans", [PI / 2, 0, 0], null, undefined, false); cy(L, [x, 7.2, -13.42], [0.8, 0.05, 0.8], "#FFF0D0", "lum", [PI / 2, 0, 0], null, 3.4 * o, false); rayon(L, [x, 7.2, -13.3], [x * 1.25, 1.2, -9.4], 1.7, C.pos, 0.4 * o); }
        fumee(L, T, C.pos, [0, 2.4, -9.6], [9, 2.2, 3], 8, 0.4 * o, 2.6);
      }
      if (s === "ATL-04") { eclairs(L, T, PLACES.atlanta, 12, 0.18); eclats(L, T, k.gagneA, [0.3, S + 5.5, 0.2], { n: 90, v: 5.2, dir: [0, 0.25, 0], c: ["#F2C040", "#C8323A", "#F6F2E6", "#3A7A5A"], k: "papier", e: 0.16, sol: S, temps: 0.7 }); }
      poussiere(L, T, { c: [0, 5, 0], s: [14, 6, 12] }, 40, "#FFDCA0", 0.9);
    }
    if (ou === "newyork") {
      eclairs(L, lent, PLACES.newyork, s === "NYC-06" || s === "NYC-09" ? 26 : 15, 0.26);
      const { y, l, h } = TABLEAU;
      const face = s === "NYC-10" ? texAmpoules([["VICTOIRES  31", "#FFE27A", 1], [T > k.voila ? "DÉFAITE  1" : "DÉFAITE  0", T > k.voila ? "#FF6A4A" : "#B8C4E8", 1]], h / l, "#0C1030") : s === "NYC-01" || s === "NYC-02" ? texAmpoules([["NEW YORK", "#B8D0FF", 0.8], ["8 MARS 1971", "#FFE27A", 1]], h / l, "#0C1030") : texAmpoules([["ROUND", "#B8D0FF", 0.7], ["15", "#FFE27A", 1.3]], h / l, "#0C1030");
      for (let i = 0; i < 4; i++) { const r = (i * PI) / 2, pop = s === "NYC-10" && i === 0 ? 1 + 0.05 * (T > k.voila ? Math.exp(-(T - k.voila) / 0.1) : 0) : 1; pq(L, [Math.sin(r) * (l / 2 + 0.02), y, Math.cos(r) * (l / 2 + 0.02)], [(l - 0.1) * pop, h * pop], face, { r: [0, r, 0], brut: 1.25 }); }
      if (s === "NYC-01") for (let i = 0; i < 6; i++) { const az = i * (PI / 3) + 0.3; rayon(L, cercle(5.2, az, 12.0), cercle(1.4, az, 1.2), 2.2, C.pos, 0.1); }
      if (s === "NYC-04") { const [t0, t1] = k.quinze, i = Math.max(0, Math.min(3, Math.floor(3.999 * borne((T - t0) / (t1 - 0.2 - t0))))), u = (borne((T - t0) / (t1 - 0.2 - t0)) * 4) % 1, e = i < 3 || u < 1 ? 1 + 0.06 * Math.exp(-u / 0.12) : 1; panneau(L, [-1.17, 0, 5.2], 0.1, [0.96 * e, 1.05 * e], texRound(String([1, 5, 10, 15][i])), S + 2.52, { lum: 0.86, cadre: "#C8A04A" }); }
    }
    return L;
  },
  lumiere: (d, T, ou): Eclairage => {
    const s = H.seg(d, T), k = K(d);
    if (ou === "rome" || ou === "rome-podium") return { ...ECLAIRAGES.jour, envI: 0.42, hemi: ["#E2EEFA", "#CDBB98", 0.85], soleil: { dir: [0.5, 0.85, 0.5], c: "#FFF0D6", i: 1.9, ombre: 0.62, zone: 13 }, appoint: ["#FFF4E6", 0.13] };
    if (ou === "miami") {
      const grave = s === "MIA-13" || s === "MIA-14" || s === "MIA-15", coin = grave || s === "MIA-12", joie = s === "MIA-16" || s === "MIA-17" || s === "MIA-18" ? 1 : 0;
      return {
        ciel: { ...ECLAIRAGES.nuit.ciel, zen: "#04060A", mil: "#070A12", hor: "#0B101A", nuages: 0, nuit: 0, halo: 0 }, envI: 0.35, hemi: grave ? ["#7A96C4", "#2A2A3A", 0.62] : ["#8A94AC", "#4A3A2C", (s === "MIA-01" ? 1.15 : 0.66) + 0.55 * joie],
        soleil: { dir: [0.16, 1, 0.24], c: grave ? "#E4EEFF" : "#FFE8C2", i: grave ? 1.35 : 1.7 + 0.3 * joie, ombre: 0.8, zone: 10 }, appoint: [grave ? "#DCE6FF" : "#FFE6CC", FACE[s] ?? 0.85],
        lampes: [{ p: [0, 8.4, 0], c: grave ? "#DCE8FF" : "#FFE6BC", i: grave ? 46 : 74, dd: 17 }, { p: [AFFICHE[0] - 0.95, 4.5, AFFICHE[2] + 0.95], c: "#FFD9A0", i: 9, dd: 7 }, { p: joie ? [8, 5.5, -8] : [-9, 4, 9], c: joie ? "#6A9AE8" : "#3A6AB0", i: 26 + 120 * joie, dd: 20 }, { p: [10, 5.5, 5], c: joie ? "#FFB070" : "#B0563A", i: 20 + 130 * joie, dd: 20 }, coin ? (s === "MIA-14" ? { p: [-1.5, S + 3.0, -3.1], c: "#F4F2FA", i: 26, dd: 7 } : s === "MIA-15" ? { p: [-1.35, S + 1.95, -1.4], c: "#FFEBD8", i: 25, dd: 6 } : { p: [-1.35, S + 2.5, -1.75], c: grave ? "#E6EEFF" : "#FFF0DC", i: 13, dd: 6 }) : { p: [0, 7, -9], c: "#FFD8A0", i: 70 * joie, dd: 16 }],
      };
    }
    if (ou === "atlanta") {
      const o = s === "ATL-01" ? 0 : k01(T, k.rouvre - 0.2, k.rouvre + 0.6);
      return {
        ciel: { ...ECLAIRAGES.interieurNuit.ciel, zen: "#1A0E10", mil: "#241416", hor: "#301A18", nuages: 0, nuit: 0 }, envI: 0.4, hemi: ["#FFD2A0", "#7A3A2A", 0.62], soleil: { dir: [0.25, 1, 0.45], c: "#FFDDA8", i: 1.45, ombre: 0.7, zone: 11 }, appoint: ["#FFE8D0", FACE[s] ?? 0.45],
        lampes: [{ p: [0, 8.8, 1.6], c: "#FFD49A", i: 62, dd: 18 }, { p: [0, 7.4, -3.4], c: "#FFDCA8", i: 26, dd: 11 }, { p: [0, 6.6, -12.8], c: "#FFE8C0", i: 90 * o, dd: 12 }, { p: [-7.6, 5.4, 0], c: "#FFB060", i: 22, dd: 9 }, { p: [7.6, 5.4, 0], c: "#FFB060", i: 22, dd: 9 }, { p: [2.4 * Math.sin((T - deb(d, "ATL-01")) * 1.3 - 0.8), 4.6, -6.5], c: "#FFE6C0", i: s === "ATL-01" ? 16 : 0, dd: 6 }],
      };
    }
    const doux = s === "NYC-11" ? 1 : 0;
    return {
      ciel: { ...ECLAIRAGES.nuit.ciel, zen: "#090A1C", mil: "#10122C", hor: "#171A3A", nuages: 0, nuit: 0, halo: 0 }, envI: 0.5, hemi: ["#8E9CE4", "#3A3358", 0.62], soleil: { dir: [0.2, 1, 0.3], c: doux ? "#FFE4C0" : "#FFF4E2", i: 1.75, ombre: 0.72, zone: 13 }, appoint: ["#FFEEDC", FACE[s] ?? 0.75],
      lampes: [s === "NYC-04" ? { p: [0.7, S + 3.3, 4.3], c: "#FFEEDC", i: 17, dd: 9 } : { p: [-4.5, 8, 3.2], c: "#DCE6FF", i: 48, dd: 17 }, { p: [4.5, 8, -3.2], c: "#FFE8C8", i: 48, dd: 17 }, { p: [0, 7, 15], c: "#5A6AE0", i: 90, dd: 22 }, { p: [0, 7, -15], c: "#7A4AC0", i: 90, dd: 22 }, { p: [15, 8, 0], c: "#5A6AE0", i: 80, dd: 22 }, { p: [-15, 8, 0], c: "#C05A7A", i: 80, dd: 22 }],
    };
  },
};
/** Point au sol, dans le public, vu par la caméra à la fraction `u` de l'écran (−1 à 1), à `r` du centre au-delà du ring. */
function loinDerriere(C: Cam3, r: number, u: number): V3 {
  const f = Math.atan2(C.look[0] - C.pos[0], C.look[2] - C.pos[2]) - Math.atan(u * Math.tan((C.fov * PI) / 360) * (16 / 9)), dx = Math.sin(f), dz = Math.cos(f), b = C.pos[0] * dx + C.pos[2] * dz, c = C.pos[0] ** 2 + C.pos[2] ** 2 - r * r, t = -b + Math.sqrt(Math.max(0, b * b - c));
  return [C.pos[0] + dx * t, 0, C.pos[2] + dz * t];
}
export { fen, qui };
