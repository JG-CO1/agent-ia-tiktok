/**
 * Lieu « enterrement » : le chapitre 3 (maman malade, la montée, les trois refus, « Cherche »), le soir, et l'aube où la terre borde maman.
 * Table des plans : `coupe.ts` ; décors fixes : `decor.ts` ; qui joue : `jeu.ts` ; objets : `objets.ts` ; caméras : `plans.ts` ; bruitages : `sons.ts`. PUR.
 * La troisième fois est l'ouverture de la vidéo, à l'identique : même lumière, même terre, mêmes gestes, même gerbe (importés de `../colline`, en lecture).
 */
import { eclats, vapeur } from "../../../atelier/decors";
import { bx, liste, type ListeO } from "../../../atelier/dessin";
import type { Eclairage, Lampe } from "../../../atelier/Scene";
import type { Donnees } from "../../../atelier/temps";
import { PI, alea, borne, k01, lisse, mel, tr, type V3 } from "../../../fleurs/poses";
import { CHEMINEE, FOSSES, HEURE, TERRE, TERRE2, TOMBE, arceauDe, bouquet, brume, centreCloche, cercueil, clocheBronze, cloches, couronne, envol, fenetres, fleur, foule, fumee, halo, lanterne, lanternes, pelleObjet, sonne, terre, vitraux, type LieuLC } from "../../commun";
import { gerbe } from "../colline/objets";
import { H, K, av, deb, finDe, ouA, type Seg } from "./coupe";
import { PELLE, R_PELLE, fixe } from "./decor";
import { HABITUE, LANTERNE_SOIR, PER, TASSE, cercueilMonte, cordes, fond, jeu, lacheFleurs, parapluiesFond, tCre, yDescente, type Cre } from "./jeu";
import { corde, couverture, fleursPosees, grains, linge, pliant, pousse, saute } from "./objets";

const FM = FOSSES.maman, CM = centreCloche("maman"), AM = arceauDe(TOMBE("maman")), TERRES = ["#5A3E28", "#4A3220", "#6E4E32"];

// ------------------------------------------------------------------ Éclairages : le ciel se ferme à chaque refus
const la = (p: V3, c: string, i: number, dd = 12): Lampe => ({ p, c, i, dd });
/** Première fois : grand beau temps, presque injuste : bleu franc, ombres nettes. */
const BEAU: Eclairage = { ...HEURE.beau, ciel: { ...HEURE.beau.ciel, zen: "#2E7AD0", mil: "#74B4EC", hor: "#D6ECFA", nuages: 0.12 }, soleil: { dir: [-0.42, 0.88, 0.42], c: "#FFF6E0", i: 2.8, ombre: 0.8 } };
/** Deuxième fois : le soleil est bas, les nuages arrivent. */
const BAS_SOLEIL: Eclairage = { ...HEURE.or, ciel: { ...HEURE.or.ciel, zen: "#6C86A8", mil: "#D8B48C", hor: "#FFD69A", sol: [-0.55, 0.3, -0.78], solC: "#FFC674", nuages: 0.72, halo: 0.55, disque: 1.7 }, hemi: ["#F0DCC4", "#9A8C68", 0.86], soleil: { dir: [-0.86, 0.36, 0.34], c: "#FFC07A", i: 2.2, ombre: 0.62 }, appoint: ["#FFE8D0", 0.24] };
const MALADE: Eclairage = { ...HEURE.or, ciel: { ...HEURE.or.ciel, zen: "#8AA0BE", mil: "#DCCBB0", hor: "#F6E2BE", nuages: 0.62, disque: 0.6 }, hemi: ["#F2E6D4", "#A49A78", 0.88], soleil: { ...HEURE.or.soleil, dir: [-0.8, 0.5, 0.2], c: "#FFDCAE", i: 1.7 }, lampes: [la([15.9, 2.0, 39.8], "#FFC46A", 5, 7)] };
const SOIR: Eclairage = { ...HEURE.soir, lampes: [la([LANTERNE_SOIR[0], 1.0, LANTERNE_SOIR[2]], "#FFB45A", 11, 10), la([16.2, 2.6, 0.4], "#FFC890", 4, 9)] };
const AUBE: Eclairage = { ...HEURE.aube, soleil: { ...HEURE.aube.soleil, dir: [0.72, 0.44, 0.52] } };
const hex = (a: string, b: string, k: number): string => "#" + [1, 3, 5].map((i) => Math.round(mel(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k)).toString(16).padStart(2, "0")).join("");
/** Fondu d'une heure à l'autre, en dix marches (les lampes de `a` restent). */
function fonduE(a: Eclairage, b: Eclairage, k0: number): Eclairage {
  const k = Math.round(borne(k0) * 10) / 10; if (k <= 0) return a; const c = a.ciel, e = b.ciel, n = (x?: number, y?: number) => mel(x ?? 0, y ?? 0, k), v = (x: V3, y: V3): V3 => [mel(x[0], y[0], k), mel(x[1], y[1], k), mel(x[2], y[2], k)];
  return { ...a, ciel: { ...c, zen: hex(c.zen, e.zen, k), mil: hex(c.mil, e.mil, k), hor: hex(c.hor, e.hor, k), sol: v(c.sol, e.sol), solC: hex(c.solC, e.solC, k), nuages: n(c.nuages, e.nuages), nuit: n(c.nuit, e.nuit), halo: n(c.halo, e.halo), disque: n(c.disque, e.disque) }, envI: n(a.envI, b.envI), hemi: [hex(a.hemi[0], b.hemi[0], k), hex(a.hemi[1], b.hemi[1], k), n(a.hemi[2], b.hemi[2])], soleil: { ...a.soleil, dir: v(a.soleil.dir, b.soleil.dir), c: hex(a.soleil.c, b.soleil.c, k), i: n(a.soleil.i, b.soleil.i), ombre: n(a.soleil.ombre, b.soleil.ombre) }, appoint: [hex(a.appoint[0], b.appoint[0], k), n(a.appoint[1], b.appoint[1])] };
}
export function eclairage(d: Donnees, T: number): Eclairage {
  const s = H.seg(d, T);
  if (s === "MAL") return MALADE;
  if (s === "CRE-2" || s === "REF-2") return BAS_SOLEIL;
  if (s === "CRE-3" || s === "REF-3" || s === "RIT" || s === "DIT" || s === "CHE") return HEURE.orage;
  if (s === "SOI-1") return { ...HEURE.soir, soleil: { ...HEURE.soir.soleil, dir: [-0.8, 0.4, -0.45] } };
  if (s === "SOI-4") return fonduE(SOIR, HEURE.nuit, 0.55 * av(d, T, s));
  if (s.startsWith("SOI")) return SOIR;
  if (s === "AUB-2") return { ...AUBE, ciel: { ...AUBE.ciel, sol: [0.993, 0.1, -0.045], halo: 0.75, disque: 2.2 } };
  if (s === "AUB-5" || s === "AUB-6") return fonduE(AUBE, HEURE.or, s === "AUB-5" ? 0.2 : 0.3);
  if (s.startsWith("AUB")) return AUBE;
  return BEAU;
}

// ------------------------------------------------------------------ La terre
/** L'éruption : les formules de l'ouverture ; `v` > 1 = plus lente (la deuxième fois). `T` = secondes depuis le jaillissement. */
const eruption = (T: number, v = 1) => { const u = T / v; return { k: mel(0.32, 1, lisse(borne((u + 0.42) / 0.72))), b: u < 0.36 ? mel(0.5, 1.25, lisse(borne((u + 0.2) / 0.5))) : mel(1.25, 0.34, lisse(borne((T - 0.36 * v) / 1.5))), r: 1 - 0.75 * lisse(borne((T - 0.9) / 2.4)) }; };
/** Remplissage `k`, bombé `b`, bouillonnement `r` de la fosse de maman. */
export function terreA(d: Donnees, T: number, s: Seg): { k: number; b: number; r: number } {
  const k = K(d), calme = { k: 1, b: 0.34, r: 0 }, creuse = (c: Cre, a: number, b: number) => ({ k: mel(a, b, borne((T - tCre(d, c)) / (finDe(d, c) - tCre(d, c)))), b: 0.34, r: 0 });
  switch (s) {
    case "MON": case "VIL": case "DES": return { k: 0, b: 0.34, r: 0 };
    case "CRE-1": return creuse(s, 0.44, 0.93);
    case "REF-1": { const u = k01(T, k.remonte - 0.35, k.dun + 0.3); return { k: 1, b: mel(0.34, 1.32, u), r: 0.75 * k01(T, k.remonte - 0.3, k.dun) }; }
    case "PLU": return { k: 1, b: T < k.e1 ? mel(1.32, 1.05, k01(T, k.e1 - 0.3, k.e1 - 0.06)) + 0.35 * k01(T, k.e1 - 0.06, k.e1) : mel(1.4, 0.34, lisse(borne((T - k.e1 - 0.1) / 1.5))), r: T < k.e1 ? 0.8 : 1 - 0.7 * lisse(borne((T - k.e1 - 0.5) / 1.2)) };
    case "CRE-2": return creuse(s, 1, 0.42);
    case "CRE-3": return creuse(s, 1, 0.4);
    case "REF-2": return eruption(T - k.e2, 1.45);
    case "REF-3": return eruption(T - k.e3);
    case "RIT": case "DIT": case "CHE": return { k: 1, b: 0.34, r: s === "RIT" ? 0.25 * (1 - av(d, T, s)) : 0 };
    case "AUB-1": case "AUB-2": return { k: 0.2, b: 0.12, r: 0 };
    case "AUB-3": return { k: mel(0.2, 1, lisse(av(d, T, s) * 1.02) * 0.9 + 0.1 * av(d, T, s)), b: 0.12, r: 0 };
    case "AUB-4": case "AUB-5": case "AUB-6": return { k: 1, b: 0.1, r: 0 };
    default: return calme;
  }
}
const mobile = (d: Donnees, T: number, _ou: string): ListeO => {
  const L = liste(), s = H.seg(d, T);
  if (s === "MAL") return L;
  const t = terreA(d, T, s); terre(L, "maman", t.k, T, t.r, { bosse: t.b });
  if (s === "MON") cercueil(L, cercueilMonte(d, T), { couronne: true });
  if (s === "VIL" || s === "DES") cercueil(L, tr(null, [FM.x, yDescente(d, T), FM.z]), { couronne: true });
  if (s === "AUB-3") cercueil(L, tr(null, [FM.x, -FM.D + 0.52, FM.z]), { couronne: true, nom: false });
  if (s === "HAB") for (const h of HABITUE) if (h.assis) pliant(L, [h.x, 0, h.z + 0.02], PI);
  return L;
};

// ------------------------------------------------------------------ Quelle cloche sonne, et quand
/** Coups isolés : le tout premier (chapitre 3), puis les trois derniers du soir. */
export const COUPS_SOIR = (d: Donnees): number[] => { const k = K(d); return [deb(d, "SOI-1") + 0.35, deb(d, "SOI-1") + 2.0, deb(d, "SOI-2") + 1.35, k.finPas + 0.3]; };
/** Sonnerie continue (même pas que dans l'ouverture : 0,8 s) : instant de la première frappe, ou `null`. */
export function volee(d: Donnees, s: Seg): number | null { const k = K(d); if (s === "REF-1") return k.dun; if (s === "PLU") return k.e1 - 0.4; if (s === "HAB" || s === "CRE-2") return k.e1 - 0.4; if (s === "REF-2") return k.e2 - 0.56; if (s === "CRE-3") return k.e2 - 0.56; if (s === "REF-3" || s === "RIT" || s === "DIT" || s === "CHE") return k.e3 - 0.56; return null; }
function clocheMaman(L: ListeO, d: Donnees, T: number, s: Seg, cam: V3): void {
  const k = K(d), v = volee(d, s);
  if (v !== null) return sonne(L, "maman", T, v, v + 60, cam, { pose: false, force: 0.9, amp: 0.7 });
  if (s.startsWith("SOI")) return sonne(L, "maman", T, 0, 0, cam, { coups: COUPS_SOIR(d), force: 0.95, r: 4.6 });
  if ((s === "CLO" || s === "COU") && T >= k.sonne - 0.16) return sonne(L, "maman", T, 0, 0, cam, { coups: [k.sonne], pose: false, force: 1, r: 6.5 });
  // muette ; elle frémit dès « et là… »
  const f = s === "FLE" || s === "CLO" ? k01(T, k.la - 0.1, k.sonne - 0.2) : 0; clocheBronze(L, [AM[0], 2.23, AM[2]], 0, 0.02 * Math.sin(T * 1.5) + 0.13 * f * Math.sin((T - k.la) * 17), 1, [AM[0] - 0.72, 0.95, AM[2] - 0.02]);
  if (f > 0.05) halo(L, CM, cam, 0.9 + 0.5 * f, 0.22 * f, true);
}

// ------------------------------------------------------------------ Ce qui bouge
/** Les pelletées qui volent : `vers` 1 = du tas vers la fosse, -1 = de la fosse vers le tas. */
function pelletees(L: ListeO, d: Donnees, T: number, s: Cre): void {
  const t0 = tCre(d, s), p = PER[s], vers = s === "CRE-1" ? 1 : -1, A: V3 = vers > 0 ? [12.5, 1.25, -1.9] : [13.0, 1.2, -1.9], B: V3 = vers > 0 ? [FM.x - 0.1, -0.3, FM.z + 0.7] : [11.3, 0.7, -3.4];
  for (let n = 0; n < 5; n++) { const a = t0 + (n + 0.68) * p; for (let i = 0; i < 16; i++) { const u = (T - a - 0.012 * i) / 0.42; if (u < 0 || u > 1) continue; const g = n * 31 + i, e = 0.12 + 0.16 * alea(g * 3), dx = 0.5 * (alea(g * 5) - 0.5), dz = 0.7 * (alea(g * 7) - 0.5); bx(L, [mel(A[0], B[0] + dx, u), mel(A[1], B[1], u) + (2.4 + 0.9 * alea(g)) * u * (1 - u), mel(A[2], B[2] + dz, u)], [e, e * 0.8, e], [TERRE, TERRE2, "#6E4E32"][g % 3], "platre", [u * 5 + i, u * 4, 0], null, undefined, false); } }
}
/** La pelle que la terre rend, la troisième fois : elle sort de la fosse et se plante derrière Armand. */
function pelleRendue(L: ListeO, T: number): void {
  const u = borne((T - 0.02) / 0.82); if (T < 0.02) return; const A: V3 = [FM.x - 0.5, 0.3, FM.z + 0.9];
  pelleObjet(L, u >= 1 ? tr(null, PELLE, [R_PELLE[0] + 0.12 * Math.exp(-(T - 0.84) / 0.12) * Math.sin((T - 0.84) * 40), R_PELLE[1], R_PELLE[2]]) : tr(null, [mel(A[0], PELLE[0], u), mel(A[1], PELLE[1], u) + 14 * u * (1 - u), mel(A[2], PELLE[2], u)], [R_PELLE[0] + (1 - u) * 2 * PI, R_PELLE[1] * u, R_PELLE[2] + (1 - u) * PI * 2]));
}
/**
 * La gerbe de l'ouverture, sans les fleurs qui passeraient à moins de `r` u de l'objectif (rien devant un visage). Sa couronne (les 18 dernières boîtes, les 9 dernières boules) s'arrête à 0,64 u
 * du sol dans l'ouverture, qui coupe avant : ici on la laisse finir sa chute, ou on l'enlève (`posee` faux : le soir, elle est sur le cercueil).
 */
function gerbeLoin(L: ListeO, T: number, cam: V3, r: number, posee = true): void {
  const G = liste(), u = T + 0.12, Y = (t: number) => 0.5 + 6.1 * t - 3.5 * t * t, dy = u > 1.72 ? Math.max(0.05, Y(u)) - Y(1.72) : 0; gerbe(G, T);
  for (const q of ["b", "c", "s"] as const) G[q].forEach((x, i) => { const e = x.m.elements; if ((q === "b" && i >= G.b.length - 18) || (q === "s" && i >= G.s.length - 9)) { if (!posee) return; e[13] += dy; } if (r <= 0 || Math.hypot(e[12] - cam[0], e[13] - cam[1], e[14] - cam[2]) > r) (L[q] as unknown[]).push(x); });
}
function effets(d: Donnees, T: number, cam: { pos: V3; look: V3; fov: number }, _ou: string): ListeO {
  const L = liste(), s = H.seg(d, T), k = K(d), c = cam.pos, lx = cam.look, soirA = s.startsWith("SOI"), aubeA = s.startsWith("AUB"), gris = eclairage(d, T) === HEURE.orage;
  cloches(L, T, { maman: s !== "MAL", sauf: ["maman"], vent: gris ? 0.9 : soirA ? 0.25 : aubeA ? 0.2 : 0.35 }); if (s !== "MAL") { if (aubeA) clocheBronze(L, [AM[0], 2.23, AM[2]], 0, 0.02 * Math.sin(T * 1.2), 1, [AM[0] - 0.72, 0.95, AM[2] - 0.02]); else clocheMaman(L, d, T, s, c); }
  vitraux(L, gris ? 0.7 : soirA ? 1.2 : 0.5, c);
  envol(L, T, [mel(c[0], lx[0], 0.5), Math.min(c[1], 2) - 1.5, mel(c[2], lx[2], 0.5)], "automne", gris ? 44 : aubeA ? 16 : 22, gris ? 1.6 : s === "CRE-2" || s === "REF-2" ? 1.2 : 0.6);
  const gens = fond(d, T, s); if (gens.length) { foule(L, gens, T, { noir: true, visage: true, lueur: 1 }); parapluiesFond(L, d, T, s, gens); }
  if (s === "MAL") { linge(L, T); fumee(L, CHEMINEE, T, c, 0.9); halo(L, [16.7, 1.9, 39.83], c, 1.5, 0.3, true); return L; }
  if (s === "MON") fumee(L, CHEMINEE, T, c, 0.5);
  if (s === "VIL" || s === "DES") for (const q of cordes(d, T)) corde(L, q.g, q.dd, q.z, yDescente(d, T), borne((T - deb(d, "DES")) / 4));
  if (["VIL", "DES", "CRE-1", "FLE", "CLO", "COU", "REF-1", "PLU"].includes(s) && s !== "CRE-1") pelleObjet(L, tr(null, PELLE, R_PELLE));
  if (s === "CRE-1" || s === "CRE-2" || s === "CRE-3") pelletees(L, d, T, s);
  // ---- les fleurs posées, puis recrachées
  const t = terreA(d, T, s);
  if (s === "FLE" || s === "CLO" || s === "COU" || s === "REF-1" || (s === "PLU" && T < k.e1 - 0.2)) {
    const remue = t.r > 0.05 ? 0.06 * Math.sin(T * 22) * t.r : 0; fleursPosees(L, t.b + remue, 18); if (T >= lacheFleurs(d)) bouquet(L, tr(null, [14.72, 0.12 + 0.62 * t.b + remue, -3.3], [0.25, 1.2, 1.25]), 9, ["#FFFFFF", "#F6F2EA", "#F7DC4A"], 0.95);
  }
  if (s === "REF-1") { eclats(L, T, k.dun + 0.02, [FM.x, 0.5, FM.z + 0.8], { n: 40, v: 3.6, dir: [0, 0.9, 0.6], c: TERRES, k: "platre", e: 0.2, plat: false, g: 11 }); eclats(L, T, k.remonte - 0.1, [FM.x, 0.4, FM.z], { n: 22, v: 2.4, dir: [0, 0.8, 0.3], c: TERRES, k: "platre", e: 0.16, plat: false, g: 90 }); }
  if (["PLU", "HAB", "CRE-2", "REF-2", "CRE-3"].includes(s)) gerbeLoin(L, T - k.e1, c, s === "REF-2" ? 0 : 2.6);
  if (s === "PLU") for (const q of [-0.1, 0.1]) eclats(L, T, k.e1 + q, [FM.x, 0.4, FM.z + 0.5], { n: 34, v: 4.4, dir: [0, 1.2, 0.3], c: TERRES, k: "platre", e: 0.2, plat: false, g: Math.round(q * 100) + 40 });
  if (s === "REF-2") { saute(L, T, k.e2 - 0.1, 16, 5.2); for (const q of [-0.18, 0.14]) eclats(L, T, k.e2 + q, [FM.x, 0.35, FM.z + 0.8], { n: 42, v: 4.4, dir: [0, 1.0, 0.7], c: TERRES, k: "platre", e: 0.22, plat: false, g: q < 0 ? 111 : 203 }); }
  if (["REF-3", "RIT", "DIT", "CHE"].includes(s)) {
    const u = T - k.e3; gerbeLoin(L, u, c, s === "REF-3" ? 0 : 2.6); if (s === "REF-3") pelleRendue(L, u); else pelleObjet(L, tr(null, PELLE, R_PELLE));
    if (u < 2.6) for (const t0 of [-0.14, 0.06, 0.24]) eclats(L, u, t0, [FM.x, 0.35, FM.z + 0.8], { n: 46, v: 5.2, dir: [0, 1.1, 0.75], c: TERRES, k: "platre", e: 0.24, plat: false, g: Math.round(t0 * 100) + 50 });
    if (s === "REF-3") eclats(L, u, 0.84, [PELLE[0], 0.08, PELLE[2]], { n: 14, v: 1.8, dir: [0, 0.8, 0], c: TERRES, k: "platre", e: 0.12, g: 7 });
  }
  if (["REF-1", "PLU", "REF-2", "REF-3", "RIT", "DIT", "CHE"].includes(s)) for (let i = 0; i < 5; i++) vapeur(L, [FM.x - 0.8 + 0.4 * i, 0.25, FM.z - 1.4 + 0.75 * i], T + i, c, { n: 5, h: 1.6, r: 0.6, force: 0.34 * (s === "REF-1" ? t.r : 1), vite: 0.7 });
  if (s === "HAB") { vapeur(L, [TASSE[0] + 0.3, TASSE[1] + 0.2, TASSE[2]], T, c, { n: 5, h: 0.8, r: 0.22, force: 0.5 * k01(T, k.habitude - 0.2, k.habitude + 0.2) }); for (let i = 0; i < 4; i++) fleur(L, tr(null, [HABITUE[1].x + 0.16 * (i - 1.5), 2.72 - (i % 2) * 0.05, HABITUE[1].z - 0.1 + 0.12 * (i % 2)], [1.2, i * 1.7, 0.2]), i === 2 ? "#F7DC4A" : "#FFFFFF", 0.8); }
  // ---- le soir
  if (s === "SOI-1") { fenetres(L, 1); for (let i = 0; i < 6; i++) fumee(L, [-46 + 18 * i, -25.5, 150 + 9 * (i % 3)], T + i * 3, c, 0.7); }
  if (s === "SOI-2" || s === "SOI-3" || s === "SOI-4") { lanterne(L, tr(null, LANTERNE_SOIR), 1); halo(L, [LANTERNE_SOIR[0], 0.4, LANTERNE_SOIR[2]], c, 1.4 + 0.05 * Math.sin(T * 9), 0.3, true); lanternes(L, T, 0.85, c); brume(L, T, lx, s === "SOI-4" ? 0.12 + 0.12 * av(d, T, s) : 0.1); couronne(L, tr(null, [17.9, 1.36, -4.55]), 0.5); gerbeLoin(L, 99, c, 0, false); }
  // ---- l'aube
  if (aubeA) {
    brume(L, T, lx, s === "AUB-1" || s === "AUB-2" ? 0.28 : 0.12, [FM.x, FM.z, 4]); const a4 = av(d, T, "AUB-4"), c4 = s === "AUB-4" ? lisse(a4 * 1.04) * 0.75 + 0.25 * a4 : s === "AUB-5" || s === "AUB-6" ? 1 : 0;
    if (s === "AUB-3" || s === "AUB-4") grains(L, T, s === "AUB-3" ? 0.3 + 0.7 * av(d, T, s) : 1 - k01(T, k.couverture - 0.6, k.couverture + 0.2)); if (c4 > 0) couverture(L, c4, T);
    if (c4 > 0.6) pousse(L, [FM.x, 0.2, FM.z], s === "AUB-4" ? 0.3 * k01(T, k.couverture + 0.15, finDe(d, "AUB-4")) : s === "AUB-5" ? mel(0.3, 1, k01(T, deb(d, "AUB-5"), k.refuse + 0.75)) : 1, T);
    for (let i = 0; i < 14; i++) { const u = (T * 0.13 + alea(i * 3)) % 1, p: V3 = [FM.x + 7 * (alea(i * 5) - 0.5), 0.3 + 2.4 * u, FM.z + 6 * (alea(i * 7) - 0.5)]; halo(L, p, c, 0.09, 0.7 * Math.sin(PI * u), true); }
    if (s === "AUB-2") halo(L, [c[0] + 27.8, c[1] + 2.9, c[2] - 1.3], c, 9, 0.55 * (0.7 + 0.3 * av(d, T, s)), true);
  }
  return L;
}
export const LIEU: LieuLC = { id: "enterrement", ou: ouA, acteurs: jeu, fixe, mobile, effets, lumiere: (d, T) => eclairage(d, T) };
