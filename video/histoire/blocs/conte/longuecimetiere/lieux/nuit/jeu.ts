/** Lieu « nuit » : qui est là, où, et ce qu'il fait, à chaque instant. PUR. Un objet tenu est dessiné dans `plus`, à partir des vraies mains ; la lampe torche a sa propre fonction (`torche`). */
import * as THREE from "three";
import { bx, type ListeO } from "../../../atelier/dessin";
import { dit, type Donnees } from "../../../atelier/temps";
import { PI, borne, debout, fen, k01, lisse, mel, mixM, mixP, pt, tr, type M4, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { assisSur, jambeVers, plante, regarde, respire, saisir, squelette, suit, trajet, type P2 } from "../../../physique/mouvement";
import { ARMAND_NU, BANC, ECH, ECH_AGE, F, FACE, PETITE, PORTE_DOS, aGenoux, bouquet, casquetteTenue, centreCloche, entreMains, lanterne, moufles, ou, parTerre, paume, perso, petiteCuillere, recueilli, voute, type ActeurM, type Face, type Nom, type Style } from "../../commun";
import { H, K, deb, entreP, finDe, type Seg } from "./coupe";
import { BORNE, CUILL, FLEURS, H_BORNE, MARG, N_PAIRES, lieuP, tailleP, xPaire } from "./decor";
import { FACE_P, cheminDoigt, viseM } from "./objets";

type O = { ry?: number; bg?: Mb; bd?: Mb; tete?: [number, number, number?]; regard?: V3; /** tête pas plus baissée que ça : on doit lire son visage */ nuque?: number; kr?: number; torse?: number; fort?: number; ouv?: 0 | 1 | 2; g?: V3; d?: V3; kg?: number; kd?: number; plus?: ActeurM["plus"]; touche?: string[]; saisit?: string[]; ech?: number; style?: Partial<Style>; dos?: number; id?: string; figurant?: boolean };
type Sq = ReturnType<typeof squelette>;
/** Le haut du corps : bras, tête, respiration, mains sur des points du monde. */
function haut(p: V3, ry: number, e: number, q0: Pose, T: number, gr: number, o: O): Pose {
  let q: Pose = { ...q0, torse: o.torse ?? q0.torse ?? 0.02 }; if (o.bg) q.bg = o.bg; if (o.bd) q.bd = o.bd; if (o.dos) q = voute(q, o.dos);
  const b = q.tete ?? [0, 0, 0]; q.tete = o.tete ?? (o.regard ? regarde(p, ry, e, o.regard, o.kr ?? 1) : [0.05 * Math.sin(T * 0.6 + gr), b[1] + 0.02, 0]); if (o.nuque !== undefined && q.tete) q.tete = [q.tete[0], Math.min(o.nuque, q.tete[1]), q.tete[2] ?? 0]; q = respire(q, T, gr, o.fort ?? 0.06);
  if (o.g) q = saisir(p, ry, e, q, { g: o.g }, o.kg ?? 1); if (o.d) q = saisir(p, ry, e, q, { d: o.d }, o.kd ?? 1); return q;
}
const extra = (o: O): Partial<ActeurM> => ({ ouv: o.ouv, plus: o.plus, figurant: o.figurant, etat: { touche: o.touche, saisit: o.saisit } }) as unknown as Partial<ActeurM>;
const dosDe = (n: Nom) => (n === "armand" ? 0.12 : n === "dame" ? 0.1 : undefined);
/** Debout, pieds plantés. */
const pers = (T: number, nom: Nom, p: V3, face: Face, o: O = {}): ActeurM => { const e = o.ech ?? ECH[nom], ry = o.ry ?? 0, gr = p[0] * 3 + p[2] * 5, q = plante(p, ry, e, haut(p, ry, e, { ...debout(T, gr), torse: 0.02 }, T, gr, { dos: dosDe(nom), ...o })); return perso(nom, p, ry, q, face, { ...extra(o), ech: e, style: o.style, id: o.id }); };
/** Assis par terre : `P` = où sont les pieds ; `u` 1 = assis (bassin 0,56 en arrière), 0 = debout au-dessus de ses pieds. */
const BUTE = 0.56;
function parSol(T: number, nom: Nom, P: V3, ry: number, face: Face, o: O = {}, u = 1): ActeurM {
  const e = o.ech ?? ECH[nom], fw = (z: number, x = 0): V3 => dev(P, ry, e, [x, 0, z]), p = fw(-BUTE * u), creux = Math.sin(PI * u);
  let q: Pose = mixP({ ...debout(T, 1), torse: 0.05 }, parTerre(T), u); q = haut(p, ry, e, { ...q, torse: (o.torse ?? q.torse ?? 0) + 0.34 * creux }, T, 1, { dos: dosDe(nom), ...o, torse: undefined });
  const sq = squelette(p, ry, q, e); q.jg = jambeVers(sq, "g", fw(0, 0.23)); q.jd = jambeVers(sq, "d", fw(0, -0.23)); q.pg = 0; q.pd = 0;
  return perso(nom, p, ry, q, face, { ...extra(o), ech: e, style: o.style, id: o.id, ...(u > 0.9 ? { posture: "assis", assise: true } : {}) } as Partial<ActeurM>);
}
/** Assis sur ses talons, devant la petite pierre (`k` 0 debout → 1). */
const TALONS = (T: number): Pose => ({ ...debout(T, 0.4), y: -0.6, torse: 0.34, tete: [0, 0.1, 0], jg: [-1.2, 0.08, 2.74], jd: [-1.2, 0.08, 2.74], pg: 1.4, pd: 1.4, bg: [-0.55, 0.05, -0.7], bd: [-0.55, 0.05, -0.7] });
function talons(T: number, p: V3, ry: number, face: Face, o: O = {}, k = 1): ActeurM {
  const q0 = k >= 0.999 ? TALONS(T) : mixP(plante(p, ry, 1, { ...debout(T, 0.4), torse: 0.05 }), k < 0.5 ? aGenoux(T, 1) : TALONS(T), k < 0.5 ? k * 2 : 1), q1 = k >= 0.999 || k < 0.5 ? q0 : mixP(aGenoux(T, 1), TALONS(T), (k - 0.5) * 2);
  return perso("moi", p, ry, haut(p, ry, 1, q1, T, 2, o), face, { ...extra(o), id: o.id, ...(k > 0.5 ? { posture: "genoux" } : {}) } as Partial<ActeurM>);
}
/** Un point du repère du corps (x à sa gauche, z devant), en monde. */
export const dev = (p: V3, ry: number, e: number, q: V3): V3 => pt(tr(null, p, [0, ry, 0], e), q);
const vers = (a: V3, b: V3): number => Math.atan2(b[0] - a[0], b[2] - a[2]);
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
function melM(A: M4, B: M4, k: number): M4 { const a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion(), r = new THREE.Quaternion(), s = new THREE.Vector3(), u = new THREE.Vector3(); A.decompose(a, q, s); B.decompose(b, r, u); return new THREE.Matrix4().compose(a.lerp(b, k), q.slerp(r, k), s.lerp(u, k)); }

export const CM = centreCloche("maman"), CP = centreCloche("petite");
/** Bras le long du corps, coudes souples ; mains jointes devant ; bras qui tient la lampe. */
const BAS: Mb = [-0.1, 0.07, -0.25], JOINT: Mb = [-0.5, -0.42, -0.72], TIENT: Mb = [-0.92, 0.06, -0.62];
const larme = (y: Parameters<typeof F>[0], s: Parameters<typeof F>[1], b: Parameters<typeof F>[2], r: [number, number] = [0, 0]): Face => F(y, s, b, r, [], 1);

// ------------------------------------------------------------------ Minuit : adossé au cercueil, il écoute
/** Où sont ses pieds quand il est adossé au cercueil ; vers où il est tourné (l'ouest, un peu vers la pierre). */
export const P_ADO: V3 = [16.2, 0, -4.26], RY_ADO = -1.86;
/** Ses lèvres suivent les notes, sans un son : il connaît. */
const fredonne = (T: number, N: number[], l = 0.3): 0 | 1 | 2 => { for (const t of N) if (T >= t && T < t + l) return T < t + l * 0.6 ? 1 : 2; return 0; };
function minuit(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), leve = s === "MIN-1" || s === "MIN-2" ? 0 : s === "MIN-3" ? k01(T, k.remise - 0.05, k.remise + 0.4) : 1, r0: [number, number, number] = [0.16, 0.36 + 0.02 * Math.sin(T * 1.2), 0.08], rc = regarde(P_ADO, RY_ADO, 1, [CM[0], CM[1] + 1.1, CM[2]], 1, 0.95), rp = regarde(P_ADO, RY_ADO, 1, CP, 1, 1.1);
  let tete: [number, number, number] = [mel(r0[0], rc[0], leve), mel(r0[1], -0.12, leve), mel(r0[2], 0, leve)], ouv: 0 | 1 | 2 = 0, face: Face = leve > 0.5 ? F("grand", "inquiet", "ferme") : F("bas", "triste", "triste");
  if (s === "MIN-4") { face = F("grand", "doux", "ferme"); tete = [rc[0], -0.14, 0.03 * Math.sin(T * 1.7)]; }
  if (s === "NOT-1") { const n = k.A1.filter((t) => T >= t).length; tete = [rc[0], -0.1 - 0.045 * n, 0.05 * Math.sin((T - k.A1[0]) * 2.6)]; face = F("grand", "haut", "ferme"); }
  if (s === "NOT-2") { tete = [rc[0] * 0.75, -0.06, 0.06 * Math.sin(T * 2.2)]; face = larme("normal", "doux", "doux"); ouv = fredonne(T, [0, 1, 2, 3].map((i) => deb(d, "NOT-2") + 0.22 + 0.3 * i), 0.24); }
  if (s === "BER") { const f = k01(T, k.BERC[0] - 0.35, k.BERC[0] + 0.1); tete = [mel(rc[0] * 0.75, 0.3, f) + 0.09 * Math.sin((T - k.BERC[0]) * 2.31), 0.02 + 0.06 * f, 0.1 * Math.sin((T - k.BERC[0]) * 2.31)]; face = larme(f > 0.5 ? "ferme" : "normal", "doux", "doux"); ouv = fredonne(T, k.BERC, 0.42); }
  if (s === "LA") { const f = k01(T, deb(d, "LA") + 0.12, k.la + 0.2); tete = [mel(0.1, rp[0], f), mel(0.06, -0.08, f), 0.05 * f]; face = larme(f > 0.3 ? "grand" : "ferme", f > 0.3 ? "inquiet" : "doux", f > 0.6 ? "o" : "ferme"); }
  if (s === "REP") { tete = [rp[0], -0.1, 0]; face = larme("grand", "haut", "o"); }
  return [parSol(T, "moi", P_ADO, RY_ADO, face, { tete, ouv, torse: 0.16, touche: ["cercueil"], bg: [-1.02, -0.14, -0.85], bd: [-1.02, -0.14, -0.85] })];
}
/** Il se lève ; il écoute l'autre cloche, de dos. */
export const P_LEVE: V3 = P_ADO, RY_LOIN = vers(P_ADO, CP);
function seLeve(d: Donnees, T: number, s: Seg): ActeurM[] {
  const a = deb(d, "FON-3"), u = s === "FON-3" ? 1 - k01(T, a + 0.12, a + 1.1) : 0, tourne = s === "FON-3" ? 0 : 1, ry = mel(RY_ADO, RY_LOIN + 0.12, tourne), rp = regarde(P_ADO, ry, 1, [CP[0], 3, CP[2]], 1, 1.1);
  if (s === "FON-4") { const n = K(d).R2.filter((t) => T >= t).length; return [pers(T, "moi", P_ADO, larme("grand", "haut", "o"), { ry, tete: [rp[0], -0.1 + 0.05 * n, 0.06 * Math.sin(T * 1.5)], bg: BAS, bd: BAS })]; }
  return [parSol(T, "moi", P_ADO, ry, larme("grand", "inquiet", "ferme"), { tete: [rp[0], -0.04, 0], torse: 0.14, bg: mixM(BAS, [0.42, 0.3, -0.5], Math.sin(PI * u)), bd: mixM(BAS, [0.42, 0.3, -0.5], Math.sin(PI * u)), touche: ["cercueil"] }, u)];
}

// ------------------------------------------------------------------ La marche
/** La lampe posée par terre à côté de lui, tournée vers la pierre de maman. */
export const L_SOL: V3 = [15.42, 0.11, -2.55], L_CIB: V3 = [14.3, 0.9, -6.5];
const P_PREND: V3 = [15.92, 0, -3.15], RY_PREND = -0.72;
export const prise = (d: Donnees): number => deb(d, "MAR-1") + 0.5;
/** Les cinq bouts du même mouvement : trajet et vitesse (3 u/s : il presse le pas). */
export const MARCHE: Record<"MAR-2" | "MAR-4" | "MAR-5", { pts: P2[]; v: number }> = { "MAR-2": { pts: [[0.35, 25], [0.1, 10]], v: 3.0 }, "MAR-4": { pts: [[7.65, -6.5], [7.55, -20]], v: 3.0 }, "MAR-5": { pts: [[7.7, -20.2], [7.5, -22.9], [4.8, -24.7], [3.7, -27.4]], v: 3 } };
export const B_DAME: V3 = [-17.95, 0, 23.78];
function marche(d: Donnees, T: number, s: Seg): ActeurM[] {
  const a = deb(d, s), k = K(d);
  if (s === "MAR-1") {
    const g = prise(d), bas = k01(T, a - 0.12, g - 0.04) * (1 - k01(T, g + 0.06, g + 0.5)), w = suit(trajet([[P_PREND[0], P_PREND[2]], [14.9, -0.5], [10.6, 1.9]], g + 0.42, 2.7, { ry0: RY_PREND }), T, 1, () => 0, { haut: { bd: TIENT } });
    if (T > g + 0.42) return [perso("moi", w.p, w.ry, w.pose, F("grand", "inquiet", "ferme"))];
    let q: Pose = { ...debout(T, 2), y: -0.42 * bas, torse: 0.03 + 1.02 * bas, tete: [0, 0.2 - 0.45 * bas, 0], bg: mixM(BAS, [-0.5, 0.35, -0.5], bas), bd: mixM(BAS, TIENT, k01(T, g + 0.06, g + 0.45)) }; q = respire(q, T, 1, 0.1); if (T < g + 0.5) q = saisir(P_PREND, RY_PREND, 1, q, { d: L_SOL }, T < g ? k01(T, a - 0.1, g - 0.05) : 1 - k01(T, g + 0.04, g + 0.45));
    return [perso("moi", P_PREND, RY_PREND, plante(P_PREND, RY_PREND, 1, q), F("normal", "inquiet", "ferme"))];
  }
  if (s === "MAR-3") {
    const j = trajet([[-15.2, 25.5], [-17.1, 25.3], [B_DAME[0], B_DAME[2]]], a - 0.6, 3.0, { arrivee: a + 0.68, ryFin: PI }), w = suit(j, T, 1, () => 0, { haut: { bd: TIENT } }), u = k01(T, a + 0.55, a + 0.95), m = k01(T, a + 1.0, a + 1.5), r = k01(T, a + 1.75, a + 2.15), h = (c: number): V3 => [BANC[0] + c * 0.5, mel(1.46, 1.72, m), BANC[2] + 0.3];
    let q: Pose = { ...w.pose, torse: mel(w.pose.torse ?? 0, 0.34, u * (1 - r)), tete: [0, mel(0, 0.34, u), 0] }; if (u > 0.01) { q = saisir(w.p, w.ry, 1, q, { g: h(-1), d: h(1) }, u * (1 - r)); q = u > 0.4 ? plante(w.p, w.ry, 1, q) : q; }
    return [perso("moi", w.p, w.ry, q, F("bas", "doux", "doux"), { etat: { touche: ["dame"] } }), dameDort(d, T)];
  }
  const M = MARCHE[s as "MAR-2" | "MAR-4" | "MAR-5"], j = s === "MAR-5" ? trajet(M.pts, a - 0.25, M.v, { arrivee: k.jamais - 0.05, ryFin: vers([3.7, 0, -27.4], PETITE) }) : trajet(M.pts, a - 1.0, M.v), w = suit(j, T, 1, () => 0, { haut: { bd: [-0.95, 0.42, -0.5] } });
  if (s === "MAR-5") w.pose.tete = regarde(w.p, w.ry, 1, [5.6, 1.2, -32], k01(T, k.jamais - 0.9, k.jamais - 0.2));
  return [perso("moi", w.p, w.ry, w.pose, F("grand", "inquiet", "o"))];
}
/** La dame du banc, endormie devant la pierre de son mari ; le gros châle a glissé, il le remonte. */
export const remonte = (d: Donnees, T: number): number => k01(T, deb(d, "MAR-3") + 1.0, deb(d, "MAR-3") + 1.5);
function dameDort(d: Donnees, T: number): ActeurM {
  const e = ECH.dame, p: V3 = [BANC[0], 0, BANC[2] - 0.05], r = 0.035 * Math.sin(T * 1.5), m = remonte(d, T), q = haut(p, PI, e, assisSur(T, 0.46, e, 1, { bg: [-0.62, -0.3, -1.0], bd: [-0.62, -0.3, -1.0] }), T, 1, { torse: 0.12 + r, tete: [0.14, 0.42 + r, 0.24], dos: 0.08 });
  return perso("dame", p, PI, q, FACE.dort, { posture: "assis", assise: true, etat: { touche: ["moi"] }, plus: (L, sq) => { const y = mel(0.3, 0.74, m), c = "#6E6488"; bx(L, [0, y, -0.06], [1.34, 0.5, 0.86], c, "laine", undefined, sq.torse, undefined, false); bx(L, [0, y - 0.27, -0.06], [1.38, 0.08, 0.9], "#8A80A4", "laine", undefined, sq.torse, undefined, false); for (let i = 0; i < 7; i++) bx(L, [-0.6 + 0.2 * i, y - 0.37, 0.36], [0.05, 0.16, 0.05], "#8A80A4", "laine", undefined, sq.torse, undefined, false); } } as Partial<ActeurM>);
}

// ------------------------------------------------------------------ La tombe minuscule, les objets, la mousse
export const P_BELL: V3 = [6.98, 0, -31.2], RY_BELL = vers([6.98, 0, -31.2], CP), P_K: V3 = [3.7, 0, -31.86], RY_K = 1.86, P_MIEN: V3 = [xPaire(N_PAIRES - 1) + 0.1, 0, -31.35];
/** Où se pose sa main, sur l'épaule de la petite pierre. */
const MAIN_P: V3 = [FACE_P[0] - 0.3, 1.2, PETITE[2] + 0.12];
/** La lampe posée dans l'herbe, tournée vers la date. */
export const L_DATE: V3 = [6.05, 0.11, -30.15];
/** Le doigt sur la pierre : avancement 0..1, et l'instant où il atteint un avancement (pour la mousse). */
const doigtB = (d: Donnees): [number, number, number, number] => { const k = K(d); return [deb(d, "MOU-1") + 0.35, finDe(d, "MOU-1"), deb(d, "MOU-2") + 0.05, k.date + 0.3]; };
const U1 = 0.44;
export const uDoigt = (d: Donnees, T: number): number => { const [a, b, c, e] = doigtB(d); return U1 * borne((T - a) / (b - a)) + (1 - U1) * borne((T - c) / (e - c)); };
export const tDoigt = (d: Donnees) => (u: number): number => { const [a, b, c, e] = doigtB(d); return u < U1 ? a + (u / U1) * (b - a) : c + ((u - U1) / (1 - U1)) * (e - c); };
const mainPierre = (u: number): V3 => { const c = cheminDoigt(u); return [c[0] - 0.08, c[1] + 0.02, c[2] + 0.15]; };
function decouverte(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), a = deb(d, s), b = finDe(d, s);
  if (s === "TOM-1") { const w = suit(trajet([[3.7, -27.4], [5.9, -28.5]], a + 0.05, 1.2, { ry0: vers([3.7, 0, -27.4], PETITE), ryFin: vers([5.9, 0, -28.5], PETITE) }), T, 1, () => 0, { amp: 0.4, haut: { bd: TIENT, tete: [0, 0.3, 0] } }); return [perso("moi", w.p, w.ry, w.pose, F("grand", "haut", "ferme"))]; }
  if (s === "TOM-2") return [pers(T, "moi", [7.5, 0, -30.2], F("grand", "haut", "o"), { ry: vers([7.5, 0, -30.2], PETITE), regard: [4.8, 0.8, -32.4], bg: BAS, bd: TIENT })];
  if (s === "TOM-3" || s === "OBJ-1" || s === "OBJ-2" || s === "OBJ-3") {
    const main = s === "TOM-3" ? k01(T, a + 1.0, a + 1.5) : 0, but: V3 = s === "TOM-3" ? m3([4.8, 0.7, -32.3], CP, k01(T, a + 0.9, a + 1.3)) : s === "OBJ-1" ? m3([4.6, 0.2, -31], [2.9, 0.4, -29.7], k01(T, a + 0.15, a + 0.7)) : s === "OBJ-2" ? [FLEURS[0], 0.6, FLEURS[2]] : [CUILL[0], 0.1, CUILL[2]];
    return [talons(T, P_BELL, RY_BELL, s === "TOM-3" ? F("grand", "haut", main > 0.5 ? "doux" : "o") : s === "OBJ-1" ? F("normal", "haut", "ferme") : larme("grand", "inquiet", s === "OBJ-2" ? "o" : "ferme"), { regard: but, nuque: s === "OBJ-3" ? 0.22 : 0.16, torse: s === "OBJ-1" ? 0.24 : s === "TOM-3" ? mel(0.1, 0.34, k01(T, a + 0.1, a + 1.1)) : 0.34, bd: [-0.85, 0.05, -0.85], bg: [-0.5, 0.05, -0.7], ...(main > 0 ? { g: dev(CP, RY_BELL, 1, [0.12, -0.12 + 0.02 * Math.sin(T * 2), -0.42]), kg: main } : {}) })];
  }
  if (s === "OBJ-4") { const w = suit(trajet([[6.1, -30.1], [3.7, -29.9]], a - 0.3, 0.95, { ryFin: PI - 0.35 }), T, 1, () => 0, { amp: 0.3, haut: { bd: [-0.62, 0.12, -0.6] } }); w.pose.tete = regarde(w.p, w.ry, 1, lieuP(1), 1, 1.1); return [perso("moi", w.p, w.ry, w.pose, larme("grand", "haut", "ferme"))]; }
  if (s === "OBJ-5") { const w = suit(marge(d), T, 1, () => 0, { amp: 0.3, haut: { bd: [-0.8, 0.42, -0.6] } }), n = iPaire(d, T); w.pose.tete = regarde(w.p, w.ry, 1, [w.p[0] - 1.3, 0.4, MARG.z], 1, 1.1); w.pose.tete[1] = Math.min(0.3, w.pose.tete[1]); return [perso("moi", w.p, w.ry, w.pose, larme("grand", n > 8 ? "inquiet" : "haut", n > 8 ? "o" : "ferme"))]; }
  if (s === "OBJ-6") return [pers(T, "moi", [xPaire(8) + 0.5, 0, -31.2], larme("grand", "inquiet", "o"), { ry: PI - 0.7 + 0.3 * lisse((T - a) / (b - a)), regard: m3(lieuP(9), lieuP(2), lisse((T - a) / (b - a))), bg: BAS, bd: [-0.7, 0.1, -0.7], torse: 0.12 })];
  if (s === "OBJ-7") { // il sort les siennes de sa poche ; à genoux, juste à côté de la dernière paire
    const sort = k01(T, a + 0.25, a + 0.75), tend = k01(T, k.miennes - 0.35, k.miennes + 0.1), p = P_MIEN, ry = PI - 0.1, h = (c: number): V3 => m3(m3(dev(p, ry, 1, [c * 0.6, 0.72, 0.2]), dev(p, ry, 1, [c * 0.24, 1.2, 0.62]), sort), dev(p, ry, 1, [c * 0.24, 0.98, 0.86]), tend);
    return [perso("moi", p, ry, haut(p, ry, 1, aGenoux(T, 1), T, 2, { torse: 0.12 + 0.12 * tend, tete: [0.02, mel(0.2, 0.36, tend), 0.04 * Math.sin(T * 1.4)], g: h(1), d: h(-1) }), larme("grand", "inquiet", tend > 0.5 ? "o" : "ferme"), { posture: "genoux", plus: (L: ListeO, sq: Sq) => { if (sort > 0.12) moufles(L, tr(entreMains(sq), [0, 0.02, 0.12], [-0.5, 0, 0]), 1); } } as unknown as Partial<ActeurM>)];
  }
  if (s === "MOU-1" || s === "MOU-2") { const u = uDoigt(d, T), fin = k01(T, k.date + 0.34, k.date + 0.8); return [talons(T, P_K, RY_K, s === "MOU-1" ? F("normal", "inquiet", "ferme") : F("grand", "inquiet", u > 0.8 ? "o" : "ferme"), { torse: mel(0.46, 0.2, fin), regard: [FACE_P[0], 0.7, FACE_P[2]], nuque: 0.12, d: m3(mainPierre(u), dev(P_K, RY_K, 1, [-0.4, 0.62, 0.62]), fin), kd: s === "MOU-1" ? k01(T, a - 0.1, a + 0.35) : 1, saisit: ["tombe"], bg: [-0.55, 0.1, -0.5] })]; }
  // la date ; son visage ; puis tout seul dans la nuit bleue, la main à plat sur la pierre
  const pose = k01(T, k.mars + 0.1, k.annee + 0.1), an = s === "MOU-3" ? 0 : 1, c: V3 = MAIN_P;
  return [talons(T, P_K, RY_K, an ? larme("grand", "triste", s === "MOU-5" ? "triste" : "o") : F("grand", "haut", "o"), { torse: s === "MOU-3" ? 0.2 : mel(0.2, 0.34, s === "MOU-4" ? pose : 1), tete: an && s === "MOU-5" ? [mel(0.1, 0.34, k01(T, a + 0.5, a + 1.6)), 0.16, 0.08] : [0.02, 0.06, 0], ...(s === "MOU-3" ? {} : { d: c, kd: s === "MOU-4" ? pose : 1, saisit: ["tombe"] }), bg: [-0.5, 0.08, -0.5], bd: [-0.55, 0.1, -0.5] })];
}
/** La lampe glisse le long de la margelle : il marche de la plus petite paire à la plus grande. */
export const marge = (d: Donnees) => { const a = deb(d, "OBJ-5"), b = finDe(d, "OBJ-5"); return trajet([[xPaire(1) + 1.35, -31.3], [xPaire(9) + 1.25, -31.3]], a - 0.2, 1.7, { arrivee: b + 0.15 }); };
/** Numéro (réel) de la paire éclairée. */
export function iPaire(d: Donnees, T: number): number { const u = borne((T - deb(d, "OBJ-5")) / (finDe(d, "OBJ-5") - deb(d, "OBJ-5"))); return mel(1.2, 9.6, u); }

// ------------------------------------------------------------------ Chapitre 5 : Armand, sa lanterne
export const P_ARM: V3 = [7.0, 0, -29.35], RY_ARM = vers([7.0, 0, -29.35], [4.8, 0, -32.2]), L_ARM: V3 = [7.95, 0.95, -28.9];
export const vient = (d: Donnees) => trajet([[PORTE_DOS[0], -22.9], [3.7, -25.2], [6.2, -27.5], [P_ARM[0], P_ARM[2]]], deb(d, "PAS-1") - 0.1, 1.75, { arrivee: K(d).vuTombe - 0.05, ryFin: RY_ARM });
/** Il a posé sa lanterne à cet instant ; il enlève sa casquette à celui-là. */
export const poseLant = (d: Donnees): number => deb(d, "PAS-4") + 0.75;
const decouvre = (d: Donnees): number => K(d).baisse - 0.1;
const LANT = (L: ListeO, sq: Sq): void => lanterne(L, tr(null, pt(paume(sq, "d"), [0, 0.02, 0])), 1);
/** Point d'anse de la lanterne quand Armand la tient, sinon `null` (elle est posée en `L_ARM`). */
export const armandTient = (d: Donnees, T: number, s: Seg, a: ActeurM): V3 | null => (entreP(s, "PAS-1", "PAS-3") || (s === "PAS-4" && T < poseLant(d)) ? ou(a, "mainD") : null);
/** Armand debout, casquette contre la poitrine ; `o` par-dessus. */
function armandNu(T: number, p: V3, ry: number, face: Face, o: O = {}): ActeurM { const r = recueilli(voute({ ...debout(T, 3), torse: 0.03 }, 0.12), 1); return pers(T, "armand", p, face, { ry, bg: r.bg, bd: r.bd, style: ARMAND_NU, dos: 0.12, tete: [0, 0.34, 0], ...o, plus: (L, sq, T2) => { casquetteTenue(L, tr(entreMains(sq), [0, 0.04, 0.02])); o.plus?.(L, sq, T2); } }); }
function armandVient(d: Donnees, T: number, s: Seg): ActeurM {
  const k = K(d), w = suit(vient(d), T, ECH.armand, () => 0, { amp: 0.5, haut: { bd: [-0.78, 0.14, -0.85] } }), but = regarde(w.p, w.ry, ECH.armand, [4.8, 0.9, -32.3]);
  if (s === "PAS-1" || s === "PAS-2") { const q = voute(w.pose, 0.1); q.tete = [0.12 * Math.sin(T * 1.1), 0.02, 0]; return perso("armand", w.p, w.ry, q, F("normal", "inquiet", "ferme"), { plus: LANT }); }
  if (s === "PAS-3") { const v = k01(T, k.vuTombe - 0.35, k.vuTombe + 0.05), q = voute(w.pose, 0.1); q.tete = [but[0] * v, mel(0, but[1], v), 0]; q.bd = mixM([-0.78, 0.14, -0.85], [-1.15, 0.1, -0.6], v); return perso("armand", w.p, w.ry, q, F(v > 0.5 ? "grand" : "normal", "inquiet", "ferme"), { plus: LANT }); }
  if (s === "PAS-4") { const u = k01(T, poseLant(d) - 0.55, poseLant(d)), v = k01(T, poseLant(d) + 0.08, poseLant(d) + 0.6), dep = dev(P_ARM, RY_ARM, ECH.armand, [-0.7, 1.42, 0.5]), h = T < poseLant(d) ? m3(dep, [L_ARM[0], L_ARM[1] + 0.02, L_ARM[2]], u) : m3([L_ARM[0], L_ARM[1] + 0.02, L_ARM[2]], dev(P_ARM, RY_ARM, ECH.armand, [-0.7, 1.1, 0.35]), v); return pers(T, "armand", P_ARM, F("grand", "triste", "ferme"), { ry: RY_ARM, tete: [0, 0.3, 0], torse: 0.05 + 0.18 * u * (1 - v), bg: BAS, d: h, plus: (L, sq) => { if (T < poseLant(d)) LANT(L, sq); } }); }
  // « il a baissé les yeux » : la casquette quitte la tête
  const t0 = decouvre(d), u = k01(T, t0 - 0.55, t0), v = k01(T, t0 + 0.06, t0 + 0.6), bas = k01(T, k.yeux - 0.25, k.yeux + 0.35), e = ECH.armand, tete: [number, number, number] = [0, mel(0.12, 0.4, bas), 0], base = haut(P_ARM, RY_ARM, e, { ...debout(T, 3), torse: 0.03 }, T, 3, { dos: 0.12, tete, bg: BAS, bd: BAS }), sqT = squelette(P_ARM, RY_ARM, base, e), cap = (c: number): V3 => pt(sqT.tete, [c * 0.44, 0.78, 0.42]), r = recueilli(voute({ ...debout(T, 3), torse: 0.03 }, 0.12), 1);
  let q: Pose = { ...base, bd: mixM(BAS, r.bd, v), bg: mixM(BAS, r.bg, k01(T, t0 + 0.2, t0 + 0.7)) }; if (v < 1) q = saisir(P_ARM, RY_ARM, e, q, { d: cap(-1) }, u * (1 - v)); q = plante(P_ARM, RY_ARM, e, q);
  const nu = T >= t0; return perso("armand", P_ARM, RY_ARM, q, F(bas > 0.5 ? "bas" : "normal", "triste", "ferme"), { ...(nu ? { style: ARMAND_NU } : {}), plus: (L, sq) => { if (!nu) return; const A = tr(null, pt(paume(sq, "d"), [0.2, 0.05, 0.05]), [0, RY_ARM, 0], 0.98), B = tr(entreMains(sq), [0, 0.04, 0.02]); casquetteTenue(L, melM(A, B, k01(T, t0 + 0.3, t0 + 0.75))); } });
}
/** À genoux, tourné vers Armand. */
const RY_K2 = 1.75;
function pas(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), A = armandVient(d, T, s), main: O = { d: MAIN_P, saisit: ["tombe"] };
  if (s === "PAS-1") { const v = k01(T, k.pas - 0.05, k.derriere + 0.15); return [talons(T, P_K, RY_K, larme(v > 0.3 ? "grand" : "bas", v > 0.3 ? "inquiet" : "triste", "ferme"), { torse: 0.36, tete: [mel(0.05, -1.05, v), mel(0.2, 0, v), 0.04 * v], ...main, bg: [-0.5, 0.08, -0.5] }), A]; }
  const ry = RY_K2, r = regarde(P_K, ry, 1, [P_ARM[0], 2.2, P_ARM[2]]);
  return [talons(T, P_K, ry, larme(s === "PAS-2" ? "grand" : "normal", "inquiet", "ferme"), { torse: 0.12, tete: [r[0], s === "PAS-5" ? -0.12 : -0.08, 0], bg: [-0.6, 0.06, -0.7], bd: [-0.6, 0.06, -0.7] }), A];
}
/** « Ce jour-là, ta mère a eu deux enfants. Un seul a respiré. » */
function verite(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), o = dit(d, T, 5, 31, 42), nod = 0.035 * Math.sin(T * 5) * (o ? 1 : 0.15), coup = k01(T, k.deux - 0.15, k.deux + 0.3), souffle = k01(T, k.respire + 0.1, k.respire + 0.8);
  const arm = armandNu(T, P_ARM, RY_ARM, F("bas", "triste", o ? "doux" : "ferme"), { ouv: o, tete: [0.08 * Math.sin(T * 0.7), 0.3 + nod + 0.08 * souffle, 0], fort: 0.12 + 0.2 * souffle });
  const r = regarde(P_K, RY_K2, 1, [P_ARM[0], 2.2, P_ARM[2]]), rp = regarde(P_K, RY_K2, 1, [4.8, 0.8, -32.4], 1, 1.1);
  return [talons(T, P_K, RY_K2, larme("grand", "inquiet", coup > 0.4 ? "o" : "ferme"), { torse: 0.12 - 0.06 * coup, tete: s === "ARM-1" ? [r[0], -0.1, 0] : [mel(r[0], rp[0], k01(T, k.respire + 0.5, k.respire + 1.5)), mel(-0.1, 0.24, souffle), 0], bg: [-0.6, 0.06, -0.7], bd: [-0.6, 0.06, -0.7], fort: 0.25 }), arm];
}
/** Assis dans l'herbe à gauche de la pierre, face à nous ; de l'autre côté, la même place, vide (`P_VIDE`). */
export const P_AS: V3 = [3.02, 0, -30.95], RY_AS = 0.16, P_VIDE: V3 = [2 * PETITE[0] - 3.02, 0, -31.45], P_ARM2: V3 = [BORNE[0], 0, BORNE[2] + 0.02], RY_ARM2 = vers(BORNE, [3.6, 0, -30.9]) + 0.35;
function frere(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), a = deb(d, s);
  if (s === "FRE-1") { const v = k01(T, k.frere2 - 0.2, k.frere2 + 0.3); return [talons(T, P_K, RY_K, larme(v > 0.5 ? "grand" : "bas", "triste", v > 0.5 ? "doux" : "ferme"), { torse: 0.4, tete: [0.12, mel(0.2, 0.02, v), 0.1 * v], d: MAIN_P, g: dev(P_K, RY_K, 1, [0.3, 0.8, 0.5]), saisit: ["tombe"] }), armandNu(T, P_ARM, RY_ARM, F("bas", "triste", "ferme"))]; }
  const non = s === "FRE-4" ? 0.16 * Math.sin((T - a) * 6.2) * fen(T, a + 0.1, a + 0.35, a + 0.95, a + 1.15) : 0, vA = s === "FRE-3" ? regarde(P_AS, RY_AS, 1, [P_ARM[0], 2.3, P_ARM[2]], 1, 0.95) : [0, 0, 0], main: V3 = [4.12, 1.12, PETITE[2] + 0.1];
  const face = s === "FRE-2" ? larme("bas", "doux", "doux") : s === "FRE-3" ? larme("grand", "inquiet", "ferme") : s === "FRE-4" ? larme("bas", "doux", "ferme") : s === "MOI-1" ? larme("bas", "triste", "doux") : larme("normal", "doux", "doux");
  const cote = regarde(P_AS, RY_AS, 1, [P_VIDE[0], 1.4, P_VIDE[2]], 1, 1.1), t2 = s === "MOI-1" ? k01(T, k.moitie - 0.1, k.moitie + 0.6) : s === "MOI-2" ? 1 : 0, tete: [number, number, number] = s === "FRE-2" ? [0.62, 0.2, 0.16] : s === "FRE-3" ? [vA[0], -0.14, 0] : [0.06 + non + cote[0] * t2, mel(0.3, 0.1, t2), 0.04 * Math.sin(T)];
  const moi = parSol(T, "moi", P_AS, RY_AS, face, { tete, torse: 0.12, ...GENOUX, ...(s === "FRE-2" ? { g: main, kg: k01(T, a - 0.2, a + 0.35), saisit: ["tombe"] } : {}) });
  return s === "MOI-1" || s === "MOI-2" || s === "FRE-2" ? [moi] : [moi, armandNu(T, P_ARM, RY_ARM, F("bas", "triste", "ferme"))];
}
/** Assis par terre : ses mains tiennent ses genoux. */
const GENOUX: O = ((): O => { const p = dev(P_AS, RY_AS, 1, [0, 0, -BUTE]); return { g: dev(p, RY_AS, 1, [0.17, 0.64, 0.86]), d: dev(p, RY_AS, 1, [-0.17, 0.64, 0.86]) }; })();
/** Armand assis sur la borne, casquette sur les genoux. */
function armandAssis(T: number, face: Face, o: O = {}): ActeurM {
  const e = ECH.armand, p = P_ARM2, ry = RY_ARM2, q = haut(p, ry, e, assisSur(T, H_BORNE, e, 3, { bg: [-0.72, -0.26, -0.95], bd: [-0.72, -0.26, -0.95] }), T, 3, { dos: 0.1, torse: 0.12, ...o });
  return perso("armand", p, ry, q, face, { ...extra(o), style: ARMAND_NU, posture: "assis", assise: true, plus: (L, sq) => casquetteTenue(L, tr(null, o.g || (o.bg && o.bg[0]! < -1) ? pt(paume(sq, "d"), [0, 0.03, 0.05]) : pt(entreMains(sq), [0, 0.02, 0]), [0.9, ry, 0], 0.95, "YXZ")) } as Partial<ActeurM>);
}
/** Ses moufles, sorties de sa poche, tenues contre lui. */
const tientMoufles = (L: ListeO, sq: Sq): void => moufles(L, tr(entreMains(sq), [0, 0.0, 0.1], [-0.75, 0, 0]), 0.95);
function parle(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), a = deb(d, s), rA = regarde(P_AS, RY_AS, 1, [P_ARM2[0], 1.75, P_ARM2[2]], 1, 1.12), rP = regarde(P_AS, RY_AS, 1, [P_VIDE[0] - 0.6, 1.0, -32], 1, 1.1), rM = regarde(P_ARM2, RY_ARM2, ECH.armand, [P_AS[0], 1.6, P_AS[2] - 0.5]), rT = regarde(P_ARM2, RY_ARM2, ECH.armand, [4.8, 1.0, -32.3]);
  if (s === "DEM") { const o = dit(d, T, 5, 83, 88), v = k01(T, a + 0.1, k.demande + 0.2); return [parSol(T, "moi", P_AS, RY_AS, larme("normal", o ? "triste" : "inquiet", o ? "o" : "ferme"), { ouv: o, torse: 0.1, tete: [rA[0] * v, mel(0.2, -0.04, v) + (o ? 0.03 * Math.sin(T * 9) : 0), 0], ...GENOUX }), armandAssis(T, F("normal", "triste", "ferme"), { tete: [mel(rT[0], rM[0], v), mel(0.24, 0.04, v), 0] })]; }
  if (s === "ESS") { const o = dit(d, T, 5, 89, 91); return [parSol(T, "moi", P_AS, RY_AS, larme("grand", "inquiet", "ferme"), { torse: 0.1, tete: [rA[0], -0.04, 0], ...GENOUX }), armandAssis(T, F("normal", "triste", "doux"), { ouv: o, tete: [rM[0], 0.04 + (o ? 0.05 * Math.sin(T * 7) : 0), 0.04] })]; }
  if (s === "SOU-2" || s === "SOU-3") { // la rangée, puis la petite cloche : il regarde, les siennes dans les mains
    const p = dev(P_AS, RY_AS, 1, [0, 0, -BUTE]), n = s === "SOU-3" ? k.R6.filter((t) => T >= t).length : 0;
    return [parSol(T, "moi", P_AS, RY_AS, s === "SOU-2" ? larme("bas", "triste", "doux") : larme("grand", "haut", "doux"), { torse: 0.1, tete: s === "SOU-2" ? [-0.95, 0.22, 0] : [1.08, 0.08 - 0.03 * n, 0.05 * Math.sin(T * 2)], g: dev(p, RY_AS, 1, [0.24, 0.8, 0.72]), d: dev(p, RY_AS, 1, [-0.24, 0.8, 0.72]), plus: tientMoufles }), armandAssis(T, F("bas", "doux", "ferme"), { tete: [rT[0], 0.16, 0] })];
  }
  if (s === "SOU-4" || s === "SOU-5") { // il comprend ; les moufles contre lui
    const c = s === "SOU-4" ? k01(T, k.cent - 0.35, k.cent + 0.15) : 1, f = s === "SOU-5" ? k01(T, k.moi - 0.1, k.moi + 0.7) : 0, p = dev(P_AS, RY_AS, 1, [0, 0, -BUTE]), h = (x: number): V3 => m3(dev(p, RY_AS, 1, [x * 0.24, 0.8, 0.74]), dev(p, RY_AS, 1, [x * 0.22, 0.74, 0.7]), f);
    return [parSol(T, "moi", P_AS, RY_AS, f > 0.5 ? larme("ferme", "triste", "doux") : c > 0.4 ? larme("grand", "haut", "o") : larme("bas", "doux", "doux"), { torse: 0.12 + 0.12 * f, tete: [mel(0.1, 0.02, c), mel(mel(0.36, -0.08, c), 0.3, f), 0.05 * Math.sin(T * 1.3)], g: h(1), d: h(-1), plus: tientMoufles }), armandAssis(T, F("bas", "doux", "ferme"), { tete: [rM[0], 0.14, 0] })];
  }
  // « Lui, il te connaît, tu sais. Y'a que toi qui le connais pas. »
  const o = dit(d, T, 5, 150, 162), un = s === "LUI-1", montre = un ? fen(T, a - 0.1, a + 0.35, k.connait + 0.6, k.connait + 1.0) : 0, vers1 = un ? k01(T, a + 0.4, a + 0.9) : 1, toi = un ? 0 : k01(T, k.toi - 0.2, k.toi + 0.2), sur = un ? 0 : k01(T, k.toi + 0.7, k.toi + 1.3), p2 = dev(P_AS, RY_AS, 1, [0, 0, -BUTE]);
  return [
    parSol(T, "moi", P_AS, RY_AS, larme(sur > 0.4 ? "bas" : "grand", "triste", sur > 0.4 ? "doux" : "ferme"), { torse: 0.1, tete: [mel(rA[0], rP[0], sur), mel(-0.04, 0.12, sur), 0], g: dev(p2, RY_AS, 1, [0.24, 0.8, 0.72]), d: dev(p2, RY_AS, 1, [-0.24, 0.8, 0.72]), plus: tientMoufles }),
    armandAssis(T, F("normal", "doux", o ? "doux" : "sourire"), { ouv: o, tete: [mel(rT[0], rM[0], vers1), 0.05 + (o ? 0.045 * Math.sin(T * 7) : 0), 0.03], ...(montre > 0.01 ? { bg: mixM([-0.72, -0.26, -0.95], [-1.05, 0.2, -0.35], montre) } : toi > 0.01 ? { torse: 0.12 + 0.1 * toi } : {}) }),
  ];
}

// ------------------------------------------------------------------ La cuisine : elle ouvre la bouche, le regarde, referme la bouche et sourit
export const C_MAMAN: V3 = [0.2, 0, -1.28], RY_CM = 0.62, C_ENF: V3 = [3.03, 0, 0.4];
function cuisine(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), a = deb(d, s), e = ECH.maman, ea = ECH_AGE(9), E = (x: number, y: number, z: number) => dev(C_ENF, -PI / 2, ea, [x, y, z]), M = (x: number, y: number, z: number) => dev(C_MAMAN, RY_CM, e, [x, y, z]), rE = regarde(C_MAMAN, RY_CM, e, [C_ENF[0], 1.65, C_ENF[2]]);
  // CUI-1 : elle se penche, elle inspire, elle va le dire ; CUI-2 : il rit, il a du gâteau sur le nez ; CUI-3 : elle referme la bouche, et sourit
  const va = s === "CUI-1" ? k01(T, k.chaque + 0.35, k.anniv) : s === "CUI-2" ? 1 : 1 - k01(T, k.osait - 0.1, k.osait + 0.3), ouvre = s === "CUI-1" ? k01(T, k.anniv - 0.3, k.anniv) : va, sourit = s === "CUI-3" ? k01(T, k.osait + 0.25, k.osePas + 0.15) : s === "SOU-1" ? 1 : 0, vue3 = s === "SOU-1" ? k01(T, a + 0.1, a + 0.5) : 0;
  const maman = pers(T, "maman", C_MAMAN, s === "SOU-1" ? F("bas", "triste", "doux") : sourit > 0.5 ? F("joie", "doux", "sourire") : ouvre > 0.4 ? F("grand", "inquiet", "o") : F("normal", "inquiet", "doux"), { ry: RY_CM, saisit: ["table"], ouv: ouvre > 0.4 && sourit < 0.3 ? 1 : 0, torse: 0.04 + 0.22 * va, tete: [mel(rE[0], -0.25, vue3), mel(rE[1], 0.34, vue3) - 0.05 * va + 0.1 * sourit * (s === "CUI-3" ? 1 : 0), 0.05 * va], g: m3(M(0.32, 1.36, 0.6), M(0.5, 1.5, 0.78), va), d: m3(M(-0.3, 1.33, 0.56), M(-0.12, 1.75, 0.42), va) });
  const rire = s === "CUI-2", b = Math.sin(T * 13), mange = s === "SOU-1" ? 0 : fen((T - a) % 1.5, 0.15, 0.5, 0.75, 1.1), bouche = E(-0.1, 1.98, 0.6), assiette: V3 = [2.2, 1.42, 0.42];
  const petit = perso("petit", C_ENF, -PI / 2, haut(C_ENF, -PI / 2, ea, assisSur(T, 0.64, ea, 2), T, 2, { torse: 0.06 + (rire ? 0.03 * b : 0), tete: rire ? [0.32, -0.16 + 0.05 * b, 0.05] : [mel(0, 0.1, mange), mel(0.3, 0.05, mange), 0], d: rire ? E(-0.42, 2.02 + 0.05 * b, 0.55) : m3([assiette[0] + 0.1, assiette[1], assiette[2]], bouche, mange), g: rire ? E(0.42, 2.02 - 0.05 * b, 0.55) : E(0.34, 1.68, 0.56) }), rire ? FACE.rit : F("joie", "haut", mange > 0.6 ? "o" : "sourire"), { ech: ea, ouv: rire ? (b > 0 ? 2 : 1) : 0, posture: "assis", etat: { saisit: ["table"] }, plus: (L: ListeO, sq: Sq) => { petiteCuillere(L, tr(null, pt(paume(sq, "d"), [0, 0.02, 0]), [0, -PI / 2 + 0.3, 0.2]), 0.9); bx(L, [0.05, 0.36, 0.475], [0.1, 0.08, 0.05], "#FFEFA0", "lisse", undefined, sq.tete, undefined, false); } } as unknown as Partial<ActeurM>);
  return [maman, petit];
}

// ------------------------------------------------------------------ Les dimanches de maman : une saison par plan
export const P_HERBE: V3 = [4.7, 0, -30.02], RACLE: V3 = [10.0, 0, -25.6];
function dimanches(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), a = deb(d, s), e = ECH.maman;
  if (s === "DIM-1") { const w = suit(trajet([[7.6, -23.4], [7.2, -25.8], [5.3, -29.2]], a - 0.75, 1.75), T, e, () => 0, { amp: 0.5, haut: { bg: [-0.62, -0.3, -1.0] } }); w.pose.tete = [0.05, 0.02, 0.06 * Math.sin(T * 3)]; return [perso("maman", w.p, w.ry, w.pose, FACE.sourit, { plus: (L, sq) => bouquet(L, tr(null, pt(paume(sq, "g"), [0, 0.02, 0.05]), [0.25, w.ry, 0.15]), 8, ["#F7DC4A", "#F4B83A"], 1.0) })]; }
  if (s === "DIM-2" || s === "DIM-3") { // elle raconte avec les mains
    const v = (T - a) * (s === "DIM-2" ? 5.2 : 6.4), g: Mb = [-1.35 + 0.35 * Math.sin(v), 0.3 + 0.28 * Math.sin(v * 0.5), -0.75 + 0.3 * Math.cos(v)], dd: Mb = [-1.35 + 0.35 * Math.cos(v * 0.9), 0.3 + 0.28 * Math.cos(v * 0.6), -0.75 + 0.3 * Math.sin(v)], rit = s === "DIM-3";
    const R = [parSol(T, "maman", P_HERBE, PI + (rit ? 0.5 : 0.25), rit ? FACE.rit : FACE.sourit, { bg: g, bd: dd, ouv: ([1, 2, 1, 0, 2, 1] as const)[Math.floor((T - a) * 9) % 6], torse: 0.1 + 0.04 * Math.sin(v), tete: [0.12 * Math.sin(v * 0.4), 0.04 - (rit ? 0.08 : 0), 0.07 * Math.sin(v * 0.7)] })];
    if (rit) { const ry = vers(RACLE, P_HERBE), h = dev(RACLE, ry, ECH.armand, [0.1, 1.5, 0.62]); R.push(pers(T, "armand", RACLE, F("normal", "doux", "sourire"), { ry, regard: [P_HERBE[0], 1.4, P_HERBE[2]], g: h, d: [h[0], h[1] - 0.24, h[2]], plus: (L) => rateau(L, tr(null, [h[0], 0, h[2]], [0, ry, 0])) })); }
    return R;
  }
  // hiver : elle pose la paire de l'année, à côté des autres
  const i = 10, l = lieuP(i), u = k01(T, a - 0.1, a + 0.72), v = k01(T, a + 0.8, a + 1.2), p: V3 = [l[0] + 0.12, 0, -31.42], ry = PI - 0.08, hm = m3(dev(p, ry, e, [0, 1.2, 0.72]), [l[0], l[1] + 0.12, l[2] + 0.05], u), f = m3(hm, dev(p, ry, e, [0, 1.05, 0.62]), v), w = 0.24; void k;
  const q0 = haut(p, ry, e, aGenoux(T, 1), T, 1, { torse: 0.12 + 0.34 * u * (1 - v), tete: [0.05, 0.2 - 0.06 * v, 0.04], g: [f[0] - w, f[1], f[2]], d: [f[0] + w, f[1], f[2]] });
  return [perso("maman", p, ry, q0, F("bas", "doux", "sourire"), { posture: "genoux", etat: { saisit: ["margelle"] }, plus: (L: ListeO, sq: Sq) => { bx(L, [0, 0.82, 0], [1.24, 0.42, 0.76], "#B8463E", "laine", undefined, sq.torse, undefined, false); bx(L, [0, 0.99, 0.05], [0.8, 0.2, 0.74], "#D8685A", "laine", undefined, sq.torse, undefined, false); if (T < a + 0.72) moufles(L, tr(null, [hm[0], hm[1] - 0.1, hm[2]], [0.3, PI, 0]), tailleP(i)); } } as unknown as Partial<ActeurM>)];
}
export const poseHiver = (d: Donnees): number => deb(d, "DIM-4") + 0.72;
/** Le râteau d'Armand (repère au pied du manche). */
function rateau(L: ListeO, M: M4): void { bx(L, [0, 1.25, 0], [0.09, 2.5, 0.09], "#A07A50", "bois", undefined, M, undefined, false); bx(L, [0, 0.06, 0], [0.9, 0.08, 0.08], "#6A6E76", "metal", undefined, M, undefined, false); for (let i = 0; i < 7; i++) bx(L, [-0.39 + 0.13 * i, 0.03, 0.09], [0.03, 0.06, 0.18], "#6A6E76", "metal", undefined, M, undefined, false); }

// ------------------------------------------------------------------ Le moment vrai : entre les deux cloches
/** À égale distance des deux cloches, dans le couloir à l'est de la chapelle. */
export const P_ENT: V3 = [10.3, 0, -19.1], RY_ENT = 1.42;
function entre(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), a = deb(d, "ENT-1");
  if (s === "CLO-1" || s === "CLO-2" || s === "CLO-3") { const ry = 0.3, g = 0.5 + 0.5 * Math.sin(T * 1.6); return [pers(T, "moi", [6.9, 0, -28.6], larme("grand", "inquiet", "o"), { ry, tete: [0.5 * (g - 0.5), -0.08, 0], bg: BAS, bd: BAS })]; }
  if (s === "CLO-4" || s === "ENT-1") { const w = suit(trajet([[6.9, -28.6], [7.7, -25.6], [P_ENT[0], P_ENT[2]]], deb(d, "CLO-4") + 0.1, 2.3, { arrivee: k.entre + 0.25, ry0: 0.3, ryFin: RY_ENT }), T, 1, () => 0, { amp: 0.8, haut: { tete: [0.1 * Math.sin(T * 2), 0.02, 0] } }); return [perso("moi", w.p, w.ry, w.pose, larme("grand", "inquiet", "ferme"))]; }
  const o = dit(d, T, 5, 212, 214), gonfle = s === "ENT-2" ? k01(T, k.souffle - 0.35, k.souffle + 0.45) : s === "ENT-3" ? 1 - k01(T, k.haute, k.haute + 0.8) : s === "FRERE" ? k01(T, k.jai - 0.02, k.jai + 0.1) * (1 - k01(T, k.frere, k.frere + 0.5)) : 0;
  const cherche = s === "ENT-3" ? Math.sin((T - deb(d, "ENT-3")) * 1.5) * (1 - k01(T, k.vie - 0.3, k.vie + 0.1)) : 0, apres = s === "FRERE" ? k01(T, k.frere + 0.35, k.frere + 1.3) : s.startsWith("TUE") ? 1 : 0;
  const face = s === "ENT-2" ? larme(gonfle > 0.3 ? "ferme" : "normal", "inquiet", gonfle > 0.3 ? "ferme" : "o") : s === "ENT-3" ? larme("normal", "inquiet", "ferme") : o ? larme("normal", "triste", "o") : apres > 0.4 ? larme("ferme", "doux", "sourire") : larme("normal", "doux", "doux"); void a;
  return [pers(T, "moi", P_ENT, face, { ry: RY_ENT, ouv: o, torse: 0.03 - 0.12 * gonfle, tete: [0.42 * cherche, mel(-0.02 - 0.14 * gonfle, 0.1, apres), 0.05 * apres], bg: mixM(BAS, [-0.15, 0.3, -0.35], gonfle), bd: mixM(BAS, [-0.15, 0.3, -0.35], gonfle), fort: s === "ENT-3" ? 0.3 : 0.12 })];
}

// ------------------------------------------------------------------ La lampe torche : tenue, ou posée
export type Torche = { M: M4; p: V3; cible: V3; on: number };
export function cibleTorche(d: Donnees, T: number, s: Seg, moi?: ActeurM): V3 {
  const k = K(d), a = deb(d, s);
  if (moi && s.startsWith("MAR")) { if (s === "MAR-3") return m3(dev(moi.p, moi.ry, 1, [0, 0, 4]), [BANC[0], 0.9, BANC[2]], k01(T, a + 0.4, a + 0.7)); if (s === "MAR-5") return m3(dev(moi.p, moi.ry, 1, [0.2, 0.1, 5.5]), [4.8, 0.1, -31.2], k01(T, k.jamais - 0.7, k.jamais)); return dev(moi.p, moi.ry, 1, [0.7 * Math.sin(T * 2.1), 0.1, 5.5]); }
  if (s === "TOM-1") return [4.8 + 0.35 * Math.sin(T * 1.3), 0.08, -31.2]; if (s === "TOM-2") return m3([4.8, 0.08, -31.2], [4.85, 0.75, -32.3], k01(T, k.tombe - 0.75, k.tombe - 0.05)); if (s === "TOM-3") return [5.0, 0.7, -32.25];
  if (s === "OBJ-1") return m3([4.7, 0.08, -31.0], [2.9, 0.35, -29.7], k01(T, a + 0.12, a + 0.65)); if (s === "OBJ-2") return m3([4.4, 0.1, -31], [FLEURS[0], 0.5, FLEURS[2]], k01(T, a - 0.1, a + 0.4)); if (s === "OBJ-3") return m3([FLEURS[0], 0.4, FLEURS[2]], [CUILL[0], 0.1, CUILL[2]], k01(T, a - 0.1, a + 0.35));
  if (s === "OBJ-4") return m3([4.7, 0.6, -32.2], lieuP(0), k01(T, a + 0.1, k.pierre + 0.2)); if (s === "OBJ-5") return [mel(xPaire(1), xPaire(9), (iPaire(d, T) - 1.2) / 8.4), 0.45, MARG.z]; if (s === "OBJ-6") return lieuP(6);
  return FACE_P;
}
/** La lampe à l'instant T (repère, allumage, cible), ou `null` si elle n'est pas là. */
export function torche(d: Donnees, T: number, s: Seg, moi?: ActeurM): Torche | null {
  const sol = (p: V3, c: V3, on: number): Torche => ({ M: viseM(p, c), p, cible: c, on }), main = (): V3 => ou(moi!, "mainD");
  if (entreP(s, "MIN-1", "FON-4")) return sol(L_SOL, L_CIB, 1);
  if (s === "MAR-1") { const g = prise(d); if (T < g || !moi) return sol(L_SOL, L_CIB, 1); const c = dev(moi.p, moi.ry, 1, [0, 0.4, 5]), p = main(), B = viseM(p, c); return { M: melM(tr(viseM(L_SOL, L_CIB), [0, 0, 0]), B, k01(T, g, g + 0.45)), p, cible: m3(L_CIB, c, k01(T, g, g + 0.45)), on: 1 }; }
  if (s === "OBJ-7") return sol([xPaire(N_PAIRES - 1) + 1.05, MARG.y + 0.16, MARG.z + 0.1], [xPaire(N_PAIRES - 1), 0.55, MARG.z], 1);
  if (entreP(s, "MAR-2", "OBJ-6") && moi) { let p = main(); const c = cibleTorche(d, T, s, moi); if (s === "MAR-3") p = m3(p, dev(moi.p, moi.ry, 1, [-0.66, 1.0, 0.12]), k01(T, deb(d, s) + 0.45, deb(d, s) + 0.75)); // glissée sous le bras, le temps du châle
    return { M: viseM(p, c), p, cible: c, on: 1 }; }
  if (entreP(s, "MOU-1", "ESS") || s === "SOU-3" || s === "SOU-4" || s === "SOU-5" || s.startsWith("LUI")) return sol(L_DATE, FACE_P, 1);
  if (s === "SOU-2") return sol([xPaire(N_PAIRES - 1) + 1.05, MARG.y + 0.16, MARG.z + 0.1], [xPaire(N_PAIRES - 1), 0.55, MARG.z], 1);
  if (entreP(s, "CLO-1", "TUE-2")) return sol(L_DATE, FACE_P, 1);
  return null;
}

/** Tout le monde, à l'instant T (le dernier instant est gardé : le décor, les effets et la lumière s'en servent). */
let cle = "", garde: ActeurM[] = []; let cleD: Donnees | null = null;
export function jeu(d: Donnees, T: number): ActeurM[] {
  const c = T.toFixed(4); if (c === cle && cleD === d) return garde; const s = H.seg(d, T); cle = c; cleD = d;
  return (garde = entreP(s, "MIN-1", "REP") || s === "FON-1" || s === "FON-2" ? minuit(d, T, s === "FON-1" || s === "FON-2" ? "REP" : s) : s === "FON-3" || s === "FON-4" ? seLeve(d, T, s) : s.startsWith("MAR") ? marche(d, T, s) : entreP(s, "TOM-1", "MOU-5") ? decouverte(d, T, s) : s.startsWith("PAS") ? pas(d, T, s) : s.startsWith("ARM") ? verite(d, T, s) : entreP(s, "FRE-1", "MOI-2") ? frere(d, T, s) : s === "DEM" || s === "ESS" || entreP(s, "SOU-2", "SOU-5") || s.startsWith("LUI") ? parle(d, T, s) : entreP(s, "CUI-1", "SOU-1") ? cuisine(d, T, s) : s.startsWith("DIM") ? dimanches(d, T, s) : entre(d, T, s));
}
