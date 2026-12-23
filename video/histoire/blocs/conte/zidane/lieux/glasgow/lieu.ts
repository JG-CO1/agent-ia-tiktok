/** Lieu « glasgow » : ouverture (la volée, 11,2 → 15,1 s) et chapitre 5 (deux finales perdues, Madrid, Glasgow le 15 mai 2002, la cloche, LA volée, Casillas, la coupe, 2020, 2003). PUR. */
import { liste, pq, sp, bx, type ListeO } from "../../../atelier/dessin";
import { ECLAIRAGES, type Eclairage } from "../../../atelier/Scene";
import type { LieuAtelier } from "../../../atelier/longue";
import type { Donnees } from "../../../atelier/temps";
import { nuance, poussiere, vapeur } from "../../../atelier/decors";
import { texHaloChaud } from "../../../atelier/toile";
import { ballonOr, coupe, eponge, seau } from "../../commun";
import { texScore } from "../../toile";
import { haloPied } from "../stade98/stade";
import { AN97, BALLE_OR, CAFE, CORPS_OR, MEUBLE, NICHE, SCENE, fixe, magazine, vitrine } from "./decor";
import { CONTRAT, FLAQUE, MAG, MAINS, PELOUSES, PHOTOS, PILE, POD, SEAU, OR3, TROIS_X, TROIS_Z, arrets, balleG, billet, cadran, chezLui, coupeMains, enVolee, gensG, gensScene, liasses, mag, micros, montre, ouG, plouf, signe, tBris, tCloche, uVol, vitre } from "./jeu";
import { K, PI, alea, averse, balle, borne, confettis, couronne, dist3, fen, gerbe, halo, k01, mel, pt, q5, ricochets, tr, type V3, type Vue } from "./outils";
import { ballonFilet, butG, ecran, lune, nuages, publicG, rampes, vague, type Choc, type SpecPublic } from "./stade";
import { texBillet, texBuee, texContrat, texCouv, texGrand, texPlaque } from "./toile";
import { CONTACT, LUCARNE, U_NET } from "./volee";

// ------------------------------------------------------------------ Lumière
const PLUIE: Eclairage = { ciel: { ...ECLAIRAGES.nuit.ciel, zen: "#0A1236", mil: "#1E2E6E", hor: "#4E62A8", nuit: 0.55, nuages: 0.5, halo: 0.2 }, envI: 0.38, hemi: ["#9CB2F2", "#4E6E5A", 0.8], soleil: { dir: [0.35, 0.85, 0.6], c: "#F2F4FF", i: 2.25, ombre: 0.6 }, appoint: ["#FFF0E2", 0.16] };
const avec = (e: Eclairage, dir: V3, o: Partial<Eclairage> & { i?: number } = {}): Eclairage => { const { i, ...r } = o; return { ...e, soleil: { ...e.soleil, dir, i: i ?? e.soleil.i }, ...r }; };
const NOIR = ECLAIRAGES.interieurNuit;
function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const { c } = K(d);
  if (ou === "vitrine") {
    const z = vitre(d, T).z, face = T < c(9) || T >= c(18) ? -1 : 1, zz = T >= c(23) ? -16.4 : z;
    return { ...NOIR, envI: 0.26, hemi: ["#8A86D0", "#5A3230", 0.6], soleil: { dir: [0.35, 0.75, 0.75 * face], c: "#FFE2B8", i: 1.35, ombre: 0.6 }, appoint: ["#FFE6CC", 0.17], lampes: [{ p: [0, 2.9, zz], c: "#FFE8C0", i: 7, dd: 9 }, { p: [0, 3.6, AN97 + 1], c: "#FFC060", i: 12, dd: 11 }, { p: [0, 5.4, z + 4], c: "#FFD8A0", i: 16, dd: 13 }, { p: [-3.4, 4.4, zz + (face < 0 ? 3.4 : -2)], c: "#FFC880", i: 10, dd: 9 }, { p: [3.4, 4.4, zz + (face < 0 ? 3.4 : -2)], c: "#8AA0FF", i: 9, dd: 9 }] };
  }
  if (ou === "bureau") return { ...ECLAIRAGES.interieur, soleil: { dir: [-0.5, 0.75, 0.6], c: "#FFF0D8", i: 1.9, ombre: 0.6 }, appoint: ["#FFF4E8", 0.2], lampes: [{ p: [-1.6, 3.4, -2.6], c: "#DCEEFF", i: 14, dd: 10 }] };
  if (ou === "madrid") return avec(ECLAIRAGES.jour, T < c(36) ? [0.5, 0.8, -0.55] : T < c(51) ? [-0.35, 0.85, 0.75] : [0.45, 0.8, 0.7], { i: 2.5, appoint: ["#FFF4E6", 0.2] });
  if (ou === "tresor") return { ...NOIR, envI: 0.3, hemi: ["#B0A8D8", "#6A4430", 0.7], soleil: { dir: T < c(71) ? [0.35, 0.7, 0.8] : [-0.3, 0.7, -0.75], c: "#FFE6C0", i: T < c(71) ? 1.5 : 1.35, ombre: 0.55 }, appoint: ["#FFE8D0", 0.18], lampes: [{ p: [0, 3.2, T < c(71) ? 0.4 : -0.6], c: "#FFE0A0", i: T < c(71) ? 10 : 5, dd: 7 }, { p: [-3.9, 3.1, 0.5], c: "#FFD890", i: 7, dd: 6 }, { p: [3.9, 3.1, 0.5], c: "#FFD890", i: 7, dd: 6 }, { p: [-2.4, 4.6, 6.4], c: "#A8B8FF", i: 14, dd: 10 }] };
  if (ou === "oeil") return { ...PLUIE, envI: 0.55, hemi: ["#C8D4FF", "#8A7A80", 1.0], soleil: { dir: [-0.35, 0.8, 0.9], c: "#FFF6EA", i: 1.7, ombre: 0.45 }, appoint: ["#FFF2E6", 0.14] };
  if (ou === "cafe") return { ...ECLAIRAGES.interieur, soleil: { dir: T < c(208) ? [-0.55, 0.85, -0.35] : [-0.5, 0.7, -0.7], c: "#FFEBCB", i: T < c(208) ? 1.7 : 1.6, ombre: 0.6 }, appoint: ["#FFF2E4", 0.17], lampes: [{ p: [2.4, 4.6, 5.2], c: "#FFC878", i: 12, dd: 10 }, { p: [-3.4, 4.2, -2.6], c: "#FFD090", i: 8, dd: 8 }] };
  if (ou === "statue") return { ...NOIR, envI: 0.62, hemi: ["#A8A4E8", "#8A5A3A", 0.75], soleil: { dir: [0.45, 0.85, 0.65], c: "#FFF0CC", i: 2.3, ombre: 0.7 }, appoint: ["#FFF0D8", 0.16], lampes: [{ p: [-3.4, 4.6, 2.6], c: "#FFE0A0", i: 26, dd: 12 }, { p: [3.6, 1.2, 3.0], c: "#FFC878", i: 12, dd: 9 }, { p: [0, 5.2, -3.4], c: "#A8C0FF", i: 26, dd: 12 }] };
  if (ou === "scene") return { ...NOIR, envI: 0.34, hemi: ["#A8C0F0", "#3A4A6A", 0.75], soleil: { dir: [0.35, 0.8, 0.8], c: "#FFF2DC", i: 1.85, ombre: 0.6 }, appoint: ["#FFEBD8", 0.18], lampes: [{ p: [-3, 5.4, -4.4], c: "#7AC0FF", i: 26, dd: 13 }, { p: [3, 5.4, -4.4], c: "#FFD890", i: 24, dd: 13 }] };
  if (ou === "etagere") return { ...ECLAIRAGES.interieur, hemi: ["#FFE8D0", "#9A6A4A", 0.75], soleil: { dir: [-0.5, 0.7, 0.75], c: "#FFD8A0", i: 1.95, ombre: 0.65 }, appoint: ["#FFF0E0", 0.19], lampes: [{ p: [-3.4, 3.6, -1.2], c: "#FFA860", i: 12, dd: 9 }, { p: [2.8, 4.4, 1.4], c: "#FFE0B0", i: 9, dd: 9 }] };
  // Glasgow, la nuit, la pluie : la lumière vient du côté que l'on regarde
  if (T < 100) return avec(PLUIE, T < K(d).o(43) ? [0.55, 0.8, 0.7] : T < K(d).o(46) ? [0.3, 1, 0.35] : [0.8, 0.75, 0.35], { i: 2.35 });
  if (ou === "ville") return T < c(83) ? avec(PLUIE, [-0.3, 0.8, -0.5], { hemi: ["#8AA2EE", "#4A5A6A", 0.95] }) : avec(PLUIE, [0.2, 0.5, T < c(122) ? 0.7 : 0.9], { hemi: ["#93A8F2", "#3A4668", 0.85], soleil: { dir: [-0.25, 0.5, 0.8], c: "#E8EEFF", i: 1.9, ombre: 0.5 } });
  if (T >= c(94) && T < c(104)) return avec(PLUIE, [0.4, 0.85, -0.6]);
  if (T >= c(104) && T < c(114)) return avec(PLUIE, T < c(109) ? [0.85, 0.75, 0.25] : [-0.2, 0.7, 0.8]);
  if (T >= c(130) && T < c(133)) return avec(PLUIE, [0.25, 1, 0.35], { i: 1.9, appoint: ["#FFF0E4", 0.13], lampes: [{ p: [-1.6, 3.2, 25.6], c: "#8AB0FF", i: 5, dd: 6 }] });
  if (T >= c(139) && T < c(143)) return avec(PLUIE, [0.7, 0.75, 0.6]);
  if (T >= c(143) && T < c(145)) return avec(PLUIE, [-0.45, 0.8, -0.65], { lampes: [{ p: [1.4, 1.2, 28.6], c: "#A8C8FF", i: 9, dd: 6 }, { p: [-2.4, 3.4, 27.6], c: "#FFE0B0", i: 9, dd: 7 }] });
  if (T >= c(146) && T < c(150)) return avec(PLUIE, [-0.35, 0.8, -0.6]);
  if (T >= c(150) && T < c(151)) return avec(PLUIE, [-0.6, 0.8, -0.65]); if (T >= c(152) && T < c(153)) return avec(PLUIE, [-0.65, 0.8, 0.55]);
  if (T >= c(156) && T < c(162)) return avec(PLUIE, [-0.4, 0.85, 0.45]); if (T >= c(162) && T < c(169)) return avec(PLUIE, T < c(164) ? [-0.55, 0.8, -0.55] : T < c(166) ? [0.3, 0.85, -0.5] : [0.4, 0.75, -0.75]);
  if (T >= c(172) && T < c(190)) return avec(PLUIE, [0.45, 0.8, 0.7], { i: 2.0, lampes: T < c(179) ? [{ p: [0, 3.0, POD[2]], c: "#FFE8C0", i: 5, dd: 6 }] : [{ p: [-2.4, 3.6, -7], c: "#8AB0FF", i: 16, dd: 9 }, { p: [2.6, 3.4, -6.6], c: "#FFE0B0", i: 12, dd: 8 }] });
  return avec(PLUIE, [0.35, 0.85, 0.65]);
}

// ------------------------------------------------------------------ Ferveur, écrans
function ferveur(d: Donnees, T: number): Pick<SpecPublic, "energie" | "leve"> {
  const { c, w, w0 } = K(d);
  if (T < 100) return { energie: T < w0(48) ? 0.12 : vague(T, w0(48) + 0.1, 0, 40, 0.12, 0.9, 0.8), leve: T < w0(48) ? 0.6 : 0 };
  if (T < c(104)) return { energie: 0.55 }; if (T < c(109)) return { energie: 0.7 }; const L = k01(T, tCloche(d) + 0.2, c(114) + 0.4);
  if (T < c(148)) return { energie: mel(0.6, 0.06, L), leve: L };
  if (T < c(156)) { const v = vague(T, w(148) + 0.1, 3, 48, 0.06, 1.2, 1.1, 60); return { energie: (x, z) => (z * 0.8 + x * 0.5 > 4 ? v(x, z) : T > w(148) + 0.4 ? 0.0 : 0.05), leve: 0 }; }
  if (T < c(162)) return { energie: (x, z) => (z * 0.8 + x * 0.5 > 4 ? 0.2 : 1.1) }; if (T < c(169)) return { energie: 0.7 };
  return { energie: (x, z) => (z * 0.8 + x * 0.5 > 4 ? 1.15 : 0.1) };
}
const score = (a: number, b: number) => texScore("REAL MADRID", a, "LEVERKUSEN", b, "");
function ecranDe(d: Donnees, T: number) { const { c, w } = K(d); if (T < 100) return score(1, 1); if (T < c(83)) return texGrand("GLASGOW", "15 MAI 2002"); if (T < c(88)) return texGrand("LA FINALE", "15 MAI 2002"); if (T < c(92)) return texGrand("REAL MADRID", "LEVERKUSEN"); if (T < w(148) + 0.55) return score(1, 1); return score(2, 1); }

// ------------------------------------------------------------------ Filet
function filet(d: Donnees, T: number): { t: number; choc?: Choc } { return enVolee(d, T) && (T < 100 || T > K(d).c(135)) ? { t: uVol(d, T), choc: LUCARNE } : T >= K(d).c(150) && T < K(d).c(156) ? { t: 1.02 + T - K(d).c(150), choc: LUCARNE } : { t: T }; }
const ricoB = (T: number): V3 => ballonFilet(1.02 + T, LUCARNE).p;

// ------------------------------------------------------------------ Effets
function effets(d: Donnees, T: number, cam: Vue, ou: string): ListeO {
  const L = liste(), { c, o, w, w0 } = K(d), z = PELOUSES.has(ou) ? gensG(d, T).find((a) => a.id === "zidane") : undefined;
  if (ou === "vitrine") {
    poussiere(L, T, { c: [0, 2.6, cam.pos[2] + (cam.look[2] > cam.pos[2] ? 4 : -4)], s: [6, 4, 8] }, 60, "#FFE0A0", 0.9);
    const v = vitre(d, T).z; if (T < c(23)) { halo(L, [0, 2.0, v - 0.05], cam, 3.0, T < c(9) || T >= c(18) ? 0.05 : 0.22, texHaloChaud(), 0.7); if (T >= c(9) && T < c(13)) { const k = (T - c(9)) / (c(13) - c(9)); halo(L, [-0.5 + 0.95 * k, 2.3 - 0.3 * k, v + 0.42], cam, 0.9, 0.9 * Math.sin(PI * borne(k * 1.4))); } }
    if (T < c(9)) for (const [x, y, t0] of [[0.42, 2.02, c(0)], [0.42, 2.02, w(6)]] as const) if (T > t0) L.p.push({ m: tr(null, [x, y, v + 0.99], [0, PI, 0], [0.7, 0.7, 1]), tex: texBuee(), alpha: true, opac: q5(0.5 * Math.exp(-(T - t0) / 0.9)), brut: 0.8 });
    // la poussière que soulève la vitrine en partant
    const t0 = T < c(18) ? w(15) - 0.1 : w(20) - 0.12; if (T > t0 && T >= c(13) && T < c(23)) for (let i = 0; i < 34; i++) { const u = T - t0 - 0.02 * i; if (u < 0 || u > 0.9) continue; const Z = vitre(d, t0 + 0.02 * i).z; sp(L, [(alea(i * 3) - 0.5) * 2.4, 0.1 + 0.8 * u * alea(i), Z + 0.9 + 1.2 * u], [0.09 * (1 + u), 0.07, 0.09], "#C8A888", "sans"); }
  } else if (ou === "tresor") {
    poussiere(L, T, { c: [0, 2.6, 1.6], s: [9, 3.4, 2.6] }, 60, "#FFE8B8", 1.0); const h = w(76) + 0.03; halo(L, [0, NICHE.y + 1.1, -0.5], cam, 2.6, T < c(71) ? 0.35 : 0.0, texHaloChaud());
    if (T > h) for (let i = 0; i < 40; i++) { const u = T - h, a = (i / 40) * 2 * PI, v = 0.5 + 0.7 * alea(i * 3), r = 0.18 + v * (1 - Math.exp(-3 * u)) * 0.5; sp(L, [0.6 + Math.cos(a) * r, NICHE.y + 0.05 + 0.22 * u * alea(i * 5), 0.06 + Math.sin(a) * r * 0.8], [0.024, 0.024, 0.024], "#FFE8B0", "lum", undefined, null, 1.3 * Math.exp(-u / 0.6)); }
  } else if (ou === "oeil") pupille(L, d, T, cam);
  else if (ou === "cafe") { vapeur(L, [1.28, CAFE + 0.5, -0.98], T, cam.pos, { n: 6, h: 1.1, r: 0.5, force: 0.35 }); poussiere(L, T, { c: [0, 2.4, 0.5], s: [6, 2.6, 5] }, 50, "#FFE8C0", 1.0); }
  else if (ou === "statue") {
    poussiere(L, T, { c: [0, 3.2, 0], s: [8, 5, 8] }, 90, "#FFE0A0", 1.2); const b = BALLE_OR.b, k = ((T * 0.7) % 1), e = T - c(214);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, u = (T * 0.9 + alea(i)) % 1; halo(L, [CORPS_OR.p[0] + Math.sin(a) * 0.8, 2.2 + 2.0 * alea(i * 3), CORPS_OR.p[2] + Math.cos(a) * 0.5], cam, 0.55, 0.8 * Math.sin(PI * u) ** 3); }
    halo(L, [b[0], b[1], b[2]], cam, 1.5 + 0.2 * Math.sin(T * 4), 0.35, texHaloChaud()); if (e < 0.5) halo(L, [0, 3, 1.4], cam, 9, 0.8 * (1 - e / 0.5), texHaloChaud()); void k;
    if (T >= c(216)) haloPied(L, CORPS_OR.sq, cam, k01(T, w(217) - 0.1, w(217) + 0.25));
  } else if (ou === "scene") { photosG(L, T, cam, [[-5, 1.6, 4.5], [-2.6, 1.7, 5.4], [0.8, 1.6, 5.0], [3.4, 1.7, 4.6], [6, 1.6, 5.4], [-7.4, 1.6, 6]], 2.6); const t0 = w(230) + 0.15; if (T >= c(228)) confettis(L, T, t0 - 1.2, [0, 5, -2.4], [10, 9, 7], 170, ["#F2C23A", "#FFFFFF", "#E8B84A", "#8AC0F0"]); const M = gensScene(d, T).M.elements; halo(L, [M[12], M[13] + 0.6, M[14]], cam, 2.4, 0.3, texHaloChaud()); }
  else if (ou === "etagere") { poussiere(L, T, { c: [0, 3, 0.4], s: [7, 3, 3] }, 60, "#FFE0A8", 1.1); chez(L, d, T); }
  else if (ou === "bureau") poussiere(L, T, { c: [0, 2.4, 0], s: [6, 3, 4] }, 40, "#FFF0D0", 1.0);
  if (PELOUSES.has(ou)) {
    const jour = ou === "madrid", f = ferveur(d, T), haut = ou === "ville" && T >= c(122);
    publicG(L, T, cam, { energie: jour ? 0 : f.energie, leve: jour ? 0 : f.leve, vide: jour, lum: jour ? 1.0 : haut ? 1.0 : 0.86 });
    if (!jour) { rampes(L, cam, haut ? 0.6 : 0.85); const t = ecranDe(d, T); ecran(L, 1, t); ecran(L, -1, t); } else { ecran(L, 1, texGrand("BIENVENUE", "", "#26304E")); ecran(L, -1, texGrand("BIENVENUE", "", "#26304E")); }
    if (jour) effetsMadrid(L, d, T, cam); else if (haut) { lune(L, cam, [0.0, 0.085, -1], 8.6); nuages(L, cam, T, 205, [0, 4, 0], 0.27); } else effetsMatch(L, d, T, cam, z);
    // photographes dans les tribunes
    if (!jour && !haut && !(T >= c(109) && T < w(148))) for (let i = 0; i < 14; i++) { const u = T * 2.6 + alea(i) * 9, g = Math.floor(u) * 17 + i, k = u - Math.floor(u); if (k > 0.14 || alea(g) > 0.5) continue; const a = alea(g * 3) * 2 * PI; halo(L, [Math.sin(a) * 44, 3 + 10 * alea(g * 5), Math.cos(a) * 60], cam, 2.4, 0.9 * (1 - k / 0.14)); }
  }
  const b = balleG(d, T); if (b && dist3(b.p, cam.pos) > 0.42) balle(L, b.p, b.rot, { ecrase: b.ecrase, axe: b.axe });
  // rien de minuscule collé à l'objectif
  L.s = L.s.filter((x) => { const m = x.m.elements, e = Math.max(Math.hypot(m[0], m[1], m[2]), Math.hypot(m[4], m[5], m[6])); if (e > 0.3 || ou === "oeil") return true; const l = Math.hypot(m[12] - cam.pos[0], m[13] - cam.pos[1], m[14] - cam.pos[2]); return l > 0.8 && e / l < 0.045; });
  L.b = L.b.filter((x) => { const m = x.m.elements; if (Math.hypot(m[0], m[1], m[2]) > 0.3) return true; return Math.hypot(m[12] - cam.pos[0], m[13] - cam.pos[1], m[14] - cam.pos[2]) > (x.k === "metal" ? 0.8 : 2.4); });
  void o; void w0; void bx; void CONTRAT; void nuance; void ricoB;
  return L;
}
/** Éclairs d'appareils photo à des endroits fixes. */
function photosG(L: ListeO, T: number, cam: Vue, P: V3[], par = 2): void { P.forEach((p, i) => { const u = T * par + alea(i * 7) * 5, k = u - Math.floor(u); if (k < 0.16 && alea(Math.floor(u) * 13 + i) > 0.35) halo(L, p, cam, 2.6, 0.95 * (1 - k / 0.16)); }); }
/** Le ballon qui grandit dans la pupille, et les projecteurs du stade qui s'y reflètent. */
function pupille(L: ListeO, d: Donnees, T: number, cam: Vue): void {
  const { c } = K(d), k = borne((T - c(133)) / (c(135) - c(133))), P = 0.56 - 0.07 * k01(T, c(133) + 0.1, c(133) + 0.5);
  sp(L, [0, 0, 0.03], [2 * P, 2 * P, 0.12], "#05060C", "lisse");
  for (let i = 0; i < 11; i++) { const a = PI * (0.12 + (0.76 * i) / 10); sp(L, [-Math.cos(a) * P * 0.86, Math.sin(a) * P * 0.72 + 0.04, 0.1], [0.055, 0.04, 0.02], "#E8F2FF", "lum", undefined, null, 1.8); }
  for (const [x, y, l, h] of [[-0.62, 0.62, 0.42, 0.26], [0.7, -0.52, 0.16, 0.12]] as const) sp(L, [x, y, 0.12], [l, h, 0.05], "#FFFFFF", "lum", [0, 0, 0.5], null, 1.7);
  // le ballon : minuscule, puis presque toute la pupille
  const r = mel(0.05, P * 0.86, k * k * (0.35 + 0.65 * k)), e = r / 0.3, y = mel(0.24, 0.0, k); balle(L, [0.0, y, 0.12 + r * 0.2], [T * 2.4, 0.5, T * 0.8], { e, c: "#F4F6FF" });
  halo(L, [0, y, 0.16 + r], cam, r * 5, 0.3);
  // la pluie qui ruisselle sur la joue
  for (let i = 0; i < 9; i++) { const u = (T * (0.5 + 0.5 * alea(i)) + alea(i * 3)) % 1, x = -3.4 + 0.85 * i; sp(L, [x + 0.08 * Math.sin(u * 9 + i), -2.0 - 2.2 * u, 0.5], [0.12, 0.26, 0.1], "#F2F8FF", "lisse"); }
}
/** Le troisième ballon doré, le seau, l'éponge, la mousse. */
function chez(L: ListeO, d: Donnees, T: number): void {
  const { c } = K(d), r = chezLui(d, T), a = c(233); ballonOr(L, tr(null, [TROIS_X[0], MEUBLE, TROIS_Z], [0, 0.15, 0]), OR3); ballonOr(L, tr(null, [TROIS_X[1], MEUBLE, TROIS_Z], [0, 0.15, 0]), OR3); ballonOr(L, r.M3, OR3);
  [["1998", 0], ["2000", 1], ["2003", 2]].forEach(([t, i]) => { const x = TROIS_X[i as number]; bx(L, [x, MEUBLE + 0.13, 0.24], [0.72, 0.26, 0.05], "#C8963E", "metal", [-0.2, 0, 0], null, undefined, false); pq(L, [x, MEUBLE + 0.135, 0.272], [0.68, 0.22], texPlaque([t as string]), { r: [-0.2, 0, 0] }); });
  seau(L, SEAU, T, 1.1); const e = r.eponge; if (e) eponge(L, tr(null, e, [0.1, 0.2, 0]), 1.1); else eponge(L, tr(null, [SEAU[0] + 0.1, MEUBLE + 0.78, SEAU[2] + 0.05], [0.3, 0.4, 0.2]), 1.1);
  if (T > a + 1.9) for (let i = 0; i < 26; i++) { const g = alea(i * 3), k = k01(T, a + 1.9 + 0.8 * alea(i * 7), a + 2.2 + 0.8 * alea(i * 7)), an = i * 2.4, R1 = 0.34 * OR3, th = 0.2 + 1.0 * g; sp(L, [TROIS_X[1] + R1 * Math.sin(th) * Math.cos(an), MEUBLE + 0.5 * OR3 + R1 * Math.cos(th), TROIS_Z + R1 * Math.sin(th) * Math.sin(an)], [0.13 * k, 0.1 * k, 0.13 * k], "#FFFFFF", "lisse"); }
  if (T > a + 1.9) for (let i = 0; i < 12; i++) { const u = ((T - a) * (0.35 + 0.2 * alea(i)) + alea(i * 5)) % 1; sp(L, [TROIS_X[1] - 0.5 + 1.1 * alea(i * 3) + 0.1 * Math.sin(u * 7 + i), MEUBLE + 0.75 + 1.3 * u, TROIS_Z + 0.35 + 0.3 * alea(i * 9)], [0.09 + 0.07 * alea(i), 0.09 + 0.07 * alea(i), 0.09 + 0.07 * alea(i)], "#DCEEFF", "verre"); }
  if (e && T > a + 1.2 && T < a + 2.1) for (let i = 0; i < 8; i++) { const u = (T * 1.6 + i / 8) % 1, y = e[1] - 0.15 - 2.6 * u * u; if (y > MEUBLE + 0.02) sp(L, [e[0] + 0.2 * (alea(i) - 0.5), y, e[2] + 0.1], [0.04, 0.06, 0.04], "#DCEEFF", "lisse"); }
}
/** Madrid : flashs, la pile de billets, le billet qui voltige. */
function effetsMadrid(L: ListeO, d: Donnees, T: number, cam: Vue): void {
  const { c } = K(d);
  if (T < c(36)) photosG(L, T, cam, PHOTOS.cinq.map(([p, , a]) => [p[0] * 0.96, a ? 1.9 : 2.6, p[2] - 0.8]), 4.2);
  else if (T < c(51)) {
    const n = liasses(d, T), N = Math.floor(n), v = (y: number) => 0.012 * Math.min(y, 9) * Math.sin(T * 2.1 + y * 0.16);
    for (let i = 0; i <= Math.min(N, 27); i++) { const pose = i < N, y = 0.17 + i * 0.34 + (pose ? 0 : 1.1 * (1 - (n - N)) ** 2), x = PILE[0] + 0.1 * (alea(i * 3) - 0.5) + v(y), zz = PILE[2] + 0.1 * (alea(i * 5) - 0.5), ry = 0.22 * (alea(i * 7) - 0.5); const M = tr(null, [x, y, zz], [0, ry, v(y) * 0.12]); bx(L, [0, 0, 0], [1.42, 0.33, 0.74], i % 2 ? "#BFE0C4" : "#AFD6B8", "papier", undefined, M, undefined, i < 6 ? "billets" : false); for (let q = 0; q < 3; q++) bx(L, [0, -0.09 + q * 0.09, 0.372], [1.4, 0.02, 0.01], "#6EA886", "papier", undefined, M, undefined, false); bx(L, [0, 0, 0], [0.24, 0.345, 0.76], "#F4EEDC", "papier", undefined, M, undefined, false); if (i === N || i === N - 1) pq(L, [0, 0.168, 0], [1.4, 0.72], texBillet(), { r: [-PI / 2, 0, 0], M }); }
    const z = gensG(d, T).find((a) => a.id === "zidane")!, b = billet(d, T, pt(z.sq.tete, [0, 0.4, 0])); if (b) { const M = b.pose ? tr(z.sq.tete, [0.02, 0.915, 0.06], [0.06, 0.5, 0.05]) : tr(null, b.p, b.r); bx(L, [0, 0, 0], [0.84, 0.03, 0.42], "#BFE0C4", "papier", undefined, M, undefined, false); pq(L, [0, 0.018, 0], [0.82, 0.4], texBillet(), { r: [-PI / 2, 0, 0], M }); pq(L, [0, -0.018, 0], [0.82, 0.4], texBillet(), { r: [PI / 2, 0, 0], M }); }
    photosG(L, T, cam, [[-6, 1.8, -9], [6.5, 1.9, -11]], 2);
  } else if (T < c(57)) photosG(L, T, cam, PHOTOS.arrive.map(([p, , a]) => [p[0] * 0.8, a ? 1.9 : 2.6, p[2]]), 5);
  else photosG(L, T, cam, [[-2.3, 2.6, -2.0], [-0.9, 2.6, -2.8], [1.2, 2.6, -2.6], [2.6, 2.6, -1.8], [-5, 2.3, -7], [5, 2.4, -8]], 3.4);
}
/** Le match : pluie, gerbes d'eau, halos, coupe. */
function effetsMatch(L: ListeO, d: Donnees, T: number, cam: Vue, z?: ReturnType<typeof gensG>[number]): void {
  const { c, w, w0, o } = K(d), vol = enVolee(d, T) && (T < 100 || T >= c(135)), u = vol ? uVol(d, T) : T, lent = vol && (T < 100 ? T > o(46) : T >= c(139) && T < c(146));
  const drone = T >= c(77) && T < c(83), long = lent ? (T < 100 ? 0.14 : 0.05) : 0.42;
  averse(L, u, cam, { n: drone ? 90 : lent ? 330 : 230, long, r: lent ? 8 : T >= c(130) && T < c(133) ? 7 : 13, min: lent ? 1.0 : 1.6, lum: 0.6, e: lent ? 0.022 : 0.019 });
  if (!drone && cam.pos[1] < 5) { const f: V3 = [cam.look[0] - cam.pos[0], 0, cam.look[2] - cam.pos[2]], l = Math.hypot(...f) || 1; ricochets(L, u, [cam.pos[0] + (f[0] / l) * 5, 0, cam.pos[2] + (f[2] / l) * 5], 5, 46); }
  if (vol) {
    couronne(L, u, CONTACT.b, CONTACT.n, 9 * (1 - Math.exp(-5.5 * Math.max(0, u))) * 0.42, 7, u < 0.5 ? 130 : 0, 1); gerbe(L, u, CONTACT.b, [0.1, 0.5, 0.5], 1.25, 60, 70, 1.1, 0.6);
    if (u >= 0 && u < 0.09) halo(L, [CONTACT.b[0], CONTACT.b[1], CONTACT.b[2]], cam, 1.4 + 20 * u, 0.75 * (1 - u / 0.09));
    if (u > 0 && u < U_NET) { const b = balleG(d, T)!.p; for (let i = 0; i < 26; i++) { const q = 0.012 * i, v = u - q; if (v < 0) continue; const k = v / U_NET; sp(L, [mel(CONTACT.b[0], b[0], v / u) + 0.4 * (alea(i * 3) - 0.5) * (0.3 + q * 5), mel(CONTACT.b[1], b[1], v / u) + 0.3 * (alea(i * 5) - 0.5) * (0.3 + q * 5) - 0.3 * q, mel(CONTACT.b[2], b[2], v / u)], [0.045, 0.045, 0.045], "#E4F0FF", "lum", undefined, null, 0.9 * (1 - q / 0.32)); void k; } }
    const n = ballonFilet(U_NET + 0.05, LUCARNE).p; if (u >= U_NET) { gerbe(L, (u - U_NET) * 0.85, n, [-0.1, 0.35, -0.6], 1.35, 400, 130, 1.25, 1.2); gerbe(L, (u - U_NET) * 0.85, n, [-0.3, 0.0, -0.2], 0.8, 700, 60, 0.9, 1.1); if (u < U_NET + 0.16) halo(L, [n[0], n[1], n[2] - 0.3], cam, 3 + 14 * (u - U_NET), 0.75 * (1 - (u - U_NET) / 0.16)); }
    if (z) haloPied(L, z.sq, cam, T < 100 ? k01(T, o(43), o(43) + 0.4) : T >= c(139) ? k01(T, c(139), c(139) + 0.3) * (1 - k01(u, 0.1, 0.3)) : 0);
  }
  if (T >= c(83) && T < c(86)) { const p = plouf(d); gerbe(L, T - p, [FLAQUE[0], 0.08, FLAQUE[2] + 0.1], [0, 0.7, 0.35], 1.0, 30, 90, 1.5, 0.9); gerbe(L, T - p, [FLAQUE[0], 0.06, FLAQUE[2]], [0.5, 0.3, 0.1], 0.8, 90, 50, 1.2, 0.8); }
  if (T >= c(86) && T < c(88)) { socle(L, [0, 0, -8]); const M = tr(null, [0, 1.12, -8]); coupe(L, M, "argent", 1.35); halo(L, [0, 1.95, -8.2], cam, 2.6, 0.35); for (let i = 0; i < 16; i++) { const v = (T * 1.8 + alea(i)) % 1; sp(L, [0.4 * (alea(i * 3) - 0.5) * 2, 2.2 + 0.4 * v - 0.6 * v * v, -8 + 0.6 * (alea(i * 5) - 0.5)], [0.04, 0.05, 0.04], "#FFFFFF", "lum", undefined, null, 1 - v); } }
  if (T >= c(94) && T < c(104)) cadran(L, montre(d, T).W, cam.pos, T);
  if (T >= c(104) && T < c(114)) { const t0 = tCloche(d), b0 = balleG(d, t0)!.p; gerbe(L, T - t0, b0, [-0.2, 1.1, 0.3], 1.15, 200, 90, 1.3, 1.0); if (T > t0 && T < t0 + 0.14) halo(L, b0, cam, 1.6 + 8 * (T - t0), 0.7 * (1 - (T - t0) / 0.14)); if (T < t0) for (let i = 0; i < 20; i++) { const v = (T * 3 + alea(i)) % 1, q = balleG(d, T - 0.25 * v); if (!q) continue; const b = q.p; sp(L, [b[0] + 0.5 * (alea(i * 3) - 0.5), 0.05 + 1.0 * v * (1 - v) * alea(i * 5), b[2] - 0.3], [0.05, 0.06, 0.05], "#CFE4FF", "lum", undefined, null, 0.8 * (1 - v)); } }
  if (T >= c(116) && T < c(125) && z === undefined) void 0;
  if (T >= c(116) && T < c(122)) { const b = balleG(d, T)!.p; for (let i = 0; i < 18; i++) { const v = (T * 2.2 + alea(i)) % 1; sp(L, [b[0] + (0.3 + 0.5 * v) * Math.sin(i * 2.4 + T * 9), b[1] - 1.6 * v, b[2] + (0.3 + 0.5 * v) * Math.cos(i * 2.4 + T * 9)], [0.05, 0.07, 0.05], "#E4F0FF", "lum", undefined, null, 1.1 * (1 - v)); } halo(L, b, cam, 1.7, 0.18); }
  if (T >= c(162) && T < c(169)) { const S = arrets(d); for (const [s, H, n] of [[S.s1, MAINS.a, [-0.7, 0.4, -0.5]], [S.s2, MAINS.b, [0.5, 0.8, -0.3]], [S.s3, balleG(d, Math.min(S.s3, c(169) - 0.01))?.p ?? [0, 4, 37], [0, 0.6, -0.4]]] as Array<[number, V3, V3]>) if (T >= s && T < s + 0.8 && ((T < c(164) && s === S.s1) || (T >= c(164) && T < c(166) && s === S.s2) || (T >= c(166) && s === S.s3))) { gerbe(L, (T - s) * 0.8, H, n, 1.25, 500, 90, 1.25, 0.8); if (T < s + 0.12) halo(L, H, cam, 1.6 + 9 * (T - s), 0.8 * (1 - (T - s) / 0.12)); } }
  if (T >= c(150) && T < c(153)) void 0;
  if (T >= c(153) && T < c(156) && z) for (let i = 0; i < 22; i++) { const v = (T * 2.6 + alea(i)) % 1; sp(L, [z.p[0] + (alea(i * 3) - 0.5) * 1.6, 0.06 + 1.4 * v * (1 - v), z.p[2] - 0.3 - 0.8 * v], [0.05, 0.06, 0.05], "#CFE4FF", "lum", undefined, null, 0.8 * (1 - v)); }
  if (T >= c(156) && T < c(162)) for (let i = 0; i < 60; i++) { const v = (T * 2.4 + alea(i)) % 1; sp(L, [(alea(i * 3) - 0.5) * 18, 0.06 + 1.6 * v * (1 - v), 15 + 6 * alea(i * 5) + 6 * (T - c(156))], [0.07, 0.08, 0.07], "#CFE4FF", "lum", undefined, null, 0.7 * (1 - v)); }
  if (T >= c(172) && T < c(190)) {
    const g = coupeMains(d, T), b = tBris(d);
    if (T < c(179)) { vitrine(L, POD, 0, { vitre: T < b ? ["avant", "gauche", "droite"] : [] }); if (T >= b) for (let i = 0; i < 190; i++) { const q = T - b, X = (alea(i * 3) - 0.5) * 1.8, Y = 1.05 + 1.95 * alea(i * 5), f = i % 3, y = Y + 0.5 * q * alea(i * 7) - 7 * q * q * (0.4 + 0.6 * alea(i * 11)); if (y < 0.04) continue; const e = 0.03 + 0.05 * alea(i * 13), p: V3 = f === 0 ? [X, y, POD[2] + 0.95 + 1.4 * q * alea(i)] : [(f === 1 ? 1 : -1) * (0.95 + 1.2 * q * alea(i)), y, POD[2] + X]; sp(L, p, [e, e * 1.35, e], "#E8F4FF", "lum", undefined, null, i % 4 ? 0.8 : 1.4); } if (T >= b && T < b + 0.16) halo(L, [0, 2.1, POD[2] + 0.9], cam, 3.4, 0.7 * (1 - (T - b) / 0.16)); }
    else { coupe(L, g.M, "argent", 1.06); confettis(L, T, c(179) - 4, [0, 4, -5.6], [9, 8, 5], 130, ["#E8ECF4", "#FFFFFF", "#C8D0E0", "#A8B4D8"], 1.3); const m = g.M.elements; halo(L, [m[12] + 0.2, m[13] + 1.0, m[14] + 0.3], cam, 1.4, 0.35 + 0.15 * Math.sin(T * 3)); }
  }
  if (T >= c(220) && T < c(223) && z) haloPied(L, z.sq, cam, k01(T, c(220) - 0.2, c(220) + 0.15));
  void w; void w0;
}
/** Colonne basse qui porte la coupe, au bord du terrain. */
const socle = (L: ListeO, p: V3): void => { bx(L, [p[0], 0.5, p[2]], [1.0, 1.0, 1.0], "#26304E", "lisse", undefined, null, undefined, "socle"); bx(L, [p[0], 1.05, p[2]], [1.2, 0.12, 1.2], "#C8CCD4", "metal", undefined, null, undefined, false); bx(L, [p[0], 0.06, p[2]], [1.2, 0.12, 1.2], "#C8CCD4", "metal", undefined, null, undefined, false); };

export const LIEU: LieuAtelier = {
  id: "glasgow", ou: ouG, acteurs: gensG, fixe, lumiere, effets,
  mobile: (d, T, ou) => {
    const L = liste(), { c } = K(d);
    if (ou === "vitrine") { const v = vitre(d, T); vitrine(L, [0, 0, v.z], 0, { roule: -v.z, dx: v.dx, tremble: v.tremble, lampe: T < c(9) || T >= c(18) ? 0.85 : 1.8, vitre: T < c(9) ? ["avant", "gauche"] : T < c(13) ? ["gauche"] : T < c(18) ? ["avant", "arriere", "gauche", "droite"] : ["avant", "gauche", "droite"] }); }
    else if (ou === "madrid") { butG(L, T, 1); if (T >= c(57)) micros(L); }
    else if (ou === "bureau") { const s = signe(d, T), p = CONTRAT.p; bx(L, p, [CONTRAT.l, 0.03, CONTRAT.h], "#FBF8F0", "papier", undefined, null, undefined, false); pq(L, [p[0], p[1] + 0.017, p[2]], [CONTRAT.l, CONTRAT.h], texContrat(s.k), { M: null, r: [-PI / 2, 0, PI] }); }
    else if (ou === "cafe") { const m = mag(d, T); magazine(L, tr(null, [MAG[0] - 0.75 * (1 - m.k), MAG[1] + m.y, MAG[2]], [0, 0.03, 0.05 * Math.min(1, m.y)]), m.k, texCouv()); }
    else if (ou === "scene") ballonOr(L, gensScene(d, T).M, 1.1);
    else if (PELOUSES.has(ou)) { const f = filet(d, T); butG(L, f.t, 1, f.choc); }
    void SCENE;
    return L;
  },
};
