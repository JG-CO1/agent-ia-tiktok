/**
 * Lieu « borne » : la place ronde, la Borne, le vieux mur qui se fend, l'école sous la pluie dans la bille. Film et Short n°1. PUR.
 * Instants : `coupe.ts` ; décor : `decor.ts` ; qui joue : `jeu.ts` ; objets et effets : `objets.ts` ; textures : `toile.ts` ; caméras : `plans.ts` ; bruitages : `sons.ts`.
 */
import { feuilles, impacts, pluie, poussiere } from "../../../atelier/decors";
import { liste, pq, sp, type ListeO } from "../../../atelier/dessin";
import type { Eclairage, Lampe } from "../../../atelier/Scene";
import { PI, alea, borne, k01, lisse, mel, tr, type V3 } from "../../../fleurs/poses";
import { HEURE, bille, billes, chiffre, cielOublies, eclat, film, lueur, onde, ou as corps, paume, passants, tourLoin, type ActeurM, type Cam3, type Donnees, type LieuAtelier, type Passant } from "../../commun";
import { coupes } from "../../doux";
import { cour, effetsE, enCour, lumiereE, murE } from "./entrainement";
import { K, ouDe, pas, type Ou } from "./coupe";
import { CADRAN, EMPREINTE, FEUX, TABLEAU, Z_FAC, feuBorne, mur, place, sousLaPluie } from "./decor";
import { H_DAME, P_MUR, banc, billeDonnee, billeNino, billesTour, dons, jeu, niveaux, placeChien, qui, trajetBille, type Souvenir } from "./jeu";
import { texAnneau } from "./toile";
import { centBilles, vision, visionCuisine, visionMaman, visionVelo } from "./visions";
import { bancBorne, cadran, chien, cire, collier, echardes, laisse, lumiereFissure, morceaux, ondePaves, poussieres, verre } from "./objets";

// ------------------------------------------------------------------ Lumières
const TOUR: V3 = [13, -4, -96];
const lampes = (c: string, i: number, dd = 13): Lampe[] => FEUX.map((p) => ({ p, c, i, dd }));
const JOUR: Eclairage = { ...HEURE.jour, soleil: { dir: [0.45, 0.8, 0.62], c: "#FFF2DC", i: 2.3, ombre: 0.62 }, appoint: ["#FFF6EC", 0.2] };
/** Le soir, sur la place : ciel lilas et pêche derrière le mur, lumière douce sur les visages. */
const SOIR: Eclairage = { ...HEURE.aube, ciel: { ...HEURE.aube.ciel, zen: "#5E7EC8", mil: "#C6A8D0", hor: "#FFD2C2", sol: [0.02, 0.2, -0.98], solC: "#FFD8C8", halo: 0.55, disque: 0, nuages: 0.5, nuit: 0.1 }, envI: 0.44, hemi: ["#D8CCF0", "#A0909E", 0.96], soleil: { dir: [0.5, 0.62, 0.66], c: "#FFDCCB", i: 1.75, ombre: 0.55 }, appoint: ["#FFEDE4", 0.26], lampes: lampes("#FFE2C4", 4, 10) };
/** La nuit de la fin : bleue et lisible. */
const NUIT: Eclairage = { ...HEURE.nuit, envI: 0.4, hemi: ["#A6BAF6", "#535C84", 1.05], soleil: { dir: [0.42, 0.8, 0.45], c: "#BCCCFF", i: 1.65, ombre: 0.5 }, lampes: lampes("#DCE8FF", 5, 11) };
/** Mélange de deux heures, par neuvièmes (peu de ciels différents à garder en mémoire). */
const memoE = new Map<string, Eclairage>();
const hx = (a: string, b: string, k: number): string => `#${[1, 3, 5].map((i) => Math.round(mel(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k)).toString(16).padStart(2, "0")).join("")}`;
function entre(cle: string, a: Eclairage, b: Eclairage, k0: number): Eclairage {
  const n = Math.round(borne(k0) * 9), id = `${cle}${n}`; let e = memoE.get(id); if (e) return e; const k = n / 9, v = (x: V3, y: V3): V3 => [mel(x[0], y[0], k), mel(x[1], y[1], k), mel(x[2], y[2], k)], A = a.ciel, B = b.ciel;
  e = { ciel: { zen: hx(A.zen, B.zen, k), mil: hx(A.mil, B.mil, k), hor: hx(A.hor, B.hor, k), sol: v(A.sol, B.sol), solC: hx(A.solC, B.solC, k), halo: mel(A.halo, B.halo, k), disque: 0, nuages: mel(A.nuages, B.nuages, k), eclair: 0, nuit: mel(A.nuit ?? 0, B.nuit ?? 0, k) }, envI: mel(a.envI, b.envI, k), hemi: [hx(a.hemi[0], b.hemi[0], k), hx(a.hemi[1], b.hemi[1], k), mel(a.hemi[2], b.hemi[2], k)], soleil: { dir: v(a.soleil.dir, b.soleil.dir), c: hx(a.soleil.c, b.soleil.c, k), i: mel(a.soleil.i, b.soleil.i, k), ombre: 0.55 }, appoint: [hx(a.appoint[0], b.appoint[0], k), mel(a.appoint[1], b.appoint[1], k)], lampes: (b.lampes ?? []).map((l) => ({ ...l, i: l.i * k })) };
  memoE.set(id, e); return e;
}
/** Le soir gris-bleu du chapitre 3 : la couleur est partie de lui, et un peu de la place. */
const TARD: Eclairage = { ...entre("t", SOIR, NUIT, 0.5), lampes: lampes("#E4ECFF", 5, 11) };
/** Trois jours en une seconde et demie : la nuit passe trois fois (deux passages par seconde au plus), puis un soir clair. */
export const nuitPasse = (d: Donnees, T: number): number => { const n = K(d).neuf, c = (n.neuf - n.jours) / 3, a = n.jours - 0.1; if (T < a) return 0; if (T > a + 3 * c) return 0.55 * k01(T, n.neuf + 0.3, n.velo + 0.4); return 0.8 * (0.5 - 0.5 * Math.cos((2 * PI * (T - a)) / c)); };
const PLUIE: Eclairage = { ...HEURE.pluie, lampes: [{ p: [0, 3.3, Z_FAC + 1.6], c: "#FFE6C8", i: 6.5, dd: 9 }, { p: [-3.6, 2.8, Z_FAC + 1.1], c: "#FFE6C8", i: 3, dd: 6 }, { p: [3.6, 2.8, Z_FAC + 1.1], c: "#FFE6C8", i: 3, dd: 6 }] };
function lumiere(d: Donnees, T: number, o: string): Eclairage {
  if (o === "cour") return lumiereE(d, T);
  if (o === "pluie") return PLUIE;
  if (o === "nuit") { const n = K(d).nuit, k = k01(T, n.allume, n.allume + 0.5), base = NUIT.lampes!.map((l) => ({ ...l, i: l.i * (1 - 0.6 * k) })); return { ...NUIT, lampes: [{ p: [0, 2.7, 2.6], c: "#9CCBFF", i: 24 * k, dd: 13 }, { p: [0, 1.5, 1.6], c: "#9CCBFF", i: 7 * k, dd: 7 }, ...base].slice(0, 6) as Lampe[] }; }
  if (o === "neuf" || o === "encore") {
    const e = o === "encore" ? TARD : entre("j", JOUR, NUIT, nuitPasse(d, T)); let f = 0; for (const x of dons(d)[o]) if (x.plus !== undefined) f = Math.max(f, k01(T, x.plus - 0.05, x.plus + 0.08) * (1 - k01(T, x.plus + 0.12, x.plus + 0.42)));
    return { ...e, lampes: [{ p: [0.25, 2.4, 1.8] as V3, c: "#A8D0FF", i: 1.2 + 4 * Math.round(8 * f) / 8, dd: 7 }, ...(e.lampes ?? [])].slice(0, 6) };
  }
  const base = o === "jour" ? JOUR : SOIR, q = K(d), b: Lampe[] = [...(base.lampes ?? [])];
  const s = pas(d, T) === "regle" ? { a: q.regle.contact, b: q.regle.plus } : { a: q.premier.contact, b: q.non.plus }, f = Math.max(0.35 * k01(T, s.a, s.a + 0.3) * (1 - k01(T, s.b + 0.8, s.b + 1.8)), k01(T, s.b - 0.05, s.b + 0.12) * (1 - k01(T, s.b + 0.4, s.b + 1.6)));
  if (f > 0.02 && o !== "mur") b.unshift({ p: [0.25, 2.4, 1.6], c: "#A8D0FF", i: Math.round(20 * 5 * f) / 20, dd: 7 });
  if (o === "mur") { const k = k01(T, q.mur.craque + 0.12, q.mur.craque + 0.6); if (k > 0) b.unshift({ p: [0.9, 5.2, -9.4], c: "#FFD6C0", i: 26 * k, dd: 18 }); }
  return { ...base, lampes: b.slice(0, 6) };
}

// ------------------------------------------------------------------ Ce qui bouge et se touche
function etatMur(d: Donnees, T: number): [number, number, number] { const c = K(d).mur.craque, u = borne((T - c - 0.42) / 0.85); return [borne((T - c) / 0.34), k01(T, c + 0.1, c + 0.5), u * u * (1 - 0.0 * u)]; }
function mobile(d: Donnees, T: number, o: string): ListeO {
  const L = liste();
  if (o === "jour") bancBorne(L, banc(d, T));
  if (o === "mur") mur(L, ...etatMur(d, T)); if (o === "cour") murE(L, d, T);
  return L;
}

// ------------------------------------------------------------------ Effets
const PASSANTS: Array<[number, number, number, number]> = [[-8.6, 7.2, 0.9, 1], [8.9, 5.8, -1.2, 3], [-6.2, -9.6, 0.3, 5], [6.9, -9.8, -0.4, 8], [10.2, 2.0, -1.6, 9], [-10.0, -3.6, 1.4, 10]];
function monde(L: ListeO, d: Donnees, T: number, cam: Cam3, soir: boolean): void {
  tourLoin(L, TOUR, { a20: soir ? 0.5 : 0.25, a40: soir ? 0.5 : 0.25, a60: soir ? 0.5 : 0.25, haut: 1, ech: 0.62, ry: -0.18, cam: cam.pos, T });
  cielOublies(L, T, { centre: [0, 6, -40], rayon: 90, k: soir ? 0.55 : 0.28, n: 160 });
  // un passant ne revient au début de son trajet qu’à une coupe, jamais sous nos yeux
  let n0 = 0; for (const c of coupes(d)) if (c <= Math.floor(T * 30 + 1e-4)) n0 = c;
  const T0 = n0 / 30;
  const G: Passant[] = PASSANTS.map(([x, z, ry, i], k) => { const v = T * 0.55 + k * 3.1 - 9 * Math.floor((T0 * 0.55 + k * 3.1) / 9), a = ry + 0.6; return { p: [x + Math.sin(a) * (v - 4.5) * 0.5, 0, z + Math.cos(a) * (v - 4.5) * 0.5], ry: a, i, phase: T * 4.4 + k, bras: k % 2 ? "bas" : "baisse" } as Passant; });
  passants(L, G.filter((g) => Math.hypot(g.p[0] - cam.pos[0], g.p[2] - cam.pos[2]) > 4), T);
  feuilles(L, T, { c: [0, 3.5, -6.5], s: [22, 7, 9] }, 14, ["#A8BE8A", "#8AA878", "#C6CE9A"], 0.55); poussiere(L, T, { c: [0, 3, 1], s: [14, 6, 10] }, 40, soir ? "#FFE4D6" : "#FFFFFF", 0.8);
  for (let i = 0; i < 4; i++) { const a = T * 0.35 + i * 1.7, p: V3 = [-3 + 7 * Math.sin(a + i), 12.5 + 1.2 * Math.sin(a * 1.7), -20 + 5 * Math.cos(a)], w = Math.sin(T * 9 + i * 2) * 0.5; for (const s of [-1, 1]) L.b.push({ m: tr(tr(null, p, [0, -a, s * w], 1, "YXZ"), [s * 0.28, 0, 0], undefined, [0.56, 0.04, 0.2]), c: "#5A6478", k: "sans", nom: false }); }
}
function dessineBille(L: ListeO, b: Souvenir | null, T: number, cam: Cam3, s: number): void {
  if (!b) return; bille(L, b.p, { T, cam, k: b.k, dedans: b.dedans, taille: b.taille }); lueur(L, b.p, cam.pos, 0.9, 0.35 * b.k);
  for (let i = 0; i < 9; i++) { // elle laisse une traîne d'étincelles
    const u = (T * 1.6 + i / 9) % 1, a = i * 2.4 + T * 2.2, r = 0.24 + 0.2 * u, e = 0.035 * (1 - u) * (b.taille / 0.38); if (e < 0.004) continue; sp(L, [b.p[0] + Math.cos(a) * r, b.p[1] - (0.1 + 0.7 * u) * (0.4 + 1.2 * borne(b.part * 2)) + 0.12 * Math.sin(a), b.p[2] + Math.sin(a) * r], [e, e, e], "#E6F2FF", "lum", undefined, null, 1.2);
  }
  eclat(L, [EMPREINTE[0], EMPREINTE[1], EMPREINTE[2] + 0.2], T, s, { cam, force: 0.7, n: 14 });
}
/** La Borne vit : main creusée, rainure, cadran. `c` = main posée, `s` = sortie, `p` = « Plus un ». */
function vieBorne(L: ListeO, T: number, cam: Cam3, c: number, s: number, p: number, nets: ActeurM[] = []): void {
  const lit = libre(cam, nets);
  const m = Math.max(0.12 + 0.05 * Math.sin(T * 1.6), k01(T, c - 0.02, c + 0.25) * (1 - 0.8 * k01(T, s + 0.4, s + 1.2))), v = k01(T, c + 0.1, c + 0.45) * (1 - k01(T, p + 0.9, p + 1.6)), q = k01(T, p - 0.06, p + 0.08) * (1 - 0.75 * k01(T, p + 0.8, p + 1.8));
  feuBorne(L, { main: m, monte: v, cadran: Math.max(0.12, 0.3 * v, q) }); cadran(L, "+1", Math.max(0.16, q) * lit); if (q > 0.1) lueur(L, [CADRAN[0], CADRAN[1], CADRAN[2] + 0.1], cam.pos, 1.5, 0.75 * q); eclat(L, [CADRAN[0], CADRAN[1], CADRAN[2] + 0.12], T, p, { cam, force: 0.9, n: 18 });
}
export const FOND_VERRE: [string, string, string] = ["#8FA4DC", "#C9B4D8", "#8E93B4"];
/** Le rond clair de la bille : [diamètre, x, y] à l'écran. Il s'ouvre quand on entre, puis la bille s'éloigne avec tout ce qu'elle contient. */
export function rond(d: Donnees, T: number): [number, number, number] {
  const q = K(d).pluie, F = film(d), g = F ? 2.95 : 1.62, ent = k01(T, q.a - 0.1, q.a + 0.45), part = borne((T - q.loin) / (q.fin - q.loin + (F ? 0.35 : 0.5))), w = part * part;
  return [mel(0.5, g, ent) * mel(1, 0.3, w), 0.5 + (F ? 0.0 : -0.12) * w, 0.47 - 0.14 * w];
}
function effets(d: Donnees, T: number, cam: Cam3, o: string): ListeO {
  const L = liste(), q = K(d), A = jeu(d, T), p = pas(d, T);
  if (o === "cour") { effetsE(L, d, T, cam, A); return L; }
  if (o === "pluie") {
    const zc = Math.min(4.8, cam.pos[2] - 2.6); pluie(L, T, { c: [0, 4.4, 0.3 + zc / 2], s: [20, 9.6, zc] }, 260, "#DDE9F6", 0.1, 12); pluie(L, T, { c: [-9, 4.4, -1], s: [11, 9.6, 5] }, 60, "#DDE9F6", 0.1, 12); pluie(L, T, { c: [9, 4.4, -1], s: [11, 9.6, 5] }, 60, "#DDE9F6", 0.1, 12);
    impacts(L, T, { c: [0, 0.03, 5.2], s: [16, 0, 9.4] }, 46, "#E6F0FA");
    for (let i = 0; i < 26; i++) { const x = -3.2 + (i * 6.4) / 25, u = (T * (1.5 + 0.5 * alea(i)) + alea(i * 7)) % 1; sp(L, [x, 3.72 - 3.7 * u * u, Z_FAC + 3.0], [0.045, 0.16, 0.045], "#E2EEFA", "lisse"); } // le rideau de gouttes de l'auvent
    const e = qui(A, "elio"); if (e) cire(L, e.sq as Parameters<typeof cire>[1], T, k01(T, q.pluie.eff0, q.pluie.eff1), 1 - k01(T, q.pluie.arrive - 0.15, q.pluie.arrive + 0.2));
    if (e) for (let i = 0; i < 10; i++) { const u = (T * 1.8 + alea(i)) % 1, h = corps(e, "tete"); sp(L, [h[0] + (alea(i * 3) - 0.5) * 0.9, h[1] - 0.2 - 1.6 * u * u, h[2] + 0.42 * (alea(i * 5) - 0.2)], [0.035, 0.07, 0.035], "#D6E8FA", "lisse"); }
    if (T > q.pluie.poing - 0.02) { eclat(L, [0.06, 1.16, -0.86], T, q.pluie.poing, { cam, force: 0.45, n: 10 }); onde(L, [0.06, 1.16, -0.8], 0, T, q.pluie.poing, { r: 0.8, duree: 0.4, n: 1 }); }
    for (const n of niveaux(d, T, A)) chiffre(L, n.a, n.v, T, cam, { id: n.id, k: net(n.id, n.a, cam, film(d), A) });
    const [dm, x, y] = rond(d, T); verre(L, cam, dm, x, y, FOND_VERRE);
    return L;
  }
  if (o === "nuit") { fin(L, d, T, cam); return L; }
  monde(L, d, T, cam, o !== "jour");
  for (const n of niveaux(d, T, A)) chiffre(L, n.a, n.v, T, cam, { id: n.id, roule: n.roule, k: (n.k ?? 1) * (p === "neuf" && n.id[0] === "h" ? 1 - k01(T, q.neuf.velo - 0.1, q.neuf.velo + 0.1) * (1 - k01(T, q.neuf.chaque, q.neuf.chaque + 0.2)) : 1) * net(n.id, n.a, cam, film(d), A) });
  if (p === "regle") {
    const g = q.regle, b = trajetBille(T, { s: g.sortie, h: H_DAME, e: g.plus - 0.42, dedans: "chien" }), ch = placeChien(d, T), M = tr(null, ch.p, [0, ch.ry, 0]), D = qui(A, "dame")!;
    const tete: [number, number] = T > g.plus + 0.6 ? [-1.0, -0.5] : T > g.sortie ? [-0.95, -0.6] : [-0.6 + 0.3 * Math.sin(T * 1.2), -0.2];
    chien(L, M, T, tete, T > g.plus ? 1 : 0.4, ch.assis, ch.ph); laisse(L, corps(D, "mainG"), collier(M));
    vieBorne(L, T, cam, g.contact, g.sortie, g.plus, A); dessineBille(L, b, T, cam, g.sortie); echardes(L, T, g.plus + 0.58);
  } else if (p === "premier" || p === "non") { vieBorne(L, T, cam, q.premier.contact, q.premier.sortie, q.non.plus, A); dessineBille(L, billeNino(d, T), T, cam, q.premier.sortie); if (p === "non") eclat(L, corps(A[0], "tete"), T, q.non.un, { cam, force: 1.0, n: 14 }); }
  else if (p === "mur") {
    const g = q.mur, [f, ov] = etatMur(d, T); vieBorne(L, T, cam, Infinity, Infinity, Infinity, A); ondePaves(L, P_MUR, T, g.onde, 0.42); onde(L, P_MUR, 0, T, g.onde, { r: 7, sol: true, duree: 0.7 });
    lumiereFissure(L, T, f, ov, cam.pos); morceaux(L, T, g.craque); poussieres(L, P_MUR, T, g, cam.pos);
    if (T > g.serre && T < g.craque) { const m = corps(A[0], "mainD"); lueur(L, m, cam.pos, 0.55, 0.5 * k01(T, g.serre + 0.2, g.onde)); }
  }
  if (p === "cent") {
    const g = q.cent, moi = qui(A, "moi"); vieBorne(L, T, cam, Infinity, Infinity, Infinity, A);
    if (moi) centBilles(L, moi.sq as Parameters<typeof centBilles>[1], T, cam, { k: k01(T, g.a + 0.25, g.a + 0.6) * (1 - k01(T, g.si - 0.45, g.si - 0.15)), r: 9 * borne((T - g.a - 0.45) / (g.cent + 0.25 - g.a - 0.45)), or: k01(T, g.dore - 0.75, g.dore + 0.05), tient: borne((T - g.lui) / 1.3) });
    const b = billeDonnee(d, T, A); if (b) { bille(L, b, { T, cam, dedans: "chien", taille: 0.4 * k01(T, g.si, g.si + 0.3) }); lueur(L, b, cam.pos, 0.8, 0.35); }
    const R = qui(A, "receveur"); if (R) eclat(L, corps(R, "torse"), T, g.descend - 0.02, { cam, force: 0.8, n: 14 });
  } else if (p === "neuf" || p === "encore") {
    const D = dons(d)[p], n = q.neuf; let c = Infinity; for (const x of D) if (x.plus !== undefined && T > x.plus - 0.3) c = x.plus; vieBorne(L, T, cam, c - 0.4, c - 0.3, c, A);
    for (const b of billesTour(d, T)) dessineBille(L, b, T, cam, T - b.age);
    if (p === "neuf") {
      const V = VISIONS(d), i = V.findIndex(([a, b]) => T > a - 0.12 && T < b + 0.12);
      if (i >= 0) { const [a, b, th, f] = V[i], k = k01(T, a - 0.1, a + 0.3) * (1 - k01(T, b - 0.3, b + 0.02)), P: V3 = [C_TOUR[0] + 4.3 * Math.sin(th - (i === 2 ? 0.56 : 0.4)), 0, C_TOUR[2] + 4.3 * Math.cos(th - (i === 2 ? 0.56 : 0.4))]; vision(L, P, th - 0.12, k, T, cam, f(T, cam.pos)); }
      // ce qu'il a déjà donné flotte au-dessus de la place, puis monte rejoindre le ciel
      const m = k01(T, n.commence - 0.3, n.fin + 0.3), G: Array<{ p: V3; t: number; k: number }> = []; for (let k = 0; k < 9; k++) { const t0 = n.jours + 0.15 * k; if (T < t0) continue; const a = k * 0.7 + T * 0.35, ap = k01(T, t0, t0 + 0.5); G.push({ p: [C_TOUR[0] + (2.4 + 0.5 * Math.sin(k * 2)) * Math.sin(a), 4.9 + 0.35 * Math.sin(T * 1.1 + k) + 0.16 * k + (4 + k) * m, C_TOUR[2] - 1.2 + 2.4 * Math.cos(a)], t: 0.3 * ap, k: 0.9 * ap }); } billes(L, G, T, cam);
    }
  }
  void paume;
  return L;
}

// ------------------------------------------------------------------ Les trois visions de « neuf »
export const C_TOUR: V3 = [0.4, 1.75, 0.7];
/** Angle de la caméra autour de la Borne : un seul mouvement, du début à la fin du passage. */
export const angleTour = (d: Donnees, T: number, p: "neuf" | "encore"): number => { const q = K(d)[p], u = borne((T - q.a) / (q.fin - q.a)); return p === "neuf" ? mel(-1.0, 0.72, 0.5 * u + 0.5 * u * u * (3 - 2 * u)) : mel(-1.0, 0.72, 0.6 * u + 0.4 * u * u * (3 - 2 * u)); };
/** Dans un Short, le plan change à « À chaque » : la maman est refermée juste avant la coupe (dans le film, la caméra ne coupe pas). */
const VISIONS = (d: Donnees): Array<[number, number, number, (T: number, c: V3) => (V: ListeO) => void]> => { const n = K(d).neuf, th = (a: number, b: number) => angleTour(d, (a + b) / 2, "neuf"); return [
  [n.velo, n.mamie - 0.08, th(n.velo, n.mamie), (T) => visionVelo(T)], [n.mamie + 0.02, n.maman - 0.08, th(n.mamie, n.maman), (T, c) => visionCuisine(T, c)], [n.maman + 0.02, n.chaque - ((d as { vertical?: boolean }).vertical ? 0.27 : 0.05), th(n.maman, n.chaque), (T) => visionMaman(T, 1 - k01(T, n.endort - 0.35, n.endort + 0.25))]]; };

// ------------------------------------------------------------------ La fin : la place vide, la Borne s'allume toute seule
/** Ce que le cadran cherche, puis ce qu'il trouve. */
export function cherche(d: Donnees, T: number): string { const n = K(d).nuit, t1 = n.pas + 1.05; if (T < n.affiche - 0.1) return "+1"; if (T >= t1) return "100"; const S = ["12", "41", "61", "7", "85", "98", "99", "97", "99", "98", "99"], u = borne((T - n.affiche + 0.1) / (t1 - n.affiche + 0.1)); return S[Math.min(S.length - 1, Math.floor((1 - (1 - u) ** 1.5) * S.length))]; }
/** Trois cercles de lumière bleue qui partent du pied de la Borne, sur les pavés. */
function anneaux(L: ListeO, T: number, t0: number, r: number, D: number): void { for (let i = 0; i < 3; i++) { const u = (T - t0 - 0.09 * i) / D; if (!(u > 0) || u >= 1) continue; const e = 2 * r * (0.14 + 0.86 * (1 - (1 - u) ** 2.4)) * (1 - 0.16 * i); pq(L, [0, 0.05 + 0.02 * i, 0], [e, e], texAnneau(), { r: [-PI / 2, 0, 0], alpha: true, additif: true, brut: 0.9, opac: Math.round(8 * (1 - u) * (1 - 0.25 * i)) / 10 }); } }
function fin(L: ListeO, d: Donnees, T: number, cam: Cam3): void {
  const n = K(d).nuit, on = k01(T, n.allume - 0.05, n.allume + 0.35), t1 = n.pas + 1.05, trouve = k01(T, t1 - 0.02, t1 + 0.12), P = k01(T, n.allume + 0.5, t1 + 0.2);
  tourLoin(L, TOUR, { a20: 0, a40: 0, a60: 0, haut: 0, ech: 0.62, ry: -0.18, cam: cam.pos, T });
  cielOublies(L, T, { centre: [0, 4, -22], rayon: 78, k: 1, n: 300, penche: 1.6 * P > 1 ? 1 : 1.6 * P, vers: [0, 4, 0], t: 1.25 });
  feuBorne(L, { main: Math.max(0.1, on), monte: on * k01(T, n.allume + 0.1, n.allume + 0.5), cadran: Math.max(0.05, 0.55 * on, trouve) }); cadran(L, T < n.allume ? "" : cherche(d, T), Math.max(0.12, on)); lueur(L, [CADRAN[0], CADRAN[1], CADRAN[2] + 0.1], cam.pos, 1.7, Math.max(0.55 * on, 0.8 * trouve)); eclat(L, [CADRAN[0], CADRAN[1], CADRAN[2] + 0.1], T, t1, { cam, force: 1.4, n: 26, duree: 1.4 }); anneaux(L, T, n.allume, 7, 1.1); anneaux(L, T, t1, 11, 1.4);
  // les lumières du ciel descendent vers elle, une par une, comme une neige qui se trompe de sens
  const G: Array<{ p: V3; t: number; k: number }> = []; for (let i = 0; i < 46; i++) { const u = borne((T - n.allume - 0.5 - 0.09 * i) / 3.2); if (u <= 0 || u >= 1) continue; const a = i * 2.4 + 1.6 * u, r = (9 + 7 * alea(i)) * (1 - u) ** 1.3 + 0.5; G.push({ p: [r * Math.sin(a), mel(15 + 7 * alea(i * 3), 3.0, u ** 1.4), r * Math.cos(a) * 0.8 + 0.3], t: 0.17 * (1 - 0.5 * u), k: 0.9 }); } billes(L, G, T, cam);
  poussiere(L, T, { c: [0, 2.5, 3], s: [12, 5, 9] }, 50, "#CFE2FF", 0.8 + 0.4 * on); feuilles(L, T, { c: [0, 1.4, 3], s: [14, 2.6, 7] }, 9, ["#9FB2D4", "#B7C6E2", "#8A9CC0"], 0.35);
}

/** Où un point tombe à l'écran : [x, y, distance], demi-hauteur = 1. */
const ecran = (cam: Cam3) => {
  const f = Math.tan((cam.fov * PI) / 360), w: V3 = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]], n = Math.hypot(...w), z: V3 = [w[0] / n, w[1] / n, w[2] / n], q = Math.hypot(z[0], z[2]), x: V3 = [-z[2] / q, 0, z[0] / q], y: V3 = [x[1] * z[2] - x[2] * z[1], x[2] * z[0] - x[0] * z[2], x[0] * z[1] - x[1] * z[0]];
  return (p: V3): V3 => { const e: V3 = [p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]], s = (o: V3) => e[0] * o[0] + e[1] * o[1] + e[2] * o[2], D = s(z); return [s(x) / (D * f), s(y) / (D * f), D]; };
};
/** Le « +1 » du cadran s'éteint quand un niveau passe tout près de lui à l'écran : côte à côte, on lirait « +10 » ou « +19 ». 1 = il se lit seul. */
function libre(cam: Cam3, A: ActeurM[]): number {
  const P = ecran(cam), C = P([CADRAN[0], CADRAN[1], CADRAN[2]]), f = Math.tan((cam.fov * PI) / 360); let k = 1; if (C[2] < 0.5) return 1;
  for (const a of A) { if (a.id[0] === "h" || a.id[0] === "c") continue; const t = corps(a, "tete"), Q = P([t[0], t[1] + 0.75 * a.ech + 0.35, t[2]]); if (Q[2] < 0.5 || Math.abs(Q[1] - C[1]) > 0.5 / (C[2] * f) + 0.5 / (Q[2] * f)) continue; k = Math.min(k, borne((Math.abs(Q[0] - C[0]) - 0.42 / (C[2] * f) - 0.62 / (Q[2] * f)) / 0.08)); }
  return lisse(k);
}
/** Un passant du fond ne montre son chiffre que s'il se lit EN ENTIER : il s'éteint en approchant du bord du cadre, et derrière la tête de la Borne ou un panneau. */
const CACHES: Array<[V3, number, number]> = [[[0, 2.8, 0], 1.0, 1.0], [[5.9, 2.4, -3.1], 1.5, 1.0], [[TABLEAU[0], 1.6, TABLEAU[2]], 1.9, 1.1]];
function net(id: string, a: ActeurM, cam: Cam3, large: boolean, A: ActeurM[]): number {
  if (id[0] !== "h" && id[0] !== "c") return 1;
  const proj = ecran(cam), f = Math.tan((cam.fov * PI) / 360);
  const t = corps(a, "tete"), h = 0.75 * a.ech, P = proj([t[0], t[1] + h + 0.35, t[2]]); if (P[2] < 0.5) return 0; const demi = 0.62 / (P[2] * f), W = large ? 16 / 9 : 9 / 16;
  let k = Math.min(borne((W - Math.abs(P[0]) - demi - 0.06) / 0.1), borne(((large ? 0.94 : 0.8) - P[1] - demi) / 0.08));
  for (const [c, lx, ly] of [...CACHES, ...A.filter((b) => b.id[0] !== "h" && b.id[0] !== "c").map((b): [V3, number, number] => [[b.p[0], b.p[1] + 2.0 * b.ech, b.p[2]], 0.85 * b.ech, 2.3 * b.ech])]) { const C = proj(c); if (C[2] > 0.5 && C[2] < P[2]) k = Math.min(k, borne(Math.max((Math.abs(P[0] - C[0]) - lx / (C[2] * f) - demi) / 0.08, (Math.abs(P[1] - C[1]) - ly / (C[2] * f) - demi) / 0.08))); }
  return lisse(k);
}

const memo = new Map<string, ListeO>();
const garde = (o: string, f: () => ListeO): ListeO => memo.get(o) ?? (memo.set(o, f()), memo.get(o)!);
export const LIEU: LieuAtelier = {
  id: "borne",
  ou: (d, T) => (enCour(d, T) ? "cour" : ouDe(pas(d, T))),
  acteurs: jeu,
  fixe: (o) => garde(o, () => { switch (o as Ou) { case "cour": return cour(); case "pluie": return sousLaPluie(); case "jour": return place("jour", "intact"); case "mur": { const L = place("soir", "rien"); bancBorne(L, 1); return L; } default: { const L = place(o === "nuit" ? "nuit" : "soir", o === "soir" ? "intact" : "fendu"); bancBorne(L, 1); return L; } } }),
  mobile, effets, lumiere,
};
