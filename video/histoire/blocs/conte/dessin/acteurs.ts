/** « Règle n°30 » (dessin) — les gens en volume : Noah (13 ans, boucles châtain, sweat gris, baskets rouges), Zoé (5 ans, salopette violette, deux palmiers, feutre bleu sur le nez), une mamie et une passante. PUR. */
import type { ListeO } from "../atelier/dessin";
import { acteur, F, type ActeurM, type Face, type Style } from "../atelier/persos";
import { dit } from "../atelier/temps";
import { debout, mixM, pt, tr, type Mb, type Pose } from "../fleurs/poses";
import { assisSur, bond, flechit, mainDe, mixP, plante, regarde, respire, saisir, squelette, suit, trajet } from "../physique/mouvement";
import { E, EA, EN, EZ, H, HLN, HLZ, HTZ, LITN, LITZ, PAN, PI, TABZ, XFR, XM, YV, XV, ZMUR, ZR, alea, borne, fen, k01, lisse, mel, t, type Donnees, type V3 } from "./histoire";
import { CHATAIN, JAUNE, ROUGE, crayonEnMain, loc, palmiers, torche, type Sq } from "./objets";

type O = Partial<ActeurM> & { rx?: number; non?: boolean };
const NOAH: Style = { peau: "#F0C096", poil: CHATAIN, coupe: "boucles", tenue: "hoodie", haut: "#8E98AC", bas: "#3A66B4", pied: ROUGE, semelle: "#FFF6E4", c2: "#B4BDCC", mhaut: "tissu", iris: "#6A4428" };
const ZOE: Style = { peau: "#F5C9A2", poil: CHATAIN, coupe: "court", tenue: "salopette", haut: "#C6EEE4", bas: "#8748C6", pied: "#FF8A5A", semelle: "#FFF6E4", c2: "#EAFBF6", c3: "#FF7A59", mhaut: "tissu", iris: "#6A4428" };
const MAMIE: Style = { peau: "#D8A27A", poil: "#D8D2CC", coupe: "chignon", tenue: "pull", haut: "#C8504A", bas: "#5A5470", pied: "#4A3A34", c2: "#F2DCC0", c3: "#E8A84A", mhaut: "laine", iris: "#4A2E1A" };
const VOISINE: Style = { peau: "#8E5E40", poil: "#1E1614", coupe: "afro", tenue: "manteau", haut: "#E8843A", bas: "#2E3A5A", pied: "#3A2A24", c2: "#B8602A", c3: "#F2E6D0", acc: ["echarpe"], iris: "#3A2216" };
const cligne = (f: Face, T: number, g: number, non = false): Face => (!non && f.yeux !== "ferme" && f.yeux !== "joie" && (T * 0.31 + g) % 1 < 0.035 ? { ...f, yeux: "ferme" } : f);
const deb = (p: V3, ry: number, ech: number, T: number, g: number, o: Partial<Pose> = {}, fort = 0): Pose => plante(p, ry, ech, respire({ ...debout(T, g), ...o }, T, g, fort));
/** Choc souple, 1 → 0. */
export const coup = (T: number, t0: number): number => (T < t0 ? 0 : Math.exp(-(T - t0) / 0.2) * Math.min(1, (T - t0) / 0.035 + 0.35));
const LV = (d: Donnees, T: number, s: number, a = 0, b = 999): number => dit(d, T, s, a, b);
export const noah = (p: V3, ry: number, pose: Pose, face: Face, T: number, o: O = {}): ActeurM => { const { non, ...r } = o; return acteur("noah", p, ry, EN, pose, NOAH, cligne(face, T, 0.2, non), r); };
type OZ = O & { elan?: number };
export const zoe = (p: V3, ry: number, pose: Pose, face: Face, T: number, o: OZ = {}): ActeurM => { const { non, elan = 0, plus, ...r } = o; return acteur("zoe", p, ry, EZ, pose, ZOE, cligne({ ...face, traits: ["joues", ...(face.traits ?? [])] }, T, 0.7, non), { ...r, plus: (L, sq, tt) => { palmiers(L, sq, tt, elan); plus?.(L, sq, tt); } }); };
const RIRE = (): Face => F("joie", "haut", "rire", [0, 0], ["joues"]);
/** Les deux mains sur les bords d'une feuille verticale (centre `c`, largeur `l`, tournée de `ry`). */
const tient = (p: V3, ry: number, ech: number, pose: Pose, c: V3, l: number, dy = -0.15, rf = ry, k = 1, rx = 0): Pose => saisir(p, ry, ech, pose, { g: loc([c[0], c[1] + dy, c[2]], rf, [l / 2, 0, -0.03]), d: loc([c[0], c[1] + dy, c[2]], rf, [-l / 2, 0, -0.03]) }, k, rx);

// ------------------------------------------------------------------ Places partagées avec les feuilles
/** Où se tient Noah pendant l'armée ; et le premier dessin. */
export const N_ARM: V3 = [0.05, 0, 1.25], D_ARM: V3 = [-0.75, 0, -1.45];
/** La feuille tenue à hauteur de poitrine : centre, taille. */
export const PGF: { c: V3; s: [number, number] } = { c: [0.32, 1.12, 1.28], s: [1.02, 1.4] };
export const P_FEU: V3 = [0.32, 0, 0.72], P_LANCE: V3 = [0.72, 0, -0.35], P_SOEUR: V3 = [0.72, 0, 0.35], Z_SOEUR: V3 = [-0.62, 0, 0.62];
/** Noah couché, puis assis dans son lit. */
const N_LIT: V3 = [LITN[0] - 0.05, HLN + 0.36, LITN[2] + 1.28];
/** Bras de Noah qui lance la boule (elle quitte la main à E.lance). */
export const mainLance = (d: Donnees, T: number): V3 => pt(mainDe(lanceur(d, T).sq as Sq, "d"), [0, -0.1, 0.1]);
function lanceur(d: Donnees, T: number): ActeurM {
  const e = E(d), a = k01(T, e.froisse, e.froisse + 0.12), l = k01(T, e.lance - 0.09, e.lance + 0.07), ouf = k01(T, e.tombe - 0.1, e.tombe + 0.2), ry = -1.95, p = P_LANCE;
  const bd = mixM(mixM([-0.9, -0.2, -1.6], [-2.2, 0.25, -1.3], a), mixM([-1.55, -0.1, -0.15], [-0.5, 0.1, -0.7], k01(T, e.lance + 0.35, e.lance + 0.75)), l), pose = deb(p, ry, EN, T, 0, { torse: -0.08 + 0.26 * l - 0.14 * ouf, tete: [0.62, 0.02, 0], bd, bg: mixM([-0.8, -0.2, -1.5], [-0.35, 0.2, -0.6], l) });
  return noah(p, ry, pose, ouf > 0.5 ? F("grand", "haut", "ferme", [1, -0.2]) : F("normal", "plat", "ferme", [0.4, -0.2]), T, { ouv: LV(d, T, 3, 15), non: true });
}

// ------------------------------------------------------------------ Qui joue quoi
const cache = new WeakMap<Donnees, { T: number; a: ActeurM[] }>();
export const acteurs = (d: Donnees, T: number): ActeurM[] => { const c = cache.get(d); if (c && c.T === T) return c.a; const a = T >= 200 ? affiche(T) : joue(d, T); cache.set(d, { T, a }); return a; };
const PEUR = (r: [number, number] = [0, 0]): Face => F("grand", "inquiet", "o", r, ["sueur"]);
function joue(d: Donnees, T: number): ActeurM[] {
  const e = E(d), p = H.seg(d, T), k = H.k(d, T);
  switch (p) {
    case "couloir": { // figé, les yeux qui glissent derrière lui ; puis un bond en arrière
      const u = borne((T - e.recule) / 0.3), b = bond(T, e.recule, 0.2), q: V3 = [mel(0.62, 0.86, lisse(u)), b.y, mel(2.35, 2.95, lisse(u))], ry = -0.62, tr0 = 0.012 * Math.sin(T * 46);
      const pose = flechit([q[0], 0, q[2]], ry, EN, deb([q[0], 0, q[2]], ry, EN, T, 0, { torse: -0.09, roulis: tr0, tete: [-0.62 + 0.1 * u, -0.02, 0.05 + tr0], bg: [-0.75 - 0.35 * u, 0.34 + 0.1 * u, -1.25], bd: [-0.55 - 0.35 * u, 0.4 + 0.1 * u, -1.15] }), 0.12 * b.plie + 0.03);
      return [noah(q, ry, pose, F("grand", "inquiet", "force", [-1, 0.1], ["sueur"]), T, { ouv: LV(d, T, 0), non: true })];
    }
    case "attend": return [];
    case "regle": { const q: V3 = [PAN[0] + 1.42, 0, PAN[2] + 0.45], ry = -0.34, m = k01(T, e.c("regle") + 0.15, e.c("regle") + 0.45), pose = saisir(q, ry, EN, deb(q, ry, EN, T, 0.4, { tete: [0.2, 0.0, 0.06], bg: [0.05, 0.1, -0.35] }), { d: [PAN[0] + 0.82, 1.72, PAN[2] + 0.42] }, m); return [noah(q, ry, pose, F("normal", "haut", "ferme", [0.2, 0]), T, { ouv: LV(d, T, 1) }), ...passant(T, e.c("regle"))]; }
    case "fait": { const q: V3 = [XFR - 0.62, 0.1, ZR - 0.72], ry = 1.95, u = k01(T, e.c("fait") + 0.5, e.c("fait") + 0.85), c = fait(d, T), pose = saisir(q, ry, EA, deb(q, ry, EA, T, 1, { tete: [-0.75, 0.0, 0.06], bd: [-0.5, 0.1, -0.9] }), { g: [c[0] - 0.2, c[1] - 0.18, c[2] + 0.06] }); return [acteur("mamie", q, ry, EA, pose, MAMIE, cligne(u > 0.5 ? F("joie", "haut", "sourire", [0, 0], ["joues", "rides"]) : F("normal", "doux", "sourire", [0.3, 0.2], ["joues", "rides"]), T, 0.4))]; }
    case "sinon": case "pied": return [];
    case "soeur": { // elle lui tend son dessin, sur la pointe des pieds ; il le prend
      const u = k01(T, e.donne, e.donne + 0.35), arr = k01(T, e.c("soeur") - 0.5, e.c("soeur") + 0.3), zp: V3 = [mel(-1.15, Z_SOEUR[0], arr), 0.04 * Math.abs(Math.sin(T * 9)) * (1 - u), Z_SOEUR[2]], zr = 1.02, nr = -0.78, C = pageDonnee(d, T);
      const zq = tient(zp, zr, EZ, deb([zp[0], 0, zp[2]], zr, EZ, T, 2, { torse: -0.05, tete: [-0.25, -0.25, 0] }), C, 0.62, -0.24, 0.12), nq = saisir(P_SOEUR, nr, EN, deb(P_SOEUR, nr, EN, T, 0, { torse: 0.16, tete: [-0.1, 0.22, 0] }), { d: [C[0] + 0.32, C[1] + 0.12, C[2] - 0.02] }, u);
      return [zoe(zp, zr, zq, RIRE(), T, { elan: 0.35 * Math.sin(T * 9) * (1 - u) }), noah(P_SOEUR, nr, nq, F("normal", "doux", "sourire", [0.3, 0.6]), T, { ouv: LV(d, T, 2) })];
    }
    case "jour": return [];
    case "frerot": { const q: V3 = [0.35, 0, 0.9], ry = 0.12, pose = saisir(q, ry, EN, deb(q, ry, EN, T, 0, { torse: 0.12, tete: [-0.05, 0.05, 0.09], bg: [-2.15, 0.12, -1.75] }), { d: [-0.32, 1.28, 1.34] }); return [noah(q, ry, pose, F("normal", "haut", "ferme", [0, 0]), T, { ouv: LV(d, T, 2) })]; }
    case "mal": case "casse": { const cs = p === "casse", v = Math.sin(T * 15), c: V3 = [TABZ[0] + 0.03 + 0.12 * v * (cs ? 0.5 : 1), HTZ + 0.17, TABZ[2] + 0.1 + 0.05 * Math.sin(T * 7)], q: V3 = [TABZ[0] + 0.02, 0, TABZ[2] - 0.72], cr = coup(T, e.craque); const pose = saisir(q, 0, EZ, { ...assisSur(T, 0.2, EZ, 1), torse: 0.52 + 0.03 * v - 0.12 * cr, tete: [0.08 * v, -0.2 + 0.1 * cr, 0.12] }, { d: [c[0], c[1] - 0.05 * cr + 0.03, c[2]], g: [TABZ[0] + 0.42, HTZ + 0.06, TABZ[2] + 0.02] }); return [zoe(q, 0, pose, cr > 0.15 || T > e.craque ? F("grand", "haut", "o", [0, 0.6]) : F("plisse", "colere", "langue", [0, 0.7]), T, { non: true, elan: 0.3 * v, plus: (L, sq) => crayonEnMain(L, sq, "d", T > e.craque ? 0.5 : 0.62, ROUGE, 0.085) })]; }
    case "brandit": { const b = bond(T, e.c("brandit") + 0.18, 0.2), q: V3 = [TABZ[0] + 0.1, b.y, 1.12], c = pageHaute(d, T), pose = tient(q, 0, EZ, b.enLair ? { ...debout(T, 1), jg: [-0.4, 0.05, 0.8], jd: [0.1, 0.05, 0.6] } : deb(q, 0, EZ, T, 1, { torse: -0.06, tete: [0, -0.1, 0.06] }), c, 0.8, -0.38, 0); return [zoe(q, 0, pose, RIRE(), T, { elan: b.enLair ? 0.5 : -0.2 * coup(T, b.t1) })]; }
    case "feuille": case "jambe": {
      const j = p === "jambe", u = j ? k01(T, e.c("jambe") + 0.3, e.c("jambe") + 0.6) : 0, q = P_FEU, ry = j ? 0.1 : 0, c = PGF.c;
      if (!j) { const pose = tient(q, ry, EN, deb(q, ry, EN, T, 0, { torse: 0.08, tete: [0, 0.34, 0.04 * Math.sin(T * 2)] }), c, PGF.s[0], -0.12, 0); return [noah(q, ry, pose, F("grand", "haut", "ferme", [0, 0.7]), T, { ouv: LV(d, T, 3, 0, 14) })]; }
      const c2 = pageJambe(T), base = plante(q, ry, EN, respire({ ...debout(T, 0), roulis: 0.05 * u, torse: 0.16, tete: [0.12, 0.42, 0.06], bg: [-0.35, 0.35, -0.5] }, T, 0)), jg: Mb = [-0.72 * u, 0.12 * u, 1.0 * u], pose = saisir(q, ry, EN, { ...base, jg: mixM(base.jg, [jg[0], jg[1], jg[2]], u), pg: mel(0, -0.12, u) }, { d: [c2[0] + 0.02, c2[1] + 0.32, c2[2] - 0.03] });
      return [noah(q, ry, pose, F("normal", "inquiet", "ferme", [-0.2, 0.9]), T, { ouv: LV(d, T, 3, 0, 14) })];
    }
    case "poubelle": { // Zoé, à la porte, regarde son crayon : elle n'a rien vu
      const q: V3 = [-2.36, 0, ZMUR - 0.62], ry = 2.5; const pose = saisir(q, ry, EZ, deb(q, ry, EZ, T, 2, { tete: [0.15, 0.2, 0.1 * Math.sin(T * 4)] }), { g: loc(q, ry, [0.16, 0.88, 0.42]) }); return [lanceur(d, T), zoe(q, ry, pose, F("bas", "doux", "sourire", [0, 0.6]), T, { elan: 0.2 * Math.sin(T * 6), plus: (L, sq) => crayonEnMain(L, sq, "g", 0.34, JAUNE, 0.08) })];
    }
    case "nuit": { const u = k01(T, e.tremble, e.tremble + 0.3), pose: Pose = { ...debout(T, 0), torse: mel(0.28, 0.86, u), tete: [-0.62 * u, 0.12, 0], jg: [0.02, 0.04, 0.05], jd: [0.02, 0.04, 0.05], bg: [-0.5, 0.2, -0.6], bd: [-0.6, 0.2, -0.7] }; return [noah(N_LIT, 0, pose, u > 0.4 ? PEUR([-0.8, 0.3]) : F("plisse", "plat", "ferme", [0, 0]), T, { rx: -PI / 2, non: true, etat: { couche: true } as never })]; }
    case "scritch": return [];
    case "mur": { const m = suit(trajet([[-0.72, 4.4], [-0.62, 0.2]], e.suit, 1.45), T, EN), g = 0.5 + 0.5 * Math.sin(T * 5), pose = saisir(m.p, m.ry, EN, { ...m.pose, tete: [0.42 + 0.12 * Math.sin(T * 2.2), 0.05, 0], bg: [-1.05, -0.08, -0.5] }, { d: [-1.42, 1.42 + 0.03 * g, m.p[2] - 0.42] }); return [noah(m.p, m.ry, pose, F("grand", "inquiet", "ferme", [0.5, 0]), T, { ouv: LV(d, T, 4, 7, 17), non: true, plus: (L, sq) => torche(L, sq, "g") })]; }
    case "bout": { const q: V3 = [-0.92, 0, 1.55], ry = PI - 0.42, pose = deb(q, ry, EN, T, 0, { torse: -0.04 - 0.05 * k01(T, e.montre, e.montre + 0.2), tete: [-0.16, 0.0, 0], bg: [-1.22, -0.1, -0.35], bd: [-0.35, 0.28, -0.75] }); return [noah(q, ry, pose, PEUR(), T, { ouv: LV(d, T, 4, 16), plus: (L, sq) => torche(L, sq, "g") })]; }
    case "salut": case "boite": return [];
    case "elle": { const q: V3 = [0.92, 0, 0.55], u = k01(T, e.porteZ + 0.1, e.porteZ + 0.45), ry = mel(-1.75, -2.05, u) + 0.3, pose = deb(q, ry, EN, T, 0, { tete: [mel(0.35, 0.2, u), -0.02, 0.05], bg: [-0.5, 0.25, -0.9], bd: [-0.3, 0.15, -0.6] }); return [noah(q, ry, pose, F("grand", "haut", "o", [mel(-0.4, 0.6, u), 0]), T, { non: true })]; }
    case "derriere": { const q: V3 = [1.02, 0, 0.6], ry = -0.9, pose = deb(q, ry, EN, T, 0, { torse: -0.08, tete: [-0.7, 0, 0], bg: [-0.7, 0.3, -1.2], bd: [-0.9, 0.3, -1.2] }); return [noah(q, ry, pose, PEUR([-1, 0]), T, { ouv: LV(d, T, 6), non: true })]; }
    case "quarante": case "pompier": case "vole": case "maison": return [armee(d, T, p)];
    case "mais": { const g = Math.sin(T * 7.5), ry = PI, q: V3 = [N_ARM[0], 0, N_ARM[2] + 0.2], pose = deb(q, ry, EN, T, 0, { torse: 0.1 + 0.03 * g, tete: [0.35 * Math.sin((T - e.proteste) * 2.6), 0.0, 0], bg: [-0.85 + 0.12 * g, 0.55, -1.0 + 0.2 * g], bd: [-0.85 - 0.12 * g, 0.55, -1.0 - 0.2 * g] }, 0.3); return [noah(q, ry, pose, F("grand", "colere", "ferme", [0.5 * Math.sin((T - e.proteste) * 2.6), 0]), T, { ouv: LV(d, T, 7, 0, 5), non: true })]; }
    case "bensi": return [];
    case "voit": { const u = k01(T, e.voit - 0.1, e.voit + 0.5), ry = PI, q: V3 = [N_ARM[0], 0, N_ARM[2] + 0.2], pose = deb(q, ry, EN, T, 0, { torse: mel(0.04, 0.0, u), tete: [0.12, mel(0.02, 0.06, u), 0.05 * u] }); return [noah(q, ry, pose, u < 0.4 ? F("normal", "inquiet", "ferme", [0.1, 0]) : F("grand", "triste", "ferme", [0, 0.1]), T, { non: true })]; }
    case "couronne": return [];
    case "jours": { const q: V3 = [LITZ[0] + 0.02, HLZ + 0.3, LITZ[2] + 0.98], r = 0.02 * Math.sin(T * 1.6), pose: Pose = { ...debout(T, 0), torse: 0.05 + r, tete: [-0.52, 0.12, -0.08], jg: [0.02, 0.05, 0.05], jd: [0.02, 0.05, 0.05], bg: [-0.55, 0.25, -0.9], bd: [-0.52 - r, 0.62, -0.55] }; return [zoe(q, 0, pose, F("ferme", "doux", "sourire", [0, 0], ["joues"]), T, { rx: -PI / 2, non: true, etat: { couche: true } as never, plus: (L, sq) => crayonEnMain(L, sq, "d", 0.24, JAUNE, 0.115) })]; }
    case "colle": { const n = Math.max(0, Math.floor((T - e.colle) / 0.43)), u = ((T - e.colle) / 0.43) % 1, q: V3 = [XV - 1.5, 0, -0.75], ry = 2.45, hy = 2.2 + 0.25 * alea(n * 7), but: V3 = [q[0] + 0.62 + 0.3 * (alea(n) - 0.5), hy, ZMUR + 0.62], rep0: V3 = [q[0] + 0.5, 1.25, q[2] - 0.5], v = Math.sin(PI * borne(u * 1.1)), pose = saisir(q, ry, EN, deb(q, ry, EN, T, 0, { tete: [-0.3 + 0.25 * v, -0.15 - 0.2 * v, 0], torse: 0.02 }), { d: [mel(rep0[0], but[0], v), mel(rep0[1], but[1], v), mel(rep0[2], but[2], v)], g: [q[0] + 0.62, 1.15, q[2] - 0.2] }); return [noah(q, ry, pose, F("normal", "doux", "sourire", [0.3, -0.3]), T, { ouv: LV(d, T, 9) })]; }
    case "unparun": { const c = MURP(d, T), q: V3 = [0.35, 0, ZMUR + 1.02], ry = PI - 0.32, m = k01(T, e.c("unparun") + 0.05, e.c("unparun") + 0.3), pose = saisir(q, ry, EN, plante(q, ry, EN, { ...debout(T, 0), torse: 0.05, tete: [0.32, -0.42, 0], y: -0.02 }), { d: [c[0] + 0.22, c[1] + 0.1, c[2] + 0.1], g: [c[0] - 0.25, c[1] + 0.12 - 0.5 * (1 - m), c[2] + 0.12] }); return [noah(q, ry, pose, F("normal", "doux", "sourire", [0.4, -0.6]), T, { ouv: LV(d, T, 9) })]; }
    case "nez": { const q: V3 = [1.72, 0, ZMUR + 1.3], ry = -2.0, u = k01(T, e.nez - 0.35, e.nez), pose = saisir(q, ry, EN, deb(q, ry, EN, T, 0, { torse: 0.03, tete: [mel(-0.25, 0.75, k01(T, e.nez + 0.12, e.nez + 0.4)), -0.12, 0.06], bg: [-0.2, 0.1, -0.4] }), { d: [XV + 0.36, YV + 0.12, ZMUR + 0.3] }, 1 - k01(T, e.nez + 0.1, e.nez + 0.45) * 0.0 - 0.0 * u); return [noah(q, ry, pose, T > e.nez + 0.2 ? F("joie", "doux", "sourire", [0, 0], ["joues"]) : F("normal", "doux", "sourire", [0.3, -0.2]), T, { ouv: LV(d, T, 9) })]; }
    case "tour": case "cape": { const v = Math.sin(T * 14), q: V3 = [TABZ[0] + 0.02, 0, TABZ[2] - 0.86], c: V3 = p === "cape" ? [TABZ[0] - 0.12 + 0.12 * v, HTZ + 0.19, TABZ[2] + 0.13 + 0.05 * Math.sin(T * 6)] : [TABZ[0] - 0.05 + 0.12 * v, HTZ + 0.19, TABZ[2] + 0.02]; const pose = saisir(q, 0, EN, { ...assisSur(T, 0.06, EN, 0), torse: 0.34 + 0.02 * v, tete: [0.06 * v, 0.14, 0.13] }, { d: c, g: [TABZ[0] + 0.52, HTZ + 0.07, TABZ[2] + 0.05] }); const zp: V3 = [1.95, 0, 0.55], zq = plante([zp[0], 0, zp[2]], -0.95, EZ, { ...debout(T, 1), y: -0.02 - 0.03 * Math.abs(Math.sin(T * 8)), tete: [-0.12, -0.05, 0.1], bg: [-0.62, -0.32, -1.35], bd: [-0.62, -0.32, -1.35] }); return [noah(q, 0, pose, F("plisse", "colere", "langue", [0, 0.8]), T, { non: true, plus: (L, sq) => crayonEnMain(L, sq, "d", 0.55, p === "cape" || T > e.trace + 1.2 ? ROUGE : "#8748C6", 0.095) }), zoe(zp, -0.95, zq, F("grand", "haut", "sourire", [-0.6, 0]), T, { elan: 0.25 * Math.sin(T * 8) })]; }
    case "pire": { const q: V3 = [TABZ[0] + 0.05, 0, 1.0], ry = 0.05, c = pagePire(d, T), u = k01(T, e.c("pire") + 0.75, e.c("pire") + 1.0), pose = tient(q, ry, EN, deb(q, ry, EN, T, 0, { torse: 0.04, tete: [mel(0.05, 0.3, u), mel(0.24, 0.0, u), 0.08] }), c, 0.92, -0.1, 0); return [noah(q, ry, pose, u < 0.5 ? F("grand", "inquiet", "force", [0, 0.8]) : F("normal", "inquiet", "force", [0, 0.1], ["joues"]), T, { ouv: LV(d, T, 10, 0, 19), non: true })]; }
    case "moi": { const q: V3 = [TABZ[0] + 0.1, 0, 1.12], c: V3 = [q[0], 0.62, q[2] + 0.46], u = k01(T, t(d, 10, 21) - 0.05, t(d, 10, 21) + 0.15), pose = tient(q, 0, EZ, deb(q, 0, EZ, T, 1, { torse: 0.02, tete: [0, mel(0.34, -0.06, u), 0.05 * Math.sin(T * 3)] }), c, 0.62, 0.05, 0); return [zoe(q, 0, pose, F("grand", "haut", u > 0.5 ? "rire" : "o", [0, mel(0.8, 0, u)]), T, { ouv: LV(d, T, 10, 20), non: true, elan: 0.5 * coup(T, t(d, 10, 21)) })]; }
    case "sorti": case "bras": return etreinte(d, T);
    case "abonne": { const q: V3 = [0.62, 0, -0.35], ry = 0.0, c: V3 = [q[0], 1.18, q[2] + 0.62], pose = tient(q, ry, EN, deb(q, ry, EN, T, 0, { tete: [0.0, 0.02, 0.06 * Math.sin(T * 2.2)] }), c, 0.9, -0.05, 0); return [noah(q, ry, pose, F("joie", "haut", "sourire", [0, 0], ["joues"]), T, { ouv: LV(d, T, 12, 0, 5) })]; }
    case "demain": { const q: V3 = [PAN[0] + 1.42, 0, PAN[2] + 0.45], ry = -0.3, m = k01(T, e.pan - 0.3, e.pan), pose = saisir(q, ry, EN, deb(q, ry, EN, T, 0.4, { tete: [0.16, 0.0, 0.08], bg: [0.05, 0.1, -0.35] }), { d: [PAN[0] + 0.84, 1.95, PAN[2] + 0.44] }, m); return [noah(q, ry, pose, F("normal", "haut", "sourire", [0.1, 0]), T, { ouv: LV(d, T, 12, 6, 8) })]; }
    default: { // la question : le crayon jaune usé, qu'il regarde, puis nous
      const q: V3 = [0.42, 0, 0.55], ry = -0.06, zp: V3 = [-0.62, 0, 0.85], u = k01(T, e.crayon - 0.35, e.crayon + 0.1), r = k01(T, e.regardeC, e.regardeC + 0.25) * (1 - k01(T, e.revient, e.revient + 0.3)), fin = k01(T, e.final - 0.05, e.final + 0.2);
      const pose = saisir(q, ry, EN, deb(q, ry, EN, T, 0, { torse: 0.02, tete: [mel(0.0, 0.18, r), mel(0.0, 0.36, r), 0.05], bd: [-0.12, 0.1, -0.2] }), { g: [q[0] + 0.3, 1.32, q[2] + 0.58] }, u), zq = deb(zp, 0.22, EZ, T, 2, { tete: [mel(-0.02, 0.35, r), -0.08, 0.1 * Math.sin(T * 2.6)], bd: coucou(T, 1, 0.8 + 0.2 * fin), bg: [-0.1, 0.1, -0.3] });
      return [noah(q, ry, pose, r > 0.5 ? F("bas", "doux", "sourire", [0.3, 0.8]) : F(fin > 0.5 ? "joie" : "normal", "doux", "sourire", [0, 0], fin > 0.5 ? ["joues"] : []), T, { ouv: LV(d, T, 12, 9), plus: (L, sq) => crayonEnMain(L, sq, "g", 0.24, JAUNE, 0.115) }), zoe(zp, 0.22, zq, fin > 0.4 ? RIRE() : F("normal", "haut", "sourire", [0, 0]), T, { elan: 0.2 * Math.sin(T * 5) })];
    }
  }
}
export const coucou = (T: number, g = 0, k = 1): Mb => [-2.62 * k, 0.34 + 0.2 * Math.sin(T * 9 + g), -0.42 + 0.12 * Math.sin(T * 9 + g + 1)];
const passant = (T: number, t0: number): ActeurM[] => { const m = suit(trajet([[4.2, 1.2], [-5.0, 1.0]], t0 - 1.0, 1.5), T, EA, undefined, { g: 1 }); void m; const q = suit(trajet([[3.9, -1.95], [1.8, -2.0]], t0 - 0.2, 1.3), T, EA); return [acteur("voisine", q.p, q.ry, EA, { ...q.pose, tete: [0.3, 0, 0] }, VOISINE, F("joie", "haut", "sourire", [0, 0], ["joues"]), { figurant: true })]; };

// ------------------------------------------------------------------ Feuilles tenues (partagées avec feuilles.ts)
/** Mamie : la feuille qu'elle aimante sur son réfrigérateur. */
export const fait = (d: Donnees, T: number): V3 => { const e = E(d), u = k01(T, e.c("fait") + 0.45, e.c("fait") + 0.8); return [mel(XFR + 0.02, XFR + 0.24, u), mel(1.75, 1.62, u), mel(ZR - 0.55, ZR - 1.0, u)]; };
export const pageDonnee = (d: Donnees, T: number): V3 => { const e = E(d), u = k01(T, e.donne + 0.1, e.donne + 0.6); return [mel(-0.18, -0.02, u), mel(1.42, 1.5, u), mel(1.02, 0.98, u)]; };
export const pageHaute = (d: Donnees, T: number): V3 => { const b = bond(T, E(d).c("brandit") + 0.18, 0.2), u = k01(T, E(d).c("brandit") - 0.1, E(d).c("brandit") + 0.2); return [TABZ[0] + 0.1, mel(1.7, 2.22, u) + b.y, 1.32]; };
export const pageJambe = (T: number): V3 => [-0.42, 1.12 + 0.012 * Math.sin(T * 2), 1.18];
export const pagePire = (d: Donnees, T: number): V3 => { const e = E(d), u = k01(T, e.c("pire") - 0.1, e.leve); return [TABZ[0] + 0.05, mel(0.95, 1.12, u), 1.58]; };
/** Case du mur où Noah colle celle de « un par un ». */
export const MURP = (_d: Donnees, _T: number): V3 => [XV - 0.98, 2.24, ZMUR + 0.17];

// ------------------------------------------------------------------ Devant l'armée
function armee(d: Donnees, T: number, p: string): ActeurM {
  const e = E(d), q: V3 = p === "maison" ? [0.72, 0, 0.55] : p === "pompier" ? [0.62, 0, 0.35] : N_ARM, r = Math.sin((T - e.vol) * 3.1);
  if (p === "quarante") { const ry = 0.25 - 0.2 * r, b = coup(T, e.vol + 0.1), pose = flechit(q, ry, EN, deb(q, ry, EN, T, 0, { torse: -0.06, tete: [0.75 * r, -0.12, 0], bg: [-1.3 - 0.4 * b, 0.62, -1.15], bd: [-1.3 - 0.4 * b, 0.62, -1.15] }, 0.4), 0.1 + 0.12 * b); return noah(q, ry, pose, F("grand", "haut", "o", [0.8 * r, -0.3], ["sueur"]), T, { ouv: LV(d, T, 6), non: true }); }
  if (p === "pompier") { const u = k01(T, e.eau - 0.1, e.eau + 0.15), ry = -0.8, pose = flechit(q, ry, EN, deb(q, ry, EN, T, 0, { torse: -0.1 * u, tete: [-0.35, 0.02, 0.1 * u], bg: [-1.35 * u - 0.2, 0.15, -1.0], bd: [-1.35 * u - 0.2, 0.15, -1.0] }), 0.06); return noah(q, ry, pose, F(u > 0.5 ? "plisse" : "grand", "haut", "ferme", [-0.7, 0]), T, { ouv: LV(d, T, 6), non: true }); }
  if (p === "vole") { const z = vol(d, T)[2], ry = 0.15, a = borne((z + 5) / 6), pose = flechit(q, ry, EN, deb(q, ry, EN, T, 0, { torse: 0.14 * a, tete: [mel(-0.8, 0.5, a), -0.28, 0], bg: [-0.5, 0.35, -0.9], bd: [-0.5, 0.35, -0.9] }), 0.1 + 0.18 * fen(T, e.decolle + 0.35, e.decolle + 0.55, e.decolle + 0.8, e.decolle + 1.0)); return noah(q, ry, pose, F("grand", "haut", "ferme", [mel(-0.8, 0.6, a), -0.7]), T, { ouv: LV(d, T, 6), non: true }); }
  const ry = -2.35, pose = deb(q, ry, EN, T, 0, { torse: -0.12, tete: [0.55, -0.46, 0], bg: [-0.2, 0.12, -0.4], bd: [-0.2, 0.12, -0.4] }); return noah(q, ry, pose, F("grand", "haut", "ferme", [0.5, -0.8]), T, { ouv: LV(d, T, 6), non: true });
}
/** Trajectoire de celui qui vole : il fonce du fond, passe au-dessus de Noah et sort en haut à droite. */
export const vol = (d: Donnees, T: number): V3 => { const u = borne((T - E(d).decolle + 0.25) / 1.35); return [mel(-0.9, 0.5, u) + 0.35 * Math.sin(u * 5), 3.05 - 0.55 * Math.sin(u * PI) + 0.4 * u, mel(-5.6, 3.6, u)]; };

// ------------------------------------------------------------------ Dans ses bras
export const Z_ETR: V3 = [-0.28, 0, 1.0], N_ETR: V3 = [0.98, 0, 0.72];
function etreinte(d: Donnees, T: number): ActeurM[] {
  const e = E(d), p = H.seg(d, T), u = k01(T, e.noah, e.noah + 0.4), s = k01(T, e.sort + 0.3, e.sort + 0.7), genou = 1;
  if (p === "sorti") { // ils regardent la feuille posée devant eux ; elle se lève
    const zp: V3 = [-1.02, 0, 0.62], np: V3 = [0.98, 0, 0.35], h = k01(T, e.debout - 0.6, e.debout), zq = deb(zp, 0.95, EZ, T, 1, { tete: [0.05, mel(0.42, -0.18, h), 0], bg: [-0.9 * s, 0.35, -1.1], bd: [-0.9 * s, 0.35, -1.1], torse: 0.05 - 0.08 * s }), nq = deb(np, -0.92, EN, T, 0, { tete: [0, mel(0.55, 0.1, h), 0], torse: 0.12 - 0.1 * s, bg: [-0.5 * s, 0.25, -0.8], bd: [-0.5 * s, 0.25, -0.8] });
    return [zoe(zp, 0.95, zq, F("grand", "haut", h > 0.5 ? "rire" : "o", [0, mel(0.7, -0.3, h)]), T, { non: true }), noah(np, -0.92, nq, F("grand", "haut", "ferme", [0, mel(0.8, 0, h)]), T, { ouv: LV(d, T, 11), non: true })];
  }
  const zr = 0.06, zq = deb(Z_ETR, zr, EZ, T, 1, { torse: 0.0, tete: [0.02, -0.06, 0.1 * k01(T, e.clos - 0.1, e.clos + 0.3)], bg: [-0.12, -0.02, -0.25], bd: [-0.12, -0.02, -0.25] }), ry = -1.12, np: V3 = N_ETR;
  const base: Pose = { ...debout(T, 0), y: -0.275 * genou, jg: [0, 0.05, 1.5], jd: [0, 0.05, 1.5], torse: 0.1 + 0.08 * u, tete: [-0.1, 0.1, -0.12 * u], bg: [-0.4, 0.2, -0.6], bd: [-0.4, 0.2, -0.6] };
  const nq = saisir(np, ry, EN, base, { g: [Z_ETR[0] + 0.34, 0.86, Z_ETR[2] - 0.42], d: [Z_ETR[0] + 0.42, 0.7, Z_ETR[2] + 0.44] }, u);
  return [zoe(Z_ETR, zr, zq, T > e.serre + 0.2 ? F("joie", "haut", "sourire", [0, 0], ["joues"]) : F("grand", "haut", "rire", [0, -0.2]), T, { non: true }), noah(np, ry, nq, u > 0.5 ? F("ferme", "doux", "sourire", [0, 0], ["joues"]) : F("normal", "doux", "sourire", [-0.3, 0.3]), T, { ouv: LV(d, T, 11) })];
}

// ------------------------------------------------------------------ Miniatures (T ≥ 200)
function affiche(T: number): ActeurM[] {
  if (T < 210) { const q: V3 = [0.26, 0, 2.6], ry = 0.12, pose = deb(q, ry, EN, T, 0, { torse: 0.02, tete: [-0.12, 0.02, 0.05], bg: [-0.7, 0.3, -1.3], bd: [-0.7, 0.3, -1.3] }); return [noah(q, ry, pose, F("grand", "inquiet", "force", [-1, 0.1], ["sueur"]), T, { non: true })]; }
  const q: V3 = [0.42, 0, -1.72], ry = -0.25, pose = deb(q, ry, EN, T, 0, { torse: 0.06, tete: [-0.12, 0.28, 0.08], bg: [-0.8, 0.35, -1.3], bd: [-0.6, 0.55, -0.9] }); return [noah(q, ry, pose, F("grand", "haut", "o", [-0.7, 0.7], ["sueur"]), T, { non: true })];
}
export { XM, alea, mixP, regarde, squelette, tr, type ListeO };
