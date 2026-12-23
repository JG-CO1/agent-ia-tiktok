/** « Le mur » — QUI : Adam (12 ans, gaucher, un lacet défait), madame Rosa (78 ans, ses vieux gants), les gens du quartier ; jeu, regards, bouches calées. PUR. */
import { bx, sp, type ListeO } from "../atelier/dessin";
import { F, acteur, type ActeurM, type Face, type Style } from "../atelier/persos";
import { G, PI, alea, borne, debout, fen, k01, lisse, mel, mixM, mixP, pt, sursaut, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { assisSur, bond, brasVers, melAngle, plante, regarde, respire, saisir, squelette, suit } from "../physique/mouvement";
import { frappe } from "../zidane/commun";
import { ADAM_A, ADAM_B, ADAM_L, BANC, DEMI, E, EA, EP, ER, HM, J, PL, ROSA_A, ROSA_L, RY_AL, RY_L, TIR, balle, chaise, dit, matChaise, seg, t, type Donnees } from "./histoire";
import { C, ballonA, compte, gants, type SqP } from "./objets";

type O = Partial<ActeurM> & { rx?: number };
const N = false as const;
// ------------------------------------------------------------------ Adam
const S_ADAM: Style = { peau: C.peauA, poil: "#4A2C1A", coupe: "petard", iris: "#3E7A3C", tenue: "hoodie", haut: C.vert, bas: "#1C8E45", pied: "#F4F1EA", semelle: "#F47A1C", c2: "#F6E9C8" };
const S_PLUIE: Style = { ...S_ADAM, tenue: "manteau", haut: "#FFC82E", c2: "#E8A81E", c3: "#FFC82E", acc: ["bonnet"], pied: "#2E62D8", semelle: "#1E4AA8" };
const S_NEIGE: Style = { ...S_ADAM, acc: ["bonnet", "echarpe"], c3: "#D8342E", c2: "#FFF4E0" };
/** bande claire du survêtement, et le lacet gauche défait */
function habitA(L: ListeO, sq: SqP, T: number): void {
  for (const [a, c] of [[sq.brasG, 1], [sq.brasD, -1]] as Array<[M4, number]>) bx(L, [c * 0.155, -0.2, 0], [0.03, 0.42, 0.1], "#F6E9C8", "tissu", undefined, a, undefined, N);
  for (const [a, b, c] of [[sq.jambeG, sq.genouG, 1], [sq.jambeD, sq.genouD, -1]] as Array<[M4, M4, number]>) { bx(L, [c * 0.215, -0.23, 0], [0.03, 0.46, 0.1], "#F6E9C8", "tissu", undefined, a, undefined, N); bx(L, [c * 0.2, -0.18, 0], [0.03, 0.4, 0.1], "#F6E9C8", "tissu", undefined, b, undefined, N); }
  const w = Math.sin(T * 9) * 0.25; // le lacet défait
  bx(L, [0.13, 0.13, 0.2], [0.3, 0.035, 0.04], "#FF5A2A", "tissu", [0, 0.5 + w, 0.25], sq.piedG, undefined, N); bx(L, [0.3, 0.05, 0.3], [0.26, 0.035, 0.04], "#FF5A2A", "tissu", [0, -0.5 + w, -0.35], sq.piedG, undefined, N); bx(L, [-0.1, 0.14, 0.26], [0.2, 0.035, 0.04], "#FF5A2A", "tissu", [0, -0.6 - w, 0.2], sq.piedG, undefined, N);
  for (let i = 0; i < 3; i++) bx(L, [0, 0.115, 0.13 + i * 0.075], [0.22, 0.025, 0.035], "#FF5A2A", "tissu", undefined, sq.piedD, undefined, N);
}
function adam(T: number, p: V3, ry: number, pose: Pose, face: Face, o: O = {}, st: Style = S_ADAM): ActeurM {
  const { plus, ...r } = o;
  return acteur("adam", p, ry, EA, pose, st, face, { ...r, plus: (L, sq, TT) => { habitA(L, sq, T); plus?.(L, sq, TT); } });
}
/** Debout, pieds plantés, avec des gestes. */
const deb = (p: V3, ry: number, T: number, o: Partial<Pose> = {}, g = 0): Pose => plante(p, ry, EA, respire({ ...debout(T, g), ...o }, T, g));
/** Tient le ballon (centre `b`) à deux mains. */
const tient = (p: V3, ry: number, pose: Pose, b: V3, k = 1): Pose => saisir(p, ry, EA, pose, { g: [b[0] + 0.27 * Math.cos(ry), b[1] - 0.05, b[2] - 0.27 * Math.sin(ry)], d: [b[0] - 0.27 * Math.cos(ry), b[1] - 0.05, b[2] + 0.27 * Math.sin(ry)] }, k);
const regA = (p: V3, ry: number, c: V3, k = 1): [number, number, number] => regarde(p, ry, EA, c, k);
/** Bras qui compte sur les doigts, la main près de la joue. */
const MAIN_COMPTE: Mb = [-0.5, 0.5, -2.2];
const nCompte = (T: number, a: number, b: number, c: number) => (T > c - 0.06 ? 3 : T > b - 0.06 ? 2 : T > a - 0.06 ? 1 : 0);
const doigts = (n: number) => (L: ListeO, sq: SqP) => compte(L, tr(sq.coudeD, [0, -0.42, 0], [0, PI, 0]), n, -1, C.peauA);

// ------------------------------------------------------------------ Madame Rosa
const S_ROSA: Style = { peau: C.peauR, poil: "#F4F2F6", coupe: "court", iris: "#3A6AC8", tenue: "veste", mhaut: "tissu", haut: C.survetR, bas: "#2556C0", pied: "#FFFFFF", semelle: "#D8342E", c2: "#FFFFFF", acc: ["boucles"] };
const S_JEUNE: Style = { ...S_ROSA, poil: "#6A3E22", coupe: "queue", c3: "#D8342E" };
const gris = (c: string) => { const n = parseInt(c.slice(1), 16), v = Math.round(0.3 * ((n >> 16) & 255) + 0.55 * ((n >> 8) & 255) + 0.15 * (n & 255)).toString(16).padStart(2, "0"); return `#${v}${v}${v}`; };
const S_JEUNE_NB: Style = { ...S_JEUNE, peau: "#D4D4D4", poil: "#4A4A4A", iris: "#5A5A5A", haut: "#6E6E6E", bas: "#626262", pied: "#F4F4F4", semelle: "#888888", c2: "#FFFFFF", c3: "#777777" };
function habitR(L: ListeO, sq: SqP, nb = false): void {
  const b = nb ? "#F4F4F4" : "#FFFFFF", r = nb ? "#8A8A8A" : "#D8342E";
  for (const [a, c] of [[sq.brasG, 1], [sq.brasD, -1]] as Array<[M4, number]>) { bx(L, [c * 0.16, -0.2, 0], [0.03, 0.42, 0.13], b, "tissu", undefined, a, undefined, N); bx(L, [c * 0.168, -0.2, 0], [0.025, 0.42, 0.045], r, "tissu", undefined, a, undefined, N); }
  for (const [a, k, c] of [[sq.jambeG, sq.genouG, 1], [sq.jambeD, sq.genouD, -1]] as Array<[M4, M4, number]>) { bx(L, [c * 0.215, -0.23, 0], [0.03, 0.46, 0.12], b, "tissu", undefined, a, undefined, N); bx(L, [c * 0.2, -0.18, 0], [0.03, 0.4, 0.12], b, "tissu", undefined, k, undefined, N); }
  // le numéro 1 cousu sur la poitrine
  bx(L, [0.24, 0.66, 0.29], [0.26, 0.3, 0.03], b, "tissu", undefined, sq.torse, undefined, N); bx(L, [0.24, 0.66, 0.31], [0.055, 0.2, 0.02], r, "tissu", undefined, sq.torse, undefined, N); bx(L, [0.215, 0.73, 0.31], [0.07, 0.05, 0.02], r, "tissu", [0, 0, 0.6], sq.torse, undefined, N);
}
function rosa(p: V3, ry: number, pose: Pose, face: Face, o: O & { ecart?: number } = {}): ActeurM {
  const { plus, ecart, ...r } = o;
  return acteur("rosa", p, ry, ER, pose, S_ROSA, { ...face, traits: [...(face.traits ?? []), "rides", "joues"] }, { ...r, plus: (L, sq, T) => { habitR(L, sq); gants(L, sq, ecart ?? 0.6); plus?.(L, sq, T); } });
}
/** Applique une bascule du monde à tout le squelette (le fauteuil sur une roue l'emporte). */
function bascule(a: ActeurM, W: M4): ActeurM { const sq = Object.fromEntries(Object.entries(a.sq).map(([k, m]) => [k, (m as M4).clone().premultiply(W)])) as unknown as ActeurM["sq"]; return { ...a, sq }; }
/** Assise dans son fauteuil (bascule comprise). */
function rosaRoule(d: Donnees, T: number, bras: Partial<Pose>, face: Face, o: O & { ecart?: number } = {}): ActeurM {
  const c = chaise(d, T)!, f: V3 = [c.p[0] + Math.sin(c.ry) * 0.1, 0.1, c.p[2] + Math.cos(c.ry) * 0.1], base = { ...assisSur(T, 0.52, ER), ...bras };
  const a = rosa(f, c.ry, base, face, { ...o, posture: "assis", etat: { saisit: ["fauteuil"], glisse: true, enLair: Math.abs(c.pen) > 0.02, ...(o.etat ?? {}) } });
  if (Math.abs(c.pen) < 1e-3) return a;
  const B = tr(null, c.p, [0, c.ry, 0]), W = matChaise(c).multiply(B.clone().invert());
  return bascule(a, W);
}
const COUCHEE = (T: number, o: Partial<Pose> = {}): Pose => ({ y: 0, torse: 0.02 + 0.014 * Math.sin(T * 1.6), tete: [0.1, 0.12, 0.05], bg: [-0.12, 0.42, -0.25], bd: [-0.2, 0.5, -0.5], jg: [-0.1, 0.12, 0.22], jd: [-0.32, 0.1, 0.62], ...o });
const genou = (T: number, o: Partial<Pose> = {}): Pose => ({ y: -0.46, torse: 0.12 + 0.015 * Math.sin(T * 2), tete: [0, 0.25, 0], bg: [-0.5, 0.2, -0.7], bd: [-0.5, 0.2, -0.7], jg: [0.05, 0.1, 1.58], jd: [0.05, 0.1, 1.58], pg: 1.25, pd: 1.25, ...o });

// ------------------------------------------------------------------ Le quartier
type Vs = { id: string; ech: number; st: Style };
export const VOISINS: Vs[] = [
  { id: "coureur", ech: 1.0, st: { peau: "#8A5A3A", poil: "#1A1210", coupe: "degrade", tenue: "tshirt", haut: "#FF5A3A", bas: "#2A2E3A", pied: "#F2F2F2", c2: "#FFFFFF", c3: "#2A2E3A", acc: ["casque"], bras: true } },
  { id: "dame", ech: 0.96, st: { peau: "#F0C6A4", poil: "#8A3E22", coupe: "chignon", tenue: "manteau", haut: "#B83E6E", bas: "#3A2E4A", pied: "#4A2A2A", c2: "#F2D8E2", acc: ["lunettes"] } },
  { id: "voisin", ech: 1.02, st: { peau: "#E8B48C", poil: "#5A5A62", coupe: "couronne", tenue: "veste", haut: "#6E7A3E", bas: "#4A4E5A", pied: "#3A2A20", c2: "#D8D2B8" } },
  { id: "pote", ech: 0.8, st: { peau: "#A8683E", poil: "#1A120E", coupe: "afro", tenue: "hoodie", haut: "#E8482E", bas: "#3A4A72", pied: "#F2F2F2", c2: "#FFD23A" } },
  { id: "fille", ech: 0.66, st: { peau: "#F2C8A4", poil: "#D8903A", coupe: "couettes", tenue: "salopette", haut: "#FFD23A", bas: "#3A6EC8", pied: "#E4506A", c2: "#FFF4D8", c3: "#E4506A" } },
  { id: "ado", ech: 0.92, st: { peau: "#6E4428", poil: "#120C0A", coupe: "tresses", tenue: "pull", haut: "#3FA08E", bas: "#2E3A5A", pied: "#F6C62C", c2: "#F2F2F2" } },
  { id: "papy", ech: 0.94, st: { peau: "#F2C8AC", poil: "#E8E4E0", coupe: "tonsure", tenue: "chemise", haut: "#8AB4E0", bas: "#8A6A4A", pied: "#4A3A2E", c3: "#C85A3A", acc: ["casquette"] } },
  { id: "petit", ech: 0.6, st: { peau: "#D8A070", poil: "#2A1A12", coupe: "boucles", tenue: "tshirt", haut: "#E4506A", bas: "#2E62D8", pied: "#FFFFFF", c2: "#FFFFFF", bras: true, court: true } },
];
const voisin = (i: number, p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActeurM => acteur(VOISINS[i].id, p, ry, VOISINS[i].ech, pose, VOISINS[i].st, face, { figurant: true, ...o });
/** La fête autour du but ; `t0` = le moment qui les fait bondir (chacun avec son retard). */
const FETE: Array<[number, number, number]> = [[-3.25, -4.6, 0], [3.35, -4.9, 1], [-3.7, -6.9, 2], [2.75, -3.2, 3], [-2.35, -3.3, 4], [4.0, -6.9, 5], [-4.7, -5.4, 6], [4.9, -3.1, 7]];
function fete(T: number, t0: number, cible: V3, dur = 1.6): ActeurM[] {
  return FETE.map(([x, z, i]) => {
    const p: V3 = [x, 0, z], v = VOISINS[i], ry = Math.atan2(-x * 0.7, 3.2 - (z + 5) * 0.4), r = t0 + 0.08 + 0.4 * alea(i * 3.3), k = fen(T, r, r + 0.18, r + dur, r + dur + 0.5), b = i === 2 || i === 6 || i === 1 ? { y: 0, plie: 0, enLair: false } : bond(T, r + 0.1, 0.45 + 0.3 * alea(i)), b2 = i % 2 ? bond(T, r + 0.75, 0.4) : { y: 0, plie: 0, enLair: false };
    const clap = 0.5 + 0.5 * Math.sin(T * 13 + i * 2), h = 0.12 * Math.sin(T * 8 + i);
    const base: Pose = { ...debout(T, i), torse: 0.03 + 0.02 * Math.sin(T * 2.2 + i), bg: G.clap(clap), bd: G.clap(clap), tete: regarde(p, ry, v.ech, cible) };
    const q = mixP(base, { ...base, bg: G.victoire(h), bd: G.victoire(-h), torse: -0.05 }, k), y = b.y + b2.y, plie = b.plie + b2.plie;
    const po = plante(p, ry, v.ech, { ...q, y: -plie });
    return voisin(i, [x, y, z], ry, po, k > 0.3 ? F("joie", "haut", "rire") : F("normal", "doux", "sourire", [0, 0], i === 4 || i === 7 ? ["joues"] : []), { etat: { enLair: b.enLair || b2.enLair } });
  });
}

// ------------------------------------------------------------------ Chaque plan
const GRIMPE_X = -0.35;
export function acteurs(d: Donnees, T: number): ActeurM[] {
  const e = E(d), s = seg(d, T), u = T - e.c[s], b = balle(d, T), cb: V3 = b?.p ?? [0, 2, 0];
  switch (s) {
    case "crete": {
      const p = PL.crete, ry = PL.ryCrete, r = k01(T, 0.1, 0.55);
      return [adam(T, p, ry, deb(p, ry, T, { torse: -0.1 - 0.08 * r, tete: [0.1 * Math.sin(T * 3), -0.55, 0], bg: [0.12 - 0.35 * r, 0.16 + 0.22 * r, -0.12 - 0.3 * r], bd: [0.12 - 0.3 * r, 0.16 + 0.24 * r, -0.12 - 0.3 * r] }), F("grand", "haut", "o", [0, -0.4]), { ouv: 2 })];
    }
    case "personne": {
      const p = PL.personne, a = e.c.personne + 0.62, k = k01(T, a - 0.05, a + 0.35), base = deb(p, PI, T, { tete: regA(p, PI, cb), torse: -0.08 * (1 - k), bg: [-0.5 - 0.3 * k, 0.3, -0.7], bd: [-0.5 - 0.3 * k, 0.3, -0.7] });
      return [adam(T, p, PI, tient(p, PI, base, cb, k01(T, a + 0.2, a + 0.42)), F("grand", "haut", "o"))];
    }
    case "renvoie": {
      const w = k01(T, e.recu - 0.35, e.recu - 0.04), base = frappe(T, e.renvoie, TIR, PI, "g", 0.85, EA, { ...debout(T), torse: 0.04 }), apres = sursaut(T, e.recu, 15, 0.13);
      const q = plante(TIR, PI, EA, { ...debout(T), torse: 0.05 + 0.12 * apres, y: -0.05 * Math.abs(apres), tete: T < e.recu ? regA(TIR, PI, cb, 1) : [0, -0.12, 0.05], bg: [-1.2, 0.2, -0.6], bd: [-1.2, 0.2, -0.6] });
      const po = T < e.renvoie + 0.42 ? { ...base, tete: T > e.renvoie ? ([0, -0.35, 0] as [number, number, number]) : base.tete } : mixP(base, T > e.recu - 0.12 ? tient(TIR, PI, q, cb, k01(T, e.recu - 0.12, e.recu + 0.02)) : q, w);
      return [adam(T, TIR, PI, po, T > e.recu ? F("grand", "haut", "o", [0, -0.1]) : T > e.renvoie ? F("haut", "haut", "ferme") : F("normal", "colere", "pince", [0, 0.3]))];
    }
    case "seul": {
      const p = PL.seul, ry = PL.rySeul, cl = k01(T, e.clap - 0.24, e.clap), ch = sursaut(T, e.clap, 20, 0.1), f2 = k01(T, e.clap + 0.32, e.clap + 0.6);
      let q = frappe(T, e.passe, p, ry, "g", 0.45, EA, debout(T));
      q = mixP(q, plante(p, ry, EA, { ...debout(T), tete: [0.1, -0.12, 0.06], torse: -0.04, bg: [-1.12, -0.46 - 0.05 * ch + 0.3 * (1 - cl), -0.72], bd: [-1.12, -0.46 - 0.05 * ch + 0.3 * (1 - cl), -0.72] }), cl * (1 - 0.6 * f2));
      return [adam(T, p, ry, q, T > e.clap - 0.1 ? F("joie", "haut", T > e.clap + 0.3 ? "sourire" : "rire") : F("normal", "doux", "sourire", [0, 0.3]))];
    }
    case "pote": {
      const p: V3 = [0.95, 0, 7.6], ry = -0.2, h = Math.sin(T * 7) * 0.22 * (1 - 0.5 * k01(u, 0.7, 1.5));
      return [adam(T, p, ry, deb(p, ry, T, { torse: -0.03, tete: [0.12, -0.05, 0.05], bg: [-2.75, 0.35 + h, -0.35 - h], bd: [0.05, 0.1, -0.1] }), F("normal", "triste", "triste"))];
    }
    case "tape": {
      const f1 = frappe(T, e.tape1, TIR, PI, "g", 0.8, EA), f2 = frappe(T, e.tape2, TIR, PI, "g", 0.9, EA), f3 = frappe(T, e.tape3, TIR, PI, "g", 1.25, EA, { ...debout(T), tete: [0, 0.1, 0] });
      const m = (e.tape1 + e.tape2) / 2 + 0.12, n = (e.tape2 + e.tape3) / 2, po = T < m ? f1 : T < n ? f2 : f3;
      return [adam(T, TIR, PI, po, F("normal", "colere", "pince"))];
    }
    case "haut": {
      const k = k01(u, 0.35, 0.75), ap = frappe(T, e.tape3, TIR, PI, "g", 1.25, EA), q = plante(TIR, PI, EA, { ...debout(T), torse: -0.24, tete: [0.05, -0.78, 0], bg: mixM([-0.6, 0.6, -0.4], [-2.5, 0.35, -1.9], k), bd: mixM([-0.6, 0.6, -0.4], [-2.5, 0.35, -1.9], k) });
      return [adam(T, TIR, PI, mixP(ap, q, k01(u, 0.02, 0.32)), F("grand", "inquiet", "o", [0, -0.5]), { ouv: k > 0.5 ? 2 : 1 })];
    }
    case "affiche1": { const p: V3 = [-0.32, 0, 11.6]; return [adam(T, p, 0.08, deb(p, 0.08, T, { torse: -0.06, tete: [0.02, -0.06, 0.07], bg: [-1.5, 0.75, -1.25], bd: [-1.5, 0.75, -1.25] }), F("grand", "haut", "o", [0, 0]), { ouv: 2 })]; }
    case "affiche2": return [];
    case "compte": case "trois": {
      const premier = s === "compte", m = premier ? suit(J(d).compte, T, EA) : { p: [0.05, 0, 7.4] as V3, ry: 0, pose: deb([0.05, 0, 7.4], 0, T) }, [a, bb, c] = premier ? [e.un, e.deux, e.trois] : [e.un2, e.deux2, e.trois2], n = nCompte(T, a, bb, c);
      const k = premier ? k01(T, a - 0.42, a - 0.1) : k01(u, -0.3, 0.05), tic = [a, bb, c].reduce((r, x) => r + sursaut(T, x, 16, 0.1), 0);
      const q: Pose = mixP(m.pose, { ...m.pose, torse: 0.03, tete: [-0.1 - 0.08 * k, premier ? 0.12 - 0.1 * k + 0.05 * tic : -0.02 + 0.05 * tic, 0.06], bd: [MAIN_COMPTE[0] - 0.06 * tic, MAIN_COMPTE[1], MAIN_COMPTE[2]], bg: [0.02, 0.1, -0.12] }, k);
      const avant = premier && T < a - 0.3;
      if (avant) q.tete = [0, 0.38, 0.05];
      return [adam(T, m.p, m.ry, q, premier ? (avant ? F("bas", "triste", "triste") : F(n === 3 ? "haut" : "normal", "triste", n === 3 ? "pince" : "triste", [-0.3, 0])) : F(n === 3 ? "haut" : "normal", n ? "haut" : "doux", n === 3 ? "rire" : "sourire", [-0.3, 0]), { plus: k > 0.5 ? doigts(n) : undefined })];
    }
    case "revenu": case "rien": {
      const p = PL.revenu, attend: Mb = [-1.05, 0.28, -0.72];
      if (s === "revenu") {
        const c = sursaut(T, e.recu2, 13, 0.16), k = k01(T, e.recu2 - 0.1, e.recu2 + 0.02), jure = t(d, 3, 0) - 0.18, j = k01(T, jure, jure + 0.24), q = plante(p, 0, EA, { ...debout(T), y: -0.12 * Math.abs(c), torse: 0.05 + 0.2 * c, tete: [0, T < e.recu2 ? -0.05 : 0.08 * c + 0.02 * Math.sin(T * 6), 0.05 * j], bg: attend, bd: attend });
        let po = tient(p, 0, q, cb, k);
        if (j > 0) po = { ...po, bd: mixM(po.bd, [-0.55, 0.42, -2.3], j) }; // la main levée : « j'te jure »
        const parle = dit(d, T, 3, 0, 1);
        return [adam(T, p, 0, po, T < e.recu2 - 0.02 ? F("bas", "triste", "triste") : F("grand", "haut", parle ? "o" : j > 0 ? "sourire" : "o"), { ouv: j > 0 ? parle : T < e.recu2 + 0.5 && T > e.recu2 ? 1 : 0 })];
      }
      const g = Math.sin(T * 1.9) * 0.03, bas = k01(T, e.toujours + 0.1, e.toujours + 0.9), leve = k01(T, e.rien + 0.35, e.rien + 0.75), q = plante(p, 0, EA, { ...debout(T), torse: 0.05 + 0.08 * bas, tete: [0.5 * fen(T, e.attend + 0.1, e.attend + 0.4, e.attend + 0.75, e.attend + 1.05), mel(-0.05 - 0.4 * leve, 0.3, bas), 0.04 * Math.sin(T)], bg: mixM([attend[0] + g, attend[1], attend[2]], [-0.1, 0.1, -0.15], bas), bd: mixM([attend[0] - g, attend[1], attend[2]], [-0.1, 0.1, -0.15], bas) });
      return [adam(T, p, 0, q, bas > 0.4 ? F("bas", "triste", "triste") : T < e.rien ? F("ferme", "doux", "sourire") : F("haut", T > e.attend ? "inquiet" : "haut", "ferme", [0, -0.3]))];
    }
    case "vide": {
      const p: V3 = [-0.7, 0, 1.75], bo = bond(T, e.saut, 0.75), bo2 = bond(T, e.saut - 0.78, 0.6), y = bo.y + bo2.y, pl = bo.plie + bo2.plie;
      return [adam(T, [p[0], y, p[2]], PI, plante(p, PI, EA, { ...debout(T), y: -pl, tete: [0, -0.5, 0], bg: [-2.95 + 0.1 * Math.sin(T * 9), 0.1, -0.1], bd: [-2.95 - 0.1 * Math.sin(T * 9), 0.1, -0.1] }), F("haut", "haut", "o"), { etat: { enLair: bo.enLair || bo2.enLair } })];
    }
    case "herbe": {
      const p = PL.herbe, k = k01(T, e.jusque - 0.32, e.jusque - 0.04), tic = sursaut(T, e.jusque, 14, 0.12);
      return [adam(T, p, 0, deb(p, 0, T, { torse: 0.02, tete: [-0.12, -0.08 * k, 0.1 * k], bd: mixM([-0.1, 0.1, -0.2], [-0.95 + 0.05 * tic, 0.62, -1.55], k), bg: [-0.35 * k, 0.35 * k, -0.35] }), F("grand", "haut", "ferme", [-0.3, 0]))];
    }
    case "retire": {
      const p = PL.retire, q = frappe(T, e.retire, p, PI, "g", 1.0, EA);
      return [adam(T, p, PI, T > e.retire ? { ...q, tete: [0, -0.4 * k01(T, e.retire, e.retire + 0.2), 0] } : q, F(T > e.retire ? "haut" : "normal", "colere", "pince", [0, T > e.retire ? -0.4 : 0.3]))];
    }
    case "lobe": case "propre": {
      const p = PL.propre, am = k01(T, e.pied - 0.3, e.pied - 0.02), rel = k01(T, e.propre - 0.5, e.propre - 0.25), lev = am * (1 - rel);
      const parle = dit(d, T, 3, 19, 21), hoche = s === "propre" ? 0.13 * Math.sin((T - e.c.propre) * 7.5) * fen(T, e.c.propre + 0.1, e.c.propre + 0.3, e.propre + 0.5, e.propre + 0.8) : 0;
      const q0 = deb(p, PI, T, { torse: 0.05, tete: s === "lobe" ? regA(p, PI, cb) : [0, -0.02 + hoche, 0.12], bg: [-0.25 - 0.25 * am, 0.35 + 0.3 * lev, -0.6], bd: [-0.25 - 0.25 * am, 0.35 + 0.3 * lev, -0.6] });
      const q: Pose = { ...q0, jg: mixM(q0.jg, [-0.78, 0.04, 0.62], lev), pg: 0 };
      if (s === "propre") { const bo = k01(T, e.propre - 0.12, e.propre + 0.1); q.bd = mixM(q.bd, [-1.28, 0.05, -1.72], bo * (1 - 0.0)); q.bg = mixM(q.bg, G.hanche(), k01(T, e.c.propre + 0.05, e.c.propre + 0.4)); if (rel > 0.02) q.jg = mixM(q.jg, [-0.42, 0.06, 0.34], rel); }
      return [adam(T, p, PI, q, s === "lobe" ? F("grand", "haut", "o") : T > e.propre - 0.08 ? F("joie", "haut", parle ? "o" : "sourire") : F("plisse", "haut", "sourire", [0, 0]), { ouv: s === "propre" ? parle : 0 })];
    }
    case "soirs": case "pluie": case "neige": {
      const p = PL.soirs, t0 = s === "soirs" ? e.soir1 : s === "pluie" ? e.pluie1 : -9, rx = s === "soirs" ? e.soir1b : s === "neige" ? e.neige1 : 99, st = s === "pluie" ? S_PLUIE : s === "neige" ? S_NEIGE : S_ADAM;
      const w = k01(T, rx - 0.32, rx - 0.04), c = sursaut(T, rx, 14, 0.13), base = frappe(T, t0, p, PI, "g", 1.0, EA), q = plante(p, PI, EA, { ...debout(T), y: -0.05 * Math.abs(c), torse: 0.04 + 0.12 * c, tete: [0, -0.4 + 0.12 * k01(T, rx, rx + 0.2), 0.04], bg: [-1.3, 0.25, -0.5], bd: [-1.3, 0.25, -0.5] });
      const po = rx < 90 && T > rx - 0.34 ? mixP(base, tient(p, PI, q, cb, k01(T, rx - 0.1, rx + 0.02)), w) : T > t0 ? { ...base, tete: [0, -0.45, 0] as [number, number, number] } : base;
      const froid = s === "neige" ? 0.02 * Math.sin(T * 34) : 0;
      return [adam(T, p, PI, { ...po, tete: [(po.tete?.[0] ?? 0) + froid, po.tete?.[1] ?? 0, po.tete?.[2] ?? 0] }, T > rx - 0.1 ? F("joie", "haut", "rire", [0, 0], ["joues"]) : F("haut", "haut", s === "pluie" ? "pince" : "sourire", [0, -0.3]), {}, st)];
    }
    case "creve": {
      const p = PL.creve, up = k01(T, e.jette - 0.36, e.jette - 0.08), touche = fen(T, e.creve - 0.32, e.creve - 0.04, e.jette - 0.4, e.jette - 0.2), g = genou(T, { torse: 0.42, tete: [0, 0.18, 0], bg: [-0.9, 0.15, -0.5], bd: [-0.9, 0.15, -0.5] });
      const app: V3 = [cb[0], cb[1] + 0.2, cb[2] - 0.05], gg = touche > 0 ? saisir(p, 0, EA, g, { g: [app[0] + 0.12, app[1], app[2]], d: [app[0] - 0.12, app[1], app[2]] }, touche) : g;
      const de = plante(p, 0, EA, { ...debout(T), torse: -0.12, tete: [0, -0.35, 0], bg: [-2.8, 0.0, -0.3 - 0.4 * k01(T, e.jette, e.jette + 0.15)], bd: [-2.8, 0.0, -0.3 - 0.4 * k01(T, e.jette, e.jette + 0.15)] });
      const tenue = fen(T, e.jette - 0.32, e.jette - 0.24, e.jette - 0.03, e.jette + 0.02), mi = mixP(gg, de, up);
      return [adam(T, p, 0, tenue > 0 ? saisir(p, 0, EA, mi, { g: [cb[0] + 0.32, cb[1], cb[2]], d: [cb[0] - 0.32, cb[1], cb[2]] }, tenue) : mi, T > e.creve ? F(up > 0.5 ? "haut" : "grand", "triste", up > 0.5 ? "pince" : "o", [0, 0.4]) : F("normal", "doux", "ferme", [0, 0.4]), { posture: up > 0.5 ? "debout" : "genoux", etat: { enLair: up > 0.02 && up < 0.98 } })];
    }
    case "rustine": {
      const p = PL.rustine, v = k01(T, e.bond1 - 0.05, e.bond1 + 0.4), ry = melAngle(PI, 0.12, v), acc = k01(T, e.rustine - 0.55, e.rustine - 0.05), q = respire({ ...debout(T), torse: 0.04 + 0.16 * acc, tete: v > 0.5 ? regA(p, 0.12, cb) : [0, -0.45, 0], bg: mixM([-0.4, 0.4, -0.5], [-2.35, 0.35, -2.0], acc), bd: mixM([-0.4, 0.4, -0.5], [-2.35, 0.35, -2.0], acc) }, T);
      return [adam(T, p, ry, plante(p, ry, EA, q), v > 0.5 ? F("grand", "haut", acc > 0.5 ? "rire" : "o", [0, 0.2]) : F("haut", "haut", "o"), { etat: { glisse: true } })];
    }
    case "tire": {
      const q = frappe(T, e.tire, TIR, PI, "g", 1.1, EA, { ...debout(T), tete: [0, -0.1, 0] });
      return [adam(T, TIR, PI, T > e.tire ? { ...q, tete: [0, -0.35 * k01(T, e.tire, e.tire + 0.25), 0] } : q, F("normal", "doux", "sourire"))];
    }
    case "normal": {
      const p: V3 = [-0.55, 0, 0.98], ry = 1.18, k = 0.03 * Math.sin(T * 3.1), toc = 0.12 * Math.max(0, Math.sin((T - e.c.normal) * 13)) * fen(T, e.c.normal + 0.15, e.c.normal + 0.2, e.c.normal + 0.55, e.c.normal + 0.62);
      const q = plante(p, ry, EA, { ...debout(T), torse: 0.06, roulis: -0.14, tete: [0.02 + k, 0.04, -0.24], bg: [-0.5, 0.05, -1.9], bd: [-1.35, -0.2, -1.2 + toc] });
      return [adam(T, p, ry, q, F(T > e.c.normal + 0.75 ? "grand" : "normal", "inquiet", "ferme", [T > e.c.normal + 0.75 ? 0.4 : -0.2, 0]), { etat: { saisit: ["mur"] } })];
    }
    case "grimpe": {
      const k = borne((T - e.c.grimpe + 0.15) / (e.crete - e.c.grimpe + 0.15)), y = mel(0.7, 4.75, lisse(k) * 0.6 + k * 0.4) + 0.05 * Math.sin(T * 15), a = Math.sin(T * 8.5), z = EP + 0.36, haut = k01(T, e.crete - 0.12, e.crete + 0.12), p: V3 = [GRIMPE_X, y, z];
      const cr: Pose = { y: -0.04, torse: 0.1, roulis: 0.06 * a, tete: [0.1 * a, mel(-0.55, 0.32, haut), 0], bg: mixM([-2.7 + 0.35 * a, 0.18, -0.35 - 0.3 * a], [-1.75, 0.15, -0.5], haut), bd: mixM([-2.7 - 0.35 * a, 0.18, -0.35 + 0.3 * a], [-1.75, 0.15, -0.5], haut), jg: [-0.75 - 0.4 * a, 0.35, 1.2 + 0.35 * a], jd: [-0.75 + 0.4 * a, 0.35, 1.2 - 0.35 * a], pg: 0.5, pd: 0.5 };
      return [adam(T, p, PI, cr, haut > 0.5 ? F("grand", "haut", "o", [0, 0.4]) : F("haut", "colere", "force"), { etat: { enLair: true, saisit: ["mur"] } })];
    }
    case "fauteuil": {
      // à califourchon sur la crête, il voit le fauteuil, puis il saute dans le jardin
      const sa = e.saute, dv = 0.62, x = -0.55, k = borne((T - sa) / dv), pose0: Pose = { y: 0, torse: 0.28, tete: [-0.12, 0.42, 0.05], bg: [-0.62, 0.22, -0.25], bd: [-0.62, 0.22, -0.25], jg: [-1.25, 0.12, 1.15], jd: [-1.25, 0.12, 1.15], pg: 0.4, pd: 0.4 }, y0 = HM + 0.24 - 0.74;
      if (T < sa) { const pr = k01(T, sa - 0.25, sa); return [adam(T, [x, y0, -0.3], PI, { ...pose0, torse: 0.28 + 0.18 * pr, tete: [-0.12 - 0.15 * Math.sin(u * 1.6), 0.42, 0.05] }, F("grand", "inquiet", u > 0.7 ? "o" : "ferme", [-0.2, 0.4]), { posture: "assis", etat: { enLair: true, saisit: ["mur"] } })]; }
      const vole = T < sa + dv, p: V3 = [mel(x, x + 0.1, k), vole ? mel(y0, 0, k) + 2.4 * k * (1 - k) : 0, mel(-0.3, -2.0, k)], amo = k01(T, sa + dv - 0.02, sa + dv + 0.08) * (1 - k01(T, sa + dv + 0.12, sa + dv + 0.5));
      const air: Pose = { y: 0, torse: 0.15, tete: [0, 0.35, 0], bg: [-1.2, 0.9, -0.3], bd: [-1.2, 0.9, -0.3], jg: [-0.6, 0.1, 0.9], jd: [-0.35, 0.1, 0.7], pg: 0.5, pd: 0.5 }, sol: Pose = plante(p, PI, EA, { ...debout(T), y: -0.34 * amo, torse: 0.1 + 0.4 * amo, tete: [-0.3, 0.2 - 0.3 * amo, 0], bg: [-0.3, 0.5 * amo + 0.1, -0.5], bd: [-0.3, 0.5 * amo + 0.1, -0.5] });
      return [adam(T, p, PI, vole ? mixP(pose0, air, k01(k, 0, 0.3)) : mixP(air, sol, k01(T, sa + dv, sa + dv + 0.07)), F("grand", "inquiet", "o", [-0.3, 0.2]), { etat: { enLair: vole || T < sa + dv + 0.1, saisit: ["mur"] } })];
    }
    case "traces": { const m = suit(J(d).traces, T, EA); return [adam(T, m.p, m.ry, { ...m.pose, tete: [0.35 * Math.sin(T * 1.7), 0.35, 0] }, F("grand", "haut", "o", [0, 0.3])), rosaCouchee(d, T)]; }
    case "terre": case "oeil": case "gaucher": {
      const j = J(d).terre, m = suit(j, T, EA), k = k01(T, e.genou - 0.1, e.genou + 0.28), r = rosaCouchee(d, T), tete = pt(r.sq.tete, [0, 0.4, 0]);
      const tendre = s === "gaucher" ? k01(u, 0.05, 0.5) : 0, main: V3 = s === "gaucher" ? pt(r.sq.coudeD, [0, -0.62, -0.05]) : [tete[0] - 0.5, tete[1] - 0.02, tete[2] + 0.42];
      let q = genou(T, { torse: 0.3, tete: regA([ADAM_L[0], -0.36, ADAM_L[2]], RY_AL, tete) });
      q.tete = [borne(q.tete![0] * 0.55, -0.5, 0.5), 0.2, 0.06];
      q = saisir([ADAM_L[0], 0, ADAM_L[2]], RY_AL, EA, q, { d: main }, k01(T, e.genou + 0.2, e.genou + 0.55) * (s === "gaucher" ? 1 : 0.9));
      if (s === "gaucher") q.bg = mixM(q.bg, [-0.35, 0.15, -1.9], tendre * k01(T, e.gaucher + 0.15, e.gaucher + 0.45)); // la main au cœur : oui, c'est lui
      const sourit = s === "gaucher" && T > e.gaucher + 0.45;
      return [adam(T, m.p, m.ry, mixP(m.pose, q, k), sourit ? F("joie", "triste", "rire", [0, 0.1], ["joues"], 1) : F("grand", "triste", s === "terre" && T < e.genou ? "o" : "triste", [0.2, 0.35], [], s === "gaucher" ? 1 : 0), { posture: k > 0.5 ? "genoux" : "debout", etat: { touche: ["rosa"], enLair: k > 0.02 && k < 0.98, glisse: T > e.genou - 0.4 } }), r];
    }
    case "rosa": {
      const po = assiseHerbe(T), k = k01(T, e.c.rosa + 0.25, e.c.rosa + 0.6), h = 0.18 * Math.sin((T - e.c.rosa) * 7.5) * k * (1 - k01(u, 1.4, 1.9)), pr = k01(u, 1.35, 1.75);
      return [rosa(ROSA_A, 0.1, { ...po, tete: [0.08 * Math.sin(T * 2.1), -0.12 + 0.05 * Math.sin(T * 7.5) * pr, 0.1], bd: mixM(mixM([-0.7, 0.15, -0.8], [-2.5, 0.35 + h, -0.55 - h], k), [-1.15, 0.1, -1.55], pr), bg: mixM([-0.7, 0.15, -0.8], [-1.15, 0.1, -1.55], pr) }, F(u > 0.45 ? "joie" : "normal", "haut", u > 0.3 ? "rire" : "sourire"), { posture: "assis", etat: { saisit: ["poteau"] } })];
    }
    case "gardienne": return [jeune(d, T)];
    case "vu": {
      const gens = ([["jogger", 0], ["dame", 1], ["voisin", 2]] as const).map(([n, i]) => { const m = suit(J(d)[n], T, VOISINS[i].ech, () => 0, { amp: n === "jogger" ? 1.25 : 1 }); const q = { ...m.pose }; if (i === 1) { q.bd = [-0.95, 0.05, -1.35]; q.tete = [0, 0.4, 0]; } if (i === 2) q.tete = [0, 0.3, 0]; return voisin(i, m.p, m.ry, q, F(i === 1 ? "bas" : "normal", "plat", i === 0 ? "o" : "ferme"), { plus: i === 1 ? (L, sq) => { bx(L, [0, -0.52, 0.12], [0.2, 0.34, 0.04], "#20242E", "lisse", [0.5, 0, 0], sq.coudeD, undefined, N); bx(L, [0, -0.52, 0.145], [0.17, 0.3, 0.02], "#BFE4FF", "lum", [0.5, 0, 0], sq.coudeD, 0.8, N); bx(L, [0, -0.86, 0], [0.5, 0.5, 0.26], "#F6C62C", "papier", undefined, sq.coudeG, undefined, N); } : undefined }); });
      return [rosaCouchee(d, T), ...gens];
    }
    case "moi": case "pas": {
      const pa = ADAM_A, r = assiseHerbe(T), vers = k01(T, t(d, 9, 20) - 0.25, t(d, 9, 20) + 0.15), si = k01(T, t(d, 9, 15) + 0.05, t(d, 9, 15) + 0.3);
      const pA: Pose = { ...assisSur(T, 0.02, EA, 1), torse: 0.1, tete: s === "moi" ? [-0.08, -0.04 - 0.06 * sursaut(T, t(d, 9, 16), 10, 0.2), 0.05] : [mel(-0.1, -0.42, vers), mel(0.02, 0.32, vers), 0.05], bg: [-1.0, 0.05, -0.9], bd: s === "moi" ? mixM([-1.0, 0.05, -0.9], [-0.42, -0.28, -1.95], si) : mixM([-0.42, -0.28, -1.95], [-1.0, 0.05, -0.9], k01(u, 0, 0.4)) };
      const parle = s === "moi" ? dit(d, T, 9, 15, 16) : 0, bl = s === "pas" ? k01(T, t(d, 9, 23) - 0.1, t(d, 9, 23) + 0.3) : 0;
      return [adam(T, pa, -0.12, pA, s === "moi" ? F("normal", "doux", parle ? "o" : "doux", [0, 0], ["joues"]) : F(vers > 0.6 ? "bas" : "normal", "triste", bl > 0.5 ? "sourire" : "doux", [-0.3, 0.3], ["joues"], bl > 0.4 ? 1 : 0), { ouv: parle, posture: "assis", etat: { touche: ["rosa"] } }),
        rosa(ROSA_A, 0.12, { ...r, tete: [mel(0.35, 0.3, vers), mel(0.02, 0.26, vers), -0.06], bg: [-0.85, 0.1, -0.7], bd: [-0.85, 0.1, -0.7] }, F("normal", "doux", "sourire", [0.3, 0.2]), { posture: "assis", etat: { saisit: ["poteau"], touche: ["adam"] }, plus: (L, sq) => couverture(L, sq) })];
    }
    case "boum": {
      const p = ADAM_B, ch = k01(T, e.boum + 0.06, e.boum + 0.3), rel = k01(T, e.boum + 1.15, e.boum + 1.6), q = frappe(T, e.tirBoum, p, PI, "g", 1.2, EA), abri = plante(p, PI, EA, { ...debout(T), y: -0.2 * (1 - rel), torse: mel(-0.18, -0.02, rel), tete: [0, mel(0.2, -0.1, rel), 0], bg: mixM([-2.0, -0.35, -1.7], [-2.75, 0.5, -0.2], rel), bd: mixM([-2.0, -0.35, -1.7], [-2.75, 0.5, -0.2], rel) });
      const po = mixP(q, abri, ch);
      return [adam(T, p, PI, ch > 0.35 ? plante(p, PI, EA, po) : po, F("grand", "haut", "rire")), rosaRoule(d, T, { bg: G.victoire(0.05 * Math.sin(T * 5)), bd: G.victoire(-0.05 * Math.sin(T * 5)), tete: [0, -0.05, 0] }, F("joie", "haut", "rire"), { ecart: 1 }), ...fete(T, e.boum + 0.35, [0, 1.5, -6], 2.4)];
    }
    case "allez": case "chat": {
      const cl = 0.5 + 0.5 * Math.sin(T * 15), a = k01(T, e.tireRosa - 0.28, e.tireRosa - 0.04), vers = s === "chat" ? k01(T, e.chat - 0.35, e.chat - 0.08) : 0, rit = s === "chat" ? k01(T, e.patte + 0.5, e.patte + 0.8) : 0, k = 0.05 * Math.sin(T * 5);
      const bras: Partial<Pose> = s === "allez"
        ? { torse: 0.05 + 0.12 * a, tete: [0, -0.05 - 0.05 * sursaut(T, e.tireRosa, 12, 0.15), 0.05], bg: mixM([-0.72, -0.22 + 0.3 * cl, -0.85], [-1.0, 0.75, -0.95], a), bd: mixM([-0.72, -0.22 + 0.3 * cl, -0.85], [-1.25 + k, 0.1, -0.2], a) }
        : { torse: 0.03 - 0.06 * rit, tete: [mel(0, 0.42, vers) * (1 - rit), mel(-0.03, -0.28, vers) + 0.12 * rit * Math.sin(T * 12), 0.06], bg: mixM([-1.0, 0.75, -0.95], [-2.75 + k, 0.5, -0.1], vers), bd: mixM([-1.0, 0.75, -0.95], [-0.75, 0.2, -1.4], rit) };
      const parle = dit(d, T, 10, 4, 14);
      return [rosaRoule(d, T, bras, rit > 0.5 ? F("joie", "haut", parle ? "o" : "rire") : F(s === "allez" ? "normal" : "joie", s === "allez" ? "colere" : "haut", parle ? "o" : "rire", [0, 0]), { ouv: parle, ecart: 0.8 }), ...fete(T, s === "allez" ? e.allez + 0.1 : e.patte + 0.35, s === "chat" ? [1.2, 3, -8] : [0, 1.5, 0], 1.1)];
    }
    case "arrete": {
      const c = chaise(d, T)!, k = k01(T, e.tirFin + 0.2, e.arret), ap = k01(T, e.arret + 0.75, e.arret + 1.15), ch = sursaut(T, e.arret, 12, 0.14);
      let a = rosaRoule(d, T, { torse: 0.02 - 0.05 * ch, roulis: -0.12 * k * (1 - ap), tete: [0.35 * k * (1 - ap), mel(-0.1, -0.35, k * (1 - ap)), -0.15 * k * (1 - ap)], bg: mixM(mixM([-0.8, 0.7, -0.9], [-3.0, -0.12, -0.05], k), [-0.62, -0.05, -0.95], ap), bd: mixM(mixM([-0.8, 0.7, -0.9], [0.15, 0.55, -0.5], k), [-0.62, -0.05, -0.95], ap) }, ap > 0.4 ? F("joie", "haut", "rire") : F("grand", "colere", k > 0.6 ? "force" : "pince", [0.3, -0.3]), { ecart: 1 });
      void c;
      if (T >= e.arret) a = { ...a, plus: ((v) => (L: ListeO, sq: SqP, TT: number) => { v?.(L, sq, TT); ballonA(L, { p: tenu(sq, ap), rot: [0.2 + 0.4 * ap, 0.1, 0.3], etoile: true }); })(a.plus) };
      return [a, ...fete(T, e.arret + 0.02, [1.6, 2.4, -7.4], 1.6)];
    }
    case "question": {
      const c = chaise(d, T)!, v = k01(T, e.tourne, e.tourne + 0.5), v2 = k01(T, e.tourne + 0.75, e.tourne + 1.2), p: V3 = [BANC.x - 0.02, 0, -0.12], ry = PI, bal = 0.02 * Math.sin(T * 2.2), jj = 0.16 * Math.sin(T * 3.2);
      const qa: Pose = { ...assisSur(T, BANC.h, EA, 0), torse: 0.04, tete: [mel(-0.35 + bal, -1.28, v), mel(0.05, 0.0, v), mel(0.03, -0.08, v)], bg: [0.35, 0.3, -0.35], bd: mixM([-0.7, 0.1, -0.8], [-0.35, 0.45, -0.5], v) };
      qa.jg = [qa.jg[0], 0.06, (qa.jg[2] ?? 1.4) + 0.12 + jj * 0.4];
      const rt: [number, number, number] = [mel(0.35 + bal, 1.32, v2), mel(0.02, 0.0, v2), mel(0, 0.08, v2)];
      void c; void DEMI;
      return [adam(T, p, ry - 0.85 * v, qa, v > 0.5 ? F("joie", "haut", "sourire", [0.2, 0], ["joues"]) : F("normal", "doux", "sourire"), { posture: "assis", etat: { saisit: ["banc de briques"], glisse: true, enLair: true } }),
        rosaRoule(d, T, { torse: 0.02, tete: rt, bg: [-0.75, 0.15, -0.75], bd: [-0.75, 0.15, -0.75] }, v2 > 0.5 ? F("joie", "haut", "rire") : F("normal", "doux", "sourire")), ...jeu(T, e.c.question)];
    }
    default: return [adam(T, TIR, PI, debout(T), F("normal", "doux", "ferme"))];
  }
}
/** centre du ballon tenu par le gant gauche, puis ramené contre elle */
const tenu = (sq: SqP, k: number): V3 => { const a = pt(sq.coudeG, [0, -0.98, -0.2]), b = pt(sq.torse, [0, 0.34, 0.86]); return [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)]; };
function couverture(L: ListeO, sq: SqP): void {
  for (const [j, g] of [[sq.jambeG, sq.genouG], [sq.jambeD, sq.genouD]] as Array<[M4, M4]>) { bx(L, [0, -0.2, 0.05], [0.56, 0.56, 0.52], "#E4506A", "laine", undefined, j, undefined, N); bx(L, [0, -0.12, 0.03], [0.55, 0.36, 0.5], "#E4506A", "laine", undefined, g, undefined, N); for (let i = 0; i < 3; i++) bx(L, [0, -0.02 - i * 0.18, 0.06], [0.57, 0.05, 0.53], "#FFF2D8", "laine", undefined, j, undefined, N); }
  sp(L, [0, 0.03, 0.42], [0.7, 0.3, 0.5], "#E4506A", "laine", undefined, sq.bassin);
}
/** Où le ballon rencontre le gant (arrêt final), et bout des gants de la jeune gardienne. */
const cib = new WeakMap<object, V3>();
export function cibleArret(d: Donnees): V3 { let q = cib.get(d); if (!q) { const T = E(d).arret + 1e-3, a = acteurs(d, T).find((x) => x.id === "rosa")!; cib.set(d, (q = tenu(a.sq as SqP, 0))); } return q; }
export const boutJeune = (d: Donnees, T: number): V3 => { const s = jeune(d, T).sq, a = pt(s.coudeG, [0, -1.0, -0.12]), b = pt(s.coudeD, [0, -1.0, -0.12]); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; };
/** Assise dans l'herbe, le dos contre le poteau, les jambes allongées. */
function assiseHerbe(T: number): Pose { return { ...assisSur(T, 0.02, ER, 2), torse: -0.08 + 0.016 * Math.sin(T * 1.7), jg: [-1.52, 0.1, 0.12], jd: [-1.72, 0.12, 0.5], pg: 0, pd: 0 }; }
export function rosaCouchee(d: Donnees, T: number): ActeurM {
  const e = E(d), s = seg(d, T), o = s === "oeil" ? k01(T, e.oeilR - 0.1, e.oeilR + 0.12) : s === "gaucher" ? 1 : 0, sou = s === "gaucher" ? 1 : s === "oeil" ? k01(T, e.oeilR + 0.3, e.oeilR + 0.6) : 0, lev = s === "gaucher" ? k01(T, e.c.gaucher - 0.25, e.c.gaucher + 0.3) : 0, parle = s === "gaucher" ? dit(d, T, 8, 11, 15) : 0;
  const pose = COUCHEE(T, { torse: 0.03 + 0.3 * lev + 0.014 * Math.sin(T * 1.6), tete: [mel(0.12, -0.42, Math.max(lev, 0.4 * o)), mel(0.22, 0.46, lev) + 0.05 * o, 0.05], bd: mixM([-0.25, 0.55, -0.5], [-0.35, 0.72, -0.35], lev), bg: mixM([-0.12, 0.42, -0.25], [-0.15, 0.6, -0.4], lev) });
  const f = s === "gaucher" ? F("joie", "doux", parle ? "o" : "sourire") : o > 0.5 ? F("normal", "haut", sou > 0.5 ? "sourire" : "doux", [-0.2, 0]) : F("ferme", "doux", "doux");
  return rosa(ROSA_L, RY_L, pose, f, { rx: -PI / 2, posture: "couche", ouv: parle, ecart: 0.35, etat: { enLair: true, touche: ["adam"], saisit: ["poteau"] }, plus: s === "oeil" && o > 0.5 ? (L, sq) => clin(L, sq) : undefined });
}
/** Un seul œil ouvert : la paupière gauche de l'image reste baissée. */
function clin(L: ListeO, sq: SqP): void { bx(L, [0.155, 0.435, 0.408], [0.22, 0.23, 0.012], C.peauR, "peau", undefined, sq.tete, undefined, N); for (let i = 0; i < 5; i++) { const a = (i - 2) / 2; bx(L, [0.155 + a * 0.085, 0.415 + 0.028 * a * a, 0.418], [0.05, 0.026, 0.012], "#2A1A14", "mat", [0, 0, 0.55 * a], sq.tete, undefined, N); } }
/** Rosa à vingt ans : figée dans la photo, puis le plongeon reprend en couleur. */
function jeune(d: Donnees, T: number): ActeurM {
  const e = E(d), nb = T < e.couleur, x = nb ? 0.34 + 0.012 * Math.sin(T * 2) : mel(0.34, 0.92, 1 - (1 - borne((T - e.couleur) / 0.68)) ** 1.6), cote = 1, a = lisse(borne(x * 1.5));
  const y = 0.1 + 4 * 1.15 * x * (1 - x) + 0.3 * x, p: V3 = [mel(-1.5, -0.55, x), y, -0.35], vole: Pose = { y: 0, torse: 0.05, tete: [0.15, -0.45, 0], bg: [-2.85, 0.1, -0.05], bd: [-2.85, 0.1, -0.05], jg: [0.12, 0.08, 0.35], jd: [0.35, 0.1, 0.9], pg: 1.1, pd: 1.1 }, pret: Pose = { ...debout(T), y: -0.2, torse: 0.3, bg: [-1.3, 0.7, -0.6], bd: [-1.3, 0.7, -0.6], jg: [-0.7, 0.2, 1.0], jd: [0.2, 0.25, 0.4] };
  // couchée sur le côté, le visage reste tourné vers nous : le corps bascule autour de l'axe de profondeur
  const base = acteur("rosa", [0, 0, 0], 0.12, 0.98, mixP(pret, vole, a), nb ? S_JEUNE_NB : S_JEUNE, nb ? F("grand", "colere", "force", [0.4, -0.2]) : F(x > 0.8 ? "joie" : "grand", "haut", x > 0.8 ? "rire" : "force", [0.4, -0.2], ["joues"]), { posture: "couche", etat: { enLair: true, saisit: ["poteau"] }, plus: (L, sq) => { habitR(L, sq, nb); if (nb) gantsNB(L, sq); else gants(L, sq, 0.9); } });
  const W = tr(tr(null, [p[0], p[1] + 0.95, p[2]], [0, 0, -cote * (0.25 + 1.12 * a)]), [0, -0.95, 0]);
  return { ...bascule(base, W), p };
}
function gantsNB(L: ListeO, sq: SqP): void { const G0: ListeO = { b: [], c: [], s: [], p: [] }; gants(G0, sq, 0.9); for (const q of G0.b) L.b.push({ ...q, c: gris(q.c.startsWith("#") ? q.c : "#CCCCCC") }); }
/** Fin de partie : au loin, le quartier joue encore devant le but. */
function jeu(T: number, t0: number): ActeurM[] {
  return ([[4, -2.3, -5.4, 1.6], [7, 1.9, -5.0, -1.5], [3, 0.2, -6.9, 0.4], [6, -3.9, -6.2, 0.9], [1, 3.8, -6.6, -0.8]] as const).map(([i, x, z, ry], n) => {
    const v = VOISINS[i], b = bond(T, t0 + 0.4 + 0.9 * n * 0.6, 0.35), c = 0.5 + 0.5 * Math.sin(T * 9 + n * 2), p: V3 = [x, 0, z];
    return voisin(i, [x, b.y, z], ry * 0.5, plante(p, ry * 0.5, v.ech, { ...debout(T, n), y: -b.plie, bg: n % 2 ? G.clap(c) : G.victoire(0.2 * Math.sin(T * 6 + n)), bd: n % 2 ? G.clap(c) : [-0.4, 0.3, -0.5], tete: [0.3 * Math.sin(T * 1.4 + n), 0, 0] }), F("joie", "haut", "rire"), { etat: { enLair: b.enLair } });
  });
}
void squelette; void brasVers;
