/** Lieu « ponton » : qui est là, où, et ce qu'il fait, à chaque instant ; où est le bateau jaune ; l'état de la mer. PUR. Un objet tenu est dessiné dans `plus`, à partir des vraies mains. */
import { bx, sp, type ListeO } from "../../../atelier/dessin";
import { G, PI, alea, borne, debout, fen, k01, lisse, mel, mixM, mixP, pt, tr, type M4, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { assisSur, flechit, plante, regarde, respire, saisir, suit, trajet } from "../../../physique/mouvement";
import { ouverts, portevoix } from "../../../plage/poses";
import { D_COUPS, ECH, F, FACE, FACE_MER, LAMPE, echarpeCou, echarpeTenue, habitant, lampePoche, lampeTempete, mer, paume, perso, troisCoups, type ActeurM, type Face, type Mer, type Nom } from "../../commun";
import { bavarde, bornes, dit, type Donnees } from "../../temps";
import { BANC, FOND, cap, dans, flotte, poignees } from "./barque";
import { H, K, deb, type Seg } from "./coupe";
import { COFFRE, COQUES, E_GROS, FEN, MARCHE, PLACES, PLACE_J, PX, XE, YC, YD, ZB, ZV } from "./decor";
import { bisou, porteHaut } from "./gestes";
import { canne, echarpeVole, pinceau } from "./objets";
import { doigt } from "./toile";

const Y = YD;
type O = { ry?: number; bg?: Mb; bd?: Mb; tete?: [number, number, number?]; regard?: V3; torse?: number; roulis?: number; fort?: number; ouv?: 0 | 1 | 2; g?: V3; d?: V3; kg?: number; kd?: number; plus?: ActeurM["plus"]; plie?: number; touche?: string[]; saisit?: string[]; etat?: ActeurM["etat"] };
/** Pose debout, pieds plantés ; `g` / `d` : points du monde que touchent les mains. */
function tenue(T: number, p: V3, ry: number, ech: number, gr: number, o: O): Pose {
  let q: Pose = { ...debout(T, gr), torse: o.torse ?? 0.02, roulis: o.roulis ?? 0 };
  if (o.bg) q.bg = o.bg;
  if (o.bd) q.bd = o.bd;
  q.tete = o.tete ?? (o.regard ? regarde(p, ry, ech, o.regard) : [0.05 * Math.sin(T * 0.6 + gr), 0.02, 0]);
  q = respire(q, T, gr, o.fort ?? 0.06);
  if (o.plie) q = { ...q, y: (q.y ?? 0) - o.plie, torse: (q.torse ?? 0) + 0.5 * o.plie };
  if (o.g) q = saisir(p, ry, ech, q, { g: o.g }, o.kg ?? 1);
  if (o.d) q = saisir(p, ry, ech, q, { d: o.d }, o.kd ?? 1);
  return plante(p, ry, ech, q);
}
/** Dans un bateau : la houle porte les pieds. */
const MER: ActeurM["etat"] = { glisse: true };
const etatDe = (o: O): ActeurM["etat"] => ({ touche: o.touche, saisit: o.saisit, ...(o.etat ?? {}) });
/** Un personnage nommé, debout. */
export const pers = (T: number, nom: Nom, p: V3, face: Face, o: O = {}): ActeurM => perso(nom, p, o.ry ?? FACE_MER, tenue(T, p, o.ry ?? FACE_MER, ECH[nom], (nom.length * 1.7) % 6, o), face, { ouv: o.ouv, plus: o.plus, etat: etatDe(o) });
/** Un pêcheur : pull marin, bonnet ou casquette, barbe ou moustache. */
const MARINS = [{ haut: "#2E4A6A", c2: "#2E4A6A", c3: "#C2452F", bas: "#4A5868", poil: "#8A8A88" }, { haut: "#C86A3E", c2: "#C86A3E", c3: "#2E5A8A", bas: "#3A3A44", poil: "#3A2418" }, { haut: "#4A7A6A", c2: "#4A7A6A", c3: "#F4F0E4", bas: "#4A4238", poil: "#C8843A" }, { haut: "#E8E2D2", c2: "#5A6A8A", c3: "#22305C", bas: "#3A4656", poil: "#2A1A10" }, { haut: "#8A3A3A", c2: "#8A3A3A", c3: "#2A3A4E", bas: "#4A5868", poil: "#D8D4CE" }];
export function marin(id: string, i: number, p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> & { ech?: number } = {}): ActeurM {
  const ech = o.ech ?? 0.98 + 0.05 * (i % 3), a = habitant(id, [2, 0, 5, 10, 12][i % 5], p, ry, pose, { ...face, traits: [i % 2 ? "barbe" : "moustache"] }, { ...o, ech });
  return { ...a, style: { ...a.style, tenue: "pull", coupe: "court", ...MARINS[i % 5], pied: "#F2C21E", semelle: "#D8A812", acc: ["bonnet"], carrure: 1.04 } };
}

// ------------------------------------------------------------------ La mer
/** Force de la tempête, plan par plan. */
export function merA(d: Donnees, T: number, s: Seg): Mer {
  if (s.startsWith("TEM")) { const k = k01(T, deb(d, "TEM-1"), deb(d, "TEM-2") + 2), f = s === "TEM-1" ? mel(0.22, 0.34, k) : s === "TEM-2" ? 0.5 : s === "TEM-3" ? 0.72 : s === "TEM-5" ? 0.42 : s === "TEM-7" || s === "TEM-6" ? 0.95 : 0.7; return mer(T, { amp: 1.3, tempete: f, cx: s === "TEM-7" ? -30 : PX }); }
  return mer(T, { amp: s.startsWith("PAP") && s !== "PAP-7" ? 0.8 : 0.62, cx: s === "SOI-2" || s === "SOI-3" || s === "SOI-6" ? -38 : s.startsWith("DIM") && s !== "DIM-1" && s !== "DIM-5" ? -12 : PX });
}

// ------------------------------------------------------------------ Le bateau jaune
export type EtatBarque = { M: M4; ph: number; rames: "non" | "nage" | "rentre"; rentre: number; oeil: 0 | 1 | 2; lampe?: number };
/** Un coup de lampe par mot (« Un coup. Deux coups. Trois coups. ») : la même impulsion que `troisCoups`, posée sur la voix. */
const PAS = D_COUPS / 3;
export const coupA = (T: number, t0: number): number => (T >= t0 && T < t0 + PAS ? troisCoups(T, t0) : 0);
const coupsA = (T: number, t0: number): number => (T >= t0 && T < t0 + D_COUPS ? troisCoups(T, t0) : 0);
/** Le plan large où les deux lampes se répondent : le petit d'abord, papa une demi-mesure après ; sur « je t'attends », elles restent allumées toutes les deux. */
export const lampePapa = (d: Donnees, T: number): number => { const k = K(d), s = H.seg(d, T); return s === "SOI-3" ? coupA(T, k.un - 0.02) + coupA(T, k.deux - 0.02) + coupA(T, k.trois - 0.02) : s === "SOI-6" ? Math.max(coupsA(T, k.coups + 0.31), 0.85 * k01(T, k.attends - 0.1, k.attends + 0.2)) : 0; };
export const lampePetit = (d: Donnees, T: number): number => { const k = K(d), s = H.seg(d, T); return s === "SOI-6" ? Math.max(coupsA(T, k.coups), 0.85 * k01(T, k.attends - 0.1, k.attends + 0.2)) : s === "SOI-5" ? k01(T, k.poche - 0.12, k.poche - 0.02) : s === "TEM-6" ? k01(T, k.lampe - 0.06, k.lampe + 0.04) : s === "TEM-7" ? troisCoups(T, deb(d, "TEM-7") + 0.04) : s === "TEM-8" ? troisCoups(T, deb(d, "TEM-8") + 0.02) : s === "TEM-9" ? fatigue(d, T) * troisCoups((T - deb(d, "TEM-9")) % 2.4, 0.05) : s === "TEM-10" ? fatigue(d, T) : 0; };
/** La pile s'use : la lumière faiblit, tremble (2 à 3 fois par seconde), et meurt sur « s'éteigne ». */
export function fatigue(d: Donnees, T: number): number { const k = K(d), a = deb(d, "TEM-10"), f = k.eteigne + 0.34; if (T < a) return 1; const u = borne((T - a) / (f - a)); return (1 - 0.72 * lisse(u)) * (0.86 + 0.14 * Math.sin(T * 14.5)) * (1 - k01(T, f - 0.1, f + 0.16)); }
export function barqueA(d: Donnees, T: number, s: Seg): EtatBarque | null {
  if (s.startsWith("TEM")) return null;
  const u = T - deb(d, s), m = merA(d, T, s), F0 = (x: number, z: number, ry: number, mou = 0.55) => flotte([x, z], ry, m, mou), oeil = s === "PAP-1" || s === "PAP-2" || s === "PAP-3" || s === "PAP-4" ? 0 : 2;
  if (s === "PAP-5" || s === "PAP-6") return { M: tr(null, [-20.5, 0.78, 6.0], [-0.06, 0, 0], 1, "YXZ"), ph: 0, rames: "non", rentre: 1, oeil };
  if (s === "PAP-7") return { M: F0(-23.4 + 0.1 * u, -25.4 - 1.9 * u, PI), ph: T * 3.4, rames: "nage", rentre: 0, oeil };
  if (s === "PAP-8" || s === "PAP-9") { const q = s === "PAP-9" ? u : 0, a = k01(T, deb(d, "PAP-9") + 0.1, deb(d, "PAP-9") + 0.7); return { M: F0(-23.5, -30.6 - 0.5 * (1 - Math.exp(-q)), PI + 0.06), ph: 0.4 + 2.2 * Math.min(q, 0.5), rames: "rentre", rentre: a, oeil }; }
  if (s === "PAP-10") return { M: F0(-24.1 - 0.12 * u, -35.0 + 2.3 * u, -0.05), ph: T * 5.4, rames: "nage", rentre: 0, oeil };
  if (s === "SOI-2") return { M: F0(-49.5 + 1.75 * u, -29.4 + 1.1 * u, 1.01), ph: T * 3.2, rames: "nage", rentre: 0, oeil, lampe: 0 };
  if (s === "SOI-3") return { M: F0(-41.0 + 0.3 * u, -27.0 + 0.62 * u, 0.45), ph: 1.4, rames: "rentre", rentre: 1, oeil, lampe: lampePapa(d, T) };
  if (s === "SOI-4") return { M: F0(-30.6 + 0.24 * u, -36.0 + 2.2 * u, 0.11), ph: T * 4.4, rames: "nage", rentre: 0, oeil, lampe: 0.75 };
  if (s === "SOI-5" || s === "SOI-6") return { M: F0(-30.2 + 0.12 * u, -30.4 + 0.5 * u, 0.25), ph: 1.4, rames: "rentre", rentre: 1, oeil, lampe: lampePapa(d, T) };
  if (s === "DIM-2" || s === "DIM-3" || s === "DIM-4") { const v = T - deb(d, "DIM-2"); return { M: F0(-12, -46 - 0.95 * v, PI, 0.7), ph: T * 2.6, rames: "nage", rentre: 0, oeil }; }
  if (s === "FIN-2") return { M: F0(-23.6 + 0.15 * u, -39 - 1.9 * u, PI + 0.05), ph: T * 3.2, rames: "nage", rentre: 0, oeil };
  const saut = s === "DIM-1" ? K(d).montait + 0.5 : 1e9, c = T > saut ? 0.1 * Math.exp(-(T - saut) * 2.6) * Math.sin((T - saut) * 8) : 0, M = F0(PLACE_J[0], PLACE_J[1], PI);
  return { M: M.multiply(tr(null, [0, -Math.abs(c) * 0.5, 0], [0, 0, c])), ph: 1.4, rames: s === "DIM-1" ? "rentre" : "non", rentre: 1, oeil };
}
/** Les cinq autres bateaux. Avant la tempête : amarrés. Pendant : ils rentrent un par un, puis tous sauf le jaune sont là. */
export type Autre = { i: number; M: M4; ph: number; nage: boolean };
export function autresA(d: Donnees, T: number, s: Seg): Autre[] {
  const m = merA(d, T, s), u = T - deb(d, s);
  if (s === "TEM-1" || s === "TEM-2") return [];
  if (s === "TEM-3") return ([[0, -30.6, -33.5, 2.5], [3, -21.6, -42.5, 2.6], [2, -33.4, -52, 2.5], [4, -18.2, -61, 2.5]] as const).map(([i, x, z, v]) => ({ i, M: flotte([x + (i === 3 ? 0.12 : 0) * u, z + v * u], 0, m, 0.75, E_GROS), ph: T * 4.2 + i, nage: true }));
  return PLACES.map((p, i) => ({ i, M: flotte(p, PI, m, s === "TEM-5" ? 0.8 : 0.5, E_GROS), ph: 0, nage: false }));
}

// ------------------------------------------------------------------ Dans le bateau
/** Assis au milieu, dos à l'avant, il tire sur les rames (il voit la mer, le bateau rentre). */
const TORSE = (ph: number) => 0.1 + 0.2 * Math.cos(ph);
function nage(T: number, M: M4, ph: number, ech: number, rentre = 0): { p: V3; ry: number; pose: Pose } {
  const ry = cap(M) + PI, p = dans(M, [0, FOND, 0]), q = poignees(ph, { rentre }); let a = assisSur(T, (BANC - FOND), ech, 1);
  a = { ...a, torse: mel(TORSE(ph), 0.05, rentre) }; return { p, ry, pose: saisir(p, ry, ech, a, { g: dans(M, q.d), d: dans(M, q.g) }) }; // il est tourné vers l'arrière : sa main gauche tient la rame tribord
}
/** Debout derrière les tolets, face à l'avant, il pousse sur les rames (le bateau part au large). */
function pousse(T: number, M: M4, ph: number, ech: number, o: O = {}): { p: V3; ry: number; pose: Pose } {
  const ry = cap(M), p = dans(M, [0, FOND, -1.5]), q = poignees(ph), c = -Math.cos(ph); let a: Pose = { ...debout(T, 1), torse: 0.1 + 0.12 * c, tete: o.tete ?? [0.05 * Math.sin(T), -0.02 - 0.1 * c, 0] };
  a = saisir(p, ry, ech, a, { g: dans(M, q.g), d: dans(M, q.d) }); return { p, ry, pose: plante(p, ry, ech, a) };
}
/** Assis sur un banc, face à l'avant. */
const surBanc = (T: number, M: M4, z: number, ech: number, g: number, bras?: { bg?: Mb; bd?: Mb }, x = 0): { p: V3; ry: number; pose: Pose } => ({ p: dans(M, [x, FOND, z]), ry: cap(M), pose: assisSur(T, BANC - FOND, ech, g, bras) });

// ------------------------------------------------------------------ Au sol
/** Un genou à terre. `av` : la jambe de devant. */
function agenou(T: number, g = 0, o: Partial<Pose> = {}): Pose { const r = 0.016 * Math.sin(T * 1.7 + g); return { y: -0.37, torse: 0.1 + r, tete: [0, 0.02, 0], bg: [-0.5, 0.1, -0.7], bd: [-0.5, 0.1, -0.7], jg: [-0.1, 0.03, 1.6], jd: [-1.42, 0.1, 1.42], pd: 0, ...o }; }
/** Assis au bout du ponton, les jambes dans le vide. `h` : hauteur de l'assise au-dessus de ses pieds. */
export const BOUT_PAPA: V3 = [PX - 0.62, Y - 1.12, ZB + 0.16], BOUT_PETIT: V3 = [PX + 0.72, Y - 0.63, ZB + 0.12];
const auBout = (T: number, nom: Nom, p: V3, g: number, bras?: { bg?: Mb; bd?: Mb }): Pose => { const q = assisSur(T, Y - p[1], ECH[nom], g, bras), k = nom === "petit" ? 1 : 0.35; return { ...q, jg: [q.jg[0], 0.05, (q.jg[2] ?? 1.3) - 0.3 * k * Math.sin(T * 3.1 + g)], jd: [q.jd[0], 0.05, (q.jd[2] ?? 1.3) + 0.3 * k * Math.sin(T * 3.1 + g)] }; };

// ------------------------------------------------------------------ Chapitre 2
export const PETIT_COURT = (d: Donnees) => trajet([[PX + 0.1, -7.4], [PX - 0.1, -23.0]], deb(d, "PAP-1") - 0.7, 4.3), MAMAN_COURT = (d: Donnees) => trajet([[PX - 0.2, -2.6], [PX + 0.1, -22.9]], deb(d, "PAP-8") - 0.6, 5.6);
export const P_LEVE: V3 = [PX - 0.1, Y, ZB + 2.0], P_BIS: V3 = [PX - 0.45, Y, ZB + 2.2], P_LAMPE: V3 = [PX - 0.02, Y, ZB + 1.05];
const P_FILET: V3 = [PX - 0.75, Y, ZB + 0.62];
/** Hauteur du filet que papa remonte. */
export const yFilet = (d: Donnees, T: number): number => { const u = T - deb(d, "PAP-3"); return mel(0.2, 1.75, k01(u, -0.35, 1.05)) + 0.05 * Math.sin(u * 9); };
export const Z_FILET = ZB - 0.62;
/** Le petit au grand œil : il peint le flanc de l'avant (le bateau est tiré au sec, l'avant vers la ville). */
export const OEIL_G: V3 = [-19.99, 1.505, 8.27];
const PEINTRE: V3 = [-19.62, 0.05 * 8.97, 8.97], ACCROUPI: V3 = [-18.75, 0.05 * 10.3, 10.3];
export const FLOTTE_DIM = (d: Donnees, T: number): M4 => barqueA(d, T, "DIM-2")!.M;
/** Le rang des marins, sur la grève : celui du milieu essaie de se retourner. */
export const RANG = [0, 1, 2, 3, 4].map((i): V3 => [-22.2 + 1.84 * i - (i === 1 ? 0.1 : i === 0 ? 0.16 : 0), 0.05 * 3.4, 3.4]);

function chapitre2(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), a0 = deb(d, s), u = T - a0, B = barqueA(d, T, s)!, ep = ECH.pere, cou = (v = 0.4) => (L: ListeO, sq: Parameters<NonNullable<ActeurM["plus"]>>[1]) => echarpeCou(L, sq, T, v);
  switch (s) {
    case "PAP-1": { const w = 0.14 * Math.sin(T * 8), m = suit(PETIT_COURT(d), T, ECH.petit, () => Y, { haut: { bg: [0.1, 1.42 + w, -0.1], bd: [0.1, 1.42 - w, -0.1], tete: [0.1 * Math.sin(T * 4), -0.12, 0.05 * Math.sin(T * 6)] } }); return [perso("petit", m.p, m.ry, m.pose, FACE.rit, { ouv: 1 })]; }
    case "PAP-2": return porteHaut(T, a0 - 0.12, { p: P_LEVE });
    case "PAP-3": { const y = yFilet(d, T), b = 0.12 * Math.sin(u * 9), h: V3 = [P_FILET[0], Y + 1.18 + b, ZB - 0.12]; return [
      pers(T, "pere", P_FILET, FACE.sourit, { g: [h[0] + 0.05, h[1] + 0.24, h[2]], d: [h[0] - 0.05, h[1] - 0.12 - 2 * b, h[2]], torse: 0.1 + b, tete: [0.08, 0.12, 0], plie: 0.06 + 0.05 * Math.sin(u * 9), fort: 0.3 }),
      pers(T, "petit", [PX + 0.75, Y, ZB + 0.7], FACE.rit, { bg: G.victoire(0.12 * Math.sin(T * 12)), bd: G.victoire(-0.12 * Math.sin(T * 12)), regard: [P_FILET[0], y + 0.6, Z_FILET], ouv: 2 })]; }
    case "PAP-4": { const p = dans(B.M, [0, FOND, -0.95]); return [pers(T, "pere", p, FACE.sourit, { ry: cap(B.M), bg: G.hanche(), bd: G.hanche(), tete: [0.12 * Math.sin(T * 1.6), -0.06, 0], torse: -0.05 })]; }
    case "PAP-5": case "PAP-6": {
      const fini = s === "PAP-6", c = fini ? 0 : 1, pin: V3 = [OEIL_G[0] + 0.33 + 0.03 * Math.sin(T * 7), OEIL_G[1] + 0.05 * Math.cos(T * 7), OEIL_G[2] + 0.25 + 0.04 * Math.sin(T * 7)], rP = PI + 0.0, pe: V3 = fini ? [-18.95, 0.05 * 10.1, 10.1] : PEINTRE, pa: V3 = fini ? [-22.1, 0.05 * 9.9, 9.9] : ACCROUPI;
      const penche = fini ? 0.42 * k01(T, a0 + 0.35, a0 + 0.75) : 0, nez = (L: ListeO, sq: Parameters<NonNullable<ActeurM["plus"]>>[1]) => { sp(L, [0, 0.3, 0.45], [0.14, 0.13, 0.08], "#F2C21E", "lisse", undefined, sq.tete); sp(L, [0.24, 0.2, 0.41], [0.1, 0.05, 0.03], "#F2C21E", "lisse", undefined, sq.tete); };
      const qa = saisir(pa, rP, ep, agenou(T, 1, { tete: fini ? [-0.35 - 0.06 * Math.sin(T * 2), 0.02, -0.4 * penche] : [0.12, 0.12, 0.05 * Math.sin(T * 2)] }), {});
      return [pers(T, "petit", pe, fini ? F("grand", "haut", "sourire") : F("plisse", "doux", "langue", [-0.4, 0.05]), { ry: fini ? PI - 0.12 : PI + 0.2, d: fini ? undefined : pin, bd: fini ? [-0.35, 0.3, -0.5] : undefined, bg: fini ? G.hanche() : [-0.5, 0.35, -0.8], tete: fini ? [0.12, -0.05, penche] : [-0.12, -0.02 + 0.05 * Math.sin(T * 3), 0.12 * c], torse: fini ? -0.04 : 0.12, plus: (L, sq) => { const m = pt(paume(sq, "d"), [0, 0, 0.02]); pinceau(L, m, fini ? [m[0] + 0.12, m[1] + 0.3, m[2] - 0.2] : [OEIL_G[0] + 0.03, OEIL_G[1] + 0.05 * Math.cos(T * 7), OEIL_G[2] + 0.05 * Math.sin(T * 7)]); sp(L, [-0.2, 0.22, 0.41], [0.09, 0.07, 0.02], "#F2C21E", "lisse", undefined, sq.tete); } }),
        perso("pere", pa, rP, qa, fini ? FACE.rit : FACE.sourit, { posture: "genoux", plus: nez, ouv: fini ? 1 : 0 })];
    }
    case "PAP-7": case "FIN-2": { const q = pousse(T, B.M, B.ph, ep); return [perso("pere", q.p, q.ry, q.pose, FACE.calme, { etat: MER })]; }
    case "PAP-8": { const m = suit(MAMAN_COURT(d), T, ECH.mere, () => Y, { haut: { bd: [-2.5 + 0.2 * Math.sin(T * 6), 0.35, -0.3], tete: [0, -0.1, 0.05 * Math.sin(T * 8)] } }); return [perso("mere", m.p, m.ry, m.pose, FACE.crie, { ouv: 2, plus: (L, sq) => echarpeVole(L, pt(paume(sq, "d"), [0, 0, 0.02]), [0.85, 0.16 + 0.12 * Math.sin(T * 7), 0.6], T, 1.7) })]; }
    case "PAP-9": {
      const q = pousse(T, B.M, B.ph, ep, {}), r = B.rentre, faux = fen(T, k.oublie + 0.1, k.oublie + 0.72, a0 + 9, a0 + 10), p = q.p, pose = mixP(q.pose, plante(p, q.ry, ep, { ...debout(T, 1), torse: -0.04, bd: mixM([-0.4, 0.12, -0.6], [-2.35, 0.1, -2.35], faux), bg: [-0.4, 0.12, -0.6], tete: [0.1 * Math.sin(T * 2), 0.02, -0.12 * faux] }), r);
      const mp: V3 = [PX + 0.35, Y, ZB + 0.8], v = dit(d, T, 2, 53, 56);
      return [perso("pere", p, q.ry, pose, faux > 0.5 ? F("haut", "haut", "pince") : FACE.secret, { etat: MER }), pers(T, "mere", mp, FACE.crie, { bg: portevoix(0.05 * Math.sin(T * 9)), bd: [-2.75 + 0.22 * Math.sin(T * 8), 0.3, -0.25], ouv: v, torse: 0.1 + 0.04 * v, tete: [0, -0.12, 0.05 * Math.sin(T * 5)], plus: (L, sq) => echarpeVole(L, pt(paume(sq, "d"), [0, 0, 0.02]), [0.75, 0.2 * Math.sin(T * 8), 0.65], T, 1.8) })];
    }
    case "PAP-10": { const q = nage(T, B.M, B.ph, ep), t = Math.max(0, Math.sin(T * 9)); return [perso("pere", q.p, q.ry, q.pose, FACE.rit, { ouv: 1, posture: "assis", etat: MER }), pers(T, "mere", [PX + 0.2, Y, ZB + 0.8], F("normal", "colere", "doux"), { bg: G.hanche(), bd: G.hanche(), tete: [0.2 * Math.sin(T * 5), 0, 0.05 * t], plus: (L, sq) => echarpeVole(L, pt(sq.torse, [-0.62, 0.5, 0.1]), [0.5, -0.9, 0.4], T, 1.1, 7) })]; }
    case "BIS-1": case "BIS-2": case "BIS-3": return bisou(T, a0 - 0.02, { p: P_BIS });
    case "SOI-1": { const m = k01(T, a0 + 0.35, a0 + 1.15), r = k01(T, a0 + 1.35, a0 + 1.75); return [fenetre(d, T, { x: mel(0.5, 0, m), z: mel(0.9, 0, m), leve: r, face: FACE.sourit })]; }
    case "SOI-2": case "SOI-4": { const q = nage(T, B.M, B.ph, ep); return [perso("pere", q.p, q.ry, q.pose, s === "SOI-4" ? FACE.sourit : FACE.calme, { posture: "assis", etat: MER, plus: cou(0.5) })]; }
    case "SOI-3": case "SOI-6": {
      const q = nage(T, B.M, B.ph, ep, 1), l = s === "SOI-6" ? 1 : k01(T, a0 + 0.1, a0 + 0.75), p = q.p, h = dans(B.M, [1.12, 2.24 + 0.03 * Math.sin(T * 2), -0.8]), c = lampePapa(d, T);
      const pose = { ...saisir(p, q.ry, ep, { ...q.pose, bg: q.pose.bg }, { d: [mel(dans(B.M, [0.5, 1.2, -0.7])[0], h[0], l), mel(dans(B.M, [0.5, 1.2, -0.7])[1], h[1], l), mel(dans(B.M, [0.5, 1.2, -0.7])[2], h[2], l)] }), tete: [0.12 * l, -0.12 * l, 0] as [number, number, number] };
      return [perso("pere", p, q.ry, pose, FACE.sourit, { posture: "assis", etat: MER, plus: (L, sq) => { cou(0.3)(L, sq); const m = pt(paume(sq, "d"), [0, 0, 0.02]); lampeTempete(L, tr(null, m, [0.08 * Math.sin(T * 2.3), 0, 0.08 * Math.sin(T * 1.9)]), c); } })];
    }
    case "SOI-5": { const pr = k01(T, k.fenetre - 0.35, k.fenetre + 0.1), v = k01(T, k.poche - 0.55, k.poche - 0.1); return [fenetre(d, T, { x: 0, z: 0, leve: v, prend: pr, face: FACE.sourit, tete: [-0.42 + 0.3 * v, mel(0.16, -0.08, v), 0] })]; }
    case "LAM-1": case "LAM-2": {
      const v = dit(d, T, 2, 126, 138), p: V3 = [P_LAMPE[0] - 0.95, Y, P_LAMPE[2] + 0.35], e: V3 = [P_LAMPE[0] + 0.72, Y, P_LAMPE[2] + 0.3], main = k01(T, k.moussaillon - 0.2, k.moussaillon + 0.25), non = s === "LAM-2" ? 0 : 1;
      const E = pers(T, "petit", e, F("grand", "doux", s === "LAM-2" ? "sourire" : "o"), { ry: PI + 0.32, tete: [0.42, -0.24 + (s === "LAM-2" ? 0.12 * Math.max(0, Math.sin((T - a0) * 6)) * (T < a0 + 1.05 ? 1 : 0) : 0), 0], bg: [-0.15, 0.08, -0.3], bd: [-0.15, 0.08, -0.3], touche: ["pere"] });
      const epa = pt(E.sq.torse, [0.32, 0.96, -0.05]), q0 = agenou(T, 1, { tete: [-0.5, 0.2, 0.06 * Math.sin(T * 1.7)], bg: [-0.75, 0.15, -0.8] }), q = saisir(p, PI - 0.25, ep, { ...q0, bd: [-0.7 - 0.08 * non * Math.sin(T * 5), 0.2, -0.6] }, { d: epa }, s === "LAM-2" ? 1 : main);
      return [perso("pere", p, PI - 0.25, q, v ? F("normal", "haut", "sourire", [0.4, 0.1]) : F("joie", "doux", "doux"), { posture: "genoux", ouv: v, etat: { touche: ["petit"] }, plus: cou(0.2) }), E];
    }
    case "DIM-1": {
      const t0 = k.montait - 0.02, dur = 0.62, w = borne((T - t0) / dur), de: V3 = [XE - 0.42, Y, PLACE_J[1] - 0.72], a = dans(B.M, [0.02, FOND, 0.72]), pr = k01(T, t0 - 0.24, t0 - 0.06) * (1 - k01(T, t0 - 0.04, t0 + 0.06)), re = fen(T, t0 + dur - 0.02, t0 + dur + 0.1, t0 + dur + 0.16, t0 + dur + 0.5), air = w > 0 && w < 1;
      const e: V3 = [mel(de[0], a[0], w), mel(de[1], a[1], w) + 4 * 0.62 * w * (1 - w), mel(de[2], a[2], w)], pp = dans(B.M, [0, FOND, -1.5]), bras: Mb = [-2.4, 0.7 + 0.2 * Math.sin(T * 10), -0.15];
      const mm = surBanc(T, B.M, 0, ECH.mere, 2, { bg: [-0.75, 0.05, -0.7], bd: [-0.75, 0.05, -0.7] }), arr = k01(T, t0 + dur + 0.5, t0 + dur + 0.9);
      const pe = pers(T, "petit", e, FACE.rit, { bg: mixM(G.victoire(), bras, air ? 1 : 0.4), bd: mixM(G.victoire(), bras, air ? 1 : 0.4), plie: 0.24 * pr + 0.2 * re, ouv: 2, etat: { enLair: air }, tete: [0.1 * Math.sin(T * 5), -0.1, 0] });
      if (air) pe.pose.jg = [-0.7 * Math.sin(w * PI), 0.1, 0.9 * Math.sin(w * PI)], pe.pose.jd = [-0.4 * Math.sin(w * PI), 0.1, 1.1 * Math.sin(w * PI)];
      return [air ? perso("petit", e, PI, { ...pe.pose, pg: undefined, pd: undefined }, FACE.rit, { ouv: 2, etat: { enLair: true, touche: ["mere"] } }) : { ...pe, etat: { touche: ["mere"], glisse: w >= 1 } },
        { ...perso("mere", mm.p, mm.ry, { ...mm.pose, tete: regarde(mm.p, mm.ry, ECH.mere, [e[0], e[1] + 1, e[2]], 0.8), bd: mixM(mm.pose.bd, ouverts(), fen(T, t0, t0 + 0.3, t0 + dur, t0 + dur + 0.5)) }, FACE.sourit, { posture: "assis" }), etat: { touche: ["petit"] } },
        pers(T, "pere", pp, FACE.sourit, { ry: cap(B.M), g: dans(B.M, poignees(1.4, { rentre: 1 }).g), d: dans(B.M, poignees(1.4, { rentre: 1 }).d), torse: 0.06, tete: [0.1 * Math.sin(T), 0.0 + 0.04 * arr, 0] })];
    }
    case "DIM-2": case "DIM-3": case "DIM-4": {
      const chante = s === "DIM-4" ? 0.6 : 1, on = 0.5 + 0.5 * Math.sin(T * 4.6), mm = surBanc(T, B.M, 0, ECH.mere, 2), pe = surBanc(T, B.M, 1.4, ECH.petit, 4), q = pousse(T, B.M, B.ph, ep), w = k01(T, a0 + 0.35, a0 + 0.7), oreilles = s === "DIM-3" ? 1 : s === "DIM-2" ? w : 0;
      const balaye = s === "DIM-4" ? 0.5 * Math.sin((T - a0) * 2.0 - 0.6) : 0.1 * Math.sin(T);
      return [perso("mere", mm.p, mm.ry, { ...mm.pose, torse: -0.06 + 0.08 * Math.sin(T * 2.3), tete: [0.16 * Math.sin(T * 2.3), -0.3 * chante - 0.08 * on, 0.14 * Math.sin(T * 2.3)], bg: [-1.35 - 0.35 * on, 0.75 + 0.15 * on, -0.35], bd: [-0.95, -0.42, -1.65] }, F("ferme", "haut", "o"), { posture: "assis", ouv: bavarde(T, a0 - 0.2, a0 + 9, 3) ? 2 : 1, etat: { touche: ["petit", "pere"], glisse: true } }),
        perso("petit", pe.p, pe.ry, { ...pe.pose, bg: mixM(pe.pose.bg, G.oreille(), oreilles), bd: mixM(pe.pose.bd, G.oreille(), oreilles), torse: 0.08 + 0.05 * Math.sin(T * 6) * oreilles, tete: [0.12 * Math.sin(T * 5), 0.05, 0] }, oreilles > 0.4 ? F("plisse", "haut", "rire") : FACE.sourit, { posture: "assis", ouv: oreilles > 0.4 ? 1 : 0, etat: { touche: ["mere"], glisse: true } }),
        perso("pere", q.p, q.ry, { ...q.pose, tete: [balaye, -0.02, 0] }, F("normal", "doux", "sourire", [borne(balaye * 1.6, -0.8, 0.8), 0]), { etat: { touche: ["mere"], glisse: true }, plus: cou(0.6) })];
    }
    case "DIM-5": {
      const t = fen(T, k.tourne - 0.12, k.tourne + 0.42, k.existe - 0.1, k.existe + 0.34), h = fen(T, k.tourne + 0.24, k.tourne + 1.1, k.pas + 0.1, k.pas + 0.9), yaw = 1.2 * t;
      return RANG.map((p, i) => {
        const g = i * 1.9, ry = i === 2 ? PI + 0.16 * t : PI, bal = 0.03 * Math.sin(T * 1.2 + g);
        if (i === 1) { const cible: V3 = [RANG[2][0] - 0.5, p[1] + 2.52, p[2] - 0.12 + 0.2 * t]; return pers(T, "pere", p, F("normal", "plat", "ferme"), { bg: [-0.1, 0.1, -0.2], bd: [-0.1, 0.06, -0.2], d: cible, kd: h, tete: [0.03, 0, 0], roulis: bal, touche: ["marin2", "marin0"], plus: (L, sq) => echarpeCou(L, sq, T, 0.3) }); }
        const ech = 0.98 + 0.05 * (i % 3), pose = tenue(T, p, ry, ech, g, { bg: i === 0 ? G.croise() : [-0.1, 0.1, -0.2], bd: i === 0 ? G.croise() : [-0.1, 0.1, -0.2], g: i === 3 ? [RANG[2][0] + 0.5, p[1] + 2.5, p[2] - 0.05 - 0.22 * t] : undefined, kg: h, tete: i === 2 ? [yaw, 0, 0.05 * t] : [0.03 * Math.sin(T + g), 0, 0], roulis: bal });
        return marin(`marin${i}`, i, p, ry, pose, i === 2 ? (t > 0.4 ? F("grand", "haut", "o", [0.6, 0]) : h > 0.4 ? F("grand", "inquiet", "pince") : FACE.calme) : FACE.calme, { ech, figurant: false, etat: { touche: ["pere", "marin2", "marin3", "marin4"].filter((n) => n !== `marin${i}`) } });
      });
    }
    case "DEM-1": case "DEM-2": case "DEM-3": case "DEM-4": case "DEM-5": case "FIN-1": return auBoutDuPonton(d, T, s);
  }
  return [];
}
/** Papa et le petit, assis au bout du ponton, les cannes à pêche dans l'eau. Il parle sans quitter les vagues des yeux ; une seconde, son regard glisse vers son fils, et revient. */
function auBoutDuPonton(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), a0 = deb(d, s), v = dit(d, T, 2, 199, 216), glisse = fen(T, k.important - 0.12, k.important + 0.28, k.important + 1.05, k.important + 1.4), pouce = s === "DEM-2" ? fen(T, a0 + 0.25, a0 + 0.6, a0 + 9, a0 + 10) : 0, leve = s === "DEM-1" ? k01(T, a0 + 0.2, a0 + 0.6) : 1;
  const mP: V3 = [BOUT_PAPA[0] - 0.74, Y + 0.72, ZB - 0.44], mE: V3 = [BOUT_PETIT[0] + 0.42, Y + 0.42, ZB - 0.2], gP = ECH.pere, gE = ECH.petit, souri = s === "DEM-3" ? k01(T, a0 - 0.1, a0 + 0.45) : s === "DEM-1" || s === "DEM-2" ? 0 : 1;
  let qp = auBout(T, "pere", BOUT_PAPA, 1, { bd: [-0.7, 0.06, -0.62] }); qp = saisir(BOUT_PAPA, PI, gP, { ...qp, tete: [mel(0.05 * Math.sin(T * 0.9), -0.72, glisse), mel(0.0, 0.26, glisse) - 0.05 * souri, 0], torse: 0.02 }, { g: mP });
  let qe = auBout(T, "petit", BOUT_PETIT, 3); const cinq = s === "FIN-1" ? k01(T, a0 + 0.1, a0 + 0.45) : 0, haus = s === "FIN-1" ? fen(T, a0 + 0.9, a0 + 1.15, a0 + 5, a0 + 6) : 0;
  qe = { ...qe, tete: s === "FIN-1" ? [mel(0.45, 0.05, cinq), mel(-0.2, 0, cinq), 0.12 * haus] : [mel(0.1, 0.62, leve) + (s === "DEM-2" ? 0.0 : 0), mel(0, -0.3, leve), 0] };
  qe = saisir(BOUT_PETIT, PI, gE, qe, { d: mE }); qe = { ...qe, bg: mixM(mixM(qe.bg, [-2.7, 0.35, -1.6], pouce), [-2.0, 0.35, -0.9], cinq) };
  const fp: Face = glisse > 0.5 ? F("normal", "haut", "sourire", [-0.6, 0.25]) : v ? F("normal", "haut", "sourire") : souri > 0.45 ? F("joie", "doux", "sourire") : F("normal", "plat", "doux");
  return [perso("pere", BOUT_PAPA, PI, qp, fp, { posture: "assis", ouv: v, etat: { touche: ["petit"] }, plus: (L, sq) => { echarpeCou(L, sq, T, 0.35); const m = pt(paume(sq, "g"), [0, 0, 0.02]); canne(L, m, [m[0] - 1.25, m[1] + 1.25, m[2] - 1.7], [m[0] - 1.5, 0.08, m[2] - 2.3], T); } }),
    perso("petit", BOUT_PETIT, PI, qe, s === "FIN-1" ? F("grand", "haut", haus > 0.4 ? "pince" : "doux") : s === "DEM-1" || s === "DEM-2" ? F("grand", "haut", "o") : F("grand", "doux", "doux", [0.3, -0.2]), { posture: "assis", etat: { touche: ["pere"] }, ouv: s === "DEM-1" ? bavarde(T, a0 + 0.5, a0 + 9, 1) : 0, plus: (L, sq) => { const m = pt(paume(sq, "d"), [0, 0, 0.01]); canne(L, m, [m[0] + 0.95, m[1] + 0.8, m[2] - 1.0], [m[0] + 1.15, 0.08, m[2] - 1.5], T + 2); } })];
}

// ------------------------------------------------------------------ À sa fenêtre
const PF: V3 = [MARCHE[0], YC + MARCHE[3], 30.84];
/** Où est la lampe posée sur la tablette. */
export const LAMPE_POSEE: V3 = [FEN.x + 0.26, FEN.y0 + 0.14, ZV + 0.3];
type OF = { x: number; z: number; leve: number; prend?: number; face: Face; tete?: [number, number, number?]; torse?: number; dessine?: number; main?: V3; bg?: Mb };
/** Le petit derrière sa fenêtre. `leve` 0..1 : la lampe monte de la tablette à ses yeux ; `prend` : la main va la chercher ; `dessine` : bateaux tracés dans la buée. */
function fenetre(d: Donnees, T: number, o: OF): ActeurM {
  const s = H.seg(d, T), p: V3 = [PF[0] + o.x, PF[1] - 0.3 * lisse(o.z / 0.7), PF[2] + o.z], e = ECH.petit, pr = o.prend ?? 1, on = lampePetit(d, T), pose0: V3 = [LAMPE_POSEE[0], LAMPE_POSEE[1] + 0.05, LAMPE_POSEE[2]], haut: V3 = o.main ?? [PF[0] + 0.3, FEN.y0 + 0.62, ZV + 0.32];
  const b = o.dessine === undefined ? null : doigt(o.dessine), cible: V3 = b ? [FEN.x - FEN.l / 2 + b[0] * FEN.l, FEN.y0 + (1 - b[1]) * FEN.h, ZV + 0.1] : [mel(pose0[0], haut[0], o.leve), mel(pose0[1], haut[1], o.leve), mel(pose0[2], haut[2], o.leve)];
  let q: Pose = { ...debout(T, 3), torse: o.torse ?? 0.18, bg: o.bg ?? [-0.9, 0.05, -0.9], bd: [-0.3, 0.1, -0.5], tete: o.tete ?? [0.06 * Math.sin(T * 1.1), -0.12, 0], y: 0 };
  q = respire(q, T, 2, 0.1); const pres = 1 - k01(o.z, 0.0, 0.42); if (!o.bg) q = saisir(p, PI, e, q, { g: [PF[0] - 0.36, FEN.y0 + 0.12, ZV + 0.4] }, pres); q = saisir(p, PI, e, q, { d: cible }, pr * pres);
  const tient = b === null && pr > 0.9;
  return perso("petit", p, PI, plante(p, PI, e, q), o.face, { etat: { glisse: true, saisit: ["appui", "rebord"], enLair: o.z > 0.02 }, plus: (L, sq) => { if (tient && s !== "SOI-1") lampePoche(L, paume(sq, "d", [0, 0, 0.02], [0, 0, 0]), on); else if (tient && o.z < 0.02) lampePoche(L, paume(sq, "d", [0, 0, 0.02]), 0); if (on > 0.05) for (const c of [-1, 1]) sp(L, [c * 0.165 + 0.04, 0.485, 0.41], [0.05, 0.055, 0.012], LAMPE, "lum", undefined, sq.tete, 1.5 * on); } });
}
/** La lampe est-elle encore sur la tablette ? */
export const lampeSurTablette = (d: Donnees, T: number, s: Seg): boolean => { const k = K(d); return s === "TEM-4" || (s === "SOI-1" && T < deb(d, s) + 1.15) || (s === "SOI-5" && T < k.fenetre + 0.06) || (s === "TEM-6" && T < k.lampe - 0.42); };
/** Combien de bateaux il a comptés sur la buée (un par un, au rythme de la phrase). */
export const comptes = (d: Donnees, T: number, s: Seg): number => (s === "TEM-4" ? 2.02 + 2.98 * borne((T - deb(d, s)) / 2.05) : s.startsWith("TEM") ? 5 : 0);

// ------------------------------------------------------------------ La tempête
function tempete(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), a0 = deb(d, s), u = T - a0;
  switch (s) {
    case "TEM-1": case "TEM-2": {
      const v = 0.05 * Math.sin(T * 6), m: V3 = [PX - 0.45, Y, ZB + 1.35], e: V3 = [PX + 0.62, Y, ZB + 1.45], M = pers(T, "mere", m, FACE.inquiet, { torse: 0.03 + v * 0.5, tete: [0.04 * Math.sin(T * 1.3), -0.1, 0.03 * Math.sin(T * 5)], bg: [-1.0 + 0.05 * Math.sin(T * 6), 0.3, -1.15], d: [m[0] + 0.62, Y + 1.12, m[2] - 0.2], touche: ["petit"], plus: (L, sq) => { const h = pt(paume(sq, "g"), [0, 0, 0.02]); echarpeVole(L, h, [-0.95, 0.02 + 0.25 * Math.sin(T * 7), 0.35], T, 1.9); echarpeVole(L, [h[0], h[1] - 0.06, h[2]], [-0.25, -0.95, 0.1], T + 1, 0.7, 6); } });
      return [M, pers(T, "petit", e, F("grand", "inquiet", "ferme"), { g: [e[0] - 0.42, Y + 1.08, e[2] - 0.22], bd: [-0.3, 0.15, -0.6], tete: [0.05 * Math.sin(T * 2), -0.24, 0], torse: v, touche: ["mere"] })];
    }
    case "TEM-3": return autresA(d, T, s).map((b, n) => { const e = 1.0, q = (() => { const ry = cap(b.M) + PI, p = dans(b.M, [0, FOND, 0]), g = poignees(b.ph); let a = assisSur(T, (BANC - FOND) * E_GROS, e, n); a = { ...a, torse: TORSE(b.ph) + 0.05 }; return { p, ry, pose: saisir(p, ry, e, a, { g: dans(b.M, g.d), d: dans(b.M, g.g) }) }; })(); return marin(`rentre${b.i}`, b.i, q.p, q.ry, q.pose, F("plisse", "inquiet", "ferme"), { ech: e, posture: "assis", figurant: n > 0 }); });
    case "TEM-4": return [fenetre(d, T, { x: 0, z: 0, leve: 0, dessine: comptes(d, T, s), face: F("normal", "inquiet", "ferme", [0.25, 0]), tete: [-0.22, 0.02, 0.05 * Math.sin(T * 5)], torse: 0.26 })];
    case "TEM-6": { const pr = k01(T, a0 - 0.1, k.lampe - 0.36), l = k01(T, k.lampe - 0.34, k.lampe + 0.12); return [fenetre(d, T, { x: 0, z: 0, leve: l, prend: pr, face: F("normal", "inquiet", "ferme"), tete: [mel(-0.3, 0, l), mel(0.25, -0.05, l), 0] })]; }
    case "TEM-7": case "TEM-8": { const r = k01(T, (s === "TEM-7" ? k.rien1 : k.rien2) - 0.05, (s === "TEM-7" ? k.rien1 : k.rien2) + 0.3); return [fenetre(d, T, { x: 0, z: 0, leve: 1 - 0.25 * r, face: F("grand", "inquiet", "ferme"), tete: [0.05, -0.05 + 0.14 * r, 0], torse: 0.24, main: [PF[0] + 0.22, FEN.y0 + 0.66, ZV + 0.28] })]; }
    case "TEM-9": { const f = k01(T, a0, a0 + 1.6), hoche = 0.1 * Math.max(0, Math.sin(u * 3.4 - 1)); return [fenetre(d, T, { x: 0, z: 0, leve: 1 - 0.3 * f, face: f > 0.62 ? F("bas", "triste", "ferme") : F("normal", "inquiet", "ferme"), tete: [0.1 * Math.sin(u * 2), 0.02 + 0.2 * f + hoche, 0.12 * f], torse: 0.24 })]; }
    case "TEM-10": {
      const p: V3 = [COFFRE[0], YC, COFFRE[2]], e = ECH.petit, f = k01(T, k.eteigne + 0.1, k.eteigne + 0.8), c: V3 = [p[0] - 0.06, YC + mel(0.7, 0.58, f), p[2] - 0.44]; let q = assisSur(T, COFFRE[3], e, 2);
      q = respire({ ...q, torse: 0.1 + 0.08 * f, tete: [0.03 * Math.sin(T * 1.3), 0.3 + 0.12 * f, 0.02] }, T, 1, 0.12); q = saisir(p, PI, e, q, { d: [c[0] - 0.02, c[1], c[2] + 0.12], g: [c[0] + 0.0, c[1] + 0.02, c[2] - 0.05] });
      return [perso("petit", p, PI, q, f > 0.45 ? F("bas", "triste", "triste", [0, 0.2]) : F("grand", "inquiet", "ferme", [0, 0.35]), { posture: "assis", plus: (L, sq) => lampePoche(L, paume(sq, "d", [0, 0, 0.02], [-0.5, 0, 0]), lampePetit(d, T)) })];
    }
  }
  return [];
}
let dernier: { d: Donnees; T: number; A: ActeurM[] } | null = null;
export function jeu(d: Donnees, T: number): ActeurM[] { if (dernier && dernier.d === d && dernier.T === T) return dernier.A; const s = H.seg(d, T), A = s.startsWith("TEM") ? tempete(d, T, s) : chapitre2(d, T, s); dernier = { d, T, A }; return A; }
export const qui = (A: ActeurM[], id: string): ActeurM => A.find((a) => a.id === id) ?? A[0];
void bx; void alea; void COQUES; void echarpeTenue; void bornes; void flechit;
