/**
 * Lieu « colline » : l'ouverture (la terre recrache les fleurs) et tout le chapitre 1 (la règle, les trois refus, la dame du banc, la main).
 * Table des plans : `coupe.ts` ; décors fixes : `decor.ts` ; qui joue : `jeu.ts` ; objets : `objets.ts` ; textures : `toile.ts` ; caméras : `plans.ts` ; bruitages : `sons.ts`. PUR.
 */
import { eclats, impacts, pluie, poussiere, vapeur } from "../../../atelier/decors";
import { bx, liste, sp, type ListeO } from "../../../atelier/dessin";
import type { Eclairage, Lampe } from "../../../atelier/Scene";
import type { Donnees } from "../../../atelier/temps";
import { PI, alea, borne, k01, lisse, mel, tr, type V3 } from "../../../fleurs/poses";
import { BANC, CHEMINEE, FOSSES, HEURE, TOMBE, bouquet, centreCloche, cloches, envol, fenetres, fleur, foule, fumee, halo, onde, pelleObjet, sonne, terre, vitraux, xChemin, ySol, type LieuLC, type Saison, type Sonnerie } from "../../commun";
import { H, K, deb, finDe, ouA, type Seg } from "./coupe";
import { BOUL, COFFRE, FOUR, H_FOUR, LUCIEN, ROSE, SANS, fixe } from "./decor";
import { TMAIN, cocotteA, essai, fondNoir, jeu, tLucien } from "./jeu";
import { bocal, cocotte, couvercle, gerbe, oiseau, pupitre } from "./objets";

// ------------------------------------------------------------------ Éclairages : gris orage, puis fin d'après-midi dorée ; orange, rouge, bleu pour les trois refus
const la = (p: V3, c: string, i: number, dd = 12): Lampe => ({ p, c, i, dd });
const OR = HEURE.or;
const ORANGE: Eclairage = { ...OR, ciel: { ...OR.ciel, zen: "#C88A5A", mil: "#FFB868", hor: "#FFD894" }, hemi: ["#FFDCAC", "#B08A54", 0.84], soleil: { ...OR.soleil, dir: [0.55, 0.5, 0.62], c: "#FFB45E", i: 2.4 } };
const NUIT_O: Eclairage = { ...HEURE.nuit, hemi: ["#8AA0DC", "#4E4A5A", 0.74] };
const ROUGE_L: Eclairage = { ...OR, ciel: { ...OR.ciel, zen: "#B87A8A", mil: "#F2A890", hor: "#FFD2A8" }, hemi: ["#FFD8CC", "#A8885E", 0.84], soleil: { ...OR.soleil, dir: [-0.6, 0.55, 0.42], c: "#FFB48A", i: 2.3 } };
const BLEU: Eclairage = { ...HEURE.soir, ciel: { ...HEURE.soir.ciel, zen: "#3E5E9E", mil: "#7A9ACC", hor: "#D8D4D8", solC: "#FFD8B0", disque: 0, nuages: 0.6 }, hemi: ["#BCD0EE", "#66706A", 0.82], soleil: { dir: [-0.6, 0.6, 0.5], c: "#D8E0F6", i: 1.6, ombre: 0.55 }, appoint: ["#F0F0FF", 0.24] };
const PLUIE: Eclairage = { ...HEURE.orage, ciel: { ...HEURE.orage.ciel, zen: "#4A5E7A", mil: "#74879E", hor: "#B4C0CC" }, hemi: ["#B4C6DC", "#7A8478", 0.9], soleil: { ...HEURE.orage.soleil, c: "#DCE6F4", i: 1.2 } };
const FOURNIL: Eclairage = { ...HEURE.citron, envI: 0.3, hemi: ["#FFDCA8", "#B87A4A", 0.72], soleil: { dir: [0.5, 0.75, 0.7], c: "#FFD08A", i: 1.3, ombre: 0.55 }, appoint: ["#FFE8C8", 0.2], lampes: [la([-3.6, 1.5, -0.2], "#FF8A30", 9, 9), la([0.4, 4.2, 1.2], "#FFCB80", 8, 11), la([3.8, 3.4, 1.0], "#FFD8A0", 5, 9)] };
const CUISINE: Eclairage = { ...HEURE.citron, envI: 0.32, hemi: ["#FFE0D0", "#B86A54", 0.76], soleil: { dir: [-0.5, 0.75, 0.7], c: "#FFDCB8", i: 1.4, ombre: 0.55 }, appoint: ["#FFECE0", 0.2], lampes: [la([0.4, 4.2, 1.4], "#FFD8A8", 8, 11), la([-3.2, 3.2, -0.6], "#FFC890", 5, 8)] };
const BAN: Record<Saison, Eclairage> = { automne: { ...OR, soleil: { ...OR.soleil, dir: [0.5, 0.55, -0.35] } }, hiver: { ...HEURE.hiver, soleil: { ...HEURE.hiver.soleil, dir: [0.5, 0.7, -0.35] } }, printemps: { ...HEURE.beau, soleil: { ...HEURE.beau.soleil, dir: [0.5, 0.8, -0.35] } }, ete: { ...HEURE.beau, ciel: { ...HEURE.beau.ciel, hor: "#FFF0C8", mil: "#9ACCEC" }, soleil: { ...HEURE.beau.soleil, dir: [0.45, 0.9, -0.3], c: "#FFE8B0", i: 2.7 } } };
/** Trois jours et trois nuits en deux secondes : 1 = nuit. */
export const nuitBou = (d: Donnees, T: number): number => { const a = deb(d, "BOU-2"), u = (T - a) / (finDe(d, "BOU-2") - a), v = (u * 3) % 1; return lisse(borne((v - 0.42) / 0.14)) * (1 - lisse(borne((v - 0.86) / 0.14))); };
const hex = (a: string, b: string, k: number): string => "#" + [1, 3, 5].map((i) => Math.round(mel(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k)).toString(16).padStart(2, "0")).join("");
/** Fondu d'une heure à l'autre, en dix marches. */
function fonduE(a: Eclairage, b: Eclairage, k0: number): Eclairage {
  const k = Math.round(k0 * 10) / 10; if (k <= 0) return a; if (k >= 1) return b; const c = a.ciel, e = b.ciel, n = (x?: number, y?: number) => mel(x ?? 0, y ?? 0, k);
  return { ciel: { ...c, zen: hex(c.zen, e.zen, k), mil: hex(c.mil, e.mil, k), hor: hex(c.hor, e.hor, k), nuages: n(c.nuages, e.nuages), nuit: n(c.nuit, e.nuit), halo: n(c.halo, e.halo), disque: n(c.disque, e.disque) }, envI: n(a.envI, b.envI), hemi: [hex(a.hemi[0], b.hemi[0], k), hex(a.hemi[1], b.hemi[1], k), n(a.hemi[2], b.hemi[2])], soleil: { ...a.soleil, dir: k < 0.5 ? a.soleil.dir : b.soleil.dir, c: hex(a.soleil.c, b.soleil.c, k), i: n(a.soleil.i, b.soleil.i) * (0.35 + 0.65 * Math.abs(2 * k - 1)) }, appoint: [hex(a.appoint[0], b.appoint[0], k), n(a.appoint[1], b.appoint[1])] };
}
function eclairage(d: Donnees, T: number): Eclairage {
  const s = H.seg(d, T), p = s.slice(0, 3);
  if (p === "OUV") return HEURE.orage;
  if (s === "BOU-2") return fonduE(ORANGE, NUIT_O, nuitBou(d, T));
  if (s === "BOU-3") return { ...NUIT_O, lampes: [la([-3.4, 3.2, 15.6], "#FFB45A", 9, 13), la([3.4, 3.2, 15.6], "#FFC070", 9, 13), la([0, 4.4, 11], "#8AA6F0", 6, 12)] };
  if (s === "BOU-4" || s === "BOU-5") return FOURNIL;
  if (s === "COC-2") return CUISINE;
  if (p === "BOU" || p === "CHE") return ORANGE;
  if (p === "COC") return ROUGE_L;
  if (s === "LUC-3") { const e = essai(d, T); return e === 0 ? PLUIE : e === 1 ? HEURE.beau : { ...NUIT_O }; }
  if (p === "LUC") return BLEU;
  if (p === "BAN") return BAN[ouA(d, T) as Saison];
  return s === "MAI-3" ? { ...OR, soleil: { ...OR.soleil, dir: [-0.5, 0.5, 0.7] } } : OR;
}

// ------------------------------------------------------------------ Quelle cloche sonne, et quand
type Sonne = { id: Parameters<typeof sonne>[1]; t0: number; t1: number; o: Sonnerie & { r?: number; force?: number; pose?: boolean } };
export function quiSonne(d: Donnees, T: number, s: Seg = H.seg(d, T)): Sonne | null {
  const k = K(d), p = s.slice(0, 3);
  if (p === "OUV") return { id: "maman", t0: -0.56, t1: 40, o: { pose: false, force: 0.9, amp: 0.7 } };
  if (s === "COL-5" || s === "COL-6" || p === "ATT") return { id: "b", t0: k.sonne, t1: deb(d, "CHE-1"), o: { pose: false } };
  if (p === "CHE") return { id: BOUL, t0: deb(d, "CHE-1") - 0.4, t1: 1e5, o: { pose: false } };
  if (p === "BOU" && s !== "BOU-3") return { id: BOUL, t0: deb(d, "BOU-1") - 0.3, t1: k.rien, o: { p: 0.34, amp: 0.95, net: true, r: 5.4, force: 1 } };
  if (p === "COC" && s !== "COC-2") return { id: ROSE, t0: deb(d, "COC-1") - 0.3, t1: k.arretee, o: { p: 0.62, amp: 0.7, net: true } };
  if (s === "LUC-1") return { id: LUCIEN, t0: deb(d, "LUC-1") - 0.4, t1: 1e5, o: { p: 1.05, amp: 0.5, pose: false } };
  if (s === "LUC-4") return { id: LUCIEN, t0: deb(d, "LUC-4") - 0.6, t1: tLucien(d), o: { p: 0.8, amp: 0.55, net: true } };
  if (p === "BAN") return { id: "mari", t0: deb(d, "BAN-1") - 0.5, t1: 1e5, o: { pose: false } };
  if (p === "MAI" && s !== "MAI-1") return { id: TMAIN, t0: k.on - 0.6, t1: finDe(d, "MAI-3") + 5, o: { pose: false, p: 0.96, amp: 0.55 } };
  return null;
}
/** De combien la terre monte au-dessus du sol (tombe `b`) : la pâte qui lève. */
const levee = (d: Donnees, T: number): number => { const k = K(d), a = k01(T, k.terre - 0.45, k.terre + 0.55); return mel(0.3, 1.25, a) + (a > 0.02 ? 0.1 * a * Math.sin(T * 3.1) : 0); };

// ------------------------------------------------------------------ Ce qui bouge
/** Les bricoles qui volent hors du coffre, en boucle. */
function bazar(L: ListeO, T: number, a: number): void {
  const Q: Array<[V3, string, "bois" | "papier" | "metal" | "tissu"]> = [[[0.14, 0.8, 0.14], "#D8A468", "bois"], [[0.4, 0.5, 0.03], "#F8F0DC", "papier"], [[0.42, 0.2, 0.42], "#D88A4A", "metal"], [[0.4, 0.5, 0.03], "#F2E2BC", "papier"], [[0.36, 0.3, 0.36], "#E8A84A", "papier"], [[0.5, 0.06, 0.4], "#F2F0E8", "tissu"], [[0.09, 0.7, 0.09], "#C8D0D6", "metal"], [[0.3, 0.2, 0.3], "#C86A3A", "tissu"]];
  for (let i = 0; i < 16; i++) { const t0 = a - 0.8 + i * 0.21, u = T - t0; if (u < 0 || u > 1.7) continue; const c = i % 2 ? 1 : -1, vx = c * (2.1 + 1.5 * alea(i * 3)), vy = 5.8 + 1.5 * alea(i * 5), vz = 0.2 + 0.9 * alea(i * 7), y = 1.0 + vy * u - 5.2 * u * u; if (y < 0.08) continue; const [s, col, k] = Q[i % Q.length]; bx(L, [COFFRE[0] + c * 0.42 + vx * u, y, COFFRE[2] - 0.1 + vz * u], s, col, k, [u * 5 + i, u * 3, u * 4], null, undefined, false); }
}
function effets(d: Donnees, T: number, cam: { pos: V3; look: V3; fov: number }, ou: string): ListeO {
  const L = liste(), s = H.seg(d, T), p = s.slice(0, 3), k = K(d), c = cam.pos;
  if (ou === "fournil") { bazar(L, T, s === "BOU-4" ? deb(d, "BOU-4") : -99); poussiere(L, T, { c: [0, 2.4, 0.6], s: [8, 3.6, 4] }, 50, "#FFF2DC", 1.2); halo(L, [-4, 1.2, -1.2], c, 1.6, 0.4 + 0.06 * Math.sin(T * 11), true); if (s === "BOU-4") for (let i = 0; i < 3; i++) eclats(L, T, deb(d, "BOU-4") + 0.2 + i * 0.85, [COFFRE[0] + 0.5 * (i - 1), 1.2, COFFRE[2]], { n: 22, v: 2.4, dir: [0, 0.9, 0.1], c: ["#FFFFFF", "#F8F2E4"], k: "platre", e: 0.1, g: i * 40 }); return L; }
  if (ou === "cuisine") { cocotte(L, tr(null, [FOUR[0], H_FOUR, FOUR[2]])); for (const x of [-0.6, 0.62]) vapeur(L, [FOUR[0] + x, H_FOUR + 1.0, FOUR[2]], T, c, { n: 7, h: 1.9, r: 0.5, force: 0.5 }); for (let i = 0; i < 7; i++) sp(L, [0.5 * Math.cos(i * 2.4), H_FOUR + 0.96 + 0.05 * Math.sin(T * 9 + i * 2), 0.1 + 0.42 * Math.sin(i * 2.4)], [0.16, 0.1, 0.16], i % 2 ? "#E8A050" : "#D87A3A", "lisse"); const t = K(d).pretee - 0.1; for (const q of [0, 0.62]) onde(L, [-3.4, 2.7, -3.0], T, t + q, c, 3.4, 0.8); return L; }
  // ---- le cimetière : les cloches muettes, celle qui sonne, l'air de la saison
  const q = quiSonne(d, T, s), id = q ? (typeof q.id === "string" ? q.id : q.id.id) : "", refus = ou === "refus", saison: Saison = ou === "hiver" || ou === "printemps" || ou === "ete" ? ou : "automne", vent = s === "COL-2" ? 1.5 : p === "OUV" ? 0.9 : 0.5;
  cloches(L, T, { maman: ou === "orage", sauf: id ? [id] : [], vent, ...(refus ? { sans: SANS, plus: [BOUL, ROSE].filter((t) => t.id !== id) } : {}) }); if (q) sonne(L, q.id, T, q.t0, q.t1, c, q.o);
  const nuit = s === "BOU-2" ? nuitBou(d, T) : s === "BOU-3" ? 1 : s === "LUC-3" && essai(d, T) === 2 ? 1 : 0; vitraux(L, mel(p === "OUV" ? 0.7 : 0.5, 1.9, nuit), c); if (nuit > 0.1) fenetres(L, nuit);
  const lx = cam.look; envol(L, T, [mel(c[0], lx[0], 0.5), Math.min(c[1], 2) - 1.5, mel(c[2], lx[2], 0.5)], saison, p === "OUV" ? 44 : p === "BAN" ? 60 : 34, p === "OUV" ? 1.6 : 1);
  if (p === "OUV") { gerbe(L, T); foule(L, fondNoir(d, T), T, { noir: true, visage: true }); pelleObjet(L, tr(null, [10.0, 1.9, -1.5], [0.06, 0.7, 0.12])); for (let i = 0; i < 5; i++) vapeur(L, [FOSSES.maman.x - 0.8 + 0.4 * i, 0.25, FOSSES.maman.z - 1.4 + 0.75 * i], T + i, c, { n: 5, h: 1.6, r: 0.6, force: 0.34, vite: 0.7 }); if (T < 2.6) for (const t0 of [-0.14, 0.06, 0.24]) eclats(L, T, t0, [FOSSES.maman.x, 0.35, FOSSES.maman.z + 0.8], { n: 46, v: 5.2, dir: [0, 1.1, 0.75], c: ["#5A3E28", "#4A3220", "#6E4E32"], k: "platre", e: 0.24, plat: false, g: Math.round(t0 * 100) + 50 }); }
  if (s === "COL-1") { fumee(L, CHEMINEE, T, c, 0.8); for (let i = 0; i < 6; i++) fumee(L, [-46 + 18 * i, -25.5, 150 + 9 * (i % 3)], T + i * 3, c, 0.9); }
  if (s === "COL-4" || s === "COL-5") { const a = centreCloche("b"), v = k01(T, k.sonne - 0.12, k.sonne + 0.5), arr = 1 - k01(T, k.tait - 0.55, k.tait + 0.02), w = Math.max(v, arr); oiseau(L, [a[0] + 0.12 + 5 * v + 3 * arr, a[1] + 0.63 + 2.8 * v * v + 1.6 * arr * arr, a[2] + 2.4 * v - 1.5 * arr], v > 0 ? 1.2 : 0.5 - 0.8 * arr, T, w > 0.01 ? 1 : 0); }
  if (s === "COL-3") for (const [x, z, g] of [[-15.0, -1.5, 1], [-14.5, -1.35, 2], [-15.9, -1.3, 3]] as V3[]) fleur(L, tr(null, [x, 0.06, z], [1.2, g, 0]), "#FFFFFF", 1);
  if (s === "COL-4" || s === "COL-5" || s === "COL-6" || p === "ATT") { const h = levee(d, T); for (let i = 0; i < 7; i++) { const x = -15.6 + 0.8 * Math.cos(i * 2.4) * 0.6, z = -3.7 + 1.1 * Math.sin(i * 2.4); fleur(L, tr(null, [x, Math.max(0.1, (h - 0.1) * (1 - 0.55 * ((x + 15.6) ** 2 + ((z + 3.7) / 2) ** 2))), z], [0.5 * Math.sin(T * 5 + i), i, 0.6 * Math.cos(T * 4 + i * 2)]), ["#7AA0E0", "#FFFFFF", "#F2D86A"][i % 3], 0.95); } }
  if (s === "COC-1" || s === "COC-3" || s === "COC-4") {
    const c2 = cocotteA(d, T), tombe = borne((T - (k.arretee - 0.3)) / 0.3), bat = quiSonne(d, T, s)!, ph = ((T - bat.t0) / 0.62) % 1, saut = tombe > 0 ? 0 : 0.42 * 4 * ph * (1 - ph) * (ph < 1 ? 1 : 0), P0: V3 = [ROSE.x, 0.36 + saut, ROSE.z + 1.55], P1: V3 = [c2.p[0], 0.96, c2.p[2]];
    if (s !== "COC-1") cocotte(L, tr(null, c2.p)); const u = lisse(tombe); couvercle(L, tr(null, [mel(P0[0], P1[0], u), mel(P0[1], P1[1], u) + 1.5 * 4 * u * (1 - u) * 0.5, mel(P0[2], P1[2], u)], [tombe > 0 && tombe < 1 ? 1.4 * Math.sin(PI * u) : 0.16 * Math.sin(ph * PI * 2) * (tombe > 0 ? 0 : 1), ph * 0.4 * (tombe > 0 ? 0 : 1), 0]));
    if (s === "COC-3" || s === "COC-4") eclats(L, T, k.pose + 0.05, [c2.p[0], 0.08, c2.p[2]], { n: 30, v: 2.2, dir: [0, 0.5, 0], c: ["#C8B888", "#A89868"], k: "platre", e: 0.12 });
  }
  if (s === "LUC-2") { const t = Math.floor((T - 0.2) / 0.8) * 0.8 + 0.2; for (const q2 of [t, t - 0.8]) onde(L, [0, 11, 28], T, q2, c, 26, 1); halo(L, [0, 10, 28], c, 7, 0.5, true); }
  if (s === "LUC-3") { const e = essai(d, T), z = 58, y = ySol(0, z); if (e === 0) { pluie(L, T, { c: [xChemin(z) + 6, y + 5, z - 4], s: [24, 14, 20] }, 420, "#D8E8FF", 0.16, 15); impacts(L, T, { c: [xChemin(z), y + 0.1, z], s: [16, 0.1, 6] }, 24); } if (e === 1) for (let i = 0; i < 3; i++) sp(L, [xChemin(z) - 6 + 5 * i, y + 3 + Math.sin(T * 3 + i), z - 4], [0.16, 0.12, 0.16], "#FFFFFF", "tissu"); }
  if (s === "BAN-5" || s === "BAN-6" || s === "BAN-7") {
    // tout ce qu'elle a déjà essayé reste là : bouquets, partition, bocal
    const x = BANC[0], z = TOMBE("mari").z; for (let i = 0; i < 9; i++) bouquet(L, tr(null, [x + (i < 4 ? -1.15 - 0.5 * (i % 2) : i < 6 ? 0.3 * (i - 4.5) : 1.7 + 0.4 * (i % 2)), i >= 4 && i < 6 ? 0.36 : 0.02, z + 0.5 + 0.62 * (i % 4)], [0.12, i, 0.1 * (i % 3 - 1)]), 7, [["#F2A0B8", "#FFFFFF"], ["#F7DC4A", "#F4A83A"], ["#E8504A", "#F2A0A8"], ["#8AA0E8", "#FFFFFF"]][i % 4], 1.05);
    if (T >= k.essaye - 0.05) pupitre(L, tr(null, s === "BAN-5" ? [-17.55, 0, 19.35] : [-20.3, 0, 19.0], [0, s === "BAN-5" ? 0.1 : 0.7, 0])); if (s === "BAN-7") bocal(L, tr(null, [x - 0.1, 0.36, z + 1.9]), T);
  }
  return L;
}
const mobile = (d: Donnees, T: number, ou: string): ListeO => {
  const L = liste(), s = H.seg(d, T), p = s.slice(0, 3);
  if (ou === "orage") { const k = mel(0.32, 1, lisse(borne((T + 0.42) / 0.72))), b = T < 0.36 ? mel(0.5, 1.25, lisse(borne((T + 0.2) / 0.5))) : mel(1.25, 0.34, lisse(borne((T - 0.36) / 1.5))); terre(L, "maman", k, T, 1 - 0.75 * lisse(borne((T - 0.9) / 2.4)), { bosse: b }); }
  if (ou === "or") { const a = deb(d, "COL-3"), k = s === "COL-3" ? mel(0.4, 1, lisse(borne((T - a) / 2.2))) : 1, monte = s === "COL-6" || p === "ATT"; terre(L, "b", k, T, s === "COL-3" ? 0.25 : monte ? mel(0, 0.62, k01(T, K(d).terre - 0.3, K(d).terre + 0.3)) : 0, { bosse: monte ? levee(d, T) : 0.3 }); }
  return L;
};
export const LIEU: LieuLC = {
  id: "colline",
  ou: ouA,
  acteurs: jeu,
  fixe,
  mobile,
  effets,
  lumiere: (d, T) => eclairage(d, T),
};
