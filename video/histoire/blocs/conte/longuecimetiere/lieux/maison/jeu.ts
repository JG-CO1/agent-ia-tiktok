/** Lieu « maison » : qui est là, où, et ce qu'il fait, à chaque instant. PUR. Un objet tenu est dessiné dans `plus`, à partir des vraies mains. */
import { bx, sp, tube, type ListeO } from "../../../atelier/dessin";
import { bavarde, dit, type Donnees } from "../../../atelier/temps";
import { G, PI, borne, debout, fen, k01, lisse, mel, mixM, pt, tr, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { assisSur, flechit, mixP, plante, regarde, respire, saisir, squelette, suit, trajet, type P2, type Trajet } from "../../../physique/mouvement";
import { ECH, ECH_AGE, F, FACE, acteur, entreMains, gateau, habitant, moufle, moufleMain, parTerre, paume, perso, petiteCuillere, type ActeurM, type Face, type Nom, type Style } from "../../commun";
import { H as HOR, K, age, deb, finDe, notesFin, notesMaman, type Seg } from "./coupe";
import { APPUI, A_GAT, A_TROIS, CHEVET, CH_BER, CH_ENF, CH_MAMAN, E_GAT, FAUTEUIL, H_CHEV, H_LIT, H_TAB, LIT, RY_BER, RY_FAUT, VASE, ZF } from "./decor";
import { couteau, dome, fiche, lettre, listeCourses, livre, louche, paquet, pot, tablierMaman, terreSous, texFraises, tricot, vase, type Sq } from "./objets";

type O = { ry?: number; bg?: Mb; bd?: Mb; tete?: [number, number, number?]; regard?: V3; torse?: number; fort?: number; ouv?: 0 | 1 | 2; g?: V3; d?: V3; kg?: number; kd?: number; plus?: ActeurM["plus"]; plie?: number; touche?: string[]; ech?: number; style?: Partial<Style>; id?: string; saisit?: string[] };
const vers = (a: V3, b: V3): number => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** Un point du repère du corps (x à sa gauche, z devant), en monde. */
const dev = (p: V3, ry: number, e: number, q: V3): V3 => pt(tr(null, p, [0, ry, 0], e), q);
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
/** Point devant la bouche. */
const bouche = (p: V3, ry: number, ech: number, q: Pose, dx = 0, dz = 0.56): V3 => pt(squelette(p, ry, q, ech).tete, [dx, 0.12, dz]);
const haut = (p: V3, ry: number, ech: number, q0: Pose, T: number, gr: number, o: O): Pose => { let q: Pose = { ...q0 }; if (o.torse !== undefined) q.torse = o.torse; if (o.bg) q.bg = o.bg; if (o.bd) q.bd = o.bd; const b = q.tete ?? [0, 0, 0]; q.tete = o.tete ?? (o.regard ? regarde(p, ry, ech, o.regard) : [0.05 * Math.sin(T * 0.6 + gr), b[1] + 0.02, 0]); q = respire(q, T, gr, o.fort ?? 0.06); if (o.g) q = saisir(p, ry, ech, q, { g: o.g }, o.kg ?? 1); if (o.d) q = saisir(p, ry, ech, q, { d: o.d }, o.kd ?? 1); return q; };
/** Debout, pieds plantés ; `g` / `d` : points du monde que touchent les mains. */
function tenue(T: number, p: V3, ry: number, ech: number, gr: number, o: O): Pose { const q = plante(p, ry, ech, haut(p, ry, ech, { ...debout(T, gr), torse: 0.02 }, T, gr, o)); return o.plie ? flechit(p, ry, ech, q, o.plie) : q; }
const extra = (o: O): Partial<ActeurM> => ({ ouv: o.ouv, plus: o.plus, etat: { touche: o.touche, saisit: o.saisit } });
/** Un personnage nommé, debout. */
const pers = (T: number, nom: Nom, p: V3, face: Face, o: O = {}): ActeurM => { const e = o.ech ?? ECH[nom], ry = o.ry ?? 0; return perso(nom, p, ry, tenue(T, p, ry, e, p[0] * 3 + p[2] * 5, o), face, { ...extra(o), ech: e, style: o.style, id: o.id }); };
/** Assis sur un siège de hauteur `h`. */
const assisP = (T: number, nom: Nom, p: V3, h: number, face: Face, o: O = {}): ActeurM => { const e = o.ech ?? ECH[nom], ry = o.ry ?? 0, q0 = assisSur(T, h, e, p[0] * 3); return perso(nom, p, ry, haut(p, ry, e, q0, T, p[0], o), face, { ...extra(o), ech: e, style: o.style, id: o.id, posture: "assis" }); };
/** Quelqu'un en marche, puis arrêté : la pose vient des pieds posés. */
const enMarche = (T: number, nom: Nom, j: Trajet, face: Face, o: O & { amp?: number; haut?: Partial<Pose>; sol?: (x: number, z: number) => number; y?: number } = {}): ActeurM => { const e = o.ech ?? ECH[nom], m = suit(j, T, e, o.sol ?? (() => 0), { amp: o.amp, haut: o.haut }); let q: Pose = { ...m.pose }; if (o.torse !== undefined) q.torse = (q.torse ?? 0) + o.torse; if (o.tete || o.regard) q.tete = o.tete ?? regarde(m.p, m.ry, e, o.regard!); if (o.bg) q.bg = o.bg; if (o.bd) q.bd = o.bd; if (o.g) q = saisir(m.p, m.ry, e, q, { g: o.g }, o.kg ?? 1); if (o.d) q = saisir(m.p, m.ry, e, q, { d: o.d }, o.kd ?? 1); return perso(nom, [m.p[0], m.p[1] + (o.y ?? 0), m.p[2]], m.ry, q, face, { ...extra(o), ech: e, style: o.style, id: o.id }); };
const parle = (d: Donnees, T: number, s: number, a: number, b: number): 0 | 1 | 2 => dit(d, T, s, a, b);
/** Tient un objet dans une main : repère droit (non penché), au creux de la paume. */
const dansMain = (sq: Sq, c: "g" | "d", r: V3 = [0, 0, 0], d: V3 = [0, 0, 0], e = 1) => { const p = pt(paume(sq, c), [0, 0, 0]); return tr(null, [p[0] + d[0], p[1] + d[1], p[2] + d[2]], r, e); };

// ------------------------------------------------------------------ Dehors, puis la cuisine jaune : tout en trop
const P_CUIS: V3 = [0.2, 0, -1.28], RY_CUIS = 0.42;
export const TOUR: V3 = [1.42, H_TAB, -0.28], CREPES = 17, SALADIER: V3 = [0.36, H_TAB, -0.46];
/** La hauteur du siège de l'enfant (des livres empilés), selon son âge. */
export const siege = (ans: number): number => (ans <= 5 ? 0.84 : ans <= 7 ? 0.75 : ans <= 8 ? 0.7 : 0.64);
const enfantTable = (T: number, ans: number, face: Face, o: O = {}): ActeurM => assisP(T, "petit", [CH_ENF[0] - 0.05, 0, CH_ENF[2]], siege(ans), face, { ry: -PI / 2, ech: ECH_AGE(ans), ...o });
/** Où retombe la crêpe lancée, et quand. */
export const crepe = (d: Donnees, T: number): { p: V3; r: number; tombee: boolean } => { const t1 = K(d).trop + 0.12, t0 = t1 - 0.95, u = borne((T - t0) / 0.95), a: V3 = [0.62, 2.35, -0.5], b: V3 = [TOUR[0] + 0.12, H_TAB + 0.1 + CREPES * 0.062, TOUR[2]]; return { p: [mel(a[0], b[0], u), mel(a[1], b[1], u) + 1.25 * 4 * u * (1 - u), mel(a[2], b[2], u)], r: 2 * PI * lisse(u), tombee: T >= t1 }; };
function dehors(d: Donnees, T: number, s: Seg): ActeurM[] {
  const a = deb(d, s); if (s === "MER-1") {
    const j = trajet([[0.5, 27.6], [0.35, 34], [0.9, 39.5], [3.2, 42.6]], a - 1.3, 2.55), j2 = trajet([[1.5, 25.8], [1.35, 33.0], [2.0, 38.4], [4.2, 41.4]], a - 1.45, 2.55), u = T * 4.4;
    return [enMarche(T, "maman", j, F("ferme", "haut", "rire"), { amp: 1.2, tete: [0.24 * Math.sin(u / 2), -0.16, 0.12 * Math.sin(u / 2)], bg: [-0.5 + 0.2 * Math.sin(u), 1.15 + 0.18 * Math.sin(u / 2), -0.3], bd: [-0.5 - 0.2 * Math.sin(u), 1.15 - 0.18 * Math.sin(u / 2), -0.3] }), enMarche(T, "petit", j2, F("grand", "haut", "sourire", [0.5, -0.3]), { ech: ECH_AGE(5), amp: 1.3, tete: [-0.5, -0.3, 0] })];
  }
  const j = trajet([[7.4, 41.2], [11.5, 41.9], [15.4, 42.2]], a - 0.9, 2.3), j2 = trajet([[5.8, 41.6], [10.2, 42.6], [14.0, 42.8]], a - 0.9, 2.3), ph = Math.sin(T * 5);
  return [enMarche(T, "maman", j, FACE.rit, { amp: 0.8, d: undefined, bd: [-0.25, 0.32, -0.35], bg: [-2.5 + 0.25 * ph, 0.35, -0.4], tete: [-0.5, -0.05, 0.05] }), enMarche(T, "petit", j2, FACE.rit, { ech: ECH_AGE(5), amp: 1.2, tete: [0.35, -0.28, 0] })];
}
function cuisine(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), a = deb(d, s), p: V3 = s === "MER-5" ? [P_CUIS[0] - 0.12, 0, P_CUIS[2]] : P_CUIS, e = ECH.maman; let m: ActeurM, c: ActeurM;
  if (s === "MER-3") { // la farine : elle frappe la pâte, éclate de rire, la tête en arrière
    const r = k01(T, k.riait - 0.05, k.riait + 0.3), h = 0.05 * Math.sin(T * 17) * r, f = fen(T, a - 0.5, a - 0.25, a + 0.02, a + 0.16), y = 1.5 + 0.55 * f + 0.05 * Math.sin(T * 9), g = m3([0.62, y, -0.62], [0.9, 2.2, -0.75], r * 0.8), dd = m3([0.0, y, -0.42], [-0.62, 1.55, -0.72], r * 0.8);
    m = pers(T, "maman", p, r > 0.4 ? FACE.rit : F("normal", "haut", "sourire"), { ry: RY_CUIS, torse: mel(0.2, -0.1, r) + h, tete: [-0.05, mel(0.3, -0.34, r) + h, 0.08 * r], ouv: r > 0.4 ? (Math.sin(T * 15) > -0.2 ? 2 : 1) : 0, g, d: dd });
    c = enfantTable(T, 5, FACE.rit, { ouv: Math.sin(T * 16 + 1) > 0 ? 2 : 1, tete: [0.3, -0.24 + 0.05 * Math.sin(T * 16), 0], torse: 0.02 + 0.03 * Math.sin(T * 16), bg: [-1.5 + 0.35 * Math.abs(Math.sin(T * 9)), 0.1, -0.6], bd: [-1.5 + 0.35 * Math.abs(Math.sin(T * 9)), 0.1, -0.6], saisit: ["table"] });
  } else if (s === "MER-4") { // elle chante dans une grande cuillère en bois ; lui aussi, dans une petite
    const b = Math.sin((T - a) * 5.6), q0 = tenue(T, p, RY_CUIS, e, 1, { torse: -0.02, tete: [0.12 * b, -0.2, 0.14 * b] }), mic = bouche(p, RY_CUIS, e, q0, -0.1, 0.72);
    m = pers(T, "maman", p, F("ferme", "haut", "rire"), { ry: RY_CUIS, torse: -0.02, tete: [0.12 * b, -0.2, 0.14 * b], ouv: bavarde(T, a - 1, a + 9) ? 2 : 1, d: [mic[0], mic[1] - 0.34, mic[2]], bg: [-1.55 + 0.25 * b, 0.85, -0.4], plus: (L, sq) => louche(L, dansMain(sq, "d", [0.25, RY_CUIS, 0], [0, 0.02, 0])) });
    const e5 = ECH_AGE(5), pe: V3 = [CH_ENF[0] - 0.05, 0, CH_ENF[2]], qe = haut(pe, -PI / 2, e5, assisSur(T, siege(5), e5, 2), T, 2, { tete: [0.3 - 0.12 * b, -0.18, -0.14 * b] }), me = bouche(pe, -PI / 2, e5, qe, -0.1, 0.72);
    c = enfantTable(T, 5, F("ferme", "haut", "rire"), { tete: [0.3 - 0.12 * b, -0.18, -0.14 * b], ouv: bavarde(T, a - 1, a + 9, 2) ? 2 : 1, d: [me[0], me[1] - 0.24, me[2]], bg: [-1.6 - 0.25 * b, 0.7, -0.4], saisit: ["table"], plus: (L, sq) => louche(L, dansMain(sq, "d", [0, 0, 0.25], [0, 0.02, 0], 0.62)) });
  } else { // tout en trop : la crêpe de trop vole et se pose sur la tour qui penche
    const q = crepe(d, T), l = fen(T, k.trop - 1.05, k.trop - 0.86, k.trop - 0.7, k.trop - 0.2), jo = k01(T, k.trop + 0.1, k.trop + 0.4), po: V3 = [0.42, mel(1.75, 2.15, l), -0.72];
    m = pers(T, "maman", p, jo > 0.5 ? FACE.rit : F("grand", "haut", "sourire", [0.2, -0.4]), { ry: RY_CUIS, regard: q.p, torse: 0.04, ouv: jo > 0.5 ? (Math.sin(T * 14) > 0 ? 2 : 1) : 0, d: jo > 0.02 ? m3([0.1, 1.8, -0.7], [-0.35, 2.5, -0.95], jo) : [0.02, po[1] - 0.12, -0.62], g: jo > 0.02 ? m3(po, [0.95, 2.6, -1.0], jo) : po, plus: (L, sq) => { const M = dansMain(sq, "g", [0, RY_CUIS, 0], [0, 0.02, 0]); bx(L, [0, 0, 0.12], [0.08, 0.06, 0.5], "#3A3634", "metal", undefined, M, undefined, false); for (let i = 0; i < 8; i++) { const w = i / 8 * 2 * PI; bx(L, [0.3 * Math.cos(w), 0.02, 0.62 + 0.3 * Math.sin(w)], [0.26, 0.1, 0.05], "#3A3634", "metal", [0, PI / 2 - w, 0], M, undefined, false); } bx(L, [0, -0.02, 0.62], [0.52, 0.03, 0.52], "#2A2624", "metal", undefined, M, undefined, false); } });
    c = enfantTable(T, 5, F("grand", "haut", "o", [0, -0.5]), { regard: q.tombee ? [TOUR[0], 2.6, TOUR[2]] : q.p, ouv: 1, bg: [-2.0 + 0.1 * Math.sin(T * 6), 0.35, -0.9], bd: [-2.0 - 0.1 * Math.sin(T * 6), 0.35, -0.9], saisit: ["table"] });
  }
  return [m, c];
}

// ------------------------------------------------------------------ Les moufles : deux paires, pareilles
const P_TRI: V3 = [FAUTEUIL[0] + 0.06 * Math.sin(RY_FAUT), 0, FAUTEUIL[2] + 0.06 * Math.cos(RY_FAUT)], P_ECH: V3 = [-9.75, 0, -0.75], H_FAUT = 0.5;
const paire = (L: ListeO, sq: Sq, c: "g" | "d", ry: number): void => { const M = dansMain(sq, c, [1.25, ry, 0], [0, -0.1, 0]); moufle(L, tr(M, [-0.2, 0, 0.12]), 0.86, undefined, -1); moufle(L, tr(M, [0.2, 0, 0.12]), 0.86, undefined, 1); };
function tricote(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), e = ECH.maman, e5 = ECH_AGE(5), a = deb(d, s), V = (x: number, y: number, z: number) => dev(P_TRI, RY_FAUT, e, [x, y, z]), fil = Math.sin(T * 11);
  if (s === "MOU-1") {
    const ry = vers(P_ECH, P_TRI), ec = (c: number): V3 => dev(P_ECH, ry, e5, [c * 0.34, 1.82 + 0.03 * Math.sin(T * 5 + c), 0.72]);
    return [assisP(T, "maman", P_TRI, H_FAUT, F("bas", "doux", "sourire", [0, 0.4]), { ry: RY_FAUT, torse: 0.1, tete: [0.04 * Math.sin(T * 2.2), 0.32, 0.03 * Math.sin(T * 1.7)], g: V(0.17, 1.42 + 0.03 * fil, 0.62), d: V(-0.17, 1.42 - 0.03 * fil, 0.62), saisit: ["canape", "accoudoir"], plus: (L, sq) => { const M = entreMains(sq); tricot(L, M, fil); tube(L, pt(M, [0.1, 0, 0.06]), ec(-1), 0.022, "#C8302E", "laine"); } }),
      pers(T, "petit", P_ECH, F("normal", "haut", "sourire", [0, 0.1]), { ry, ech: e5, g: ec(1), d: ec(-1), regard: V(0, 1.5, 0.6), plus: (L, sq) => { const g = pt(paume(sq, "g"), [0, 0, 0]), dd = pt(paume(sq, "d"), [0, 0, 0]); for (let i = 0; i < 7; i++) { const w = (i - 3) * 0.035; tube(L, [g[0] + w, g[1] + 0.07, g[2]], [dd[0] + w, dd[1] + 0.07, dd[2]], 0.035, i % 2 ? "#C8302E" : "#B02824", "laine"); tube(L, [g[0] + w, g[1] - 0.12, g[2]], [dd[0] + w, dd[1] - 0.12, dd[2]], 0.035, "#B02824", "laine"); } } })];
  }
  if (s === "MOU-2") {
    const u = k01(T, k.deuxP - 0.65, k.deuxP - 0.2), v = k01(T, k.deuxP - 0.05, k.deuxP + 0.35), w = fen(T, k.pareilles - 0.1, k.pareilles + 0.15, k.pareilles + 0.45, k.pareilles + 0.8), pb: V3 = [-9.35, 0, -0.35], ry = vers(pb, P_TRI);
    return [assisP(T, "maman", P_TRI, H_FAUT, v > 0.5 ? FACE.sourit : FACE.doux, { ry: RY_FAUT, tete: [mel(0.35, -0.3, v) * (1 - w), 0.05, 0.12 * w], g: m3(V(0.3, 1.02, 0.55), V(0.48, 1.78, 0.62), u), d: m3(V(-0.3, 1.02, 0.55), V(-0.48, 1.78, 0.62), v), saisit: ["canape", "accoudoir"], plus: (L, sq) => { paire(L, sq, "g", RY_FAUT); paire(L, sq, "d", RY_FAUT); } }),
      pers(T, "petit", pb, F("grand", "haut", w > 0.4 ? "o" : "ferme"), { ry, ech: e5, tete: [mel(-0.2, 0.24, v) * (1 - w), -0.02, 0], bg: [-0.2 - 0.7 * w, 0.2, -0.5], bd: [-0.2 - 0.7 * w, 0.2, -0.5] })];
  }
  // l'enfant porte les quatre : il compte ses mains
  const pb: V3 = [-9.5, 0, 0.25], cas = s === "MOU-4", ouP = parle(d, T, 2, 50, 56), ouM = parle(d, T, 2, 61, 64), mo = k01(T, k.mains - 0.2, k.mains + 0.1), fin = cas ? 1 : 0, ry = cas ? mel(0.3, vers(pb, P_TRI) - 0.25, k01(T, a - 0.2, a + 0.5)) : -0.05, h = (c: number): V3 => dev(pb, ry, e5, [c * mel(0.62, 0.5, mo), mel(1.45, 2.02, Math.max(mo, k01(T, a + 0.05, a + 0.4) * 0.7)) * (1 - 0.3 * fin) + 0.05 * Math.sin(T * 7 + c), 0.66]);
  const loin = cas ? k01(T, k.casou + 0.75, k.casou + 1.35) : 0, versF: V3 = [-6.9, 2.4, -5.2];
  return [assisP(T, "maman", P_TRI, H_FAUT, loin > 0.5 ? F("bas", "triste", "doux", [0.4, 0]) : ouM ? F("normal", "doux", "sourire") : FACE.sourit, { ry: RY_FAUT, torse: 0.14 - 0.08 * loin, regard: loin > 0.02 ? m3([pb[0], 1.5, pb[2]], versF, loin) : [pb[0], 1.45, pb[2]], ouv: ouM, g: V(0.24, 1.05, 0.56), d: cas ? m3(V(-0.3, 1.05, 0.56), V(-0.62, 1.5, 0.72), fen(T, k.repond - 0.2, k.repond + 0.1, k.casou + 0.4, k.casou + 0.9)) : V(-0.24, 1.05, 0.56), saisit: ["canape", "accoudoir"] }),
    pers(T, "petit", pb, cas ? (k01(T, k.casou, k.casou + 0.3) > 0.5 ? F("normal", "inquiet", "pince") : F("grand", "haut", "ferme")) : F("grand", "haut", "ferme", [0, mo > 0.5 ? 0 : 0.3]), { ry, ech: e5, ouv: ouP, tete: cas ? [0.1, -0.12, 0.1] : [mel(0.34 * Math.sin((T - a) * 3.4), 0.45, mo), mel(0.06, -0.12, mo), 0], g: h(1), d: h(-1), plus: (L, sq) => { deuxMoufles(L, sq, "g"); deuxMoufles(L, sq, "d"); } })];
}

/** Deux moufles sur la même main : la deuxième enfilée au bout de la première. */
function deuxMoufles(L: ListeO, sq: Sq, c: "g" | "d"): void { moufleMain(L, sq, c); moufle(L, tr(c === "g" ? sq.coudeG : sq.coudeD, [0, -0.84, -0.06], [PI / 2 - 0.18, 0, 0]), 0.98, undefined, c === "g" ? 1 : -1); }

// ------------------------------------------------------------------ L'anniversaire
export const G_BOUGIES: V3 = [1.86, H_TAB, -0.26];
const P_SERT: V3 = [2.32, 0, -1.28], RY_SERT = -0.36, P_COUPE: V3 = [-0.42, 0, 1.5], RY_COUPE = 1.92;
/** Le gâteau porté puis posé : maman au chapitre 2, son fils au chapitre 6, exactement le même geste. */
export const pose = (d: Donnees, s: "ANN" | "GAT"): number => (s === "ANN" ? K(d).gateau - 0.28 : finDe(d, "GAT-1") - 0.42);
function apporte(d: Donnees, T: number, qui: "maman" | "moi", o: O, bougies: number): ActeurM {
  const tp = pose(d, qui === "maman" ? "ANN" : "GAT"), j = trajet([[4.2, -3.15], [3.0, -2.75], [2.42, -2.1], [P_SERT[0], P_SERT[2]]], tp - 2.15, 2.35, { arrivee: tp - 0.32, ryFin: RY_SERT, ry0: -PI / 2 }), e = ECH[qui], m = suit(j, T, e, () => 0, { amp: 0 }), k = k01(T, tp - 0.35, tp), parti = k01(T, tp + 0.12, tp + 0.55), lean = 0.34 * k * (1 - parti);
  let q: Pose = { ...m.pose, torse: 0.02 + lean }; const porte = dev(m.p, m.ry, e, [0, 1.42, 0.92]), c = m3(porte, G_BOUGIES, k), cote = (s: number): V3 => { const w: V3 = [c[0] + s * 0.5 * Math.cos(m.ry), c[1] + 0.05, c[2] - s * 0.5 * Math.sin(m.ry)]; return m3(w, dev(m.p, m.ry, e, [s * 0.5, 1.62, 0.55]), parti); };
  q.tete = o.tete ?? regarde(m.p, m.ry, e, [CH_ENF[0], 1.6, CH_ENF[2]], 0.7); q = saisir(m.p, m.ry, e, q, { g: cote(1), d: cote(-1) }, 1);
  return perso(qui, m.p, m.ry, q, qui === "maman" ? (parti > 0.5 ? FACE.rit : FACE.sourit) : F("normal", "doux", "doux"), { ech: e, ouv: o.ouv, style: o.style, plus: (L, sq, t2) => { o.plus?.(L, sq, t2); const M = entreMains(sq), p = parti > 0 ? G_BOUGIES : pt(M, [0, 0, 0]); gateau(L, tr(null, [p[0], parti > 0 ? p[1] : p[1] - 0.06, p[2]], [0, 0.4, 0], E_GAT), { bougies, T: T < soufflees(d) || qui === "moi" ? T : undefined }); } });
}
export const soufflees = (d: Donnees): number => K(d).citron + 0.36;
function anniversaire(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), an = age(s), e = ECH.maman, ea = ECH_AGE(an), pe: V3 = [CH_ENF[0] - 0.05, 0, CH_ENF[2]], a = deb(d, s), E = (x: number, y: number, z: number) => dev(pe, -PI / 2, ea, [x, y, z]);
  if (s === "ANN-1" || s === "ANN-2") {
    const ts = soufflees(d), gonfle = fen(T, ts - 0.62, ts - 0.25, ts - 0.05, ts + 0.08), souffle = fen(T, ts - 0.08, ts + 0.02, ts + 0.25, ts + 0.4), clap = Math.abs(Math.sin(T * 9)), joie = T > ts + 0.32 ? 1 : 0;
    return [apporte(d, T, "maman", {}, 5), enfantTable(T, 5, souffle > 0.4 ? F("ferme", "haut", "o") : gonfle > 0.4 ? F("grand", "haut", "pince") : F("joie", "haut", "sourire"), { torse: 0.04 - 0.12 * gonfle + 0.3 * souffle, tete: [0.5, 0.02 + 0.1 * souffle, 0], ouv: joie ? 2 : 0, g: E(mel(0.3, 0.12, joie * clap), mel(1.98, 2.1, joie) + 0.1 * clap * (1 - joie), 0.62), d: E(-mel(0.3, 0.12, joie * clap), mel(1.98, 2.1, joie) + 0.1 * (1 - clap) * (1 - joie), 0.62), saisit: ["table"] })];
  }
  if (s === "ANN-3" || s === "ANN-4" || s === "ANN-5") { // le même cadre à cinq, sept et neuf ans
    const coupe = s === "ANN-4" ? Math.sin((T - a) * 8) : 0, c: V3 = [A_GAT[0] - 0.34, A_GAT[1] + 0.42, A_GAT[2] + 0.06], lame: V3 = s === "ANN-4" ? [c[0] - 0.12, c[1] + 0.16 * (0.5 + 0.5 * coupe), c[2]] : s === "ANN-3" ? dev(P_COUPE, RY_COUPE, e, [0.5, 1.7 + 0.06 * Math.sin(T * 6), 0.6]) : dev(P_COUPE, RY_COUPE, e, [0.42, 1.36, 0.62]), rit = s === "ANN-3";
    const m = pers(T, "maman", P_COUPE, rit ? FACE.rit : FACE.sourit, { ry: RY_COUPE, torse: s === "ANN-4" ? 0.26 : rit ? -0.02 : 0.08, tete: s === "ANN-4" ? [0.05, 0.26, 0] : [0.1, rit ? -0.14 + 0.04 * Math.sin(T * 14) : 0.04, 0.05], ouv: rit ? (Math.sin(T * 14) > 0 ? 2 : 1) : 0, g: lame, d: s === "ANN-4" ? [c[0] - 0.1, H_TAB + 0.28, c[2] + 0.34] : dev(P_COUPE, RY_COUPE, e, [-0.34, 1.3, 0.55]), plus: (L, sq) => couteau(L, dansMain(sq, "g", [0.12 + (s === "ANN-4" ? 0.1 : -0.3), RY_COUPE, 0], [0, 0, 0])) });
    const b = Math.abs(Math.sin(T * 8.5)); return [m, enfantTable(T, an, s === "ANN-5" ? F("normal", "doux", "sourire") : FACE.sourit, { saisit: ["table"], tete: s === "ANN-5" ? regarde(pe, -PI / 2, ea, A_TROIS) : [-0.1, 0, 0.04 * Math.sin(T * 5)], g: s === "ANN-3" ? E(0.3 - 0.2 * b, 1.95, 0.6) : E(0.34, 1.72, 0.58), d: s === "ANN-3" ? E(-0.3 + 0.2 * b, 1.95, 0.6) : s === "ANN-4" ? E(-0.3, 1.9 + 0.12 * b, 0.6) : E(-0.34, 1.72, 0.58), plus: s === "ANN-3" ? undefined : (L, sq) => petiteCuillere(L, dansMain(sq, "d", [0, -PI / 2, 0.2], [0, 0.02, 0]), 0.9) })];
  }
  if (s === "ANN-6") { // elle pose la petite cuillère à côté de la troisième part
    const p: V3 = [0.42, 0, -1.26], ry = 0.62, u = k01(T, k.cuillere - 0.75, k.cuillere - 0.02), v = k01(T, k.acote + 0.12, k.acote + 0.6), loin = dev(p, ry, e, [-0.42, 1.4, 0.5]), but: V3 = [CUILL[0], H_TAB + 0.14, CUILL[2] - 0.1], q = T < k.cuillere ? m3(loin, but, u) : m3(but, loin, v), pen = 0.5 * (T < k.cuillere ? u : 1 - v);
    return [pers(T, "maman", p, v > 0.5 ? F("bas", "triste", "doux", [0.2, 0.3]) : F("bas", "doux", "doux", [0.1, 0.4]), { ry, torse: 0.05 + pen, tete: [-0.05, 0.3 - 0.25 * pen, 0], d: q, g: dev(p, ry, e, [0.3, 1.12, 0.42]), saisit: ["table"], plus: (L, sq) => { if (T < k.cuillere) petiteCuillere(L, dansMain(sq, "d", [0, CUILL_RY, 0], [0, -0.06, 0.08])); } }),
      enfantTable(T, 9, F("normal", "haut", "ferme", [0.1, 0.2]), { saisit: ["table"], regard: [A_TROIS[0], 1.35, A_TROIS[2]], g: E(0.3, 1.66, 0.56), d: E(-0.3, 1.66, 0.56) })];
  }
  if (s === "ANN-7") {
    const o = parle(d, T, 2, 102, 104), pt2 = k01(T, a + 0.35, k.qui - 0.35), p: V3 = [0.2, 0, -1.28], gele = k01(T, k.qui + 0.1, k.qui + 0.35);
    return [enfantTable(T, 9, o ? F("grand", "haut", "o") : F("grand", "haut", "ferme"), { ouv: o, saisit: ["table"], torse: 0.1 + 0.1 * pt2, regard: pt2 > 0.4 && T < k.qui ? [A_TROIS[0], 1.3, A_TROIS[2]] : [p[0], 2.3, p[2]], d: m3(E(-0.3, 1.66, 0.56), E(-0.62, 2.0 + 0.04 * Math.sin(T * 8), 0.7), pt2), g: E(0.32, 1.66, 0.56) }),
      pers(T, "maman", p, gele > 0.5 ? F("grand", "inquiet", "pince", [0, 0.1]) : F("bas", "doux", "doux", [0, 0.4]), { ry: 0.62, saisit: ["table"], torse: 0.12 * (1 - gele), regard: gele > 0.4 ? [pe[0], 1.7, pe[2]] : [0.4, 1.2, 0], g: [0.66, 1.33, -0.62], d: [mel(0.12, 0.28, 0.5 + 0.5 * Math.sin(T * 6) * (1 - gele)), 1.31, -0.42], plus: (L, sq) => { const M = dansMain(sq, "d", [0, 0.6, 0], [0, -0.03, 0.05]); bx(L, [0, 0, 0], [0.36, 0.05, 0.28], "#F7DC4A", "tissu", undefined, M, undefined, false); } })];
  }
  if (s === "ANN-8") { // la cloche de verre, « pour la faim de demain »
    const p: V3 = [0.74, 0, -1.26], ry = 0.4, u = k01(T, k.faim - 0.25, k.demain - 0.05), v = k01(T, k.demain + 0.15, k.demain + 0.55), c = m3(dev(p, ry, e, [0.05, 1.24, 0.82]), [A_TROIS[0], H_TAB, A_TROIS[2]], u), y = c[1] + 0.34, w = (q: number): V3 => m3([c[0] + q * 0.36 * Math.cos(ry), y, c[2] - q * 0.36 * Math.sin(ry)], dev(p, ry, e, [q * 0.3, 1.2, 0.5]), v), oM = bavarde(T, k.faim - 0.75, k.demain + 0.3) && dit(d, T, 2, 109, 114);
    return [pers(T, "maman", p, v > 0.5 ? F("bas", "triste", "doux", [0, 0.2]) : F("joie", "haut", "sourire"), { ry, ouv: oM as 0 | 1 | 2, saisit: ["table"], torse: 0.03 + 0.12 * u * (1 - v), tete: v > 0.3 ? [-0.3 * v, 0.1, 0] : regarde(p, ry, e, [pe[0], 1.7, pe[2]], 0.8), g: w(1), d: w(-1), plus: (L) => { dome(L, tr(null, c, undefined, 0.82)); } }),
      enfantTable(T, 9, k01(T, k.demain, k.demain + 0.3) > 0.5 ? F("normal", "inquiet", "pince") : F("normal", "haut", "ferme"), { saisit: ["table"], regard: [p[0], 2.1, p[2]], g: E(0.3, 1.66, 0.56), d: E(-0.3, 1.66, 0.56) })];
  }
  // le lendemain : il soulève la cloche de verre, l'assiette est propre
  const p: V3 = [0.6, 0, -1.2], ry = 0.55, u = k01(T, a + 0.1, k.part - 0.1), bas = k01(T, k.plusla + 0.15, k.plusla + 0.6), c: V3 = [mel(A_TROIS[0], -0.04, u), H_TAB + 0.02 + 0.14 * Math.sin(PI * u), mel(A_TROIS[2], -0.4, u)], w = (q: number): V3 => m3([c[0] - 0.06 + q * 0.34 * Math.cos(ry), c[1] + 0.32, c[2] - 0.12 - q * 0.34 * Math.sin(ry)], dev(p, ry, ea, [q * 0.42, 1.62, 0.5]), bas);
  return [pers(T, "petit", p, bas > 0.5 ? F("grand", "inquiet", "ferme", [-0.3, 0.5]) : u > 0.6 ? F("grand", "haut", "o") : F("grand", "haut", "ferme", [0, 0.3]), { ry, ech: ea, saisit: ["table"], ouv: u > 0.6 && bas < 0.4 ? 1 : 0, torse: 0.12, tete: [mel(0.12, -0.62, bas), mel(0.3, 0.34, bas), 0], g: w(1), d: w(-1), plus: (L) => dome(L, tr(null, c, [0, 0, 0], 0.82)) })];
}
/** La petite cuillère à côté de la troisième part. */
export const CUILL: V3 = [A_TROIS[0] - 0.56, H_TAB + 0.01, A_TROIS[2] + 0.05], CUILL_RY = 0.25;

// ------------------------------------------------------------------ La berceuse
const P_LIT: V3 = [LIT[0] - 0.05, 0, LIT[2] - 1.42], E8 = ECH_AGE(8), LAMPE: V3 = [CHEVET[0] - 0.02, H_CHEV, CHEVET[2] + 0.12];
/** Instant où elle éteint la lampe. */
export const eteint = (d: Donnees): number => K(d).toi + 0.42;
function berceuse(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), a = deb(d, s), N = notesMaman(d), e = ECH.maman, M = (x: number, y: number, z: number) => dev(CH_BER, RY_BER, e, [x, y, z]), arret = k.arretait - 0.12, note = N.filter((t) => T >= t).length, fige = s === "BER-3" ? 1 - k01(T, k.endroit + 0.1, k.endroit + 0.55) : 0;
  const oP = parle(d, T, 2, 148, 152), oM = parle(d, T, 2, 153, 153) || parle(d, T, 2, 154, 161), te = eteint(d), bras = k01(T, te - 0.6, te - 0.04), b = Math.sin(T * 2.4), monte = s === "BER-2" ? note / 4 : s === "BER-3" ? 1 : 0, y = mel(1.35, 2.15, lisse(monte)) - 0.8 * (s === "BER-3" ? 1 - fige : 0);
  const chant = s === "BER-1" ? (T < k.berceuse - 0.1 ? 0 : bavarde(T, a, a + 9)) : s === "BER-2" ? (note && T - N[note - 1] < 0.34 ? 2 : 1) : s === "BER-3" ? (T < arret ? bavarde(T, a, a + 9) : fige > 0.4 ? 1 : 0) : oM;
  const face: Face = s === "BER-3" ? (fige > 0.4 ? F("grand", T > arret ? "inquiet" : "haut", T > arret ? "o" : "rire", [-0.1, -0.2]) : F("bas", "triste", "pince", [0, 0.3])) : s === "BER-4" ? F("bas", "triste", "ferme", [-0.1, 0.2]) : s === "BER-5" ? (T < k.mais - 0.05 ? F("normal", "doux", "doux") : F("bas", "triste", "doux", [-0.1, 0.1])) : F("ferme", "doux", "sourire");
  const m = assisP(T, "maman", CH_BER, 0.46, face, { ry: RY_BER, ouv: chant as 0 | 1 | 2, saisit: ["chaise", "dossier", "chevet", "lit"], torse: 0.1 + 0.05 * b * (s === "BER-3" ? 0 : 1) + 0.1 * bras, tete: bras > 0.02 ? [mel(0.1, -0.7, bras), 0.05, 0] : [0.12, s === "BER-2" || s === "BER-3" ? -0.12 * fige - 0.06 : 0.06, 0.06 * b], g: s === "BER-1" ? M(0.3, 1.1 + 0.05 * b, 0.86) : M(0.34, 1.06, 0.5), d: bras > 0.02 ? m3(M(-0.3, 1.1, 0.5), [LAMPE[0] + 0.12, LAMPE[1] + 0.26, LAMPE[2] + 0.16], bras) : s === "BER-2" || s === "BER-3" ? M(-0.5, y, 0.62) : M(-0.3, 1.1, 0.5) });
  const q0 = assisSur(T, H_LIT + 0.05, E8, 1), pench = s === "BER-3" ? k01(T, arret + 0.35, arret + 0.9) : 0; let q: Pose = { ...q0, jg: [-1.5, 0.05, 0.04], jd: [-1.5, 0.05, 0.04], pg: undefined, pd: undefined, torse: -0.16 + 0.26 * pench };
  q.tete = s === "BER-2" ? [0.1, -0.5, 0.05 * b] : [0.62, -0.06 - 0.06 * pench, 0.05 * b]; q = respire(q, T, 1, 0.05); q = saisir(P_LIT, 0.12, E8, q, { g: dev(P_LIT, 0.12, E8, [0.3, 1.42, 0.62]), d: dev(P_LIT, 0.12, E8, [-0.3, 1.42, 0.62]) }, 1);
  const c = perso("petit", P_LIT, 0.12, q, oP ? F("grand", "haut", "o") : s === "BER-3" && pench > 0.4 ? F("grand", "haut", "pince", [0.3, 0]) : s === "BER-2" ? F("grand", "haut", "sourire", [0, -0.5]) : s === "BER-5" ? (T > k.pas ? F("bas", "triste", "pince", [0.2, 0]) : F("grand", "haut", "ferme", [0.3, 0])) : F("normal", "doux", "sourire", [0.3, 0]), { ech: E8, ouv: oP, posture: "assis", style: { tenue: "pyjama", haut: "#F2E2A8", bas: "#F2E2A8", c2: "#E8C46A", pied: "#F2E2A8" }, etat: { enLair: true, saisit: ["lit", "tete de lit", "~drap", "~couette"] } });
  return [m, c];
}

// ------------------------------------------------------------------ Les dimanches : la terre sous les chaussures
/** Le manteau du dimanche (marron) ; la robe jaune dépasse ; deux barrettes, deux boutons du même côté. */
const MANTEAU: Style = { peau: "#EFC6A2", poil: "#8A5630", iris: "#4E7A4A", coupe: "chignon", tenue: "manteau", haut: "#B4623A", c2: "#C87A4A", c3: "#F7DC4A", jupe: "#F7DC4A", bas: "#EFC6A2", pied: "#7A4230", semelle: "#4A3220", mhaut: "laine" };
const dimanche = (id: string, p: V3, ry: number, q: Pose, f: Face, o: Partial<ActeurM> & { terre?: boolean } = {}): ActeurM => { const { terre, plus, ...r } = o; return acteur(id, p, ry, ECH.maman, q, MANTEAU, { ...f, traits: ["cils", "joues", ...(f.traits ?? [])] }, { ...r, plus: (L, sq, T) => { for (let i = 0; i < 2; i++) { bx(L, [0.43, 0.7 - 0.15 * i, 0.22], [0.05, 0.09, 0.28], "#D8504A", "lisse", undefined, sq.tete, undefined, false); sp(L, [0.3, 0.72 - 0.17 * i, 0.31], [0.12, 0.12, 0.06], "#F7DC4A", "lisse", undefined, sq.torse); } if (terre) { terreSous(L, sq.piedG!, 1); terreSous(L, sq.piedD!, 5); } plus?.(L, sq, T); } }); };
const sousBras = (L: ListeO, sq: Sq): void => paquet(L, tr(sq.torse, [0.5, 0.2, 0.5], [0, 0.25, 0], 0.95), 0.62);
const P_JEU: V3 = [-9.2, 0, -0.9], BRAS_P: Mb = [-0.1, 0.36, -1.5];
export const yChemin = (z: number): number => (z >= -9 ? 0 : z <= -17 ? 2.6 : (2.6 * (-9 - z)) / 8);
/** L'ouverture de la porte d'entrée. */
export const ouvertA = (d: Donnees, T: number, s: Seg): number => (s === "DIM-1" ? k01(T, finDe(d, s) - 0.5, finDe(d, s) + 0.1) * 0.6 : s === "DIM-2" || s === "DIM-3" ? 1 : s === "DIM-4" ? 1 : s === "DIM-5" ? 1 - k01(T, K(d).vent + 0.1, K(d).vent + 0.8) : 0);
const P_RET: V3 = [-11.45, 0, -2.75];
function dimanches(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), a = deb(d, s), e = ECH.maman;
  if (s === "DIM-1") { const p: V3 = [-11.6, 0, -3.1], ry = 0.45, u = k01(T, a, a + 0.75), v = fen(T, a - 0.3, a, a + 0.7, a + 1.0), pj = P_JEU, q = tenue(T, p, ry, e, 2, { torse: 0.03, tete: [mel(0.25, 0.5, u), 0.1, 0], bg: BRAS_P, d: m3(dev(p, ry, e, [-0.4, 1.1, 0.5]), dev(p, ry, e, [-0.12, 1.86 - 0.12 * Math.sin((T - a) * 6), 0.42]), v) });
    return [dimanche("maman", p, ry, q, F("normal", "doux", "doux", [0.2, 0]), { plus: sousBras }), jouet(T, pj, -1.35, F("normal", "haut", "ferme", [0, -0.2]), [p[0], 2.2, p[2]])]; }
  if (s === "DIM-2") { const j = trajet([[-12.42, -6.6], [-12.3, -9.4], [-12.2, -17.5]], a - 0.8, 2.1), m = suit(j, T, e, (_x, z) => yChemin(z), { amp: 0.7 }), pp: V3 = [-11.02, 0, -3.3], q: Pose = { ...m.pose, bg: BRAS_P, tete: [0, 0.16, 0] };
    return [dimanche("maman", m.p, m.ry, q, FACE.doux, { plus: sousBras }), pers(T, "petit", pp, F("normal", "inquiet", "ferme"), { ry: vers(pp, [-12.5, 0, -9]), ech: E8, d: undefined, bg: G.hanche(), bd: [-0.12, 0.1, -0.3], tete: [0.1 * Math.sin(T * 1.2), -0.1, 0.1] })]; }
  if (s === "DIM-3") { const j = trajet([[-12.46, -5.9], [-12.46, -4.3], [P_RET[0], P_RET[2]]], a - 0.55, 1.75, { ryFin: 0.9, ry0: 0 }), m = suit(j, T, e, () => 0, { amp: 0.5 }); return [dimanche("maman", m.p, m.ry, { ...m.pose, tete: [0, 0.2, 0], bg: [0.16 * Math.sin(T * 5), 0.03, -0.35], bd: [-0.16 * Math.sin(T * 5), 0.03, -0.35] }, F("bas", "triste", "ferme"), { terre: true }), jouet(T, P_JEU, vers(P_JEU, P_RET), F("grand", "haut", "ferme", [0, 0.4]), [m.p[0], 0.2, m.p[2]])]; }
  const ry = 0.86, pj = P_JEU, rj = vers(pj, P_RET);
  if (s === "DIM-4") { const w = fen(T, a - 0.1, a + 0.25, k.rouges - 0.05, k.rouges + 0.3), q0 = tenue(T, P_RET, ry, e, 2, { torse: 0.06, tete: [0.12, 0.1, 0.05] }), jo = pt(squelette(P_RET, ry, q0, e).tete, [-0.2, 0.36 + 0.04 * Math.sin(T * 12), 0.52]), q = saisir(P_RET, ry, e, { ...q0, bg: [-0.15, 0.1, -0.5] }, { d: m3(dev(P_RET, ry, e, [-0.5, 1.0, 0.4]), jo, w) }, 1); return [dimanche("maman", P_RET, ry, q, F("bas", "triste", w < 0.4 ? "doux" : "pince", [0.1, 0.1], ["cernes"]), { terre: true }), jouet(T, pj, rj, F("grand", "inquiet", "ferme", [0, -0.2]), [P_RET[0], 2.3, P_RET[2]])]; }
  if (s === "DIM-5") { const o = parle(d, T, 2, 187, 189), g = fen(T, a + 0.05, a + 0.35, k.vent + 0.5, k.vent + 0.9); const q = tenue(T, P_RET, ry, e, 2, { torse: 0.02, tete: [0.1, 0, 0.1 * g], bg: [-0.15, 0.1, -0.5], bd: mixM([-0.15, 0.1, -0.5], [-1.2 + 0.12 * Math.sin(T * 6), 0.95, -0.6], g) }); return [dimanche("maman", P_RET, ry, q, F("bas", "haut", "sourire", [0.1, 0.1], ["cernes"]), { ouv: o, terre: true }), jouet(T, pj, rj, F("normal", "inquiet", "pince", [0, -0.2]), [P_RET[0], 2.3, P_RET[2]])]; }
  if (s === "DIM-6") { // il regarde la terre, il ouvre la bouche, il la referme ; elle est déjà partie vers la cuisine
    const j = trajet([[P_RET[0], P_RET[2]], [-9.6, -3.1], [-6, -3.4], [-3.4, -3.35]], a - 0.5, 2.1, { ry0: ry }), p: V3 = [-10.35, 0, -0.65], q1 = k01(T, k.jamais - 0.35, k.jamais + 0.05), veut = fen(T, k.jamais - 0.1, k.jamais + 0.1, k.question - 0.1, k.question + 0.12), w = k01(T, a, a + 0.5); const m = suit(j, T, e, () => 0, { amp: 0.6 });
    return [dimanche("maman", m.p, m.ry, m.pose, FACE.triste, { terre: true }), pers(T, "petit", p, veut > 0.5 ? F("grand", "inquiet", "o") : F("bas", "inquiet", "pince", [0, 0.2]), { ry: mel(-0.35, 0.7, q1), ech: E8, ouv: veut > 0.5 ? 1 : 0, tete: [mel(-0.45, 0.42, q1) - 0.42 * k01(T, k.question - 0.1, k.question + 0.3), mel(0.32, -0.04, q1) + 0.24 * k01(T, k.question, k.question + 0.4), 0], torse: 0.06, bd: mixM([-0.15, 0.1, -0.4], [-1.0, 0.3, -0.7], veut), bg: [-0.15, 0.1, -0.4 - 0.1 * w] })]; }
  // le dîner : personne ne la pose, la question
  const pm: V3 = [CH_MAMAN[0] + 0.05, 0, CH_MAMAN[2]], u = k01(T, a + 0.1, a + 0.45), v = k01(T, a + 1.0, a + 1.4), tr3: V3 = [A_TROIS[0], 1.5, A_TROIS[2] - 1.2], pe: V3 = [CH_ENF[0] - 0.05, 0, CH_ENF[2]], E = (x: number, y: number, z: number) => dev(pe, -PI / 2, E8, [x, y, z]), M = (x: number, y: number, z: number) => dev(pm, PI / 2, e, [x, y, z]), c = 0.05 * Math.sin(T * 4);
  const rm = regarde(pm, PI / 2, e, tr3), re = regarde(pe, -PI / 2, E8, tr3);
  return [assisP(T, "maman", pm, 0.46, F("bas", "triste", "ferme", [0, 0.3]), { ry: PI / 2, saisit: ["table"], torse: 0.1, tete: [mel(0, rm[0], u * (1 - v)), mel(0.3, 0.1, u * (1 - v)), 0], g: M(0.3, 1.36, 0.6), d: M(-0.3, 1.46 + c, 0.62), plus: (L, sq) => petiteCuillere(L, dansMain(sq, "d", [0, PI / 2, 0.2]), 1) }), enfantTable(T, 8, F("bas", "inquiet", "pince", [0, 0.2]), { tete: [mel(0, re[0], u * (1 - v)), mel(0.24, 0.1, u * (1 - v)), 0], saisit: ["table"], g: E(0.3, 1.66, 0.56), d: E(-0.3, 1.74 - c, 0.58), plus: (L, sq) => petiteCuillere(L, dansMain(sq, "d", [0, -PI / 2, 0.2]), 1) })];
}
/** L'enfant assis par terre sur le tapis, deux petits chevaux de bois devant lui. */
function jouet(T: number, p: V3, ry: number, f: Face, regard: V3): ActeurM { let q: Pose = parTerre(T); q.tete = regarde(p, ry, E8, regard); q.tete[1] = borne(-Math.atan2(regard[1] - 1.35, Math.hypot(regard[0] - p[0], regard[2] - p[2])), -0.6, 0.6); q = saisir(p, ry, E8, q, { g: dev(p, ry, E8, [0.42, 0.42 + 0.05 * Math.max(0, Math.sin(T * 5)), 0.78]) }, 1); return perso("petit", p, ry, q, f, { ech: E8, posture: "assis", plus: (L, sq) => cheval(L, dansMain(sq, "g", [0, ry + 0.4, 0], [0, -0.24, 0])) }); }
export function cheval(L: ListeO, M: ReturnType<typeof tr>): void { const b = (p: V3, s: V3, c: string) => bx(L, p, s, c, "bois", undefined, M, undefined, false); b([0, 0.2, 0], [0.12, 0.13, 0.32], "#C89454"); b([0, 0.34, 0.16], [0.09, 0.2, 0.1], "#C89454"); b([0, 0.42, 0.22], [0.09, 0.09, 0.17], "#C89454"); for (const x of [-0.04, 0.04]) for (const z of [-0.12, 0.12]) b([x, 0.07, z], [0.04, 0.15, 0.05], "#A87440"); b([0, 0.36, 0.09], [0.04, 0.2, 0.06], "#5A3A24"); }

// ------------------------------------------------------------------ Les fouilles : un seul long plan
/** Où il court, et quand il arrive : [points], départ, vitesse, orientation d'arrivée. */
export const COURSES = (d: Donnees): Trajet[] => { const m = memoC.get(d); if (m) return m; const k = K(d), a = deb(d, "FOU-1"), P: Array<[P2[], number, number, number, number?]> = [
  [[[-23.0, 1.4], [-19.6, 1.15], [-18.25, 0.1], [-18.3, -1.4]], a - 0.55, 4.6, -PI / 2],
  [[[-18.3, -1.4], [-17.0, -3.0], [-15.3, -3.84]], k.cloche1 - 0.13, 5.5, 3.3],
  [[[-15.3, -3.84], [-14.7, -3.35], [-13.3, -3.33], [-9.0, -3.5]], k.avoue - 0.3, 6.0, 2.9],
  [[[-9.0, -3.5], [-6.5, -3.82]], k.cloche2 + 0.12, 4.8, -2.8],
  [[[-6.5, -3.82], [-5.7, -3.35], [-4.3, -3.33], [-3.1, -3.42]], k.retourne - 0.24, 5.6, PI - 0.25],
  [[[-3.1, -3.42], [-1.0, -3.72]], k.listes + 0.66, 4.0, 2.75, 0.28],
  [[[-1.0, -3.72], [0.5, -3.95]], k.confitures + 0.44, 3.4, 1.62, 0.5],
  [[[0.5, -3.95], [-0.7, -3.2], [-2.3, -1.3]], k.cloche3 + 0.1, 3.5, 0.62],
]; let ry0: number | undefined; const r = P.map(([pts, t0, v, ryFin, ryA]) => { const j = trajet(pts, t0, v, { ryFin, ry0: ryA ?? ry0 }); ry0 = ryFin; return j; }); memoC.set(d, r); return r; };
const memoC = new WeakMap<Donnees, Trajet[]>();
export const etapeA = (d: Donnees, T: number): number => { const J = COURSES(d); let i = 0; J.forEach((j, n) => { if (T >= j.t0 - 0.13) i = n; }); return i; };
export const P_BIBLIO: V3 = [-20.28, 0, -0.78];
/** Les pages qu'il lit : 0 rien, 1 lettres, 2 listes, 3 confiture. */
function fouille(d: Donnees, T: number): ActeurM[] {
  const k = K(d), J = COURSES(d), i = etapeA(d, T), j = J[i], m = suit(j, T, 1, () => 0, { amp: 1.15 }), la = k01(T, j.t1 - 0.12, j.t1 + 0.15), fort = 0.35; let q: Pose = { ...m.pose }, f: Face = F("grand", "inquiet", "pince"), ouv: 0 | 1 | 2 = 0, plus: ActeurM["plus"], ry = m.ry, posture: ActeurM["posture"], p = m.p;
  const V = (x: number, y: number, z: number): V3 => dev(p, ry, 1, [x, y, z]), a = deb(d, "FOU-1");
  if (i === 0) { // le livre, serré contre lui, puis posé sur le comptoir
    const u = k01(T, k.livre - 0.35, k.livre + 0.02), v = k01(T, k.livre + 0.15, k.livre + 0.5), honte = k01(T, k.onze - 0.1, k.onze + 0.3), c = m3(V(0, 1.32, 0.46), [-18.98, 1.42, -1.42], u), w = (s: number): V3 => { const g: V3 = [c[0] + s * 0.3 * Math.cos(ry), c[1] - 0.02, c[2] - s * 0.3 * Math.sin(ry)]; return m3(g, V(s * 0.42, mel(1.2, 1.75, honte), mel(0.5, 0.2, honte)), v); };
    q.torse = (q.torse ?? 0) + 0.2 * u * (1 - v); q = saisir(p, ry, 1, q, { g: w(1), d: w(-1) }, 1); if (la > 0.5) q.tete = [0.15 * honte, mel(0.1, 0.26, honte), 0]; f = honte > 0.5 ? F("ferme", "inquiet", "force") : F("grand", "haut", "pince"); plus = (L, sq) => { if (T < k.livre + 0.1) { const M = entreMains(sq), o = pt(M, [0, 0, 0]); livre(L, tr(null, [o[0], o[1] - 0.12, o[2]], [0, ry + PI / 2 + 0.2, 0])); } };
  } else if (i === 1 || i === 3) { q = haut(p, ry, 1, q, T, 3, { fort, tete: la > 0.3 ? [i === 1 ? 0.2 : 0.25, -0.12, 0] : undefined, g: la > 0.05 ? [m.p[0] - 0.45, 1.74, -4.6] : undefined, kg: la }); f = F("grand", "haut", "o"); ouv = 1;
  } else if (i === 2) { // le vase bleu recollé ; le chat, innocent ; « c'était moi »
    const pr = k01(T, k.vase - 0.02, k.vase + 0.28), ti = k01(T, k.vase + 0.28, k.vase + 0.95), re = k01(T, k.cloche2 - 0.58, k.cloche2 - 0.22), t2 = ti * (1 - re), chat = fen(T, k.chat - 0.75, k.chat - 0.45, k.chat + 0.25, k.chat + 0.5), moi = fen(T, k.moi - 0.55, k.moi - 0.2, k.moi + 0.25, k.moi + 0.45), base: V3 = [VASE[0], VASE[1] + 0.36, VASE[2] + 0.02];
    if (la > 0.02) { ry = mel(m.ry, 0.85, t2); q = plante(p, ry, 1, { ...debout(T, 3), torse: 0.03 }); const c = m3(base, V(0.12, 1.5, 0.56), t2), w = (s: number): V3 => [c[0] + s * 0.24 * Math.cos(ry), c[1], c[2] - s * 0.24 * Math.sin(ry)]; const rep = m3(V(0.5, 1.0, 0.4), w(1), pr * (1 - k01(T, k.cloche2 - 0.18, k.cloche2 - 0.02))), rd = m3(V(-0.5, 1.0, 0.4), w(-1), pr * (1 - k01(T, k.cloche2 - 0.18, k.cloche2 - 0.02))); q.tete = chat > 0.05 ? [mel(-0.1, -1.0, chat), -0.14 * chat + 0.1, 0] : [0.1, 0.24, 0]; q = respire(q, T, 3, 0.2); q = saisir(p, ry, 1, q, { g: rep, d: moi > 0.02 ? m3(rd, V(-0.12, 1.5, 0.36), moi) : rd }, la); }
    f = chat > 0.5 ? F("normal", "haut", "pince", [-0.4, -0.1]) : moi > 0.5 ? F("bas", "triste", "pince") : F("normal", "inquiet", "ferme", [0, 0.2]); plus = (L, sq) => { if (pr >= 1 && T < k.cloche2 - 0.2) { const g = pt(paume(sq, "g"), [0, 0, 0]); vase(L, tr(null, moi > 0.02 || t2 > 0.02 ? [g[0] - 0.24 * Math.cos(ry), g[1] - 0.36, g[2] + 0.24 * Math.sin(ry)] : [VASE[0], VASE[1], VASE[2]], [0, ry, 0])); } };
  } else if (i === 4) { // tout vole : puis les lettres, puis les listes
    const tourne = k01(T, k.lettres - 0.75, k.lettres - 0.3); if (la > 0.02) { ry = mel(m.ry, 0.28, tourne); const r = Math.sin(T * 15); q = plante(p, ry, 1, { ...debout(T, 3), torse: mel(0.2, 0.05, tourne) }); const li = T >= k.listes - 0.28, lev = k01(T, k.lettres - 0.35, k.lettres), jet = fen(T, k.listes - 0.5, k.listes - 0.32, k.listes - 0.3, k.listes - 0.05); q.tete = [0.1 * Math.sin(T * 4.2), mel(0.25, 0.16, tourne), 0]; const fg = V(0.46, 1.35 + 0.5 * r, 0.5), fd = V(-0.46, 1.35 - 0.5 * r, 0.5); q = saisir(p, ry, 1, q, { g: m3(fg, V(0.28, 1.62 + 0.3 * jet, 0.66), lev), d: m3(fd, li ? V(-0.12, 1.92, 0.66) : V(-0.28, 1.62 + 0.9 * jet, 0.62), lev) }, la);
      plus = (L, sq) => { if (lev < 0.4) return; const M = entreMains(sq), o = pt(M, [0, 0, 0]); if (!li) { lettre(L, tr(null, [o[0], o[1] + 0.12, o[2]], [-0.5, ry, 0]), Math.floor((T - k.lettres) / 0.3) & 1, 1.05); } else { const hh = 1.0; listeCourses(L, tr(null, V(0.02, 1.62, 0.72), [-0.12, ry, 0.03]), 0, 1.35 * hh); } }; }
    f = tourne > 0.5 ? F("bas", "inquiet", "pince", [0, 0.4]) : F("grand", "colere", "pince");
  } else if (i === 5) { // même les étiquettes des confitures
    const u = k01(T, j.t1 - 0.1, j.t1 + 0.15), v = k01(T, j.t1 + 0.12, j.t1 + 0.62); if (la > 0.02) { ry = mel(m.ry, 0.5, v); q = plante(p, ry, 1, { ...debout(T, 3), torse: 0.05 }); const g = m3([-0.98, 2.6, -4.72], V(0.05, 1.5, 0.7), v); q.tete = [0, mel(-0.15, 0.22, v), 0]; q = saisir(p, ry, 1, respire(q, T, 3, 0.2), { g, d: m3(V(-0.4, 1.2, 0.5), V(-0.2, 1.36, 0.66), v) }, u); plus = (L, sq) => { if (u > 0.95) { const o = pt(paume(sq, "g"), [0, 0, 0]); pot(L, tr(null, [o[0], o[1] - 0.14, o[2]], [0, 0.35, 0], 1.15), 0, texFraises()); } }; } f = F("bas", "inquiet", "pince", [0.1, 0.1]);
  } else if (i === 6) { // à la fenêtre : pardon, merci, je t'aimais
    const par = parle(d, T, 3, 153, 169), pd = k01(T, k.pardon - 0.3, k.pardon + 0.1) * (1 - k01(T, k.merci - 0.45, k.merci - 0.1)), me = fen(T, k.merci - 0.4, k.merci, k.aimais - 1.0, k.aimais - 0.55), ai = k01(T, k.aimais - 0.7, k.aimais - 0.2); if (la > 0.02) { q.torse = 0.04 + 0.2 * pd; q.tete = [0.3 * (1 - me) - 0.1 * me, mel(-0.05, 0.42, pd) - 0.1 * me, 0]; q = saisir(p, ry, 1, respire(q, T, 3, 0.12), { g: m3(m3(V(0.35, 1.15, 0.5), V(0.75, 1.55, 0.45), me), V(0.12, 1.5, 0.36), Math.max(ai, pd * 0.8)), d: m3(m3(V(-0.35, 1.15, 0.5), V(-0.75, 1.55, 0.45), me), V(-0.1, 1.46, 0.36), ai) }, la); } ouv = par; f = pd > 0.5 ? F("ferme", "triste", "triste") : ai > 0.5 ? F("bas", "triste", "doux", [0, -0.1], [], 1) : F("normal", "inquiet", "doux", [0, -0.2]);
  } else { // la cloche sonne toujours : il s'assoit par terre, au milieu
    const u = k01(T, j.t1 + 0.02, j.t1 + 0.72); q.tete = [mel(0, 0.1, u), mel(0.25, 0.3, u), 0]; q = mixP(q, { ...parTerre(T), tete: [0.25 * k01(T, j.t1 + 0.7, j.t1 + 1.2), -0.12 + 0.3 * (1 - u), 0] }, u); f = F("bas", "triste", "triste", [0, -0.1]); if (u > 0.97) posture = "assis";
  }
  // à chaque sonnerie, il part d'un petit bond : le demi-tour se fait en l'air
  const bond = i ? Math.sin(PI * borne((T - j.t0 + 0.1) / 0.54)) : 0; if (bond > 0) p = [p[0], p[1] + 0.26 * bond, p[2]];
  const A: ActeurM[] = [perso("moi", p, ry, q, f, { ouv, plus, posture, etat: { enLair: bond > 0.02 || undefined, saisit: ["comptoir", "manteau", "buffet", "cheminee", "appui"] } })];
  if (T < k.avoue + 1.4) { // la bibliothécaire déroule la fiche : onze ans de retard
    const u = k01(T, k.onze - 0.95, k.onze - 0.4), pb = P_BIBLIO, rb = PI / 2 - 0.25, e = 0.95, main: V3 = m3(dev(pb, rb, e, [-0.4, 1.35, 0.45]), [-19.62, 2.16, -0.06], u), h = 1.5 * k01(T, k.onze - 0.35, k.onze + 0.55);
    A.push(habitant("biblio", 4, pb, rb, tenue(T, pb, rb, e, 7, { regard: T < k.onze + 0.3 ? [-18.4, 2.2, -1.4] : [-18.4, 2.2, -1.4], d: main, g: dev(pb, rb, e, [0.3, 1.45, 0.5]), torse: 0.05 }), u > 0.5 ? F("grand", "colere", "pince", [0.1, 0]) : F("normal", "haut", "ferme"), { ech: e, figurant: false, etat: { saisit: ["comptoir"] }, plus: (L, sq) => { const o = pt(paume(sq, "d"), [0, 0, 0]); fiche(L, tr(null, [o[0] + 0.12, o[1] + 0.05, o[2] + 0.1], [0, 0.12, 0]), Math.max(0.12, h)); } }));
  }
  return A;
}

// ------------------------------------------------------------------ Le gâteau, des années après : il est seul à table
/** À la maison : le pull noir, l'écharpe, le tablier de maman. */
const CHEZ: Partial<Style> = { tenue: "pull", haut: "#34343F", c2: "#3A3A46", c3: "#34343F" };
const tab: ActeurM["plus"] = (L, sq) => tablierMaman(L, sq);
const P_FEN: V3 = [1.0, 0, -4.02];
/** La boîte à musique, sur l'appui de la fenêtre. */
export const BOITE: V3 = [1.92, APPUI, ZF + 0.24];
export const PART_FIN = (d: Donnees, T: number): V3 => { const k = k01(T, K(d).ose - 0.75, K(d).ose + 0.35); return [mel(2.32, 2.1, k), H_TAB, mel(0.6, 1.14, k)]; };
function seul(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), a = deb(d, s), p: V3 = [CH_ENF[0] - 0.03, 0, CH_ENF[2]], ry = -PI / 2, W = (r: number, x: number, y: number, z: number) => dev(p, r, 1, [x, y, z]);
  if (s === "GAT-1") return [apporte(d, T, "moi", { style: CHEZ, plus: tab, tete: [0.1, 0.24, 0] }, 1)];
  if (s === "GAT-2") { const c = Math.sin((T - a) * 7), r2 = -0.98; return [assisP(T, "moi", p, 0.46, F("bas", "doux", "doux", [0, 0.4]), { ry: r2, style: CHEZ, saisit: ["table"], torse: 0.16, tete: [-0.08, 0.2, 0], g: [2.42, H_TAB + 0.42 + 0.08 * c, 1.16], d: [2.3, H_TAB + 0.24, 0.42], plus: (L, sq, t2) => { tab!(L, sq, t2); couteau(L, dansMain(sq, "g", [0.12, r2, 0])); } })]; }
  if (s === "GAT-3") { const u = k01(T, k.trop6 - 0.75, k.trop6 - 0.1), v = k01(T, k.trop6 + 0.05, k.trop6 + 0.45); return [assisP(T, "moi", p, 0.46, F("normal", "doux", v > 0.4 ? "sourire" : "doux", [0.1, 0.2]), { ry: -1.05, style: CHEZ, saisit: ["table"], torse: 0.08 + 0.08 * u, tete: [mel(-0.34, -0.12, v), mel(0.16, 0.04, v), 0], d: m3(W(-1.05, -0.3, 1.42, 0.6), [2.28, H_TAB + 0.14, -0.22], u * (1 - v)), g: W(-1.05, 0.3, 1.38, 0.6), plus: tab })]; }
  if (s === "GAT-4") { const j = trajet([[6.4, 41.0], [10.4, 42.0], [15.0, 42.2]], a - 1.0, 1.9); return [enMarche(T, "moi", j, FACE.calme, { amp: 0.5, tete: [-0.1, 0.1, 0], bd: [-0.5, 0.0, -1.5], plus: (L, sq) => { const M = dansMain(sq, "d", [0, 1.57, 0], [0, -0.3, 0]); bx(L, [0, 0, 0], [0.5, 0.4, 0.34], "#C8A050", "bois", undefined, M, undefined, false); for (let i = 0; i < 4; i++) sp(L, [-0.16 + 0.11 * i, 0.22, 0.04 * (i % 2)], [0.2, 0.17, 0.16], "#F7DC4A", "lisse", undefined, M); } })]; }
  if (s === "GAT-5" || s === "GAT-6") {
    const N = notesFin(d), n = N.filter((t) => T >= t).length, ch = n && T - N[n - 1] < (n === 8 ? 0.75 : 0.46) ? (T - N[n - 1] < 0.12 ? 1 : 2) : 0, fin = k01(T, N[7] + 0.6, N[7] + 1.1), b = Math.sin(T * 2.6), r = s === "GAT-5" ? 2.95 : 1.8, to = s === "GAT-6" ? 0.12 : 0.05;
    return [pers(T, "moi", P_FEN, fin > 0.5 ? F("normal", "doux", "doux", [0, -0.1]) : n > 4 ? F("ferme", "doux", "sourire") : F("ferme", "doux", "doux"), { ry: r, style: CHEZ, ouv: ch as 0 | 1 | 2, saisit: ["appui", "vitre"], torse: 0.05 + 0.02 * b, tete: [0.1 * b + (s === "GAT-6" ? 0.12 : -0.1), mel(-0.08 - 0.06 * (n > 3 ? 1 : 0), 0, fin), 0.07 * b], g: [1.55, APPUI + 0.18 + to, ZF + 0.46], d: dev(P_FEN, r, 1, [-0.3, 1.3, 0.5]), plus: tab })];
  }
  // à table, tourné vers nous
  const r7 = -0.78, P = PART_FIN(d, T), g: V3 = [P[0] + 0.36, H_TAB + 0.13, P[2] - 0.02], o7 = s === "GAT-7" ? parle(d, T, 6, 202, 213) : s === "GAT-9" ? parle(d, T, 6, 225, 230) : 0;
  if (s === "GAT-7") { const po = fen(T, a - 0.2, a + 0.3, k.chez + 0.2, k.chez + 0.7), cam: V3 = [1.3, 2.1, 5]; return [assisP(T, "moi", p, 0.46, F("normal", "doux", "doux", T > k.ose - 0.85 && T < k.ose - 0.1 ? [-0.2, 0.4] : [0, 0]), { ry: r7, style: CHEZ, ouv: o7, saisit: ["table"], torse: 0.08 + 0.15 * po, regard: cam, g: m3(W(r7, 0.42, 1.36, 0.6), g, po), d: W(r7, -0.36, 1.34, 0.58), plus: tab })]; }
  const deh = s === "GAT-10" ? k01(T, a + 1.5, a + 3.4) : 0, b = Math.sin(T * 1.1), cam: V3 = s === "GAT-8" ? [0, 1.4, 0.4] : [1.5, 2.1, 5.4];
  return [assisP(T, "moi", p, 0.46, deh > 0.5 ? F("normal", "doux", "sourire") : F("normal", "doux", "doux", [0, 0]), { ry: mel(r7, -1.2, deh), style: CHEZ, ouv: o7, saisit: ["table"], torse: 0.1 + 0.02 * b, tete: s === "GAT-10" ? [mel(regarde(p, r7, 1, cam)[0], -0.62, deh), mel(0.02, -0.08, deh), 0.03 * b] : undefined, regard: cam, g: W(mel(r7, -1.2, deh), 0.34, 1.37, 0.6), d: W(mel(r7, -1.2, deh), -0.34, 1.37, 0.6), plus: tab })];
}

/** Tout le monde, à l'instant T. */
export function jeu(d: Donnees, T: number): ActeurM[] {
  const s = HOR.seg(d, T), p = s.slice(0, 3);
  if (s === "MER-1" || s === "MER-2") return dehors(d, T, s);
  if (p === "MER") return cuisine(d, T, s);
  if (p === "MOU") return tricote(d, T, s);
  if (p === "ANN") return anniversaire(d, T, s);
  if (p === "BER") return berceuse(d, T, s);
  if (p === "DIM") return s === "DIM-8" ? [] : dimanches(d, T, s);
  if (p === "FOU") return fouille(d, T);
  return seul(d, T, s);
}
