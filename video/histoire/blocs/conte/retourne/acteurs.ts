/** « Règle n°29 » (retourne) — les gens : Lila (11 ans, couettes, pull rayé vert), la grande Zoé (18 ans, manteau bleu, sacoche, valise), la petite Zoé (6 ans, salopette rouge, halo doré), et ceux qui partent sans se retourner. PUR. */
import { bx, cy, liste, tube, type ListeO } from "../atelier/dessin";
import { acteur, F, type ActeurM, type Face, type Style } from "../atelier/persos";
import { dit } from "../atelier/temps";
import { debout, mixM, pt, tr, type Mb, type Pose } from "../fleurs/poses";
import { assisSur, bond, flechit, mainDe, mixP, plante, regarde, respire, saisir, squelette, suit, trajet, type Marche } from "../physique/mouvement";
import { ASS, BANQ, E, EA, EL, EP, EV, EZ, H, HLIT, HM, HP, HPR, LIT, LT, L_CH, PERRONS, PI, PT, P_CH, SOFA, XG, XPORTE, XTOISE, ZG, ZLIT, Z_CH, alea, borne, fen, froidZ, k01, lisse, mel, solM, t, type Donnees, type V3 } from "./histoire";
import { BLEU, JAUNE, N, ROUGE, ROUX, VERT, bouton, carnet, crayon, crepe, dent, froid, livre, loc, meche, note, oeilleres, oreiller, rayures, rep, sacoche, telephone, valise, type Sq } from "./objets";

type O = Partial<ActeurM> & { rx?: number };
const LILA: Style = { peau: "#E9B98F", poil: "#3E2418", coupe: "couettes", tenue: "pull", haut: VERT, bas: "#3B4C86", pied: "#F4EEE2", semelle: "#F78A2E", c2: "#EAF8DC", c3: "#EAF8DC", mhaut: "laine", iris: "#5A3A1E" };
const ZOE: Style = { peau: "#F1C5A0", poil: ROUX, coupe: "chignon", tenue: "manteau", haut: BLEU, bas: "#2C3F78", pied: "#7A4426", semelle: "#F2D9A8", c2: "#1E4FA8", c3: JAUNE, mhaut: "tissu", iris: "#2F8A4E" };
const PTI: Style = { peau: "#F4C9A4", poil: ROUX, coupe: "chignon", tenue: "salopette", haut: "#FFF2D6", bas: ROUGE, pied: "#FFC61E", semelle: "#FFF6E4", c2: "#FFE2A0", c3: JAUNE, mhaut: "tissu", iris: "#2F8A4E" };
const FACTEUR: Style = { peau: "#C98C62", poil: "#241814", coupe: "degrade", tenue: "veste", haut: "#E8903A", bas: "#4A5A6A", pied: "#3A2A24", c2: "#FFE2B0", c3: "#B8602A", mhaut: "tissu", acc: ["casquette"], iris: "#4A2E1A" };
const PAPI: Style = { peau: "#F0C8A6", poil: "#7A5236", coupe: "court", tenue: "pull", haut: "#7A4A9A", bas: "#6A5444", pied: "#5A3A28", c2: "#F2E2C0", c3: "#D8A03A", mhaut: "laine", acc: ["beret"], iris: "#4A6A8A" };
const CHEF: Style = { peau: "#8E5E40", poil: "#1E1614", coupe: "boucles", tenue: "tablier", haut: "#F2EEE6", bas: "#4A4A5A", pied: "#3A2A24", c2: "#FFFFFF", c3: "#E8508A", acc: ["toque"], iris: "#3A2216" };
const GENS: Style[] = [
  { peau: "#8E5E40", poil: "#1E1614", coupe: "afro", tenue: "manteau", haut: "#D8604A", bas: "#2E2A3A", pied: "#3A2A24", c2: "#A84434", c3: "#F2E6D0", acc: ["echarpe"] },
  { peau: "#EFC49E", poil: "#C8B8A8", coupe: "court", tenue: "costume", haut: "#6A5A8A", bas: "#4A4066", pied: "#3A2A24", c3: "#FFC61E", acc: ["cravate"] },
  { peau: "#D8A078", poil: "#2A1A12", coupe: "carre", tenue: "veste", haut: "#C8447A", bas: "#4A4A5A", pied: "#F2EEE6", c2: "#FFD27A", mhaut: "tissu" },
  { peau: "#F2CDAA", poil: "#D8A050", coupe: "tresses", tenue: "robe", haut: "#F78A2E", jupe: "#F78A2E", bas: "#8A4A2A", pied: "#F2EEE6", c2: "#FFE6B0", c3: "#3E7AB8" },
];
const cligne = (f: Face, T: number, g: number, non = false): Face => (!non && f.yeux !== "ferme" && f.yeux !== "joie" && (T * 0.31 + g) % 1 < 0.035 ? { ...f, yeux: "ferme" } : f);
const deb = (p: V3, ry: number, ech: number, T: number, g: number, o: Partial<Pose> = {}, fort = 0): Pose => plante(p, ry, ech, respire({ ...debout(T, g), ...o }, T, g, fort));
/** Choc souple, 1 → 0. */
export const coup = (T: number, t0: number): number => (T < t0 ? 0 : Math.exp(-(T - t0) / 0.2) * Math.min(1, (T - t0) / 0.035 + 0.35));
const LV = (d: Donnees, T: number, s: number, a = 0, b = 999): number => dit(d, T, s, a, b);
/** LE geste des deux Zoé : le bras levé, la main qui danse, la tête penchée. */
export const coucou = (T: number, g = 0, k = 1): Mb => [-2.62 * k, 0.34 + 0.2 * Math.sin(T * 9 + g), -0.42 + 0.12 * Math.sin(T * 9 + g + 1)];
export const RIRE = (): Face => F("joie", "haut", "rire", [0, 0], ["joues"]);

type OL = O & { non?: boolean; tel?: "g" | "d"; ecran?: number };
const lila = (p: V3, ry: number, pose: Pose, face: Face, T: number, o: OL = {}): ActeurM => { const { non, tel, ecran, plus, ...r } = o; return acteur("lila", p, ry, EL, pose, LILA, cligne(face, T, 0.2, non), { ...r, plus: (L, sq, tt) => { rayures(L, sq); if (tel) telephone(L, sq, tel, ecran ?? 1); plus?.(L, sq, tt); } }); };
type OZ = O & { non?: boolean; /** part de couleurs perdues */ k?: number; bouton?: boolean; sac?: boolean; elan?: number; tel?: "g" | "d"; id?: string; ech?: number };
const memoZ = new Map<number, Style>();
const styleZ = (k: number): Style => { const q = Math.round(borne(k) * 12); let s = memoZ.get(q); if (!s) { const f = (c?: string) => (c ? froid(c, q / 12) : c) as string; memoZ.set(q, (s = { ...ZOE, peau: froid(ZOE.peau, (q / 12) * 0.2), poil: froid(ZOE.poil, (q / 12) * 0.3), haut: f(ZOE.haut), bas: f(ZOE.bas), pied: f(ZOE.pied), semelle: f(ZOE.semelle), c2: f(ZOE.c2), c3: f(ZOE.c3), iris: f(ZOE.iris) })); } return s; };
const zoe = (p: V3, ry: number, pose: Pose, face: Face, T: number, o: OZ = {}): ActeurM => { const { non, k = 0, bouton: b = true, sac = true, elan = 0, tel, plus, id, ech, ...r } = o, st = styleZ(k); return acteur(id ?? "soeur", p, ry, ech ?? EZ, pose, st, cligne({ ...face, traits: ["taches", ...(face.traits ?? [])] }, T, 0.55, non), { ...r, plus: (L, sq, tt) => { meche(L, sq, tt, st.poil, elan, 0.8); if (sac) { const S = liste(); sacoche(S, sq, -1, b); for (const q of [...S.b, ...S.c]) q.c = froid(q.c, k * 0.55); L.b.push(...S.b); L.c.push(...S.c); } if (tel) telephone(L, sq, tel); plus?.(L, sq, tt); } }); };
type OP = O & { non?: boolean; elan?: number; ech?: number };
const petite = (p: V3, ry: number, pose: Pose, face: Face, T: number, o: OP = {}): ActeurM => { const { non, elan = 0, plus, ech, ...r } = o; return acteur("petite", p, ry, ech ?? EP, pose, PTI, cligne({ ...face, traits: ["taches", "trou", ...(face.traits ?? [])] }, T, 0.8, non), { ...r, plus: (L, sq, tt) => { meche(L, sq, tt, PTI.poil, elan, 0.98); bouton(L, sq.torse, [0, 0.46, 0.33], 0.42); dent(L, sq, face.bouche === "rire", r.ouv ?? 0); plus?.(L, sq, tt); } }); };

// ------------------------------------------------------------------ La valise
export const PEN = 0.72, TIGE = 0.3, DXV = 0.74, DZV = -1.36;
/** Repère des roues de la valise traînée derrière elle (main gauche). */
const roues = (p: V3, ry: number, sol?: (x: number, z: number) => number, c: 1 | -1 = 1) => { const q = loc(p, ry, [c * DXV, 0, DZV]); if (sol) q[1] = (sol(q[0], q[2]) + sol(q[0], q[2] + 0.35) + sol(q[0], q[2] - 0.35)) / 3; return rep(q, ry + PI); };
/** Elle tire sa valise : la main gauche sur la poignée. */
export function tire(m: { p: V3; ry: number; pose: Pose }, ech: number, sol?: (x: number, z: number) => number, c: "g" | "d" = "g"): { pose: Pose; plus: (L: ListeO) => void } {
  const M = roues(m.p, m.ry, sol, c === "g" ? 1 : -1), h = valise(liste(), M, PEN, N, TIGE);
  return { pose: saisir(m.p, m.ry, ech, m.pose, { [c]: h }), plus: (L) => void valise(L, M, PEN, N, TIGE) };
}
/** Valise debout, à sa gauche ; la main posée dessus. */
function posee(p: V3, ry: number, ech: number, pose: Pose, dx = 0.92, dz = 0.12): { pose: Pose; plus: (L: ListeO) => void } { const M = rep(loc(p, ry, [dx, 0, dz]), ry), h = valise(liste(), M, 0, N, 0.06); return { pose: saisir(p, ry, ech, pose, { g: [h[0], h[1] + 0.06, h[2]] }), plus: (L) => void valise(L, M, 0, N, 0.06) }; }
/** Assis par terre, genoux relevés. */
const parTerre = (T: number, ech: number, g = 0, o: Partial<Pose> = {}): Pose => ({ ...assisSur(T, 0.03, ech, g), ...o });
const GN = { y: -0.275, jg: [0, 0.05, 1.5] as Mb, jd: [0, 0.05, 1.5] as Mb };
const genoux = (T: number, g: number, a: number, o: Partial<Pose> = {}): Pose => respire({ ...debout(T, g), ...GN, torse: a, bg: [-0.3, 0.1, -0.5], bd: [-0.3, 0.1, -0.5], ...o }, T, g);
/** Marche à reculons : le trajet joué à l'envers (les pieds restent posés). */
const recule = (pts: Array<[number, number]>, t0: number, v: number, T: number, ech: number, haut?: Partial<Pose>): Marche => { const j = trajet([...pts].reverse(), t0, v); return suit(j, j.t0 + j.t1 - T, ech, undefined, { haut }); };

// ------------------------------------------------------------------ Trajets partagés
export const jDepart = (d: Donnees) => trajet([[XPORTE + 0.12, 0.75], [-1.3, 2.2], [XG, 4.4]], E(d).c("partait") - 0.45, 1.75);
export const jPortail = (d: Donnees) => trajet([[XG, 2.6], [XG, 7.4]], E(d).c("valise") - 0.75, 1.75);
export const jQuai = (d: Donnees) => trajet([[-0.2, -4.7], [0.1, 5.2]], E(d).marche, 1.36);
export const Q_Z: V3 = [0.72, 0, -5.75];
/** L'endroit où la grande s'est retournée, au portail. */
export const TOURNE: V3 = [XG, 0, ZG + 0.75];

// ------------------------------------------------------------------ Qui joue quoi
const cache = new WeakMap<Donnees, { T: number; a: ActeurM[] }>();
export const acteurs = (d: Donnees, T: number): ActeurM[] => { const c = cache.get(d); if (c && c.T === T) return c.a; const a = T >= 200 ? affiche(T) : joue(d, T); cache.set(d, { T, a }); return a; };
function joue(d: Donnees, T: number): ActeurM[] {
  switch (H.seg(d, T)) {
    case "meme": case "partie": case "encore": case "sixans": return ouverture(d, T);
    case "regle": case "marche": case "sinon": case "reste": return rue(d, T);
    case "partait": case "valise": case "tourne": case "seconde": return depart(d, T);
    case "perron": case "ptite": case "dents": case "joue": return perron(d, T);
    case "oreillers": case "crepes": case "cabane": case "dodo": return reve(d, T);
    case "soir": case "jsais": case "moi": case "la": return salon(d, T);
    case "grande": case "envie": case "rigolait": case "dessinait": case "chanson": case "oubliee": return seule(d, T);
    case "train": case "heures": case "main": case "rendre": return train(d, T);
    case "porte": case "saute": case "une": case "rire": case "immeuble": return chambre(d, T);
    case "partir": case "droit": case "file": case "devant": return quai(d, T);
    default: return finale(d, T);
  }
}
/** Les deux sœurs sur le perron, vues de la maison : le bras de Lila sur l'épaule de la petite. */
function duo(T: number, L0: V3, rl: number, P0: V3, rp: number, o: { saut?: number; ouvL?: number; fl?: Face; fp?: Face; bras?: "g" | "d"; coucou?: "g" | "d"; ouvP?: number } = {}): ActeurM[] {
  const b = o.bras ?? "g", w = o.coucou ?? "g", s = o.saut ?? 0, q: V3 = [P0[0], P0[1] + s, P0[2]];
  const lb = deb(L0, rl, EL, T, 0, { torse: 0.03, tete: [b === "g" ? 0.14 : -0.14, 0.02, (b === "g" ? -1 : 1) * 0.09 + 0.02 * Math.sin(T * 3)], bg: [-0.12, 0.12, -0.35], bd: [-0.12, 0.12, -0.35] });
  const ep = loc(q, rp, [(b === "g" ? -1 : 1) * 0.36, 1.13, 0.1]);
  const pb = deb(P0, rp, EP, T, 1, { torse: -0.03, tete: [0.0, -0.04, (w === "g" ? -1 : 1) * 0.12], bg: w === "g" ? coucou(T) : [-0.15, 0.2, -0.4], bd: w === "d" ? coucou(T) : [-0.15, 0.2, -0.4] });
  return [lila(L0, rl, saisir(L0, rl, EL, lb, { [b]: ep }), o.fl ?? F("grand", "inquiet", "ferme", [0, 0]), T, { ouv: o.ouvL ?? 0, etat: { touche: ["petite"] } }), petite(q, rp, pb, o.fp ?? RIRE(), T, { non: true, ouv: o.ouvP ?? 0, elan: 0.6 * Math.sin(T * 9), etat: { touche: ["lila"], enLair: s > 0.01 } })];
}
export const L0: V3 = [0.52, HP, 1.55], P0: V3 = [-0.32, HP, 1.1];
/** Petits sauts de joie. */
const saute = (T: number, per = 0.46, h = 0.2): number => { const u = ((T % per) + per) % per / per; return u < 0.62 ? 4 * h * (u / 0.62) * (1 - u / 0.62) : 0; };
function ouverture(d: Donnees, T: number): ActeurM[] {
  const e = E(d), pl = H.seg(d, T), c = e.c(pl);
  if (pl === "meme") {
    const m = suit(trajet([[-0.55, ZG + 0.85], [-5.8, ZG + 0.85]], -0.98, 0.98), T, EZ), v = k01(T, 0.62, 0.92), x = tire({ ...m, pose: { ...m.pose, torse: 0.02, tete: [mel(-1.12, -0.1, v), 0.0, mel(-0.14, 0, v)], bg: mixM(coucou(T), [-0.3, 0.1, -0.4], v) as Mb } }, EZ, undefined, "d");
    return [...duo(T, L0, -2.86, P0, -2.86, { ouvL: LV(d, T, 0, 0, 4) }), zoe(m.p, m.ry, x.pose, RIRE(), T, { non: true, k: froidZ(d, T), elan: 0.6 * Math.sin(T * 9), plus: x.plus })];
  }
  if (pl === "partie") {
    const m = suit(trajet([[XG, ZG - 1.4], [XG + 0.55, ZG + 4.4]], c - 1.0, 1.95), T, EZ, solM), q = k01(T, e.fane - 0.05, e.fane + 0.3), x = tire({ ...m, pose: { ...m.pose, tete: [0.05, mel(-0.06, 0.12, q), 0.06 * Math.sin(T * 3)] } }, EZ);
    return [...duo(T, [0.42, HP, 1.5], 0, [1.24, HP, 1.45], 0, { bras: "g", coucou: "g" }), zoe(m.p, m.ry, x.pose, q > 0.5 ? F("normal", "triste", "ferme", [0, 0.2]) : RIRE(), T, { non: true, k: froidZ(d, T), plus: x.plus })];
  }
  if (pl === "encore") {
    const pp: V3 = [0.42, HP, 1.6], y = saute(T - e.boing, 0.44, 0.24), q: V3 = [pp[0], HP + y, pp[2]];
    const lp: V3 = [-0.85, HP, 1.25], w = coucou(T, 0.6);
    return [lila(lp, 0.42, deb(lp, 0.42, EL, T, 0, { tete: [0.5, 0.2, 0.06], bg: [-0.4, 0.5, -1.3], bd: [-0.4, 0.5, -1.3] }), F("grand", "haut", "sourire", [0.4, 0.3]), T, { ouv: LV(d, T, 0, 7, 10) }), petite(q, 0, { ...deb(pp, 0, EP, T, 1, { torse: -0.04, tete: [0, -0.1, 0.12 * Math.sin(T * 7)], bg: w, bd: [w[0], w[1], w[2]] }), ...(y > 0.02 ? { jg: [-0.5, 0.05, 0.9] as Mb, jd: [-0.2, 0.05, 0.7] as Mb } : {}) }, RIRE(), T, { non: true, elan: 0.8 * Math.sin(T * 14), etat: { enLair: y > 0.01 } })];
  }
  // la toise : six ans pour toujours
  const p: V3 = [XTOISE, HP, 0.52], l: V3 = [0.42, HP, 0.92], k = k01(T, c + 0.05, e.toise), h = 2.02 + 0.55 * (1 - k), pointe = Math.sin(T * 11) * 0.03;
  const b = deb(l, 0.62, EL, T, 0, { tete: [mel(0.4, -0.3, k01(T, e.toise + 0.25, e.toise + 0.5)), mel(0.1, 0, k), 0.05] });
  return [lila(l, 0.62, saisir(l, 0.62, EL, b, { g: [XTOISE - 0.18, HP + h, 0.62] }), F("grand", "haut", "ferme", [0, 0]), T, { ouv: LV(d, T, 0, 11, 14), etat: { touche: ["petite"] } }), petite([p[0], p[1] + Math.max(0, pointe) * 0, p[2]], 0, deb(p, 0, EP, T, 1, { torse: -0.02, tete: [0.05 * Math.sin(T * 4), -0.05, 0.05 * Math.sin(T * 5)], bg: [0.1, 0.2, -0.1], bd: [0.1, 0.2, -0.1] }), F("joie", "haut", "rire", [0, 0], ["joues"]), T, { non: true, elan: 0.5 * Math.sin(T * 8), etat: { touche: ["lila"] } })];
}
// ------------------------------------------------------------------ La rue : comment on part, ici
const VAL = (L: ListeO, sq: Sq, c: "g" | "d", coul: string): void => { const M = tr(mainDe(sq, c), [0, -0.06, 0], [0, 0, 0]); bx(L, [0, -0.36, 0], [0.24, 0.52, 0.72], coul, "cuir", undefined, M, undefined, N); bx(L, [0, -0.36, 0.2], [0.26, 0.54, 0.07], "#F2D9A8", "cuir", undefined, M, undefined, N); bx(L, [0, -0.36, -0.2], [0.26, 0.54, 0.07], "#F2D9A8", "cuir", undefined, M, undefined, N); bx(L, [0, -0.07, 0], [0.07, 0.07, 0.3], "#3A2A24", "cuir", undefined, M, undefined, N); };
const PORTE: Partial<Pose> = { bg: [0.02, 0.1, -0.08] };
/** Ceux qui s'en vont, au fond : œillères de carton et valise, tout droit. */
const partants = (T: number, Q: Array<[Array<[number, number]>, number, number, number]>): ActeurM[] => Q.map(([pts, v, dec, s], i) => { const l = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), Pn = l / v + 0.6, k = Math.floor((T + dec) / Pn), m = suit(trajet(pts, 0, v), T + dec - k * Pn, 0.95, undefined, { haut: PORTE }); return acteur(`partant${i}`, m.p, m.ry, 0.95, m.pose, GENS[s], F("normal", "plat", "ferme"), { figurant: true, plus: (L, sq) => { oeilleres(L, sq); VAL(L, sq, "g", ["#8A5A34", "#3E7A8E", "#B8504A", "#5A7A4A"][s]); } }); });
const facteurEn = (d: Donnees) => trajet([[0.72, -1.2], [0.45, -2.9]], E(d).c("sinon") - 0.98, 1.6);
function rue(d: Donnees, T: number): ActeurM[] {
  const pl = H.seg(d, T), e = E(d), c = e.c(pl);
  if (pl === "regle") {
    const p: V3 = [-0.42, 0, -2.45], ry = 0.12, k = k01(T, e.montre - 0.25, e.montre + 0.1), w = Math.sin(T * 4.2) * 0.05;
    const base = deb(p, ry, EL, T, 0, { torse: 0.02, tete: [mel(-0.1, -0.6, fen(T, e.montre, e.montre + 0.3, e.montre + 1.0, e.montre + 1.35)), -0.03, 0.06 * Math.sin(T * 2.3)], bg: [-0.4 + 0.1 * Math.sin(T * 3), 0.16, -0.9] });
    return [lila(p, ry, saisir(p, ry, EL, base, { d: [-1.0, 1.62 + w, -2.78] }, k), F("normal", "inquiet", "ferme", [0, 0]), T, { ouv: LV(d, T, 1, 0, 6) }), ...partants(T, [[[[1.5, -5.4], [1.3, -17]], 1.6, 0.4, 2], [[[0.4, -9.6], [0.2, -20]], 1.5, 3.02, 1]])];
  }
  if (pl === "marche") {
    const a = suit(trajet([[1.0, -8.6], [0.72, 1.5]], c - 0.9, 2.0), T, EA, undefined, { haut: { ...PORTE, tete: [0.02, 0, 0.03 * Math.sin(T * 6)] } });
    const b = recule([[-0.78, -4.4], [-0.85, -9.7]], c - 0.5, 1.35, T, EA, { bd: coucou(T, 0.3, 0.95), tete: [0, 0, 0.07 * Math.sin(T * 5)] });
    return [acteur("oeilleres", a.p, a.ry, EA, a.pose, GENS[1], cligne(F("grand", "plat", "pince", [0, 0]), T, 0.3), { plus: (L, sq) => { oeilleres(L, sq); VAL(L, sq, "g", "#8A5A34"); } }), acteur("recule", b.p, b.ry, EA, b.pose, GENS[2], F("joie", "haut", "sourire"), { plus: (L, sq) => VAL(L, sq, "g", "#3E7A8E") }), ...partants(T, [[[[1.75, -10.5], [1.6, -22]], 1.5, 1.27, 0]])];
  }
  if (pl === "sinon") {
    const m = suit(facteurEn(d), T, EA, undefined, { haut: { ...PORTE } }), v = k01(T, e.vire, e.vire + 0.32), y = coup(T, e.eclair);
    const q: V3 = [3.0, HPR, -8.4], ryF = mel(PI, -0.1, k01(T, e.vire, e.vire + 0.8)), w = T >= e.vire;
    return [acteur("facteur", m.p, w ? ryF : m.ry, EA, { ...(w ? deb(m.p, ryF, EA, T, 0, { bd: mixM([-0.1, 0.12, -0.4], [-0.9, 0.7, -0.9], y) as Mb }) : m.pose), torse: 0.02 - 0.12 * y, tete: [-0.35 * fen(T, e.vire - 0.1, e.vire + 0.1, e.vire + 0.2, e.vire + 0.45), 0.02, 0.1 * v] }, FACTEUR, F(v > 0.4 ? "grand" : "normal", "haut", T > e.eclair ? "o" : "ferme", [0.3 * v, 0]), { ouv: T > e.eclair ? 1.4 : 0, plus: (L, sq) => sacocheP(L, sq, 1) }), acteur("badaud0", q, -0.5, 0.95, deb(q, -0.5, 0.95, T, 2, { tete: regarde(q, -0.5, 0.95, m.p), bg: mixM([-0.1, 0.1, -0.3], [-1.9, 0.5, -0.8], v) as Mb, bd: mixM([-0.1, 0.1, -0.3], [-1.9, 0.5, -0.8], v) as Mb }), GENS[3], F("grand", "haut", "o"), { figurant: true, ouv: 1.2 })];
  }
  // trois perrons : ce qui est resté d'eux
  const G: Array<[Style, number, number]> = [[{ ...PAPI, bas: "#5A4A3A" }, 0.66, 0], [{ ...FACTEUR }, 0.55, 1], [{ ...CHEF, bas: "#C83A5E" }, 0.58, 2]];
  return G.map(([st, s, i]) => { const [x, z, r] = PERRONS[i], p: V3 = [x, HPR, z], ry = r, w = Math.sin(T * 6 + i), y = i === 1 ? saute(T + 0.1, 0.5, 0.16) : 0, q: V3 = [x, HPR + y, z];
    const pose = deb(p, ry, s, T, i, { torse: -0.03, tete: [0.06 * w, -0.06, 0.08 * w], bg: i === 0 ? [-2.5, 0.2 + 0.05 * w, -0.3] : i === 1 ? [-0.5, 0.25, -0.9] : coucou(T, i), bd: i === 2 ? [-1.0, 0.1, -0.9] : i === 1 ? coucou(T, 1) : [-0.3, 0.2, -0.8] });
    return acteur(`reste${i}`, q, ry, s, pose, st, F(i === 1 ? "joie" : "grand", "haut", "rire", [0, 0], ["joues", ...(i === 1 ? ["trou" as const] : [])]), { etat: { enLair: y > 0.01 }, plus: (L, sq) => { if (i === 1) sacocheP(L, sq, 1.75); if (i === 2) { const M = tr(mainDe(sq, "d"), [0, 0.0, 0.1], [0.5, 0, 0]); tube(L, pt(M, [0, 0, -0.1]), pt(M, [0, 0.0, 0.6]), 0.05, "#8A5A34", "bois"); cy(L, [0, 0.0, 0.8], [0.62, 0.09, 0.62], "#3A3E4A", "metal", undefined, M, undefined, N); } } }); });
}
/** La sacoche du facteur (`s` : trop grande pour lui, à cinq ans). */
function sacocheP(L: ListeO, sq: Sq, s: number): void { const S = tr(sq.torse, [0.52 + 0.1 * (s - 1), 0.02 - 0.24 * (s - 1), 0.18], [0, 0.5, 0], s); bx(L, [0, 0, 0], [0.6, 0.46, 0.24], "#8A4A24", "cuir", undefined, S, undefined, N); bx(L, [0, 0.1, 0.13], [0.62, 0.28, 0.05], "#A85E30", "cuir", undefined, S, undefined, N); for (const x of [-0.12, 0.06, 0.2]) bx(L, [x, 0.27, 0], [0.16, 0.2, 0.03], "#FFFDF4", "papier", [0, 0, x], S, undefined, N); tube(L, pt(sq.torse, [0.46, 0.24, 0.3]), pt(sq.torse, [-0.32, 0.98, 0.29]), 0.08 * Math.min(1.2, s), "#6A3A1E", "cuir"); }

// ------------------------------------------------------------------ Le départ
function depart(d: Donnees, T: number): ActeurM[] {
  const pl = H.seg(d, T), e = E(d), c = e.c(pl);
  if (pl === "partait") {
    const m = suit(jDepart(d), T, EZ, solM), x = tire({ ...m, pose: { ...m.pose, bd: [-0.2, 0.1, -0.4], tete: [0.12, -0.04, 0.05 * Math.sin(T * 3)] } }, EZ, solM), l: V3 = [0.72, HP, 1.35];
    return [zoe(m.p, m.ry, x.pose, F("grand", "haut", "sourire", [0, 0], ["joues"]), T, { plus: x.plus }), lila(l, -0.25, deb(l, -0.25, EL, T, 0, { tete: [-0.35, -0.08, 0.05], bg: coucou(T, 0.4, 0.92), bd: [-0.2, 0.1, -0.5] }), F("grand", "triste", "sourire", [-0.3, 0]), T, { ouv: LV(d, T, 2, 0, 4) })];
  }
  if (pl === "valise") {
    const m = suit(jPortail(d), T, EZ, solM), x = tire({ ...m, pose: { ...m.pose, tete: [0.02, -0.02, 0.04 * Math.sin(T * 3)], bd: mixM(m.pose.bd, [-1.25, 0.25, -0.4], fen(T, e.portail - 0.55, e.portail - 0.2, e.portail + 0.25, e.portail + 0.6)) as Mb } }, EZ, solM), l: V3 = [1.0, HP, 1.5];
    return [zoe(m.p, m.ry, x.pose, F("grand", "haut", "sourire", [0, 0], ["joues"]), T, { plus: x.plus }), lila(l, -0.1, deb(l, -0.1, EL, T, 0, { tete: [-0.12, -0.05, 0], bg: [-0.1, 0.12, -0.3], bd: coucou(T, 0.2, 0.9) }), F("normal", "triste", "ferme"), T, { ouv: LV(d, T, 2, 5, 9) })];
  }
  // elle se retourne ; un reflet se détache (dessiné dans effets.ts)
  const k = pl === "tourne" ? lisse(borne((T - e.tourne) / 1.02)) : 1, ry = 2.05 * k, p = TOURNE, kt = pl === "tourne" ? lisse(borne((T - e.tourne) / 0.7)) : 1, sc = pl === "seconde" ? coup(T, e.detache) : 0;
  const b = deb(p, ry, EZ, T, 0, { torse: 0.02 - 0.14 * sc, tete: [0.98 * kt, 0.0, 0.1 * kt], bd: [-0.15, 0.12, -0.35] }), x = posee(p, ry, EZ, b, 0.95, -0.25);
  const l: V3 = [pl === "seconde" ? 0.84 : 1.35, HP, 1.7], tr1 = pl === "seconde" ? k01(T, e.detache + 0.25, e.pose) : 0, rl = mel(-0.35, -0.75, tr1);
  return [zoe(p, ry, x.pose, F(pl === "seconde" ? "grand" : "normal", "haut", pl === "seconde" ? "o" : "sourire", [0.2, 0]), T, { non: true, k: froidZ(d, T), ouv: sc > 0.2 ? 1 : 0, plus: x.plus }), lila(l, rl, deb(l, rl, EL, T, 0, { tete: [mel(-0.1, -0.85, tr1), 0.08, 0], bg: mixM(coucou(T, 0.4, 0.9), [-0.5, 0.4, -1.2], tr1) as Mb, bd: [-0.1, 0.1, -0.3] }), F("grand", "haut", "o"), T, { ouv: LV(d, T, 2, 10, 15) })];
}
/** Place de la petite sur la marche du perron. */
export const MARCHE: V3 = [-0.35, HM, 2.28];
const CIBLE = (T: number): V3 => [0.2 + 0.1 * Math.sin(T), 1.9, 8];
function perron(d: Donnees, T: number): ActeurM[] {
  const pl = H.seg(d, T), e = E(d);
  if (pl === "perron") {
    const l: V3 = [0.98, HP, 1.3], v = k01(T, e.voit, e.voit + 0.4), ry = mel(0.25, -0.5, v), a = k01(T, e.elle, e.elle + 0.25);
    return [lila(l, ry, deb(l, ry, EL, T, 0, { torse: 0.12 * v, tete: [mel(0.3, -0.42, v), mel(0, 0.42, v), 0.04], bg: mixM([-0.1, 0.1, -0.3], [-0.6, 0.55, -1.0], v) as Mb, bd: mixM([-0.1, 0.1, -0.3], [-0.6, 0.55, -1.0], v) as Mb }), F("grand", "haut", v > 0.5 ? "o" : "ferme", [-0.2 * v, 0.3 * v]), T, { ouv: LV(d, T, 3, 0, 4) || 0.6 * v }),
      petite(MARCHE, 0.08, { ...assisSur(T, HP - HM, EP, 1), torse: 0.0, tete: [mel(-0.35, 0.05, a), mel(0.2, -0.1, a), 0.12 * a], bg: mixM([-0.75, 0.05, -0.7], coucou(T, 0, 1), a) as Mb, bd: [-0.75, 0.05, -0.7] }, a > 0.4 ? RIRE() : F("normal", "doux", "sourire", [0, 0.3], ["joues"]), T, { non: true, posture: "assis", elan: a * 0.8 * Math.sin(T * 10) })];
  }
  const p: V3 = [-0.1, HM, 2.66], l: V3 = [pl === "ptite" ? 1.15 : 0.98, HP, 1.35];
  if (pl === "ptite") {
    const b = bond(T, e.pirouette + 0.12, 0.5), k = lisse(borne((T - e.pirouette - 0.12) / (b.t1 - e.pirouette - 0.12))), ry = 0.05 + 2 * PI * k, q: V3 = [p[0], HM + b.y, p[2]], A: Mb = [-0.6, 1.35, -0.3];
    const pose = deb(p, ry, EP, T, 1, { torse: -0.03, tete: [0, -0.06, 0.08], bg: mixM([-0.2, 0.3, -0.3], A, b.enLair ? 1 : k01(T, b.t1, b.t1 + 0.1) * 0.8) as Mb, bd: mixM([-0.2, 0.3, -0.3], A, b.enLair ? 1 : k01(T, b.t1, b.t1 + 0.1) * 0.8) as Mb });
    return [petite(q, ry, b.enLair ? { ...pose, jg: [-0.35, 0.05, 0.6], jd: [0.1, 0.05, 0.6], pg: undefined, pd: undefined } : flechit(p, ry, EP, pose, b.plie), RIRE(), T, { non: true, elan: b.enLair ? 1.2 : 0.5 * Math.sin(T * 12), etat: { enLair: b.enLair } }), lila(l, -0.35, deb(l, -0.35, EL, T, 0, { torse: 0.1, tete: [-0.28, 0.35, 0.05], bg: [-0.5, 0.6, -1.0], bd: [-0.5, 0.6, -1.0] }), F("grand", "haut", "o", [-0.2, 0.2]), T, { ouv: LV(d, T, 3, 5, 6) || 0.8 })];
  }
  const g = pl === "joue", w = Math.sin(T * 5), dt = k01(T, e.dents, e.dents + 0.2);
  const S = petite(p, 0.04, deb(p, 0.04, EP, T, 1, { torse: g ? 0.1 : -0.02, tete: [0.05 * w, g ? -0.14 : -0.08, 0.1 + 0.05 * w], bg: g ? [-0.6, 0.35, -0.9] : [0.15, 0.85, -1.7], bd: g ? [-0.6, 0.35, -0.9] : [0.15, 0.85, -1.7] }), g ? F("grand", "haut", "rire", [0, 0], ["joues"]) : F(dt > 0.5 ? "joie" : "grand", "haut", dt > 0.2 ? "rire" : "sourire", [0, 0], ["joues"]), T, { non: true, ouv: g ? LV(d, T, 3, 12, 13) : 0, elan: 0.5 * w }); if (g) return [S];
  return [S, lila(l, -0.35, deb(l, -0.35, EL, T, 0, { torse: 0.16, tete: [-0.3, 0.3, 0.1], bg: [-0.5, 0.3, -0.9], bd: [-0.5, 0.3, -0.9] }), F("grand", "haut", "sourire", [-0.2, 0.2]), T, { ouv: LV(d, T, 3, 7, 11) })];
}

// ------------------------------------------------------------------ Le rêve
export const OR_L: V3 = [0.5, 0, -0.5], OR_P: V3 = [-1.35, ASS + 0.01, -1.78], CR_L: V3 = [-0.78, 0, 0.35], CR_P: V3 = [0.84, 0, 0.42];
function reve(d: Donnees, T: number): ActeurM[] {
  const pl = H.seg(d, T), e = E(d), rit = Math.sin(T * 13);
  if (pl === "oreillers") {
    const rl = -1.0, rp = 0.75, c1 = coup(T, e.coussin), c2 = coup(T, e.coussin2), arm = k01(T, e.coussin2 - 0.7, e.coussin2 - 0.42) * (1 - k01(T, e.coussin2 - 0.36, e.coussin2 - 0.2)), y = saute(T, 0.5, 0.18), q: V3 = [OR_P[0], OR_P[1] + y, OR_P[2]];
    const lb = deb(OR_L, rl, EL, T, 0, { torse: 0.03 - 0.25 * c1 + 0.12 * c2 + 0.03 * rit, tete: [0.42, -0.1 - 0.2 * c1, 0.08], bg: mixM([-1.1, 0.4, -0.9], [-2.7, 0.1, -0.7], arm) as Mb, bd: mixM([-1.1, 0.4, -0.9], [-2.7, 0.1, -0.7], arm) as Mb });
    const pb = deb(OR_P, rp, EP, T, 1, { torse: -0.3 * c2 + 0.03 * rit, tete: [-0.12, -0.08, 0.1], bg: mixM([-2.3, 0.5, -0.5], [-0.9, 0.5, -1.1], c2) as Mb, bd: mixM([-2.3, 0.5, -0.5], [-0.9, 0.5, -1.1], c2) as Mb });
    return [lila(OR_L, rl, flechit(OR_L, rl, EL, lb, 0.1 * c1), F(T > e.coussin ? "joie" : "grand", "haut", "rire"), T, { ouv: LV(d, T, 4, 0, 4), etat: {} }), petite(q, rp, pb, RIRE(), T, { non: true, elan: Math.sin(T * 13), etat: { enLair: y > 0.01 } })];
  }
  if (pl === "cabane") {
    const l: V3 = [-1.62, 0, 1.15], p: V3 = [1.42, 0, 1.25], k = k01(T, e.drap - 0.05, e.drap + 0.25), y = T > e.drap + 0.2 ? saute(T - e.drap, 0.46, 0.22) : 0, q: V3 = [p[0], y, p[2]];
    return [lila(l, 0.5, saisir(l, 0.5, EL, deb(l, 0.5, EL, T, 0, { tete: [0.1, -0.1, 0.06], bg: [-2.4, 0.2, -0.4], bd: mixM([-2.4, 0.2, -0.4], coucou(T, 0.5), k) as Mb }), { g: [-1.12, 1.8, 1.02] }, 1 - k), F(k > 0.5 ? "joie" : "grand", "haut", "rire"), T, { ouv: LV(d, T, 4, 5, 9) }), petite(q, -0.45, deb(p, -0.45, EP, T, 1, { tete: [-0.1, -0.15, 0.1 * rit], bg: coucou(T, 1), bd: coucou(T, 2) }), RIRE(), T, { non: true, elan: rit, etat: { enLair: y > 0.01 } })];
  }
  if (pl === "crepes") {
    const c = coup(T, e.retombe), k = T > e.retombe, po = -0.55 * fen(T, e.crepe - 0.3, e.crepe, e.crepe + 0.05, e.crepe + 0.3);
    return [lila(CR_L, 0.5, parTerre(T, EL, 0, { torse: 0.02 + 0.04 * rit * (k ? 1 : 0), tete: [0.3, k ? 0.05 : -0.28, 0.06 * rit * (k ? 1 : 0)], bg: k ? [-1.0, 0.7, -0.9] : [-1.0, 0.1, -1.3], bd: k ? [-1.0, 0.7, -0.9] : [-0.5, 0.35, -0.5] }), k ? F("joie", "haut", "rire") : F("grand", "haut", "rire", [0.2, -0.4]), T, { posture: "assis", ouv: LV(d, T, 4, 10, 16) || (k ? 0.8 : 0), plus: (L, sq) => { if (k) crepe(L, tr(sq.tete, [0.02, 1.0 - 0.04 * c, 0.02], [0.12, T * 0, -0.14], [1 + 0.15 * c, 1, 1 + 0.15 * c]), 1.35); if (!k) crepe(L, tr(mainDe(sq, "g"), [0, 0.02, 0.18], [0.7, 0, 0]), 0.5); } }),
      petite(CR_P, -0.5, parTerre(T, EP, 1, { torse: 0.03 * rit, tete: [-0.3, k ? -0.05 : -0.3, 0.08], bg: [-0.5, 0.4, -0.5], bd: [-1.15 + po, 0.05, -0.5] }), RIRE(), T, { non: true, posture: "assis", elan: 0.7 * rit, plus: (L, sq) => { const M = tr(mainDe(sq, "d"), [0, 0.0, 0.08], [1.25, 0, 0]); tube(L, pt(M, [0, 0, -0.1]), pt(M, [0, 0, 0.62]), 0.07, "#3A2A24", "bois"); cy(L, [0, 0, 0.95], [0.86, 0.09, 0.86], "#3A3E4A", "metal", undefined, M, undefined, N); } })];
  }
  // endormies tête contre tête, dans la cabane
  const r = 0.02 * Math.sin(T * 1.6), l: V3 = [-0.52, 0, -0.15], p: V3 = [0.42, 0, -0.05], k = k01(T, e.tete - 0.5, e.tete);
  return [lila(l, 0.06, parTerre(T, EL, 0, { torse: 0.0 + r, roulis: mel(0, -0.1, k), tete: [0.1, 0.12 + r, mel(0, -0.24, k)], bg: [-0.8, -0.1, -0.8], bd: [-0.8, 0.02, -0.9] }), F("ferme", "doux", "sourire", [0, 0], ["joues"]), T, { non: true, posture: "assis", ouv: LV(d, T, 4, 17, 23), etat: { touche: ["petite"] } }), petite(p, -0.05, parTerre(T, EP, 1, { torse: -0.02 + r, roulis: mel(0, 0.13, k), tete: [-0.1, 0.1 + r, mel(0.05, 0.3, k)], bg: [-0.8, 0.02, -0.9], bd: [-0.8, -0.1, -0.8] }), F("ferme", "doux", "sourire", [0, 0], ["joues"]), T, { non: true, posture: "assis", elan: 0.2 * Math.sin(T * 1.6), etat: { touche: ["lila"] } })];
}

// ------------------------------------------------------------------ Le téléphone ; « c'est moi qui l'avais »
/** Combiné à l'oreille : la main près de la joue, jamais devant le visage. */
const oreille = (p: V3, ry: number, ech: number, b: Pose, c: "g" | "d", k = 1): Pose => { const sq = squelette(p, ry, b, ech); return saisir(p, ry, ech, b, { [c]: pt(sq.tete, [c === "g" ? 0.6 : -0.6, 0.2, 0.02]) }, k); };
const combine = (L: ListeO, sq: Sq, c: "g" | "d"): void => { const M = tr(sq.tete, [c === "g" ? 0.5 : -0.5, 0.34, 0.06], [0.35, 0, 0]); bx(L, [0, 0, 0], [0.07, 0.56, 0.28], "#22304E", "lisse", undefined, M, undefined, N); bx(L, [c === "g" ? -0.04 : 0.04, 0, 0], [0.02, 0.48, 0.23], "#CDEBFF", "lum", undefined, M, 1.1, N); };
export const S_L: V3 = [-0.6, 0, -1.55], S_P: V3 = [1.25, 0, 0.35], AV: V3 = [0.36, 0, 1.55], SAUTE_P: V3 = [-1.2, ASS + 0.01, -1.78];
function salon(d: Donnees, T: number): ActeurM[] {
  const pl = H.seg(d, T), e = E(d);
  if (pl === "soir" || pl === "jsais") {
    const k = pl === "jsais" ? 1 : k01(T, e.decroche - 0.3, e.decroche), ry = 0.1, b: Pose = { ...assisSur(T, ASS, EL, 0), torse: 0.04, tete: [pl === "jsais" ? 0.12 : mel(0.35, 0.05, k), pl === "jsais" ? 0.12 : 0.02, -0.06], bg: [-0.75, 0.05, -0.8], bd: mixM([-0.95, -0.05, -1.35], [-0.95, -0.05, -1.35], 0) as Mb };
    const rg: V3 = [S_P[0], 0, S_P[2]], jouet = Math.sin(T * 4);
    return [lila(S_L, ry, oreille(S_L, ry, EL, b, "d", k), pl === "jsais" ? F("grand", "triste", "ferme", [0.1, 0.2]) : F("grand", k > 0.6 ? "haut" : "doux", "sourire"), T, { posture: "assis", ouv: LV(d, T, 5, 0, 4), plus: (L, sq) => { if (k > 0.55) combine(L, sq, "d"); else telephone(L, sq, "d", 0.6 + 0.4 * Math.sin(T * 22)); } }), petite(rg, -0.5, parTerre(T, EP, 1, { torse: 0.12, tete: [0.1 * jouet, 0.24, 0.06], bg: [-1.05 + 0.15 * jouet, -0.1, -0.5], bd: [-1.05 - 0.15 * jouet, -0.1, -0.5] }), F("grand", "haut", "langue", [0, 0.5], ["joues"]), T, { posture: "assis", elan: 0.3 * jouet })];
  }
  // Lila devant, assise par terre ; derrière, la petite chante et saute sur le canapé
  const y = pl === "moi" || T < e.regarde + 0.3 ? saute(T, 0.56, 0.42) : 0, fini = pl === "la" ? k01(T, e.regarde + 0.3, e.regarde + 0.55) : 0, q: V3 = [SAUTE_P[0], SAUTE_P[1] + y, SAUTE_P[2]], s = Math.sin(T * 5.6), v = pl === "la" ? k01(T, e.regarde, e.regarde + 0.5) : 0, a = k01(T, e.comprend, e.comprend + 0.35), ry = 0.02;
  const lb = parTerre(T, EL, 0, { torse: 0.1 - 0.06 * a, tete: [mel(0.0, -0.6, v), mel(0.3, -0.05, Math.max(a, v)), -0.05 + 0.1 * v], bg: [-1.0, -0.05, -0.55], bd: [-1.0, -0.05, -0.55] });
  const rl = ry - 0.6 * v;
  return [lila(AV, rl, lb, F(a > 0.4 ? "grand" : "bas", a > 0.4 ? "triste" : "plat", "ferme", [-0.35 * v, a > 0.4 ? 0 : 0.4], [], v > 0.6 ? 1 : 0), T, { posture: "assis", non: a > 0.1, ouv: LV(d, T, 7) }), petite(q, 0.25, { ...deb(SAUTE_P, 0.25, EP, T, 1, { torse: -0.04, tete: [mel(0.16 * s, 0.2, fini), -0.12, 0.12 * s * (1 - fini)], bg: mixM([-2.4, 0.5 + 0.2 * s, -0.4], [-0.1, 0.15, -0.3], fini) as Mb, bd: mixM([-2.4, 0.5 - 0.2 * s, -0.4], [-0.1, 0.15, -0.3], fini) as Mb }) }, fini > 0.5 ? F("grand", "haut", "sourire", [0, 0], ["joues"]) : F("joie", "haut", "rire", [0, 0], ["joues"]), T, { ouv: fini > 0.5 ? 0 : 1 + Math.sin(T * 9) * 0.8, elan: s, etat: { enLair: y > 0.01 } })];
}

// ------------------------------------------------------------------ La grande, toute seule là-bas
export const Z_LIT: V3 = [LIT[0] - 0.35, 0, ZLIT], Z_DES: V3 = [0.1, 0, -0.35], Z_CHA: V3 = [0.0, 0, 0.1];
function seule(d: Donnees, T: number): ActeurM[] {
  const pl = H.seg(d, T), e = E(d), c = e.c(pl), k = froidZ(d, T);
  if (pl === "grande" || pl === "envie" || pl === "rigolait") {
    const ry = 0.08, tel = pl === "grande" ? 1 : pl === "envie" ? 1 - k01(T, e.baisse, e.baisse + 0.4) : 0, sou = 0.03 * Math.sin(T * 1.6), dia = pl === "rigolait";
    const b: Pose = { ...assisSur(T, HLIT, EZ, 0), torse: 0.13 + sou, tete: [dia ? 0.12 : pl === "envie" ? mel(0.1, 0.42, 1 - tel) : 0.1 + 0.12 * Math.sin(T * 1.2), dia ? 0.12 : 0.2 - 0.04 * tel, 0.09], bg: [-0.78, 0.04, -0.78], bd: [-0.78, 0.04, -0.85] };
    const pose = dia ? saisir(Z_LIT, ry, EZ, b, { g: loc(Z_LIT, ry, [0.34, 0.8, 0.66]), d: loc(Z_LIT, ry, [-0.38, 0.8, 0.66]) }) : tel > 0.01 ? oreille(Z_LIT, ry, EZ, b, "g", tel) : b;
    return [zoe(Z_LIT, ry, pose, F(dia ? "normal" : "normal", dia ? "plat" : "triste", dia ? "ferme" : "triste", [dia ? 0 : 0.1, dia ? 0.1 : 0.35], ["cernes"]), T, { k, posture: "assis", ouv: LV(d, T, 5, 7, 15), plus: (L, sq) => { if (tel > 0.5) combine(L, sq, "g"); else if (!dia) telephone(L, sq, "g", 0.5); } })];
  }
  if (pl === "dessinait") {
    const r = k01(T, e.crayon - 0.5, e.crayon - 0.1) * (1 - k01(T, e.crayon + 0.25, e.crayon + 0.5)), q = genoux(T, 0, 0.3, { tete: [0.03, 0.34, 0.06], bg: [-0.55, 0.1, -0.5] }), but: V3 = [-0.15, 0.42 + 0.3 * (1 - r), Z_DES[2] + 0.75];
    return [zoe(Z_DES, 0.02, saisir(Z_DES, 0.02, EZ, q, { d: but, g: [0.52, 0.3, Z_DES[2] + 0.62] }), F("bas", "triste", "ferme", [0, 0.6], ["cernes"]), T, { k, posture: "genoux" as never, plus: (L, sq) => { if (T < e.crayon + 0.3) crayon(L, tr(mainDe(sq, "d"), [0, -0.02, 0.16], [-0.5, 0, 0.2]), "#5A78B8", 0.5); } })];
  }
  const o = pl === "chanson" ? fen(T, e.chante - 0.25, e.chante - 0.05, e.chante + 0.5, e.chante + 0.75) : 0, g = pl === "oubliee" ? k01(T, c + 0.25, c + 0.65) : pl === "chanson" ? k01(T, e.chante + 0.7, e.chante + 1.1) * 0.4 : 0, ry = 0.06;
  const b = deb(Z_CHA, ry, EZ, T, 0, { torse: mel(0.02, 0.1, g) - 0.06 * o, tete: [0.03, mel(0.04, 0.26, g) - 0.18 * o, 0.05], bg: mixM([-0.1, 0.12, -0.3], [-0.5, 0.35, -0.9], o) as Mb, bd: mixM([-0.1, 0.12, -0.3], [-0.5, 0.35, -0.9], o) as Mb });
  const sq = squelette(Z_CHA, ry, b, EZ);
  return [zoe(Z_CHA, ry, saisir(Z_CHA, ry, EZ, b, { d: pt(sq.torse, [-0.02, 0.72, 0.42]) }, g), F(o > 0.3 ? "grand" : g > 0.4 ? "bas" : "normal", "triste", "triste", [0, g > 0.4 ? 0.5 : 0], ["cernes"], pl === "oubliee" ? 1 : 0), T, { k, non: true, ouv: 1.5 * o })];
}

// ------------------------------------------------------------------ Le train
function train(d: Donnees, T: number): ActeurM[] {
  const pl = H.seg(d, T), e = E(d), c = e.c(pl), s = pl === "main" || pl === "rendre" ? k01(T, e.serre, e.serre + 0.3) : 0, cah = 0.012 * Math.sin(T * 17), re = pl === "rendre", do_ = re ? k01(T, c + 0.1, c + 0.6) : 0;
  const mid: V3 = [mel(0.02, -0.02, s), mel(0.94, 1.0, s) + cah, 0.5], v = pl === "train" ? 1 : pl === "heures" ? 0.75 : 0.25 * (1 - do_);
  const lb: Pose = { ...assisSur(T, BANQ, EL, 0), torse: 0.02, roulis: cah, tete: [pl === "main" ? 0.28 : re ? mel(0.2, -0.35, k01(T, c + 0.7, c + 1.1)) : 0.1, re ? 0.12 : 0.1, -0.03], bd: [-0.75, 0.05, -0.8], bg: [-0.8, 0.0, -0.8] };
  const pb: Pose = { ...assisSur(T, BANQ, EP, 1), torse: 0.0, roulis: mel(-0.06 * v, 0.17, do_), tete: [mel(0.62 * v, -0.1, do_), mel(0.0, 0.08, do_), mel(-0.12 * v, 0.24, do_)], bg: pl === "train" || pl === "heures" ? [-1.35, 0.35, -0.9] : [-0.8, 0.05, -0.8], bd: [-0.8, 0.0, -0.8] };
  return [lila(LT, 0.05, saisir(LT, 0.05, EL, lb, { g: mid }), re ? F("grand", "triste", "ferme", [-0.1, 0.1], [], 1) : F("normal", "triste", s > 0.5 ? "pince" : "ferme", [0.2, 0.2]), T, { posture: "assis", ouv: LV(d, T, 8), etat: { touche: ["petite"] } }), petite(PT, -0.05, saisir(PT, -0.05, EP, pb, { d: mid }), do_ > 0.7 ? F("ferme", "doux", "sourire", [0, 0], ["joues"]) : pl === "train" || pl === "heures" ? F("grand", "haut", "rire", [0.4, 0], ["joues"]) : F("grand", "haut", "sourire", [-0.2, -0.1], ["joues"]), T, { posture: "assis", elan: 0.4 * Math.sin(T * 7), etat: { touche: ["lila"] } })];
}

// ------------------------------------------------------------------ La chambre : « c'est moi, ça ? », et le rire qui revient
/** Course puis bond de la petite dans ses bras : position et phase (0 course, 1 en l'air, 2 dans les bras). */
export function envol(d: Donnees, T: number): { p: V3; ry: number; phase: 0 | 1 | 2; k: number; m: Marche } {
  const e = E(d), t0 = e.choc - 0.44, a: V3 = [P_CH[0], 0, P_CH[2]], b: V3 = [Z_CH[0] - 1.35, 0, Z_CH[2] - 0.12], m = suit(trajet([[a[0], a[2]], [b[0] + 0.02, b[2]]], e.court, 2.6, { ry0: 1.35, arrivee: t0 - 0.02 }), T, EP, undefined, { amp: 1.6 }), k = borne((T - t0) / 0.44), but: V3 = [Z_CH[0] - 0.5, 0.84, Z_CH[2] + 0.14];
  return { p: k <= 0 ? m.p : [mel(m.p[0], but[0], k), 0.86 * k + 4 * 0.42 * k * (1 - k), mel(m.p[2], but[2], k)], ry: k <= 0 ? m.ry : 1.45, phase: k <= 0 ? 0 : k < 1 ? 1 : 2, k, m };
}
function chambre(d: Donnees, T: number): ActeurM[] {
  const pl = H.seg(d, T), e = E(d), c = e.c(pl), k = froidZ(d, T), rz = -1.12, lp: V3 = pl === "rire" ? [-1.02, 0, 0.0] : L_CH, rlp = pl === "rire" ? 0.42 : 1.15;
  if (pl === "immeuble") { const p: V3 = [-0.84, BALCON, 0.92], q: V3 = [0.84, BALCON, 0.95], r = Math.sin(T * 13), b = (x: V3, s: number, g: number) => deb(x, 0, s, T, g, { torse: 0.03 * r - 0.04, tete: [g ? -0.2 : 0.2, -0.1, 0.05 * r], bg: [-2.5, (g ? 0.55 : 0.2) + 0.08 * r, -0.3], bd: [-2.5, (g ? 0.2 : 0.55) - 0.08 * r, -0.3] }); return [zoe(p, 0, b(p, EZ, 0), F("joie", "haut", "rire", [0, 0], ["joues"]), T, { ouv: 1.2, elan: r }), lila(q, 0, b(q, EL, 1), F("joie", "haut", "rire", [0, 0], ["joues"], 1), T, { ouv: 0.8 })]; }
  const lil = (f: Face, o: Partial<Pose> = {}, ouv = 0): ActeurM => lila(lp, rlp, deb(lp, rlp, EL, T, 0, { tete: [pl === "rire" ? 0.15 : -0.45, -0.04, 0], bg: [-0.2, 0.12, -0.5], bd: [-0.2, 0.12, -0.5], ...o }), f, T, { ouv });
  if (pl === "porte") {
    const m = suit(trajet([[-2.35, -0.85], [P_CH[0], P_CH[2]]], c - 0.1, 1.7, { ryFin: 1.35 }), T, EP), v = k01(T, e.leve, e.leve + 0.3), l = k01(T, e.livre - 0.05, e.livre + 0.1), ml = suit(trajet([[-3.7, -0.8], [lp[0] - 0.24, lp[2] + 0.28]], c - 0.1, 1.5, { ryFin: 1.15 }), T, EL);
    const zb = deb(Z_CH, rz, EZ, T, 0, { torse: 0.05, tete: [mel(0.35, -0.12, v), 0.32, 0.05] }), tenu = saisir(Z_CH, rz, EZ, zb, { g: loc(Z_CH, rz, [0.2, 1.36, 0.55]), d: loc(Z_CH, rz, [-0.2, 1.36, 0.55]) }), la: Pose = { ...zb, bg: [-0.55, 0.5, -0.7], bd: [-0.55, 0.5, -0.7] };
    return [zoe(Z_CH, rz, mixP(tenu, la, l), F("grand", "haut", l > 0.5 ? "o" : "ferme", [0, 0.3], ["cernes"]), T, { k, non: l > 0.2, ouv: l * 0.9, plus: (L, sq) => { if (T < e.livre) livre(L, tr(null, loc(Z_CH, rz, [0, 1.42, 0.6]), [-0.5, rz, 0], 1, "YXZ"), "#6A7AA8", [0.5, 0.62, 0.12]); void sq; } }),
      petite(m.p, m.ry, m.enMarche ? m.pose : deb(m.p, m.ry, EP, T, 1, { torse: -0.08 * v, tete: [mel(0, -0.3, k01(T, c + 0.9, c + 1.2) * 0) - 0.1, -0.55 * v, 0.08], bg: [-0.1, 0.2, -0.3], bd: mixM([-0.1, 0.2, -0.3], [-1.35, 0.1, -0.5], fen(T, e.leve + 0.1, e.leve + 0.3, 1e6, 1e7)) as Mb }), F("grand", "haut", "sourire", [0.2, -0.5], ["joues"]), T, { ouv: LV(d, T, 9, 0, 3), non: true }), lila(ml.p, ml.ry, ml.pose, F("grand", "inquiet", "ferme", [0.2, 0]), T)];
  }
  if (pl === "saute" || (pl === "une" && T < e.onde + 0.12)) {
    const v = envol(d, T), h = k01(T, e.choc - 0.35, e.choc), sc = coup(T, e.choc), r = Math.sin(T * 3) * 0.02, vz: Mb = [-1.25, 0.05, -0.75], ouvre: Mb = [-1.2, 0.75, -0.3];
    const zb = flechit(Z_CH, rz, EZ, deb(Z_CH, rz, EZ, T, 0, { torse: mel(0.08, -0.05, h) - 0.12 * sc, tete: [-0.1 + 0.35 * h, mel(0.28, 0.05, h), -0.12 * h], bg: mixM([-0.55, 0.5, -0.7], h < 0.5 ? ouvre : vz, h < 0.5 ? k01(T, e.court, e.choc - 0.3) : 1) as Mb, bd: mixM([-0.55, 0.5, -0.7], h < 0.5 ? ouvre : vz, h < 0.5 ? k01(T, e.court, e.choc - 0.3) : 1) as Mb }), 0.12 * sc);
    const pp: Pose = v.phase === 0 ? v.m.pose : { ...debout(T, 1), torse: v.phase === 1 ? 0.12 : 0.05 + r, tete: [v.phase === 2 ? -0.5 : 0, -0.05, v.phase === 2 ? 0.2 : 0], bg: v.phase === 1 ? [-2.0, 0.3, -0.2] : [-1.75, 0.12, -0.5], bd: v.phase === 1 ? [-2.0, 0.3, -0.2] : [-1.75, 0.12, -0.5], jg: [-0.35 * v.k, 0.12, 0.9], jd: [-0.1 * v.k, 0.12, 0.8] };
    return [zoe(Z_CH, rz, zb, v.phase === 2 ? F("ferme", "triste", "sourire", [0, 0], [], 1) : F("grand", "haut", "o", [0, 0.2]), T, { k, non: true, ouv: v.phase === 2 ? 0 : 0.8, etat: { touche: ["petite"] } }), petite(v.p, v.ry, pp, v.phase === 2 ? F("ferme", "doux", "sourire", [0, 0], ["joues"]) : RIRE(), T, { non: true, elan: v.phase === 1 ? 1.4 : 0.3, etat: { enLair: v.phase > 0, touche: ["soeur"] } }), lil(F("grand", "haut", "ferme", [0.1, 0], [], v.phase === 2 ? 1 : 0), {}, 0)];
  }
  // elle est de nouveau entière : elle éclate de rire
  const r = Math.sin(T * 14), g = k01(T, e.eclate - 0.12, e.eclate + 0.1), z0 = k01(T, e.onde + 0.1, e.onde + 0.45), ry = mel(rz, -0.18, k01(T, e.onde + 0.15, e.onde + 0.7));
  return [zoe(Z_CH, ry, deb(Z_CH, ry, EZ, T, 0, { torse: mel(0.04, -0.12, g) + 0.05 * r * g, tete: [0.02, mel(0.1, -0.16, g), 0.08 * r * g], bg: mixM([-1.0, 0.2, -1.2], [-1.5, 1.0, -0.55], Math.max(z0 * 0.7, g)) as Mb, bd: mixM([-1.0, 0.2, -1.2], pl === "rire" ? [-0.75, -0.1, -1.5] : [-1.5, 1.0, -0.55], Math.max(z0 * 0.7, g)) as Mb }), g > 0.3 ? F("joie", "haut", "rire", [0, 0], ["joues"], 1) : F("grand", "haut", "o", [0, 0], [], 1), T, { k, non: true, ouv: g > 0.3 ? 0.9 + 0.8 * Math.abs(r) : 0.6, elan: g * r }), lil(g > 0.3 ? F("joie", "haut", "rire", [0, 0], ["joues"], 1) : F("grand", "haut", "o", [0, 0], [], 1), { torse: 0.04 * r * g, bg: mixM([-0.2, 0.12, -0.5], [-1.45, -0.42, -1.6], g) as Mb, bd: mixM([-0.2, 0.12, -0.5], [-1.45, -0.42, -1.6], g) as Mb }, pl === "rire" ? LV(d, T, 9, 16, 20) : 0)];
}
export const BALCON = 5.8;

// ------------------------------------------------------------------ Le quai : tout droit
function quai(d: Donnees, T: number): ActeurM[] {
  const pl = H.seg(d, T), e = E(d);
  if (pl === "partir") {
    const zp: V3 = [0.62, 0, -5.1], lp: V3 = [-0.62, 0, -5.0], rz = -0.85, rl = 0.85, a = k01(T, e.donne - 0.35, e.donne), pr = k01(T, e.prend - 0.35, e.prend), m: V3 = [0.02, 1.2, -4.5], x = posee(zp, rz, EZ, deb(zp, rz, EZ, T, 0, { torse: 0.12, tete: [-0.02, 0.24, 0.05], bg: [-0.1, 0.2, -0.3] }), 0.9, -0.2);
    void x;
    return [zoe(zp, rz, saisir(zp, rz, EZ, deb(zp, rz, EZ, T, 0, { torse: 0.12, tete: [0.0, 0.24, 0.05], bg: [-0.5, 0.2, -1.0] }), { d: m }, a * (1 - 0.7 * pr)), F("grand", "doux", "sourire", [0, 0.3], ["joues"], 1), T, { bouton: false, non: true, etat: { touche: ["lila"] } }), lila(lp, rl, saisir(lp, rl, EL, deb(lp, rl, EL, T, 1, { tete: [0.0, -0.18, -0.05], bd: [-0.2, 0.1, -0.5], bg: [-0.4, 0.1, -0.9] }), { g: [m[0] - 0.1, m[1] - 0.05, m[2] + 0.05] }, pr), F("grand", "triste", "sourire", [0.1, -0.2], [], 1), T, { ouv: LV(d, T, 10, 0, 5), non: true, etat: { touche: ["soeur"] } })];
  }
  const m = suit(jQuai(d), T, EL), h = pl === "devant" ? k01(T, e.main, e.main + 0.3) : 0, r = Math.sin(T * 7.5), cr = fen(T, t(d, 10, 11) - 0.2, t(d, 10, 11), t(d, 10, 12) + 0.35, t(d, 10, 12) + 0.7);
  const bd = pl === "devant" ? mixM(m.pose.bd, [-2.72, 0.24 + 0.14 * Math.sin(T * 8), -0.3], h) as Mb : m.pose.bd;
  const L1 = lila(m.p, m.ry, { ...m.pose, tete: [0, -0.04, 0.03 * r], bg: [-0.95, -0.12, -1.35], bd }, F("grand", "triste", "rire", [0, 0], ["joues"], 2), T, { ouv: LV(d, T, 10, 6, 16), non: true, plus: (L, sq) => { const M = tr(mainDe(sq, "g"), [-0.02, 0.0, 0.19], [0.35, 0, 0]); bouton(L, M, [0, 0.04, 0.02], 0.34); } });
  const zb = deb(Q_Z, -0.05, EZ, T, 0, { torse: 0.03 * r, tete: [0, -0.06, 0.08 * r], bg: [-2.55, 0.62 + 0.3 * r, -0.25], bd: pl === "file" ? mixM([-2.55, 0.62 - 0.3 * r, -0.25], [-1.75, 0.02, -1.75], cr * 0) as Mb : [-2.55, 0.62 - 0.3 * r, -0.25] });
  return [...(pl === "file" ? [] : [L1]), zoe(Q_Z, -0.05, zb, F("joie", "haut", "rire", [0, 0], ["joues"], 1), T, { bouton: false, ouv: LV(d, T, 10, 11, 12) || (pl === "file" ? 0.6 : 0.9), elan: r })];
}

// ------------------------------------------------------------------ La ville, demain, et toi ?
export const FIN_L: V3 = [0.42, HM, 2.28], FIN_B: V3 = [-0.55, HP, 2.0];
function finale(d: Donnees, T: number): ActeurM[] {
  const e = E(d), pl = H.seg(d, T);
  if (pl === "abonne") {
    const p: V3 = [0.0, 0, -1.7], r = Math.sin(T * 7), k = k01(T, t(d, 11, 2) - 0.2, t(d, 11, 2) + 0.1);
    const Q: Array<[Style, V3, number, number, Face]> = [[FACTEUR, [-1.5, 0, -2.62], 0.28, EA, F("joie", "haut", "rire")], [{ ...FACTEUR }, [-1.02, 0, -1.95], 0.2, 0.55, F("joie", "haut", "rire", [0, 0], ["joues", "trou"])], [CHEF, [1.5, 0, -2.75], -0.28, EA, F("joie", "haut", "rire")], [{ ...CHEF, bas: "#C83A5E" }, [1.04, 0, -2.0], -0.2, 0.58, F("grand", "haut", "rire", [0, 0], ["joues"])]];
    return [lila(p, 0.02, deb(p, 0.02, EL, T, 0, { torse: 0.02, tete: [0.03 * r, -0.03, 0.05 * r], bg: mixM([-0.9, 0.35, -1.2], [-1.35, 0.95, -0.35], k) as Mb, bd: mixM([-0.9, 0.35, -1.2], [-1.35, 0.95, -0.35], k) as Mb }), F("grand", "haut", "sourire", [0, 0], ["joues"]), T, { ouv: LV(d, T, 11, 0, 4) }), ...Q.map(([st, q, ry, s, f], i) => acteur(`ville${i}`, q, ry, s, deb(q, ry, s, T, i * 1.3, { torse: 0.03 * r, tete: [0, -0.05, 0.06 * r], bg: i % 2 ? [-0.2, 0.2, -0.4] : coucou(T, i, 0.95), bd: i % 2 ? coucou(T, i) : [-0.2, 0.2, -0.4] }), st, f, { figurant: true, plus: (L, sq) => { if (st.haut === FACTEUR.haut) sacocheP(L, sq, i === 1 ? 1.75 : 1); } }))];
  }
  if (pl === "demain") {
    const p: V3 = [-0.5, 0, -2.4], ry = 0.12, k = k01(T, e.pan - 0.25, e.pan + 0.05), ap = k01(T, e.pan + 0.7, e.pan + 1.0), b = deb(p, ry, EL, T, 0, { torse: 0.02, tete: [mel(-0.7 * k, 0.1, ap), -0.03, 0.08 * ap], bg: mixM([-0.2, 0.05, -0.4], [-0.55, 0.05, -1.7], ap) as Mb, bd: [-0.3, 0.1, -0.5] });
    return [lila(p, ry, saisir(p, ry, EL, b, { d: [-1.02, 1.62, -2.62] }, k * (1 - ap)), F(ap > 0.5 ? "normal" : "grand", "haut", "sourire", [mel(-0.5, 0, ap), 0]), T, { ouv: LV(d, T, 11, 5, 7) }), ...partants(T, [[[[1.5, -5.4], [1.3, -17]], 1.6, 0.4, 0], [[[0.4, -9.6], [0.2, -20]], 1.5, 1.62, 3]])];
  }
  // assise sur le perron ; à côté d'elle, le bouton jaune
  const pose0 = assisSur(T, HP - HM, EL, 0), rg = fen(T, e.regardeB, e.regardeB + 0.35, e.revient, e.revient + 0.35), po = k01(T, e.bouton - 0.45, e.bouton) * (1 - k01(T, e.bouton + 0.1, e.bouton + 0.55)), av = k01(T, e.revient, e.revient + 0.5), b: Pose = { ...pose0, torse: mel(0.08, 0.16, av), tete: [-0.62 * Math.max(rg, po) + 0.03 * Math.sin(T * 1.7), mel(0.0, 0.3, Math.max(rg, po)) - 0.04 * av, 0.06 * Math.sin(T * 1.4)], bg: [-0.95, -0.05, -0.55], bd: [-0.95, -0.05, -0.55] };
  return [lila(FIN_L, 0.0, saisir(FIN_L, 0, EL, b, { d: [FIN_B[0] + 0.12, HP + 0.24, FIN_B[2] + 0.06] }, po), F("grand", T > e.final - 0.1 ? "haut" : "doux", T > e.final ? "sourire" : "ferme", [-0.3 * rg, 0.4 * rg]), T, { posture: "assis", ouv: LV(d, T, 11, 8, 14), plus: (L, sq) => { if (T < e.bouton) bouton(L, tr(mainDe(sq, "d"), [0.02, 0.0, 0.19], [0.35, 0, 0]), [0, 0.04, 0.02], 0.36); } })];
}
/** Miniatures (hors du film), vues de la maison. 200 : Lila entre la grande et la petite. 210 : la petite sur la marche, la valise qui s'éloigne. */
function affiche(T: number): ActeurM[] {
  if (T < 210) {
    const l: V3 = [0.05, HP, 1.5], z: V3 = [1.12, HP, 1.8], p: V3 = [-0.8, HP, 1.0], r = PI, zb = deb(z, r + 0.16, EZ, T, 0, { torse: 0.02, tete: [0, 0.02, -0.1], bd: [-0.15, 0.15, -0.4], bg: [-0.15, 0.1, -0.4] });
    const lb = deb(l, r, EL, T, 0, { torse: 0.02, tete: [0, -0.02, 0], bg: [-0.5, 0.8, -1.6], bd: [-0.5, 0.8, -1.6] });
    return [lila(l, r, { ...lb, bg: [-1.1, 1.05, -0.5], bd: [-1.35, 1.15, -0.3] }, F("grand", "haut", "o"), T, { non: true, ouv: 1.7 }), zoe(z, r + 0.16, { ...zb, bd: [-0.2, 0.16, -0.5] }, RIRE(), T, { k: 0, non: true, elan: 0.2 }), petite(p, r - 0.12, deb(p, r - 0.12, EP, T, 1, { torse: -0.02, tete: [0, -0.06, 0.1], bg: coucou(0.17), bd: [0.1, 0.7, -1.6] }), RIRE(), T, { non: true, elan: 0.2 })];
  }
  const p: V3 = [0.58, HP, 0.9], ry = -PI + 0.12, m = suit(trajet([[-1.15, ZG - 2.3], [-1.6, ZG + 5]], 208, 1.4), 209.3 + (T - 210) * 0.0, EZ), x = tire({ ...m, pose: { ...m.pose, tete: [0, 0.12, 0] } }, EZ);
  return [petite(p, ry, deb(p, ry, EP, T, 1, { torse: -0.02, tete: [0, -0.08, 0.1], bg: coucou(0.17), bd: [-0.15, 0.2, -0.4] }), RIRE(), T, { non: true, elan: 0.3 }), zoe(m.p, m.ry, x.pose, F("normal", "triste", "ferme"), T, { k: 0.15, plus: x.plus })];
}
export { alea, carnet, note, oreiller, SOFA, CIBLE, EV };
/** Le reflet doré qui se détache d'elle quand elle se retourne : il rapetisse, vole, et se pose sur la marche. `k` : 1 = lumière, 0 = petite fille. */
export function reflet(d: Donnees, T: number): { a: ActeurM; k: number } | null {
  const e = E(d), u = (T - e.detache) / (e.pose - e.detache); if (u < 0) return null;
  const k = lisse(borne(u)), s = mel(EZ, EP, lisse(borne(u * 1.15))), a0: V3 = [TOURNE[0] + 0.1, 0, TOURNE[2] - 0.2], a1: V3 = [-0.3, HP, 1.55], p: V3 = [mel(a0[0], a1[0], k), mel(a0[1], a1[1], k) + 4 * 0.75 * k * (1 - k), mel(a0[2], a1[2], k)], ry = PI + 0.1, pose: Pose = { ...debout(T, 0), torse: -0.05, tete: [0, -0.05, 0.1], bg: [-1.2, 1.1, -0.3], bd: [-1.2, 1.1, -0.3], ...(k < 0.97 ? { jg: [-0.3, 0.05, 0.6] as Mb, jd: [0.15, 0.05, 0.5] as Mb } : {}) };
  return { a: k < 0.55 ? zoe(p, ry, pose, RIRE(), T, { ech: s, non: true, elan: 1 }) : petite(p, ry, pose, RIRE(), T, { ech: s, non: true, elan: 1 }), k: 1 - k01(u, 0.86, 1.0) };
}
