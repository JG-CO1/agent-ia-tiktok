/** Lieu « maison » : l'assemblage. Décor (decor.ts), objets (mobile.ts), personnages (jeu.ts), instants (coupe.ts) ; ici les chiffres, les billes, la lumière. PUR. */
import { gouttes, poussiere, rai } from "../../../atelier/decors";
import { bx, liste, pq, sp, type ListeO } from "../../../atelier/dessin";
import { PI, borne, fen, k01, lisse, mel, pt, tr, type V3 } from "../../../fleurs/poses";
import { HEURE, apres, bille, chiffre, cielOublies, eclat, film, lueur, m3, miniature, onde, ou, tenu, tourLoin, type Cam3, type Donnees, type LieuAtelier } from "../../commun";
import { bonhomme, texture } from "../../toile";
import { K, eclair, phase, type Phase } from "./coupe";
import { decor } from "./decor";
import { DEDANS, ELIO_1, FEN, FENC, GENOUX, TOUR } from "./geo";
import { E, IMPACT, MAIN_G, MERE, TETE_N, gens, type Gens } from "./jeu";
import { LAMPE, allume, balance, eclairage, lumieresRue, mobile, ronds } from "./mobile";
import { D as DU, chrono, enDuel, flash, ouDuel } from "./duel";
import { chiffresDuel, effetsDuel, fondFile, pese, silhouettes } from "./duel-decor";
import { lumiereDuel } from "./duel-lumiere";
import { dehors } from "./duel-plans";
import { v2 } from "../../temps";
import { jouee } from "./ouverture";
import { bloc, enPromesse } from "./promesse";
import { murA } from "./plans";
import { cap } from "./poses";
import { texChrono, texChrono100 } from "./toile";

const texReflet = () => texture("n99m-reflet", 200, 240, (c) => { c.clearRect(0, 0, 200, 240); bonhomme(c, 100, 230, 196, { peau: "#FFF04A", poil: "#FFF04A", haut: "#FFF04A", bas: "#FFF04A", ombre: "#FFF04A" }); });
let memo: { d: Donnees; T: number; ph: Phase; G: Gens } | null = null;
/** Miniatures : scène POSÉE hors du film (T ≥ POSE). C'est l'entrée du 99 (T − POSE secondes après le début de « manteau »), Elio et sa chaise en moins : le petit sous la table, le géant dans la porte. */
export const POSE = 2000; // loin après la fin du film (la version 2 dure 754 s)
function etat(d: Donnees, T0: number): { T: number; ph: Phase; G: Gens; n: number } {
  if (T0 >= POSE) { const T = K(d).manteau.a + T0 - POSE, G = gens(d, T, "manteau", false); return { T, ph: "manteau", G: { ...G, elio: undefined, liste: G.liste.filter((x) => x !== G.elio) }, n: -1 }; }
  const e = eclair(d, T0), T = e.Tj, ph = e.n >= 0 ? "quatre" : phase(d, T0); if (memo && memo.d === d && memo.T === T && memo.ph === ph) return { T, ph, G: memo.G, n: e.n };
  const G = gens(d, T, ph, e.n >= 0); memo = { d, T, ph, G }; return { T, ph, G, n: e.n };
}
/** Version 2 : depuis la première seconde du combat et jusqu'à ce que Cendre soit parti, la maison est ouverte sur la rue. */
const ouverte = (d: Donnees, T: number, ph: Phase, n: number): boolean => v2(d) && n < 0 && (ph === "quatre" || ph === "pleure") && T >= DU(d).deb;
const combat = (d: Donnees, T: number): boolean => T < POSE && enDuel(d, T);
/** Où est la bille dorée, et combien elle brille (0 = invisible). `poing` : enfermée dans une main. */
export function doree(d: Donnees, T: number, ph: Phase, G: Gens): { p: V3; k: number; dans: "torse" | "air" | "main" | "poing"; taille: number } | null {
  const k = K(d);
  if (ph === "doree" && G.elio) { const o = k.doree, h = ou(G.elio, "mainG"), a = apres(T, o.ouvre - 0.35, 0.5); if (a < 0.02) return null; return { p: [h[0], h[1] + 0.3 * a, h[2]], k: a, dans: "main", taille: 0.44 }; }
  if (!G.elio && ph !== "pleure") return null;
  if (ph === "manteau" || ph === "quatre") {
    const o = k.quatre, c = pt(G.elio!.sq.torse, [0, 0.62, 0.2]); if (ph === "manteau" || T < o.sort - 0.3) { const a = ph === "manteau" ? tenu(T, k.manteau.dit - 0.5, 1e9, 0.8) : 1; return a > 0.02 ? { p: c, k: 0.8 * a, dans: "torse", taille: 0.36 } : null; }
    const g = G.n99 ? ou(G.n99, "mainG") : MAIN_G, but: V3 = [g[0], g[1] + 0.3, g[2]], a = lisse(k01(T, o.sort - 0.25, o.sort + 0.55)), b = k01(T, o.sort + 0.5, o.pris), mi: V3 = [mel(c[0], but[0], 0.45) + 0.35, 2.74, mel(c[2], but[2], 0.45) + 0.35], q = b > 0 ? m3(mi, but, b) : m3(c, mi, a), f = k01(T, o.referme - 0.12, o.referme + 0.22);
    return { p: f > 0 ? m3([q[0], q[1] + 0.12 * Math.sin(PI * b), q[2]], g, f) : [q[0], q[1] + 0.12 * Math.sin(PI * b), q[2]], k: 1, dans: f > 0.6 ? "poing" : "air", taille: mel(0.5, 0.34, f) };
  }
  if (ph === "pleure" && G.n99) { const g = ou(G.n99, "mainG"), o = k.pleure; return { p: g, k: 0.75 + 0.45 * tenu(T, o.larme, o.part, 0.6), dans: "poing", taille: 0.36 }; }
  return null;
}
function chiffres(L: ListeO, d: Donnees, T: number, ph: Phase, G: Gens, cam: Cam3): void {
  const k = K(d), mini = miniature(cam);
  if (G.elio && !["pleure", "photo", "mere", "toi"].includes(ph)) chiffre(L, G.elio, 61, T, cam, { clignote: ph === "quatre" ? k.quatre.clig : undefined, dx: ph === "quatre" ? -0.5 * k01(T, k.quatre.frappe - 0.3, k.quatre.frappe + 0.2) : 0 });
  if (G.nino) { const seul = ph === "ouv" && !mini, n = ph === "mere" ? 41 : ph === "photo" || ph === "toi" ? 1 : 0; if (!seul) chiffre(L, G.nino, n, T, cam, {}); }
  if (G.mere) chiffre(L, G.mere, 7, T, cam, {});
  if (G.n99 && G.h) { const z = ou(G.n99, "tete")[2], a = z < -9 ? k01(-z, 10, 12) : k01(z, -5.4, -4.4); chiffre(L, G.n99, 99, T, cam, { k: a, taille: 0.98 }); }
}
function effets(d: Donnees, T0: number, cam: Cam3): ListeO {
  if (combat(d, T0)) { const L = liste(); if (flash(d, T0)) { silhouettes(L, d, T0, cam); return L; } if (ouDuel(d, T0) !== "leve") { const g = etat(d, T0).G.elio; if (g) { const c = pt(g.sq.torse, [0, 0.62, 0.2]); bille(L, c, { T: T0, cam, doree: true, k: 0.7, taille: 0.32, halo: 0.7 }); lueur(L, c, cam.pos, 0.9, 0.45, "#FFD24A"); } } cielOublies(L, T0, { centre: [-4, 0, -70], n: 170 }); tourLoin(L, TOUR, { cam: cam.pos, T: T0, a20: 0, haut: 1 }); effetsDuel(L, d, T0, cam); fondFile(L, d, T0, cam); chiffresDuel(L, d, T0, cam); chronometre(L, d, T0, cam); return L; }
  const L = liste(), { T, ph, G, n } = etat(d, T0), k = K(d), mini = miniature(cam), jour = ph === "mere", neuf = ouverte(d, T0, ph, n);
  if (!jour) cielOublies(L, T, { centre: [-4, 0, -70], n: 170 }); tourLoin(L, TOUR, { cam: cam.pos, T, a20: ph === "pleure" && enPromesse(d, T0) ? 1 : 0, haut: jour ? 0 : 1 }); if (!jour && !neuf) lumieresRue(L, d, T, ph, cam);
  chiffres(L, d, T, ph, G, cam); if (ph === "pates") ronds(L, d, T);
  const b = doree(d, T, ph, G); if (b) { if (b.dans === "torse") { bille(L, b.p, { T, cam, doree: true, k: b.k, taille: b.taille, halo: 1.1 * b.k }); lueur(L, b.p, cam.pos, 1.0, 0.55 * b.k, "#FFD24A"); } else if (b.dans === "poing") { sp(L, b.p, [0.46, 0.46, 0.46], "#FFD35A", "lum", undefined, null, 0.9 + 0.5 * b.k); lueur(L, b.p, cam.pos, 1.15 + 0.12 * Math.sin(PI * T), 0.8 * b.k, "#FFCB3A"); } else bille(L, b.p, { T, cam, doree: true, k: b.k, taille: b.taille, halo: 1 }); }
  if (ph === "doree" && b) { // son reflet jaune glisse sur le verre et vient se poser exactement sur la petite silhouette
    const o = k.doree, q = fen(T, o.penche + 0.15, o.penche + 1.0, o.dit, o.dit + 0.4); if (q > 0.02) { const s = b.taille, M = tr(null, b.p, [0, 0, 0]); void M; const v: V3 = [cam.pos[0] - b.p[0], cam.pos[1] - b.p[1], cam.pos[2] - b.p[2]], n2 = Math.hypot(...v), R = tr(null, [b.p[0] + (v[0] / n2) * s * 0.52, b.p[1] + (v[1] / n2) * s * 0.52, b.p[2] + (v[2] / n2) * s * 0.52], [-Math.atan2(v[1], Math.hypot(v[0], v[2])), Math.atan2(v[0], v[2]), 0], undefined, "YXZ"), g = 1 - q; pq(L, [0.16 * g, 0.06 * g - 0.01, 0], [s * mel(0.75, 0.45, q), s * mel(0.9, 0.54, q)], texReflet(), { M: R, alpha: true, brut: 1, opac: Math.round(10 * mel(0.35, 0.8, q)) / 10 }); }
  }
  if (ph === "ouv" || ph === "zero") { rai(L, [0, 5.0, -6.4], [0, 0.2, -2.6], 2.6, cam.pos, 0.22); poussiere(L, T, { c: [0, 2.4, -3], s: [5, 4.4, 6] }, 40, "#D6E4FF", 0.9); if (ph === "ouv" && T < 1.2) onde(L, [0, 0, -4.4], 0, T, -0.05, { r: 5, duree: 0.9, sol: true, k: 0.5, n: 2 }); }
  if (ph === "quatre") {
    const o = k.quatre, ry = cap(ELIO_1, DEDANS); if (!neuf) onde(L, IMPACT, ry, T, o.frappe, { r: 3.6, duree: 0.75, k: 0.9, n: 4 }); if (!neuf) onde(L, [IMPACT[0], 0, IMPACT[2]], 0, T, o.frappe + 0.03, { r: 6.5, duree: 0.9, sol: true, k: 0.6 }); if (!neuf) eclat(L, IMPACT, T, o.frappe, { cam, force: 1.2, n: 20, duree: 0.6 }); eclat(L, b?.p ?? MAIN_G, T, o.sort - 0.05, { cam, doree: true, force: 1.2, n: 22 });
    if (T > o.frappe && T < o.bouge + 1.5) poussiere(L, T, { c: [0, 3.2, -2.5], s: [9, 5, 7] }, 60, "#E8ECF2", 0.8); if (T > o.referme - 0.1) onde(L, MAIN_G, RYM, T, o.referme, { r: 1.8, duree: 0.6, k: 0.5, n: 2 });
    if (neuf) chronometre(L, d, T, cam); else if (!mini && n < 0 && T > o.un - 0.12 && T < o.mort - 0.2) { const s = T >= o.q4 - 0.06 ? 4 : T >= o.trois - 0.06 ? 3 : T >= o.deux - 0.06 ? 2 : 1, t0 = [o.un - 0.12, o.deux - 0.06, o.trois - 0.06, o.q4 - 0.06][s - 1], a = 1 + 0.22 * Math.exp(-(T - t0) / 0.09), op = k01(T, o.un - 0.12, o.un + 0.05) * (1 - k01(T, o.mort - 0.7, o.mort - 0.2)); L.p.push({ m: ecran(cam, film(d), a), tex: texChrono(s), brut: 1, alpha: true, opac: Math.round(op * 10) / 10, dessus: true }); }
  }
  if (ph === "pleure" && G.n99) {
    const o = k.pleure, A = G.n99, e = A.ech, y0 = pt(A.sq.tete, [-0.2, 0.36, 0.43]), y1 = pt(A.sq.tete, [-0.28, 0.02, 0.45]), u = k01(T, o.larme + 0.1, o.joue - 0.2); if (T > o.larme && T < o.joue + 0.05) sp(L, m3(y0, y1, u), [0.075 * e, 0.11 * e, 0.06 * e], "#CFEBFF", "lum", undefined, null, 1.0);
    if (T > o.larme + 0.15 && T < o.leve + 0.4) { const v = k01(T, o.larme + 0.25, o.larme + 2.4); sp(L, m3(pt(A.sq.tete, [0.22, 0.34, 0.45]), pt(A.sq.tete, [0.27, 0.02, 0.46]), v), [0.085 * e, 0.13 * e, 0.06 * e], "#CFEBFF", "lum", undefined, null, 1.05); }
    if (T > o.joue && T < o.leve + 0.6) { const h = ou(A, "mainD"); sp(L, [h[0], h[1] + 0.18, h[2]], [0.13, 0.15, 0.13], "#D6EEFF", "lum", undefined, null, 1.15); lueur(L, [h[0], h[1] + 0.18, h[2]], cam.pos, 0.42, 0.6); } if (T > o.larme + 1.2 && T < o.joue) gouttes(L, T, o.larme + 1.25, y1, { n: 1, v: 0.1, c: "#CFEBFF", e: 0.12 });
    if (T > o.dehors - 0.3) rai(L, [0, 5.0, -6.6], [0.4, 0.2, -2.2], 2.6, cam.pos, 0.2 * k01(T, o.dehors - 0.3, o.dehors + 0.6));
  }
  if (jour) { rai(L, [6.0, 4.6, -6.2], [3.4, 0.2, -1.4], 1.5, cam.pos, 0.3); rai(L, [0, 4.6, -6.4], [-0.8, 0.1, -2.4], 1.8, cam.pos, 0.28); poussiere(L, T, { c: [2.4, 2.4, -3], s: [8, 4, 5] }, 46); }
  if (ph === "poing" || ph === "photo" || ph === "doree") poussiere(L, T, { c: [-13, 2.4, -2.5], s: [8, 4, 6] }, 26, "#FFEAD2", 0.7);
  return L;
}
/** Version 2 : il avance au centième, pendant que tout le reste est au ralenti. */
function chronometre(L: ListeO, d: Donnees, T: number, cam: Cam3): void {
  const o = K(d).quatre, t = DU(d); if (T < o.un - 0.12 || T > o.mort - 0.2 || (T > t.carton - 0.05 && T < t.reprise)) return; const s = chrono(d, T, o.trois, o.q4), nets = [t.h1, o.deux, o.trois, o.q4].filter((x) => T >= x - 0.02), a = 1 + 0.22 * (nets.length ? Math.exp(-(T - nets[nets.length - 1]) / 0.09) : 0), op = k01(T, o.un - 0.12, o.un + 0.05) * (1 - k01(T, o.mort - 0.7, o.mort - 0.2));
  L.p.push({ m: ecran(cam, film(d), a), tex: texChrono100(Math.round(s * 100)), brut: 1, alpha: true, opac: Math.round(op * 10) / 10, dessus: true });
}
const RYM = cap(DEDANS, ELIO_1);
/** Le chronomètre, en haut à gauche de l'image (rien ne s'y passe jamais). */
function ecran(cam: Cam3, large: boolean, a: number) {
  const D = 1.2, h = D * Math.tan((cam.fov * PI) / 360), w = h * (large ? 16 / 9 : 9 / 16), f = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]], l = Math.hypot(f[0], f[1], f[2]), n = f.map((x) => x / l), ry = Math.atan2(-n[0], -n[2]), rx = Math.asin(borne(n[1], -1, 1)), M = tr(null, cam.pos, [rx, ry, 0], undefined, "YXZ"), t = (large ? 0.13 : 0.3) * 2 * w * a;
  return tr(M, [large ? -0.83 * w : -0.6 * w, (large ? 0.84 : 0.7) * h, -D], undefined, [t, t * (200 / 512), 1]);
}
const melC = (a: string, b: string, k: number): string => `#${[1, 3, 5].map((i) => Math.round(mel(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), Math.round(borne(k) * 12) / 12)).toString(16).padStart(2, "0")).join("")}`;
const BASE: LieuAtelier = {
  id: "maison",
  acteurs: (d, T) => (combat(d, T) && (flash(d, T) || ouDuel(d, T) === "leve") ? [] : etat(d, T).G.liste),
  ou: (d, T) => { if (T >= POSE) return "base"; if (combat(d, T)) { const o = ouDuel(d, T); return o === "leve" || o === "choc" ? o : "q"; } const m = murA(d, T), e = v2(d) ? etat(d, T) : null; return e && ouverte(d, T, e.ph, e.n) ? (m === "E" ? "qE" : "q") : m; },
  fixe: (ou) => (ou === "choc" ? liste() : decor(ou === "base" ? "" : ou)),
  mobile: (d, T0) => { if (combat(d, T0) && flash(d, T0)) return liste(); const { T, ph, G, n } = etat(d, T0), leve = combat(d, T0) && ouDuel(d, T0) === "leve", neuf = T0 < POSE && ouverte(d, T0, ph, n), L = leve ? liste() : mobile(d, T, ph, G, neuf); if (neuf) pese(L, d, T0); if (ph === "pleure" && enPromesse(d, T0)) bloc(L); return L; },
  effets: (d, T, cam) => effets(d, T, cam),
  lumiere: (d, T0) => {
    if (combat(d, T0)) return lumiereDuel(d, T0, dehors(d, T0), balance(d, T0, "quatre"))!;
    const { T, ph, G } = etat(d, T0), { on, gris } = eclairage(d, T, ph), chaud = melC("#FFDDB8", "#C4D2E4", gris), bal = balance(d, T, ph), b = doree(d, T, ph, G), porte = ph === "ouv" || ph === "zero" || ph === "quatre" || ph === "pleure" ? 1 : ph === "manteau" ? k01(T, K(d).manteau.a, K(d).manteau.a + 1) : 0;
    if (ph === "mere") return { ...HEURE.matin, lampes: [{ p: [4.6, 3.2, -4.6], c: "#FFF0DC", i: 30, dd: 13 }, { p: [0, 3.0, -5.2], c: "#FFF0DC", i: 24, dd: 11 }, { p: [-3, 5.4, 2.5], c: "#EAF1FF", i: 26, dd: 15 }] };
    const base = ph === "poing" || ph === "photo" || ph === "toi" ? HEURE.soir : HEURE.nuit, lampes = [
      { p: [LAMPE[0] + Math.sin(bal) * 3.4, LAMPE[1] - 0.5, LAMPE[2]] as V3, c: chaud, i: 30 * on, dd: 14 }, { p: [6.4, 3.0, 5.8] as V3, c: chaud, i: 13 * on, dd: 10 }, { p: [-12.9, 2.0, -4.2] as V3, c: "#FFDDB8", i: ph === "doree" ? 7 : 15, dd: 11 },
      { p: [-3.2, 5.6, 2.4] as V3, c: melC("#E8E4F4", "#B9C8E2", gris), i: 17, dd: 14 }, { p: [0, 3.4, -5.2] as V3, c: "#A9C2FF", i: 20 * porte, dd: 10 },
      b ? { p: [b.p[0], b.p[1] + 0.15, b.p[2] + (b.dans === "torse" ? 0.3 : 0)] as V3, c: "#FFC64A", i: (b.dans === "torse" ? 3 : b.dans === "poing" ? 6 : 9) * b.k, dd: 6 } : ph === "photo" || ph === "poing" ? { p: [-14.6, 5.4, 1.4] as V3, c: "#E4E4FA", i: 18, dd: 13 } : { p: [TETE_N[0] - 0.8, 1.9, TETE_N[2] - 1.0] as V3, c: "#CFDCFF", i: ph === "zero" ? 0 : 3, dd: 4 },
    ];
    return { ...base, lampes };
  },
};
void E; void FEN; void FENC; void GENOUX; void MERE; void bx; void allume;
/** Version 2 : pendant l'ouverture à froid, tout le lieu joue un autre instant du combat (`ouverture.ts`). Au tout premier plan, pas de chronomètre : on ne sait pas encore ce qu'on compte. */
export const LIEU: LieuAtelier = {
  ...BASE,
  acteurs: (d, T) => { const j = jouee(d, T), L = BASE.acteurs(d, j.T); if (j.ou) for (const a of L) a.etat = { ...a.etat, apparait: true, glisse: true }; return L; },
  ou: (d, T) => BASE.ou!(d, jouee(d, T).T),
  mobile: (d, T, v) => BASE.mobile!(d, jouee(d, T).T, v),
  effets: (d, T, cam, v) => { const j = jouee(d, T), L = BASE.effets!(d, j.T, cam, v); if (j.ou === "froid") L.p = L.p.filter((x) => !(x as { dessus?: boolean }).dessus); return L; },
  lumiere: (d, T, v) => BASE.lumiere(d, jouee(d, T).T, v),
};
