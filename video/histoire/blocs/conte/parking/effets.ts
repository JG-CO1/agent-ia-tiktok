/** « Le parking des derniers voyages » (parking-voiture) — ce qui bouge : la verte qui roule sur place, les roues des autres, l'ascenseur, la route qui défile, l'escargot, le casque, les pétales, la poussière d'or, le vent. PUR. */
import { ALLEE, CUI, E, EL, PI, V, VR, alea, borne, fen, k01, lisse, mel, planDe, pt, t, tours, tr, trajets, type Donnees, type V3 } from "./histoire";
import { PAPA, acteurs, anglePorte, casqueOte } from "./acteurs";
import { bx, cy, liste, pq, poussiere, sp, tube, vapeur, type ListeO } from "./outils";
import { cRet, placeAllee } from "./lieux";
import { casqueJaune, escargot, feuille, petale, siegeEnfant, tournesol } from "./objets";
import { RETRO, retro as cadreRetro, rouesV, verte, vieille, flotte, vitre, S, type Lv, type Verte } from "./voiture";
import { texEtage, texHaloChaud, texRegard } from "./toile";
import { texVisage } from "../rires/toile";
import { texture } from "../atelier/toile";
import * as THREE from "three";

type Cam = { pos: V3; look: V3; fov: number };
const ID = tr(null, [0, 0, 0]);
const B = (L: ListeO, p: V3, s: V3, c: string, k: Parameters<typeof bx>[4] = "mat", r?: V3, lum?: number, nom: string | false = false): void => bx(L, p, s, c, k, r, null, lum, nom);

/** Réglage de la verte, plan par plan. */
export function etatVerte(d: Donnees, T: number): Verte {
  const p = planDe(d, T), e = E(d);
  switch (p) {
    case "ouverture": case "roue": case "petale": case "notre": case "verte": case "mini2": return { vitres: "opaque" };
    case "ouvre": case "dehors": case "dedans": case "mini1": return { vitres: "opaque", porte: anglePorte(d, T), dedans: true };
    case "question": case "chanson": return { vitres: "ouvert", fond: -1 };
    case "moi": case "casque": return { vitres: "route", coupe: p === "casque" };
    case "souvenais": { const k = k01(T, e.chien, e.chien + 0.2); return { vitres: "route", coupe: true, chien: 1 - k, chienRy: -0.42 * k01(T, e.chien + 0.1, e.chien + 0.5) }; }
    case "main": case "enleve": case "riais": return { vitres: "route", coupe: true, chien: p === "riais" ? 1 : 0, chienRy: p === "riais" ? 0 : -0.42 };
    case "bouchons": case "nul": return { vitres: "route", v: 0, chien: 0.15, clign: false };
    case "retro": return { vitres: "route", sansRetro: true };
    default: return { vitres: "route" };
  }
}
let cle = "", garde: Lv | null = null;
/** Ce qui bouge et compte (la verte, l'ascenseur, les roues). Gardé pour l'image courante : le composant des vitres relit la même liste. */
export function mobile(d: Donnees, T0: number, ou: string): Lv {
  const T = Math.round(T0 * 30) / 30, c = `${T}|${ou}|${d.fin}`; if (c === cle && garde) return garde;
  const L: Lv = liste(), e = E(d), p = planDe(d, T);
  if (ou === "box" || ou === "ete" || ou === "bouchon") {
    verte(L, ID, T, etatVerte(d, T)); if (ou !== "box" || ["ouvre", "dehors", "dedans", "question", "chanson"].includes(p)) siegeEnfant(L, tr(ID, [p === "question" || p === "chanson" ? -1.1 : V.frere[0], V.hAr, V.frere[2]]));
  }
  if (ou === "bouchon") for (let i = 1; i < 9; i++) vieille(L, tr(null, [0.12 * Math.sin(i * 3), 0, -7.6 * i], [0, 0.03 * Math.sin(i * 5), 0]), { ...flotte(i * 2 + 1), s: S.ete, plaque: "ÉTÉ", guirlande: false, bagage: i % 2 === 0 });
  if (ou === "allee") {
    const z = ALLEE.asc - 0.02, k = p === "ascenseur" ? k01(T, e.portes, e.portes + 0.75) : p === "remonte" ? 1 : 1; for (const s of [-1, 1]) { bx(L, [s * (0.61 + 1.16 * k), 1.62, z + 0.02], [1.21, 3.22, 0.09], "#C8D0DA", "metal", undefined, null, undefined, "porte ascenseur"); if (k < 0.98) for (let i = 0; i < 2; i++) B(L, [s * (0.61 + 1.16 * k) + (i - 0.5) * 0.56, 1.62, z - 0.03], [0.05, 2.9, 0.02], "#98A2AE", "metal"); }
    if (p === "ascenseur") { const n = T < e.etage[0] ? "−4" : T < e.etage[1] ? "−5" : T < e.etage[2] ? "−6" : "−7"; B(L, [1.76, 2.55, z - 0.19], [0.66, 0.46, 0.08], "#1A1C22", "tole"); pq(L, [1.76, 2.55, z - 0.235], [0.6, 0.4], texEtage(n), { r: [0, PI, 0], brut: 0.95 }); const f = n === "−7"; B(L, [1.72, 1.55, z - 0.19], [0.3, 0.5, 0.06], "#D8DEE6", "metal"); cy(L, [1.72, 1.6, z - 0.225], [0.17, 0.04, 0.17], f ? "#FFC21E" : "#FF6A2A", "lum", [PI / 2, 0, 0], null, 1.1, false); }
    for (let i = 0; i < 6; i++) for (const x of [-1, 1] as const) { const q = placeAllee(i, x); rouesV(L, q.M, q.v, T, i * 2 + (x > 0 ? 1 : 0)); }
  }
  cle = c; garde = L; return L;
}

/** Bouffée d'été : pétales emportés par le vent de la course. Dans le box, ils sortent de la fenêtre et filent vers l'arrière et vers Louane. */
let libre: (p: V3) => boolean = () => true;
function petales(L: ListeO, T: number, n: number, src: V3, dir: V3, l: number, v: number, e = 1, g = 0): void {
  for (let i = 0; i < n; i++) { const q = i + g * 31, u = (alea(q * 3) + (T * v * (0.75 + 0.5 * alea(q))) / l) % 1, b = u * l, k = Math.min(1, u * 6) * Math.min(1, (1 - u) * 6); if (k < 0.1) continue; const P: V3 = [src[0] + dir[0] * b + (alea(q * 5) - 0.5) * (0.5 + 1.3 * u) + 0.16 * Math.sin(T * 5 + q), src[1] + dir[1] * b + (alea(q * 7) - 0.5) * (0.5 + 1.1 * u) + 0.14 * Math.sin(T * 6 + q * 2), src[2] + dir[2] * b + (alea(q * 11) - 0.5) * 0.9]; if (!libre(P)) continue; petale(L, P, [T * 7 + q, T * 5 + q * 2, T * 6], e * (0.6 + 0.4 * k) * (0.8 + 0.4 * alea(q * 13)), q); }
}
/** Le vent, dessiné : de fins traits blancs qui filent le long des flancs de la verte (le béton, lui, ne bouge pas). */
function vent(L: ListeO, T: number, n: number, x0: number, x1: number, l = 5.6, c = "#FFFFFF"): void { for (let i = 0; i < n; i++) { const u = (alea(i * 3) + T * (1.5 + 0.8 * alea(i))) % 1, x = mel(x0, x1, alea(i * 5)) * (i % 2 ? 1 : -1), z = 3.3 - u * l * 1.25, k = Math.sin(PI * u); if (k < 0.15) continue; if (!libre([x, 0.5 + 2.6 * alea(i * 7), z])) continue; B(L, [x, 0.5 + 2.6 * alea(i * 7), z], [0.022, 0.022, 0.5 + 0.7 * k], c, "lum", undefined, 0.75 * k); } }
/** Taches d'or au sol et halos : l'été qui sort des vitres. */
function or(L: ListeO, cam: Cam, l: Array<[V3, number, number]>): void { for (const [p, e, f] of l) L.p.push({ m: tr(null, p, [0, Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]), 0], [e, e, 1]), tex: texHaloChaud(), alpha: true, additif: true, brut: 0.9, opac: Math.round(f * 20) / 20 }); }
function solOr(L: ListeO, p: V3, s: [number, number], f: number): void { L.p.push({ m: tr(null, p, [-PI / 2, 0, 0], [s[0], s[1], 1]), tex: texHaloChaud(), alpha: true, additif: true, brut: 0.95, opac: Math.round(f * 20) / 20 }); }

/** Le paysage de la route : tournesols, platanes, bornes, pointillés. `z` recule avec le temps. */
function paysage(L: ListeO, T: number, v: number, cam: Cam, avant: boolean): void {
  const D = T * v, cx = cam.pos[0], pas = 1.9, z1 = avant ? 46 : Math.min(9, Math.max(3, cam.pos[2] - 0.5)), z0 = avant ? 1 : -48, n = Math.floor((z1 - z0) / pas);
  const vu = (x: number, z: number): boolean => !(Math.sign(x) === Math.sign(cx) && Math.abs(cx) > 1.9 && Math.abs(x) < Math.abs(cx) + 1.4) && Math.hypot(x - cam.pos[0], z - cam.pos[2]) > 2.4;
  for (const [r, X] of [5.3, 6.9, 8.6, 10.8, 13.4].entries()) for (const s of [-1, 1]) for (let i = 0; i < n; i++) { if (r > 2 && i % 2) continue; const k = i + Math.ceil(D / pas), g = k * 7 + r * 131 + (s > 0 ? 57 : 0), z = z0 + k * pas - D + 0.7 * (alea(g) - 0.5), x = s * (X + 0.7 * (alea(g * 3) - 0.5)); if (z > z1 + 2 || !vu(x, z)) continue; tournesol(L, [x, 0, z], 2.0 + 0.7 * alea(g * 5) + 0.12 * r, avant ? PI + 0.3 * s : -0.3 * s + 0.4 * (alea(g * 7) - 0.5), 0.03 * Math.sin(T * 5 + g) + 0.03, g % 7); }
  for (let i = 0; i < 9; i++) { const k = i + Math.ceil(D / 11), z = z0 + k * 11 - D; if (z > z1) continue; for (const s of [-1, 1]) { const x = s * 4.72; if (!vu(x, z)) continue; tube(L, [x, 0, z], [x, 0.9, z], 0.16, "#FFFFFF"); B(L, [x, 0.72, z], [0.18, 0.16, 0.18], "#E03A2E"); } }
  for (let i = 0; i < 14; i++) { const k = i + Math.ceil(D / 4), z = z0 + k * 4 - D; if (z > z1) continue; for (const x of [-2.7, 2.7]) B(L, [x, 0.012, z], [0.2, 0.024, 1.9], "#FFFFFF", "sans"); }
}
export function effets(d: Donnees, T0: number, cam: Cam, ou: string): ListeO {
  const T = Math.round(T0 * 30) / 30, L = liste(), e = E(d), p = planDe(d, T), lou = p === "petale";
  // rien ne passe devant un visage, rien ne frôle l'objectif
  const tetes = acteurs(d, T).map((a) => ({ c: pt(a.sq.tete, [0, 0.45, 0]), r: 0.62 * a.ech }));
  libre = (q) => { const v: V3 = [q[0] - cam.pos[0], q[1] - cam.pos[1], q[2] - cam.pos[2]], l = Math.hypot(...v); if (l < 3.0) return false; for (const h of tetes) { const w: V3 = [h.c[0] - cam.pos[0], h.c[1] - cam.pos[1], h.c[2] - cam.pos[2]], m = Math.hypot(...w), s = (v[0] * w[0] + v[1] * w[1] + v[2] * w[2]) / m; if (s > 0 && s < m + 0.5 && Math.sqrt(Math.max(0, l * l - s * s)) * (m / s) < h.r + 0.12) return false; } return true; };
  if (ou === "box") {
    const op = p === "question" || p === "chanson" ? 0.7 : 1; vent(L, T, 26, 1.95, 3.4); vent(L, T + 3, 10, 0.2, 1.4);
    // l'or : sur le béton, au pied des portières, et devant le pare-brise
    solOr(L, [1.9, 0.02, 0.5], [6.4, 7.4], 0.6 * op); solOr(L, [-1.9, 0.022, 0.5], [5.4, 7], 0.45); solOr(L, [0, 0.024, 4.2], [6.0, 4.4], 0.5 * op); or(L, cam, [[[1.5, 1.95, -0.6], 3.4, 0.24 * op], [[0, 1.95, 1.3], 3.6, 0.2 * op]]);
    if (p === "ouverture" || p === "roue" || lou || p === "notre" || p === "verte" || p === "mini2") petales(L, T, p === "roue" ? 9 : 22, [1.75, 1.95, 0.55], [0.42, 0.02, -0.86], 4.6, 5.2, 1, 1); else petales(L, T, 26, [1.9, 1.75, -0.7], [0.92, 0.12, 0.1], 4.4, 4.4, 1, 2);
    if (p === "ouverture" || p === "roue" || p === "petale") feuille(L, tr(null, [1.93, 0.012, 2.36], [0, 0.5, 0]));
    if (p === "ouverture" || lou) { // LE pétale : il sort de la fenêtre et finit dans sa main
      const M: V3 = [2.52, 1.13, 1.12], S0: V3 = [1.7, 1.9, 0.3], u = lisse(borne((T - (lou ? e.c("petale") - 0.45 : 0)) / Math.max(0.3, lou ? e.pose0 - e.c("petale") + 0.45 : 1.6))), w = lou ? u : 0.75 * u, v = 1 - w; petale(L, [mel(S0[0], M[0], w) + 0.55 * Math.sin(w * PI) + 0.1 * v * Math.sin(T * 7), mel(S0[1], M[1], w) + 0.5 * Math.sin(w * PI), mel(S0[2], M[2], w) + 0.1 * v * Math.cos(T * 6)], [v * T * 7, 0.6 + v * T * 4, v * 0.8], lou ? 1.25 : 1.5, 1);
    }
    if (["ouvre", "dehors", "dedans", "mini1"].includes(p)) { const k = (anglePorte(d, T) / 1.2) * (p === "dehors" ? 0 : p === "dedans" ? 0.5 : 1); or(L, cam, [[[1.6, 1.6, -0.9], 4.4 * k + 0.1, 0.5 * k], [[1.2, 1.7, -1.2], 2.4 * k + 0.1, 0.35 * k]]); solOr(L, [2.7, 0.03, -0.7], [5.4, 4.4], 0.75 * k); if (p !== "dehors") poussiere(L, T, { c: [2.2, 1.6, -0.4], s: [3.4, 2.8, 2.4] }, 60, "#FFD88A", 1.5); }
    if (p === "question" || p === "chanson") poussiere(L, T, { c: [1.4, 1.9, 0], s: [4, 2.6, 4] }, 50, "#FFD88A", 1.4);
  }
  if (ou === "ete" || ou === "bouchon") {
    const v = ou === "ete" ? VR : 0; paysage(L, T, v, cam, p === "retro"); if (ou === "ete") { petales(L, T, 16, [0, 2.4, 3.4], [0, 0.0, -1], 9, 8, 0.9, 5); poussiere(L, T, { c: [0, 1.8, -0.6], s: [2.8, 1.7, 3] }, 46, "#FFE2A0", 1.4); }
    if (ou === "bouchon") {
      const u = (T - e.escargot) / Math.max(0.5, e.fc("bouchons") - e.escargot); if (p === "bouchons") escargot(L, tr(null, [2.55, 0, mel(0.3, 3.1, u)], [0, 0.0, 0], 1.35), T); else escargot(L, tr(null, [-(V.me + 0.02), V.belt + 0.02, mel(-0.78, 0.1, k01(T, e.c("nul") - 0.4, e.fc("nul") + 0.4))], [0, 0, 0], 0.36), T);
      for (let i = 0; i < 7; i++) vapeur(L, [(alea(i) - 0.5) * 5, 0.2, -7 - i * 7], T, cam.pos, { n: 2, h: 1.4, r: 1.6, force: 0.1 });
    }
    if (p === "enleve" && T >= e.leve) casqueJaune(L, casqueOte(d, T).M);
    if (["frere", "fort", "faux"].includes(p)) chipsVol(L, T, p === "frere" ? 0.2 : 1);
    if (p === "retro") {
      cadreRetro(L, tr(null, V.retro, [0.04, PI, 0])); const cl = (T * 0.4 + 0.3) % 1 < 0.05; bx(L, [V.retro[0], V.retro[1], V.retro[2] + 0.012], [RETRO.l * 0.98, RETRO.h * 0.98, 0.012], "#E8B084", "lum", undefined, null, 0.5, false);
      const tv = texVisage({ peau: PAPA.peau, yeux: cl ? "ferme" : "normal", regard: [0, 0], sourcils: "doux", bouche: "sourire", traits: ["moustache"], poil: PAPA.poil, iris: PAPA.iris }); pq(L, [V.retro[0], V.retro[1], V.retro[2] - 0.004], [RETRO.l * 0.96, RETRO.h * 0.96], texRegard(`papa|${cl}`, tv, PAPA.peau), { r: [0, PI, 0], brut: 0.82 });
    }
  }
  if (ou === "allee") {
    if (p === "remonte" || p === "vendues" || p === "voyages" || p === "allee") for (let i = 0; i < 9; i++) for (const x of [-1, 1]) { const q = placeAllee(i, x as 1 | -1), c = ["#FFC24A", "#BFDCFF", "#8AA8D0", "#FF8A58", "#E88A3A", "#5AD8E8", "#6A88E8", "#F0A04A", "#FFB8D0", "#7A8CF0"][q.v.s]; L.p.push({ m: tr(null, [x * 2.35, 0.022, ALLEE.z0 - i * ALLEE.pas], [-PI / 2, 0, 0], [3.4, 3.4, 1]), tex: HALO[c] ??= haloC(c), alpha: true, additif: true, brut: 0.8, opac: 0.45 }); }
    if (p === "remonte") petales(L, T, 26, [0.1, 1.9, -26], [0, 0, 1], 24, 6, 1, 8);
  }
  if (ou === "retro") { for (let i = 0; i < 26; i++) { const a = alea(i * 3) * 6.28, r = 1.25 + 1.7 * alea(i * 5), P: V3 = [cam.pos[0] + Math.cos(a) * r, 2.2 + Math.sin(a) * r, cam.pos[2] - 2 - ((alea(i * 7) * 13 + T * 6) % 13)]; if (libre(P)) petale(L, P, [T * 6 + i, T * 4 + i, T * 5], 1.1, i); } for (let i = 0; i < 34; i++) { const a = alea(i * 3) * 6.28, r = 1.7 + 2.4 * alea(i * 5), z = cam.pos[2] - 1.5 - ((alea(i * 7) * 14 + T * 13) % 14); B(L, [cam.pos[0] + Math.cos(a) * r, cam.pos[1] + Math.sin(a) * r, z], [0.02, 0.02, 1.3], "#FFF0C8", "lum", undefined, 0.8); } }
  if (ou === "cuisine") {
    const x = CUI.evX - 0.1, y = CUI.evH, z = CUI.mur + 0.78; if (p !== "trompette") for (let i = 0; i < 44; i++) { const q = 0.09 + 0.17 * alea(i * 3); sp(L, [x + (alea(i * 5) - 0.5) * 1.06, y - 0.04 + 0.2 * alea(i * 7) + 0.02 * Math.sin(T * 5 + i), z + (alea(i * 11) - 0.5) * 0.52], [q, q, q], i % 5 ? "#FFFFFF" : "#E4F4FF", "lisse"); }
    for (let i = 0; i < 11; i++) { const u = (alea(i * 3) + T * 0.16 * (0.7 + 0.6 * alea(i))) % 1, q = 0.07 + 0.08 * alea(i * 7); sp(L, [x + (alea(i * 5) - 0.5) * 1.7 + 0.12 * Math.sin(T * 2 + i), y + 0.2 + 1.9 * u, z + 0.1 + 0.5 * alea(i * 11)], [q, q, q], "#E8F6FF", "verre"); }
    vapeur(L, [x, y + 0.25, z], T, cam.pos, { n: 4, h: 1.2, r: 0.8, force: 0.18 }); or(L, cam, [[[-0.1, 4.0, -1.1], 2.6, 0.4]]);
    if (p === "trompette" || p === "rien") for (const [q0, a, g] of [[[1.0, 1.9, -1.1], e.tr, 0], [[-0.35, 2.2, -1.3], e.gonfleP + 0.2, 5]] as Array<[V3, number, number]>) for (let i = 0; i < 6; i++) { const u = (T - a - i * 0.2) / 1.1; if (u < 0 || u > 1) continue; note(L, [q0[0] + 0.5 * (alea(i + g) - 0.5) + 0.2 * Math.sin(T * 4 + i), q0[1] + 1.7 * u, q0[2] + 0.35], 1 - 0.3 * u, ["#FFC21E", "#FF6A4A", "#3AB8E8"][(i + g) % 3], Math.min(1, (1 - u) * 5)); }
  }
  void fen; void t; void tours; void EL; void pt; void vitre; return L;
}
/** Une note de musique en volume. */
function note(L: ListeO, p: V3, e: number, c: string, k: number): void { const q = e * k; if (q < 0.1) return; sp(L, p, [0.2 * q, 0.15 * q, 0.1 * q], c, "lisse", [0, 0, 0.4]); B(L, [p[0] + 0.085 * q, p[1] + 0.2 * q, p[2]], [0.035 * q, 0.42 * q, 0.035], c, "lisse"); B(L, [p[0] + 0.15 * q, p[1] + 0.37 * q, p[2]], [0.15 * q, 0.07 * q, 0.035], c, "lisse", [0, 0, -0.5]); }
/** Chips qui sautent autour du petit. */
function chipsVol(L: ListeO, T: number, k: number): void { for (let i = 0; i < 9; i++) { const u = (alea(i * 3) + T * 0.9) % 1; sp(L, [V.frere[0] + (alea(i * 5) - 0.5) * 0.8, 1.45 + 0.7 * k * 4 * u * (1 - u) * (0.4 + 0.6 * alea(i)), V.frere[2] + 0.45 + 0.3 * alea(i * 7)], [0.14, 0.03, 0.11], "#FFC83A", "mat", [T * 6 + i, i, T * 5]); } }
const HALO: Record<string, THREE.Texture> = {};
/** Halo doux teinté : la saison d'une voiture, renvoyée par le béton. */
function haloC(c: string): THREE.Texture { return texture(`pk-halo|${c}`, 128, 128, (q) => { const n = new THREE.Color(c).getStyle(), G = q.createRadialGradient(64, 64, 2, 64, 64, 64), a = n.replace("rgb(", "").replace(")", ""); G.addColorStop(0, `rgba(${a},0.85)`); G.addColorStop(0.5, `rgba(${a},0.32)`); G.addColorStop(1, `rgba(${a},0)`); q.clearRect(0, 0, 128, 128); q.fillStyle = G; q.fillRect(0, 0, 128, 128); }); }
