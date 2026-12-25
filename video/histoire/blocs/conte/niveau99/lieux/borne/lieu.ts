/**
 * Lieu « borne » : la place ronde, la Borne, le vieux mur qui se fend, l'école sous la pluie dans la bille. Film et Short n°1. PUR.
 * Instants : `coupe.ts` ; décor : `decor.ts` ; qui joue : `jeu.ts` ; objets et effets : `objets.ts` ; textures : `toile.ts` ; caméras : `plans.ts` ; bruitages : `sons.ts`.
 */
import { feuilles, impacts, pluie, poussiere } from "../../../atelier/decors";
import { liste, sp, type ListeO } from "../../../atelier/dessin";
import type { Eclairage, Lampe } from "../../../atelier/Scene";
import { PI, alea, borne, k01, mel, tr, type V3 } from "../../../fleurs/poses";
import { HEURE, bille, chiffre, cielOublies, eclat, film, lueur, onde, ou as corps, paume, passants, tourLoin, type Cam3, type Donnees, type LieuAtelier, type Passant } from "../../commun";
import { K, ouDe, pas, type Ou } from "./coupe";
import { CADRAN, EMPREINTE, FEUX, Z_FAC, feuBorne, mur, place, sousLaPluie } from "./decor";
import { H_DAME, P_MUR, banc, billeNino, jeu, niveaux, placeChien, qui, trajetBille, type Souvenir } from "./jeu";
import { bancBorne, cadran, chien, cire, collier, echardes, laisse, lumiereFissure, morceaux, ondePaves, poussieres, verre } from "./objets";

// ------------------------------------------------------------------ Lumières
const TOUR: V3 = [13, -4, -96];
const lampes = (c: string, i: number, dd = 13): Lampe[] => FEUX.map((p) => ({ p, c, i, dd }));
const JOUR: Eclairage = { ...HEURE.jour, soleil: { dir: [0.45, 0.8, 0.62], c: "#FFF2DC", i: 2.3, ombre: 0.62 }, appoint: ["#FFF6EC", 0.2] };
/** Le soir, sur la place : ciel lilas et pêche derrière le mur, lumière douce sur les visages. */
const SOIR: Eclairage = { ...HEURE.aube, ciel: { ...HEURE.aube.ciel, zen: "#5E7EC8", mil: "#C6A8D0", hor: "#FFD2C2", sol: [0.02, 0.2, -0.98], solC: "#FFD8C8", halo: 0.55, disque: 0, nuages: 0.5, nuit: 0.1 }, envI: 0.44, hemi: ["#D8CCF0", "#A0909E", 0.96], soleil: { dir: [0.5, 0.62, 0.66], c: "#FFDCCB", i: 1.75, ombre: 0.55 }, appoint: ["#FFEDE4", 0.26], lampes: lampes("#FFE2C4", 4, 10) };
const PLUIE: Eclairage = { ...HEURE.pluie, lampes: [{ p: [0, 3.3, Z_FAC + 1.6], c: "#FFE6C8", i: 6.5, dd: 9 }, { p: [-3.6, 2.8, Z_FAC + 1.1], c: "#FFE6C8", i: 3, dd: 6 }, { p: [3.6, 2.8, Z_FAC + 1.1], c: "#FFE6C8", i: 3, dd: 6 }] };
function lumiere(d: Donnees, T: number, o: string): Eclairage {
  if (o === "pluie") return PLUIE;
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
  if (o === "mur") mur(L, ...etatMur(d, T));
  return L;
}

// ------------------------------------------------------------------ Effets
const PASSANTS: Array<[number, number, number, number]> = [[-8.6, 7.2, 0.9, 1], [8.9, 5.8, -1.2, 3], [-6.2, -9.6, 0.3, 5], [6.9, -9.8, -0.4, 8], [10.2, 2.0, -1.6, 9], [-10.0, -3.6, 1.4, 10]];
function monde(L: ListeO, d: Donnees, T: number, cam: Cam3, soir: boolean): void {
  tourLoin(L, TOUR, { a20: soir ? 0.5 : 0.25, a40: soir ? 0.5 : 0.25, a60: soir ? 0.5 : 0.25, haut: 1, ech: 0.62, ry: -0.18, cam: cam.pos, T });
  cielOublies(L, T, { centre: [0, 6, -40], rayon: 90, k: soir ? 0.55 : 0.28, n: 160 });
  const G: Passant[] = PASSANTS.map(([x, z, ry, i], k) => { const v = (T * 0.55 + k * 3.1) % 9, a = ry + 0.6; return { p: [x + Math.sin(a) * (v - 4.5) * 0.5, 0, z + Math.cos(a) * (v - 4.5) * 0.5], ry: a, i, phase: T * 4.4 + k, bras: k % 2 ? "bas" : "baisse" } as Passant; });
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
function vieBorne(L: ListeO, T: number, cam: Cam3, c: number, s: number, p: number, repos = "+1"): void {
  const m = Math.max(0.12 + 0.05 * Math.sin(T * 1.6), k01(T, c - 0.02, c + 0.25) * (1 - 0.8 * k01(T, s + 0.4, s + 1.2))), v = k01(T, c + 0.1, c + 0.45) * (1 - k01(T, p + 0.9, p + 1.6)), q = k01(T, p - 0.06, p + 0.08) * (1 - 0.75 * k01(T, p + 0.8, p + 1.8));
  feuBorne(L, { main: m, monte: v, cadran: Math.max(0.12, 0.3 * v, q) }); cadran(L, repos, Math.max(0.16, q)); if (q > 0.1) lueur(L, [CADRAN[0], CADRAN[1], CADRAN[2] + 0.1], cam.pos, 1.5, 0.75 * q); eclat(L, [CADRAN[0], CADRAN[1], CADRAN[2] + 0.12], T, p, { cam, force: 0.9, n: 18 });
}
export const FOND_VERRE: [string, string, string] = ["#8FA4DC", "#C9B4D8", "#8E93B4"];
/** Le rond clair de la bille : [diamètre, x, y] à l'écran. Il s'ouvre quand on entre, puis la bille s'éloigne avec tout ce qu'elle contient. */
export function rond(d: Donnees, T: number): [number, number, number] {
  const q = K(d).pluie, F = film(d), g = F ? 2.35 : 1.62, ent = k01(T, q.a - 0.1, q.a + 0.45), part = borne((T - q.loin) / (q.fin - q.loin + (F ? 0.35 : 0.5))), w = part * part;
  return [mel(0.5, g, ent) * mel(1, 0.3, w), 0.5 + (F ? 0.0 : -0.12) * w, 0.47 - 0.14 * w];
}
function effets(d: Donnees, T: number, cam: Cam3, o: string): ListeO {
  const L = liste(), q = K(d), A = jeu(d, T), p = pas(d, T);
  if (o === "pluie") {
    const zc = Math.min(4.8, cam.pos[2] - 2.6); pluie(L, T, { c: [0, 4.4, 0.3 + zc / 2], s: [20, 9.6, zc] }, 260, "#DDE9F6", 0.1, 12); pluie(L, T, { c: [-9, 4.4, -1], s: [11, 9.6, 5] }, 60, "#DDE9F6", 0.1, 12); pluie(L, T, { c: [9, 4.4, -1], s: [11, 9.6, 5] }, 60, "#DDE9F6", 0.1, 12);
    impacts(L, T, { c: [0, 0.03, 5.2], s: [16, 0, 9.4] }, 46, "#E6F0FA");
    for (let i = 0; i < 26; i++) { const x = -3.2 + (i * 6.4) / 25, u = (T * (1.5 + 0.5 * alea(i)) + alea(i * 7)) % 1; sp(L, [x, 3.72 - 3.7 * u * u, Z_FAC + 3.0], [0.045, 0.16, 0.045], "#E2EEFA", "lisse"); } // le rideau de gouttes de l'auvent
    const e = qui(A, "elio"); if (e) cire(L, e.sq as Parameters<typeof cire>[1], T, k01(T, q.pluie.eff0, q.pluie.eff1), 1 - k01(T, q.pluie.arrive - 0.15, q.pluie.arrive + 0.2));
    if (e) for (let i = 0; i < 10; i++) { const u = (T * 1.8 + alea(i)) % 1, h = corps(e, "tete"); sp(L, [h[0] + (alea(i * 3) - 0.5) * 0.9, h[1] - 0.2 - 1.6 * u * u, h[2] + 0.42 * (alea(i * 5) - 0.2)], [0.035, 0.07, 0.035], "#D6E8FA", "lisse"); }
    if (T > q.pluie.poing - 0.02) { eclat(L, [0.06, 1.16, -0.86], T, q.pluie.poing, { cam, force: 0.45, n: 10 }); onde(L, [0.06, 1.16, -0.8], 0, T, q.pluie.poing, { r: 0.8, duree: 0.4, n: 1 }); }
    for (const n of niveaux(d, T, A)) chiffre(L, n.a, n.v, T, cam, { id: n.id });
    const [dm, x, y] = rond(d, T); verre(L, cam, dm, x, y, FOND_VERRE);
    return L;
  }
  monde(L, d, T, cam, o !== "jour");
  for (const n of niveaux(d, T, A)) chiffre(L, n.a, n.v, T, cam, { id: n.id, roule: n.roule, k: n.k });
  if (p === "regle") {
    const g = q.regle, b = trajetBille(T, { s: g.sortie, h: H_DAME, e: g.plus - 0.42, dedans: "chien" }), ch = placeChien(d, T), M = tr(null, ch.p, [0, ch.ry, 0]), D = qui(A, "dame")!;
    const tete: [number, number] = T > g.plus + 0.6 ? [-1.0, -0.5] : T > g.sortie ? [-0.95, -0.6] : [-0.6 + 0.3 * Math.sin(T * 1.2), -0.2];
    chien(L, M, T, tete, T > g.plus ? 1 : 0.4, ch.assis, ch.ph); laisse(L, corps(D, "mainG"), collier(M));
    vieBorne(L, T, cam, g.contact, g.sortie, g.plus); dessineBille(L, b, T, cam, g.sortie); echardes(L, T, g.plus + 0.58);
  } else if (p === "premier" || p === "non") { vieBorne(L, T, cam, q.premier.contact, q.premier.sortie, q.non.plus); dessineBille(L, billeNino(d, T), T, cam, q.premier.sortie); if (p === "non") eclat(L, corps(A[0], "tete"), T, q.non.un, { cam, force: 1.0, n: 14 }); }
  else if (p === "mur") {
    const g = q.mur, [f, ov] = etatMur(d, T); vieBorne(L, T, cam, Infinity, Infinity, Infinity); ondePaves(L, P_MUR, T, g.onde, 0.42); onde(L, P_MUR, 0, T, g.onde, { r: 7, sol: true, duree: 0.7 });
    lumiereFissure(L, T, f, ov, cam.pos); morceaux(L, T, g.craque); poussieres(L, P_MUR, T, g, cam.pos);
    if (T > g.serre && T < g.craque) { const m = corps(A[0], "mainD"); lueur(L, m, cam.pos, 0.55, 0.5 * k01(T, g.serre + 0.2, g.onde)); }
  }
  void PI; void paume; void mel;
  return L;
}

const memo = new Map<string, ListeO>();
const garde = (o: string, f: () => ListeO): ListeO => memo.get(o) ?? (memo.set(o, f()), memo.get(o)!);
export const LIEU: LieuAtelier = {
  id: "borne",
  ou: (d, T) => ouDe(pas(d, T)),
  acteurs: jeu,
  fixe: (o) => garde(o, () => { switch (o as Ou) { case "pluie": return sousLaPluie(); case "jour": return place("jour", "intact"); case "mur": { const L = place("soir", "rien"); bancBorne(L, 1); return L; } default: { const L = place(o === "nuit" ? "nuit" : "soir", o === "soir" ? "intact" : "fendu"); bancBorne(L, 1); return L; } } }),
  mobile, effets, lumiere,
};
