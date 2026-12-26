/** Lieu « rochers » : qui est là, où, et ce qu'il fait, à chaque instant. PUR. Jusqu'à « maman a tourné le dos à la mer », personne ne regarde la ville. */
import { bx, cy, tube, type ListeO } from "../../../atelier/dessin";
import { PI, alea, borne, debout, fen, k01, lisse, mel, mixM, pt, tr, type M4, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { assisSur, flechit, jambeVers, mixP, plante, regarde, respire, saisir, squelette, suit, trajet } from "../../../physique/mouvement";
import { CREME, ECH, F, FACE, FACE_MER, ROUGE_ECHARPE, Y_PROM, echarpeCou, echarpePliee, echarpeTenue, habitant, lampePoche, lampeTempete, ou as corps, paume, perso, sol, tasse3, troisCoups, ySable, type ActeurM, type Face, type Nom, type Passant, type Style } from "../../commun";
import { avecBarbe } from "../../barbe";
import { bavarde, dit, type Donnees } from "../../temps";
import { H, K, deb, type Seg } from "./coupe";
import { ENTREE, G_BONNET, G_DOS, G_SOIR, M_ASSISE, M_DEBOUT, PANIER, PLACE_ELLE, PLACE_LUI, Y_AS, solRocher } from "./decor";
import { RAME, bonnet, entreMains, neigeSur, sacToile, thermos, type Sq } from "./objets";

type O = { ry?: number; bg?: Mb; bd?: Mb; tete?: [number, number, number?]; regard?: V3; torse?: number; roulis?: number; fort?: number; ouv?: 0 | 1 | 2; g?: V3; d?: V3; kg?: number; kd?: number; plus?: ActeurM["plus"]; plie?: number; touche?: string[]; saisit?: string[]; ech?: number; style?: Partial<Style>; id?: string };
const FACE_MAIN: Mb = [-0.06, 0.09, -0.12];
/** Pose debout, pieds plantés ; `g` / `d` : points du monde que touchent les mains. */
function tenue(T: number, p: V3, ry: number, ech: number, gr: number, o: O): Pose {
  let q: Pose = { ...debout(T, gr), torse: o.torse ?? 0.02, roulis: o.roulis };
  if (o.bg) q.bg = o.bg; if (o.bd) q.bd = o.bd;
  q.tete = o.tete ?? (o.regard ? regarde(p, ry, ech, o.regard) : [0.05 * Math.sin(T * 0.6 + gr), 0.02, 0]);
  q = respire(q, T, gr, o.fort ?? 0.06);
  if (o.g) q = saisir(p, ry, ech, q, { g: o.g }, o.kg ?? 1); if (o.d) q = saisir(p, ry, ech, q, { d: o.d }, o.kd ?? 1);
  q = plante(p, ry, ech, q); return o.plie ? flechit(p, ry, ech, q, o.plie) : q;
}
const etat = (o: O): ActeurM["etat"] => ({ touche: o.touche, saisit: o.saisit });
export const pers = (T: number, nom: Nom, p: V3, face: Face, o: O = {}): ActeurM => { const e = o.ech ?? ECH[nom], ry = o.ry ?? FACE_MER; return perso(nom, p, ry, tenue(T, p, ry, e, (nom.length * 1.7) % 6, o), face, { ouv: o.ouv, plus: o.plus, ech: e, style: o.style as Style, id: o.id ?? nom, etat: etat(o) }); };
const hab = (T: number, id: string, i: number, p: V3, face: Face, o: O = {}): ActeurM => { const e = o.ech ?? 0.93 + 0.12 * alea(i * 5 + 2), ry = o.ry ?? FACE_MER; return habitant(id, i, p, ry, tenue(T, p, ry, e, i * 1.7, o), face, { ech: e, ouv: o.ouv, plus: o.plus, etat: etat(o) }); };
export const qui = (A: ActeurM[], id: string): ActeurM => A.find((a) => a.id === id) ?? A[0];
/** Valeur le long d'une liste de clés [instant, point], chaque trajet en douceur. */
export function cles(T: number, C: Array<[number, V3]>): V3 { let i = 0; while (i < C.length - 1 && T >= C[i + 1][0]) i++; if (i === C.length - 1) return C[i][1]; const a = C[i], b = C[i + 1], k = lisse((T - a[0]) / Math.max(0.01, b[0] - a[0])); return [0, 1, 2].map((n) => mel(a[1][n], b[1][n], k)) as V3; }
const vers = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const ES = (a: number, b: number, T: number): number => { const u = borne((T - a) / (b - a)); return u * u * u * (u * (6 * u - 15) + 10); };

// ------------------------------------------------------------------ Chapitre 3 : le matin
const sable = (x: number, z: number): V3 => [x, ySable(z), z];
/** Le petit (5 ans), au bord, puis devant la rame. */
export const PETIT_BORD: V3 = sable(-13.4, 2.55);
const J_PETIT = (d: Donnees) => trajet([[-13.4, 2.55], [-11.6, 4.5], [-9.75, 4.75]], deb(d, "MAT-3") - 0.6, 1.35, { ry0: FACE_MER, ryFin: FACE_MER });
const lampeMorte = (L: ListeO, sq: Sq): void => lampePoche(L, paume(sq, "d"), 0);
const TRISTE = F("normal", "triste", "ferme", [0, 0.06]), GRAVE = F("bas", "triste", "ferme");
/** La ville, alignée au bord de l'eau : premier rang (vrais personnages), les autres en silhouettes. */
const X_PERLE = -5.1, Z_PERLE = 6.0;
const NOMS: Partial<Record<number, Nom>> = { 2: "glacier", 4: "facteur" };
const RANG = Array.from({ length: 15 }, (_, i) => ({ i, x: -22.9 + 1.78 * i + 0.1 * (alea(i * 3) - 0.5), z: 5.75 + 0.5 * alea(i * 7), nom: NOMS[i], enfant: i === 7 })).filter((q) => (q.x < -7.7 || q.x > -3.7) && Math.abs(q.x - RAME[0]) > 1.0);
export const DERRIERE: Passant[] = Array.from({ length: 34 }, (_, i) => { const r = i % 2, x = -30 + 1.12 * i + 0.3 * (alea(i * 5) - 0.5), z = 7.7 + 1.5 * r + 0.3 * alea(i * 9); return { p: sable(x, z), ry: FACE_MER, i: i * 3 + 1, ech: 0.86 + 0.18 * alea(i * 2), g: i }; });
/** `tourne` 0..1 : ils glissent un regard vers madame Perle (de côté : jamais vers la ville). */
const villeAlignee = (T: number, tourne: number, x0 = -99, x1 = 99): ActeurM[] => RANG.filter((q) => q.x > x0 && q.x < x1).map((q) => {
  const p = sable(q.x, q.z), g = q.i * 1.3, vers0 = regarde(p, FACE_MER, 0.95, [X_PERLE, 1.2, Z_PERLE]), k = tourne * k01(T, 0, 0.01), mains = q.i % 3 === 0, o: O = { tete: [mel(0.06 * Math.sin(T * 0.5 + g), vers0[0] * 0.85, k), mel(0.12, vers0[1] + 0.05, k), 0], bg: mains ? [-0.5, -0.32, -0.62] : FACE_MAIN, bd: mains ? [-0.5, -0.32, -0.62] : FACE_MAIN, torse: 0.05 };
  return q.nom ? pers(T, q.nom, p, q.i % 2 ? GRAVE : TRISTE, o) : hab(T, `v${q.i}`, q.i + 3, p, q.i % 2 ? GRAVE : TRISTE, { ...o, ech: q.enfant ? 0.62 : undefined });
});
/** Madame Perle, assise sur une caisse, pose ses aiguilles sur la caisse d'à côté. */
export const CAISSE_P: V3 = [X_PERLE, ySable(Z_PERLE), Z_PERLE + 0.12], CAISSE_A: V3 = [X_PERLE - 0.98, ySable(Z_PERLE), Z_PERLE - 0.12], H_P = 0.44, H_A = 0.62;
const poseAiguilles = (d: Donnees): { a: number; b: number } => ({ a: K(d).pose - 0.1, b: K(d).pose + 0.62 });
function perleAssise(d: Donnees, T: number, s: Seg): ActeurM {
  const { a, b } = poseAiguilles(d), p: V3 = [X_PERLE, ySable(Z_PERLE), Z_PERLE], e = ECH.perle, tr1 = Math.sin(T * 9.5) * (1 - k01(T, a - 0.75, a - 0.3)), lache = k01(T, b + 0.05, b + 0.55);
  const but: V3 = [CAISSE_A[0] + 0.02, CAISSE_A[1] + H_A + 0.1, CAISSE_A[2] - 0.05], giron: V3 = [p[0] - 0.02, p[1] + 1.12, p[2] - 0.62], genou: V3 = [p[0] - 0.2, p[1] + 0.86, p[2] - 0.6];
  // elle regarde la mer (ry = π) : sa main gauche est du côté des x négatifs... non : +x local = −x monde. La caisse est à sa gauche.
  const mg = T < b ? vers([giron[0] - 0.15, giron[1] + 0.04 * tr1, giron[2]], but, k01(T, a, b)) : vers(but, genou, lache), md: V3 = vers([giron[0] + 0.15, giron[1] - 0.04 * tr1, giron[2]], [p[0] + 0.2, p[1] + 0.86, p[2] - 0.58], k01(T, a, b));
  let q = assisSur(T, H_P, e, 2, undefined); const vise = k01(T, a - 0.1, a + 0.3) * (1 - k01(T, b + 0.3, b + 0.8));
  q = { ...q, torse: 0.1, roulis: 0.0, tete: [mel(0, 0.62, vise), mel(0.42, 0.42, vise) - 0.44 * k01(T, b + 0.3, b + 0.85), 0] };
  q = saisir(p, FACE_MER, e, q, { g: mg, d: md });
  return perso("perle", p, FACE_MER, q, T < b + 0.4 ? F("bas", "triste", "ferme") : F("normal", "triste", "ferme", [0, -0.05], undefined, 1), { etat: { glisse: false }, plus: (L, sq) => { if (T < b) { const M = tr(paume(sq as Sq, "g"), [0, 0, 0.03]); deuxAiguilles(L, tr(null, pt(M, [0, 0, 0]), [0, 0.5 + 0.12 * tr1, 0.12 * tr1 + 0.25 * (1 - k01(T, a, b))])); } void s; } });
}
/** Les deux aiguilles de bois et leur bout de tricot, couchées dans le repère `M` (l'axe des x). */
export function deuxAiguilles(L: ListeO, M: M4): void {
  for (const s of [-1, 1]) { const a = pt(M, [-0.46 + 0.06 * s, 0.02 * s, 0.07 * s - 0.1]), b = pt(M, [0.46, 0.02 * s, 0.1 * s + 0.08 * s]); tube(L, a, b, 0.05, "#D8B878", "bois"); bx(L, [0, 0, 0], [0.11, 0.11, 0.11], "#C2452F", "lisse", undefined, tr(null, b), undefined, false); }
  for (let i = 0; i < 4; i++) bx(L, [-0.2 + 0.01 * i, -0.01 - 0.012 * i, -0.02 + 0.1 * i], [0.44, 0.05, 0.11], i % 2 ? "#E0506A" : "#F2708A", "laine", undefined, M, undefined, false);
}
/** Les aiguilles posées sur la caisse (à partir de l'instant où elles y touchent). */
export const reposAiguilles = (d: Donnees, T: number): M4 | null => { const { b } = poseAiguilles(d), u = T - b; if (u < 0) return null; const r = 0.12 * Math.exp(-u * 3) * Math.sin(u * 14); return tr(null, [CAISSE_A[0] + 0.02, CAISSE_A[1] + H_A + 0.045, CAISSE_A[2] - 0.05], [0, 0.5 + r, 0]); };

// ------------------------------------------------------------------ L'écharpe au portemanteau
function entree(d: Donnees, T: number): ActeurM[] {
  const k = K(d), a = k.pris - 0.5, b = k.pris + 0.08, c = k.echarpe + 0.45, P: V3 = [-0.12, 0, -1.42], [hx, hy, hz] = ENTREE.patere, haut: V3 = [hx + 0.05, hy - 0.32, hz + 0.16], coeur: V3 = [P[0], 1.62, P[2] - 0.5];
  const m = (dx: number): V3 => (T < b ? vers([P[0] + dx, 1.1, P[2] - 0.42], [haut[0] + dx * 0.55, haut[1], haut[2]], k01(T, a, b)) : vers([haut[0] + dx * 0.55, haut[1], haut[2]], [coeur[0] + dx * 0.62, coeur[1], coeur[2]], k01(T, b + 0.05, c))), prise = T >= b, serre = k01(T, c - 0.1, c + 0.5);
  const maman = pers(T, "mere", P, serre > 0.4 ? F("ferme", "triste", "ferme", undefined, undefined, 1) : F("normal", "triste", "ferme", [0, -0.1], undefined, 1), { g: m(-0.24), d: m(0.24), torse: 0.05 + 0.05 * serre, tete: [-0.72 * serre, mel(-0.24 * k01(T, a - 0.2, a + 0.3), 0.26, serre), 0], saisit: ["echarpe"], plus: (L, sq) => { if (!prise) return; const g = pt(paume(sq as Sq, "g"), [0, 0, 0]), dd = pt(paume(sq as Sq, "d"), [0, 0, 0]); echarpeTenue(L, g, dd, T, mel(0.12, 0.2, serre)); } });
  const petit = pers(T, "petit", [-1.62, 0, 0.35], F("normal", "inquiet", "ferme", [0.1, -0.1]), { regard: [P[0], 2.2, P[2]], bg: [-0.05, 0.1, -0.2], plus: (L, sq) => lampeMorte(L, sq as Sq) });
  return [maman, petit];
}
/** Elle monte les marches de pierre, l'écharpe dans la main ; le petit reste en bas. */
const J_MONTE = (d: Donnees) => trajet([[-42.9, 6.2], [-43.5, 4.2], [-43.6, 1.6], [-43.8, -0.9]], deb(d, "ECH-2") - 1.25, 1.6, { ry0: FACE_MER, ryFin: FACE_MER });
function monte(d: Donnees, T: number): ActeurM[] {
  const marche = (x: number, z: number): number => { let y = 0; for (let i = -2; i <= 2; i++) y += solRocher(x, z + 0.045 * i) / 5; return y; }, m = suit(J_MONTE(d), T, ECH.mere, marche, { amp: 0.95, haut: { torse: 0.12, tete: [0, 0.02, 0], bd: [-0.55, 0.12, -1.15] } });
  const a = perso("mere", m.p, m.ry, m.pose, F("normal", "triste", "ferme", [0, -0.1]), { plus: (L, sq) => { const M = paume(sq as Sq, "d"), p = pt(M, [0, 0, 0.05]); echarpeTenue(L, [p[0] - 0.14, p[1] + 0.02, p[2]], [p[0] + 0.14, p[1] + 0.02, p[2]], T, 0.05); } });
  return [a, pers(T, "petit", sable(-41.5, 5.6), F("normal", "inquiet", "ferme", [0, -0.2]), { regard: corps(a, "tete"), plus: (L, sq) => lampeMorte(L, sq as Sq) })];
}

// ------------------------------------------------------------------ Maman, assise sur son rocher
type OA = { tete?: [number, number, number?]; regard?: V3; torse?: number; roulis?: number; g?: V3; d?: V3; kg?: number; kd?: number; bg?: Mb; bd?: Mb; ouv?: 0 | 1 | 2; face: Face; plus?: ActeurM["plus"]; touche?: string[]; saisit?: string[]; fige?: number };
export const GIRON: V3 = [M_ASSISE[0], 2.86, M_ASSISE[2] - 0.5];
const mAssise = (T: number, o: OA): ActeurM => {
  const p = M_ASSISE, e = ECH.mere, T0 = o.fige === undefined ? T : o.fige; let q = assisSur(T0, Y_AS - p[1], e, 0.7, { bg: o.bg, bd: o.bd });
  q = { ...q, torse: o.torse ?? 0.05, roulis: o.roulis ?? 0, tete: o.tete ?? (o.regard ? regarde([p[0], p[1] - 0.55, p[2]], FACE_MER, e, o.regard) : [0, -0.02, 0]) }; q = respire(q, T0, 0.3, 0.03);
  q = saisir(p, FACE_MER, e, q, { g: o.g ?? [GIRON[0] - 0.17, GIRON[1], GIRON[2]] }, o.kg ?? 1); q = saisir(p, FACE_MER, e, q, { d: o.d ?? [GIRON[0] + 0.17, GIRON[1], GIRON[2]] }, o.kd ?? 1);
  return perso("mere", p, FACE_MER, q, o.face, { ouv: o.ouv, etat: { touche: o.touche, saisit: o.saisit }, plus: o.plus });
};
const surGiron = (L: ListeO): void => echarpePliee(L, [GIRON[0], GIRON[1] - 0.12, GIRON[2] - 0.02], 0.05);
const LOIN = F("normal", "triste", "ferme", [0, -0.06]);

// --- Les soirs qui passent
const N_SOIR = 12;
/** Taille du garçon (part d'un adulte), soir par soir : cinq ans, puis un peu plus chaque année. */
export const TAILLE = Array.from({ length: N_SOIR }, (_, i) => mel(ECH.petit, ECH.garcon, Math.pow(i / (N_SOIR - 1), 0.9)));
/** Soir courant et avancée du fondu vers lui : `i` = le soir où l'on arrive, `k` = 0..1. */
export const D_FONDU = 0.3;
export function soir(d: Donnees, T: number): { i: number; k: number; x: number } { const S = K(d).soirs; let i = 0; while (i < S.length - 1 && T >= S[i + 1] - 0.08) i++; const k = i === 0 ? 1 : k01(T, S[i] - 0.08, S[i] - 0.08 + D_FONDU); return { i, k, x: i === 0 ? 0 : i - 1 + k }; }
/** Les sept marques : à quel soir chacune est tracée. */
export const SOIR_MARQUE = [0, 2, 4, 5, 7, 9, 11];
export const MARQUES = SOIR_MARQUE.map((i) => 2.86 * TAILLE[i]);
export const nbMarques = (d: Donnees, T: number): number => { const { x } = soir(d, T); let n = 0; SOIR_MARQUE.forEach((s, i) => { n += i === 0 ? k01(T, deb(d, "SOIR-1") + 0.5, deb(d, "SOIR-1") + 0.95) : borne((x - s + 1) * 1.05); }); return n; };
const POSE_SOIR: Array<{ bg: Mb; bd: Mb; tete: [number, number, number]; torse: number }> = [
  { bg: [0, 0.08, -0.1], bd: [0, 0.08, -0.1], tete: [0.55, -0.12, 0], torse: 0 }, { bg: [-0.25, -0.2, -1.3], bd: [-0.25, -0.2, -1.3], tete: [0.1, 0.12, 0], torse: 0.08 }, { bg: [0, 0.1, -0.1], bd: [-2.25, -0.1, -1.7], tete: [0, -0.05, 0], torse: 0 },
  { bg: [0.2, 0.3, -0.7], bd: [0.2, 0.3, -0.7], tete: [0.5, -0.1, 0.05], torse: -0.05 }, { bg: [-0.9, -0.5, -1.55], bd: [-0.9, -0.5, -1.55], tete: [0.05, 0.2, 0], torse: 0.1 }, { bg: [0.05, 0.1, -0.1], bd: [-0.2, 0.05, -0.3], tete: [0.45, -0.05, 0], torse: 0 },
];
function lesSoirs(d: Donnees, T: number): ActeurM[] {
  const { i, k, x } = soir(d, T), e = mel(TAILLE[Math.max(0, i - 1)], TAILLE[i], i ? k : 1), A = POSE_SOIR[Math.max(0, i - 1) % 6], B = POSE_SOIR[i % 6], v = i ? k : 1, mm = (a: Mb, b: Mb) => mixM(a, b, v), dors = 0.03 * Math.sin(T * 1.7);
  const maman = mAssise(T, { face: F("normal", "triste", "ferme", [0, -0.1]), tete: [-0.24, -0.02, 0], fige: deb(d, "SOIR-1"), plus: surGiron });
  const p: V3 = [G_SOIR[0], G_SOIR[1], G_SOIR[2]], t0 = [0, 1, 2].map((n) => mel(A.tete[n], B.tete[n], v)) as [number, number, number], pose = plante(p, FACE_MER, e, respire({ ...debout(0, 1), bg: mm(A.bg, B.bg), bd: mm(A.bd, B.bd), torse: mel(A.torse, B.torse, v), tete: [t0[0] * -1, t0[1] + dors, t0[2]] }, T, 1));
  void x; return [maman, perso("garcon", p, FACE_MER, pose, i % 3 === 1 ? F("bas", "triste", "ferme") : F("normal", "inquiet", "ferme", [0.08, 0]), { ech: e, id: "garcon" })];
}

// --- Le thermos et les deux tasses
/** Là où attend le thermos, derrière les tasses ; état des deux tasses et du thermos à l'instant T. */
const DANS_MAIN: V3 = [GIRON[0] + 0.05, 2.98, GIRON[2] - 0.12], TH: V3 = [-43.0, Y_AS + 0.31, -2.5];
const dessus = (p: V3, h = 0.36): V3 => [p[0], p[1] + h, p[2]];
type The = { mainD: V3; mainG: V3; bleue: V3; jaune: V3 | null; th: { p: V3; rx: number }; verseB: number; verseJ: number; fume: [number, number]; bout: V3 };
export function leThe(d: Donnees, T: number): The {
  const k = K(d), s1 = deb(d, "THE-2");
  const bleueMain: V3 = [DANS_MAIN[0] + 0.12, DANS_MAIN[1] - 0.13, DANS_MAIN[2]], jauneMain: V3 = [GIRON[0] - 0.26, 2.86, GIRON[2] - 0.1];
  if (T < s1) { // du panier (à sa gauche) aux genoux : le thermos d'abord, puis les deux tasses ensemble
    const P: V3 = [PANIER[0] + 0.12, PANIER[1] + 0.5, PANIER[2] - 0.15], a = k.thermos - 0.55, b = k.thermos - 0.08, c = k.deux - 0.5, e = k.deux - 0.06, f = k.deux + 0.5, passe: V3 = [GIRON[0] - 0.05, 3.1, GIRON[2] - 0.1];
    const mg = cles(T, [[a - 0.35, [GIRON[0] - 0.2, GIRON[1], GIRON[2]]], [a, P], [b, passe], [b + 0.2, passe], [c, P], [e, P], [f, [GIRON[0] - 0.26, 3.12, GIRON[2] - 0.1]]]), md = cles(T, [[b - 0.3, [GIRON[0] + 0.2, GIRON[1], GIRON[2]]], [b, [passe[0] + 0.08, passe[1] - 0.08, passe[2]]], [b + 0.62, [TH[0], TH[1] + 0.12, TH[2]]], [b + 0.8, [TH[0], TH[1] + 0.12, TH[2]]], [f, [bleueMain[0], bleueMain[1] + 0.13, bleueMain[2]]]]);
    const thP = T < a ? [PANIER[0] + 0.1, PANIER[1] + 0.2, PANIER[2] - 0.05] as V3 : T < b ? [mg[0], mg[1], mg[2]] as V3 : T < b + 0.62 ? [md[0], md[1] - 0.12, md[2]] as V3 : TH;
    const tb: V3 = T < e ? [P[0] - 0.02, P[1] - 0.42, P[2]] : [mg[0] + 0.12, mg[1] - 0.24, mg[2]];
    return { mainD: md, mainG: mg, bleue: T < f ? tb : bleueMain, jaune: T < e ? [P[0] - 0.02, P[1] - 0.42, P[2] + 0.02] : [mg[0] - 0.12, mg[1] - 0.24, mg[2] - 0.02], th: { p: thP, rx: 0 }, verseB: 0, verseJ: 0, fume: [0, 0], bout: TH };
  }
  const p1 = k.elle + 0.42, q0 = k.lui - 0.2, p2 = k.lui + 0.5, g0 = k.verse - 0.3, v1 = k.verse + 0.1, v2 = k.verse + 0.36, v3 = k.verse + 0.7, v4 = k.verse + 1.04, r0 = k.verse + 1.32, r1 = r0 + 0.62;
  const surB: V3 = [PLACE_ELLE[0] + 0.23, Y_AS + 0.86, PLACE_ELLE[2] - 0.1], surJ: V3 = [PLACE_LUI[0] + 0.23, Y_AS + 0.86, PLACE_LUI[2] - 0.1], prise: V3 = [TH[0], TH[1] + 0.06, TH[2] - 0.04];
  const md = cles(T, [[s1, [bleueMain[0], bleueMain[1] + 0.13, bleueMain[2]]], [p1, dessus(PLACE_ELLE, 0.3)], [p1 + 0.08, dessus(PLACE_ELLE, 0.32)], [q0, [jauneMain[0] + 0.12, jauneMain[1] + 0.16, jauneMain[2]]], [p2, dessus(PLACE_LUI, 0.3)], [p2 + 0.08, dessus(PLACE_LUI, 0.32)], [g0, prise], [v1, surB], [v2, surB], [v3, surJ], [v4, surJ], [r0, prise], [r0 + 0.05, prise], [r1, [GIRON[0] + 0.2, GIRON[1], GIRON[2]]]]);
  const bleue: V3 = T < p1 ? vers([bleueMain[0], bleueMain[1], bleueMain[2]], PLACE_ELLE, lisse((T - s1) / (p1 - s1))) : PLACE_ELLE, jaune: V3 = T < q0 ? jauneMain : T < p2 ? vers([jauneMain[0], jauneMain[1], jauneMain[2]], PLACE_LUI, lisse((T - q0) / (p2 - q0))) : PLACE_LUI;
  const pen = -1.25 * k01(T, g0 + 0.14, v1) * (1 - k01(T, v4, v4 + 0.24)), tient = T >= g0 && T < r0;
  return { mainD: md, mainG: T < q0 ? [jauneMain[0] - 0.1, jauneMain[1] + 0.13, jauneMain[2]] : vers([jauneMain[0] - 0.1, jauneMain[1] + 0.13, jauneMain[2]], [GIRON[0] - 0.18, GIRON[1], GIRON[2]], k01(T, q0, q0 + 0.4)), bleue, jaune, th: { p: tient ? [md[0], md[1] - 0.06, md[2] + 0.04] : TH, rx: pen }, verseB: fen(T, v1 - 0.02, v1 + 0.06, v2 - 0.04, v2 + 0.05), verseJ: fen(T, v3 - 0.02, v3 + 0.06, v4 - 0.04, v4 + 0.05), fume: [k01(T, v1 + 0.1, v1 + 0.6), k01(T, v3 + 0.1, v3 + 0.6) * (1 - k01(T, k.refroidir - 0.3, k.refroidir + 0.72))], bout: TH };
}
function deuxTasses(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), h = leThe(d, T), q = s === "THE-1" ? 0 : 1, elle = q ? k01(T, k.elle - 0.05, k.elle + 0.3) : 0, lui = q ? k01(T, k.lui - 0.1, k.lui + 0.3) : 0, fin1 = q ? k01(T, k.regarde - 0.1, k.regarde + 0.5) : 0, pan = q ? 0 : fen(T, k.thermos - 0.9, k.thermos - 0.45, k.deux + 0.05, k.deux + 0.45);
  const roulis = q ? -0.12 * Math.max(elle * (1 - k01(T, k.elle + 0.5, k.elle + 0.8)), lui * (1 - k01(T, k.verse + 1.35, k.verse + 1.75))) : 0.1 * pan;
  return [mAssise(T, { face: q && T > k.refroidir ? F("bas", "triste", "triste", [0.2, 0.1], undefined, 1) : q ? F("bas", "doux", "ferme") : F("bas", "triste", "doux"), roulis, torse: 0.08, tete: q ? [mel(-0.25 * elle - 0.45 * lui, -0.92, fin1), mel(0.36, 0.42, fin1), -0.06 * fin1] : [mel(0, 0.6, pan), 0.38, 0], g: h.mainG, d: h.mainD, saisit: ["tasse", "thermos"], plus: surGiron })];
}

// --- L'hiver
const HIVER_G: Partial<Style> = { tenue: "hoodie", haut: "#F2C21E", c2: "#F4ECD8", c3: "#3E7A9A", bas: "#2A4A80", court: false, pied: "#C2452F", semelle: "#8A2A22" };
/** Le bonnet passe de sa tête à celle de maman : 0 sur la sienne, 1 sur celle de maman. */
export const bonnetK = (d: Donnees, T: number): [number, number, number] => { const a = deb(d, "NEI-2"), k = K(d); return [k01(T, a + 0.05, a + 0.68), k01(T, a + 0.7, a + 1.35), k01(T, k.finViens - 0.25, k.finViens + 0.25)]; };
function hiver(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), parle = dit(d, T, 3, 183, 190), NEIGE = 1;
  if (s === "NEI-1") { const a = deb(d, s); return [mAssise(T, { face: F("normal", "triste", "ferme", [0, -0.05]), tete: [0.04 * Math.sin(T * 0.8), 0.04, 0], plus: (L, sq) => { surGiron(L); neigeSur(L, sq as Sq, mel(0.55, 1, borne((T - a) / 2.6))); } })]; }
  if (s === "NEI-2") {
    const [leve, pose, lache] = bonnetK(d, T), v = k01(T, k.viens - 0.15, k.viens + 0.25);
    const maman = mAssise(T, { face: F("normal", "triste", "ferme", [0, -0.05]), tete: [0, 0.03 + 0.09 * pose * (1 - lache), 0], touche: ["garcon"], plus: (L, sq) => { surGiron(L); neigeSur(L, sq as Sq, 1, { tete: pose < 0.85 }); } }), M = maman.sq.tete, eg = ECH.garcon, p = G_BONNET;
    const w = (x: number, y: number, z: number): V3 => pt(M, [x, y, z]), tg = squelette(p, FACE_MER, debout(0), eg).tete, su = (x: number): V3 => pt(tg, [x, 0.92, 0.05]), air = (x: number): V3 => pt(tg, [x * 0.95, 1.12, 0.62]), pos = (x: number): V3 => w(x, 0.98, -0.12), repos = (x: number): V3 => pt(maman.sq.torse, [x * 0.9, 1.06, -0.14]);
    const main = (x: number): V3 => (leve < 1 ? (() => { const a = vers([p[0] + x * 0.9, p[1] + 1.15, p[2] - 0.3], su(x), leve), h = Math.sin(PI * leve); return [a[0] + 1.0 * x * h, a[1], a[2] - 0.3 * h] as V3; })() : pose < 1 ? (() => { const a = vers(su(x), air(x), Math.min(1, pose * 2)), b = vers(air(x), pos(x), Math.max(0, pose * 2 - 1)); return pose < 0.5 ? a : b; })() : vers(pos(x), repos(x), lache)), g = main(-0.42), dd = main(0.42), sur = leve < 0.98;
    const garcon = pers(T, "garcon", p, v > 0.5 ? F("normal", "inquiet", "doux", [0, 0.12]) : F("normal", "doux", "sourire", [0, 0.2]), { g, d: dd, torse: 0.05 + 0.2 * pose, tete: [0, mel(0.05, 0.3, pose), 0], ouv: dit(d, T, 3, 174, 177), touche: ["mere"], saisit: ["bonnet"], style: sur ? { ...HIVER_G, acc: ["bonnet"], c2: "#F2C21E" } : HIVER_G, plus: (L, sq) => { neigeSur(L, sq as Sq, 0.5, { tete: false, genoux: false }); if (sur) return; const mg = pt(paume(sq as Sq, "g"), [0, 0, 0]), md = pt(paume(sq as Sq, "d"), [0, 0, 0]); if (pose < 1) { const m: V3 = [(mg[0] + md[0]) / 2, (mg[1] + md[1]) / 2 - 0.86 * ECH.garcon, (mg[2] + md[2]) / 2]; bonnet(L, tr(null, m, [0, FACE_MER, 0], mel(eg, ECH.mere, pose))); } else bonnet(L, M); } });
    return [maman, garcon];
  }
  // elle garde le bonnet ; il est derrière son épaule
  const chapeau: ActeurM["plus"] = (L, sq) => { surGiron(L); neigeSur(L, sq as Sq, NEIGE, { tete: false }); bonnet(L, sq.tete); };
  if (s.startsWith("NEI")) {
    const nez = -0.05 * Math.sin(T * 2.2), re = k01(T, deb(d, "NEI-3") + 0.5, deb(d, "NEI-3") + 1.0);
    const maman = mAssise(T, { face: parle || s === "NEI-4" ? F("normal", "triste", "triste", [0, -0.08], undefined, 1) : F("normal", "triste", "ferme", [0, -0.05], undefined, s === "NEI-5" ? 1 : 0), tete: [s === "NEI-3" ? 0.24 * re * Math.sin((T - deb(d, "NEI-3") - 0.5) * 5.2) * Math.exp(-(T - deb(d, "NEI-3") - 0.5) * 1.2) : nez, 0.02 + (parle ? 0.03 * Math.sin(T * 9) : 0), 0], ouv: parle, plus: chapeau });
    return [maman, pers(T, "garcon", G_DOS, F("normal", "inquiet", s === "NEI-3" ? "ferme" : "triste", [-0.1, 0.1]), { regard: corps(maman, "tete"), style: HIVER_G, plus: (L, sq) => neigeSur(L, sq as Sq, 0.7, { genoux: false }) })];
  }
  // MAI : il tend la main par-dessus son épaule ; elle la sent, ne se tourne pas ; sa main recule et serre la sienne
  const a = k.tend, tend = k01(T, a + 0.15, a + 0.85), sent = k01(T, k.jamais - 0.45, k.jamais + 0.1), prend = k01(T, k.jamais + 0.05, k.jamais + 0.75), serre = 0.02 * Math.sin((T - k.jamais) * 5) * prend;
  const lieu: V3 = [-43.33, 3.42 - 0.05 * prend, -2.66 - 0.05 * prend + serre], dep: V3 = [G_DOS[0] + 0.45, G_DOS[1] + 1.0, G_DOS[2] - 0.2], main: V3 = vers(dep, lieu, tend);
  const maman = mAssise(T, { face: F(sent > 0.5 ? "ferme" : "normal", "triste", prend > 0.7 ? "doux" : "ferme", [0, -0.05], undefined, 1), tete: [0.0, 0.03 + 0.14 * sent, 0.05 * prend], d: vers([GIRON[0] + 0.17, GIRON[1], GIRON[2]], [lieu[0], lieu[1] - 0.1, lieu[2] - 0.12], prend), roulis: 0.02 * prend, touche: ["garcon"], plus: chapeau });
  return [maman, pers(T, "garcon", G_DOS, F("normal", "inquiet", prend > 0.6 ? "doux" : "triste", [-0.06, 0.08]), { d: main, kd: k01(T, a - 0.05, a + 0.35), torse: 0.08 + 0.05 * tend, regard: vers(corps(maman, "tete"), lieu, 0.6 * prend), touche: ["mere"], style: HIVER_G, plus: (L, sq) => neigeSur(L, sq as Sq, 0.7, { genoux: false }) })];
}

// --- La mer qu'il déteste
export const BORD_G: V3 = sable(-35.4, 2.5);
export const lanceA = (d: Donnees): number => K(d).caillou - 0.62;
/** Le caillou : trajectoire (monde) et instant du plouf. */
export function caillou(d: Donnees, T: number): { p: V3; vole: boolean; plouf: number; eau: V3 } { const t0 = lanceA(d), t1 = t0 + 0.72, a: V3 = [BORD_G[0] - 0.35, BORD_G[1] + 2.1, BORD_G[2] - 0.5], b: V3 = [BORD_G[0] - 0.5, 0.05, -4.4], u = borne((T - t0) / (t1 - t0)); return { p: [mel(a[0], b[0], u), mel(a[1], b[1], u) + 1.7 * 4 * u * (1 - u), mel(a[2], b[2], u)], vole: T >= t0 && T < t1, plouf: t1, eau: b }; }
function deteste(d: Donnees, T: number): ActeurM[] {
  const t0 = lanceA(d), arme = k01(T, t0 - 0.75, t0 - 0.2), jet = k01(T, t0 - 0.14, t0 + 0.14), rep = k01(T, t0 + 0.35, t0 + 1.0), bras: Mb = [mel(mel(-0.1, 0.9, arme), -2.4, jet) + 2.2 * rep, mel(0.1, 0.55, arme) * (1 - jet) + 0.1, mel(-0.2, -1.6, arme) * (1 - jet) - 0.25];
  return [pers(T, "garcon", BORD_G, F("normal", "colere", rep > 0.4 ? "triste" : "force", [0, -0.05], undefined, rep > 0.5 ? 1 : 0), { bd: bras, bg: [mel(-0.1, -0.7, arme) * (1 - rep) - 0.05, 0.25, -0.35], torse: mel(mel(0.02, -0.16, arme), 0.24, jet) * (1 - 0.7 * rep), roulis: -0.05 * arme * (1 - jet), tete: [0, mel(0, 0.1, rep), 0], fort: 0.45, plie: 0.08 * arme, plus: (L, sq) => { if (T < t0) { const p = pt(paume(sq as Sq, "d"), [0, 0, 0.05]); bx(L, p, [0.17, 0.14, 0.17], "#4A4C56", "beton", [0.4, 0.3, 0.2], null, undefined, false); } } })];
}
/** La mer monte doucement autour du rocher : le garçon est resté sur le sable. */
export const G_SABLE: V3 = sable(-39.6, 13.6);

// ------------------------------------------------------------------ Chapitre 6 : en haut, papa et le garçon
const pDune = (x: number, z: number): V3 => [x, sol(x, z), z];
export const P_HAUT: V3 = pDune(1.2, 60.4), G_HAUT: V3 = pDune(3.3, 59.7);
const lampeMain = (on: number): ActeurM["plus"] => (L, sq) => lampeTempete(L, tr(null, pt(paume(sq as Sq, "d"), [0, 0, 0.06]), [0, 0.3, 0]), on);
/** Les deux mains jointes sur la poitrine (jamais devant le visage). */
const coeur = (p: V3, ry: number, e: number): { g: V3; d: V3 } => { const f: V3 = [Math.sin(ry), 0, Math.cos(ry)], r: V3 = [Math.cos(ry), 0, -Math.sin(ry)], q = (c: number): V3 => [p[0] + (f[0] * 0.6 + r[0] * 0.13 * c) * e, p[1] + 1.42 * e, p[2] + (f[2] * 0.6 + r[2] * 0.13 * c) * e]; return { g: q(1), d: q(-1) }; };
/** Mains en porte-voix : `k` 0..1. */
const porteVoix = (p: V3, ry: number, e: number, tete: [number, number, number?], torse: number, c: "g" | "d"): V3 => pt(squelette(p, ry, { ...debout(0), torse, tete }, e).tete, [c === "g" ? 0.34 : -0.34, 0.2, 0.6]);
export const P0_PAS: V3 = P_HAUT;
/** Les trois pas de papa sur la dune : chaque pas dure 0,72 s et tombe sur son mot. En descente, le pied avance d'abord à hauteur de l'autre, puis se pose plus bas. */
export function pas(d: Donnees, T: number): { s: number; g: V3; d: V3; hg: number; hd: number } {
  const k = K(d), t1 = k.pas1 - 0.42, a = ES(t1, t1 + 0.72, T), b = ES(k.pas2 - 0.16, k.pas2 + 0.56, T), c = ES(k.pas3 - 0.16, k.pas3 + 0.56, T), l = 0.74, e = 0.24 * ECH.pere7, [x0, , z0] = P_HAUT;
  const pied = (x: number, A: number, B: number, u: number): { p: V3; h: number } => { const z = z0 - mel(A, B, u), y0 = sol(x, z0 - A), y1 = sol(x, z0 - B), g = sol(x, z), y = Math.max(g, mel(y0, y1, lisse(borne((u - 0.7) / 0.3)))) + 0.12 * Math.sqrt(Math.max(0, Math.sin(PI * u))); return { p: [x, y, z], h: y - g }; };
  const D = c > 0 ? pied(x0 + e, l, l * 2.45, c) : pied(x0 + e, 0, l, a), G = pied(x0 - e, 0, l * 1.75, b);
  return { s: l * (0.55 * a + b * 0.9 + c * 0.95), g: G.p, d: D.p, hg: G.h, hd: D.h };
}
function papaDescend(d: Donnees, T: number, s: Seg): ActeurM {
  const q = pas(d, T), e = ECH.pere7, x = P_HAUT[0], z0 = P_HAUT[2], z = z0 - q.s, p: V3 = [x, Math.min(sol(x, q.g[2]), sol(x, q.d[2])) + 0.02, z], loin = K(d), h: V3 = [M_DEBOUT[0], 6, M_DEBOUT[2]];
  let po: Pose = { ...debout(T, 1.3), y: -0.06 - 0.05 * Math.sin(PI * borne(Math.max(q.hd, q.hg) * 2)), torse: 0.06, tete: regarde(p, FACE_MER, e, h), bg: [-0.28 + 0.22 * Math.sin(q.s * 4), 0.3, -0.35], bd: [-0.35, 0.22, -0.5] }; po = respire(po, T, 1, 0.35);
  const sq = squelette(p, FACE_MER, po, e); po.jg = jambeVers(sq, "g", q.g); po.jd = jambeVers(sq, "d", q.d); po.pg = 0.25 * Math.min(1, q.hg * 6); po.pd = 0.25 * Math.min(1, q.hd * 6);
  void loin; void s; return perso("pere7", p, FACE_MER, po, T < K(d).pas1 ? F("normal", "inquiet", "ferme", [0, 0.1], undefined, 1) : F("normal", "inquiet", "doux", [0, 0.08], undefined, 1), { plus: lampeMain(1) });
}
/** Ceux d'en haut, pour chaque plan de la nuit. */
function enHaut(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), M: V3 = [M_DEBOUT[0], 5, M_DEBOUT[2]];
  const a0 = deb(d, "CRI-1"), crieG = k01(T, a0 + 0.2, a0 + 0.65) * (1 - k01(T, k.finCrie + 0.35, k.finCrie + 0.8)), ouvG = T > k.crie - 0.05 && T < k.finCrie + 0.25 ? dit(d, T, 6, 26, 28) || (bavarde(T, k.crie, k.finCrie) as 0 | 1 | 2) : T > a0 + 0.75 && T <= k.crie - 0.05 ? (Math.sin(T * 9) > -0.6 ? 2 : 1) : 0, tG = regarde(G_HAUT, FACE_MER, ECH.garcon, M);
  const dansBAS = s === "BAS-1", GH = dansBAS ? pDune(3.5, 57.6) : G_HAUT, tour = dansBAS ? 0.12 * Math.sin(T * 1.6) : 0, appel = fen(T, k.papaCrie - 0.55, k.papaCrie - 0.1, k.oublie - 1.0, k.oublie - 0.6) + 0.0, crieP = Math.max(appel, k01(T, k.oublie - 0.42, k.oublie - 0.06) * (1 - k01(T, k.echarpe6 + 1.0, k.echarpe6 + 1.5))), inspire = fen(T, k.oublie - 1.1, k.oublie - 0.7, k.oublie - 0.4, k.oublie - 0.1);
  const garcon = pers(T, "garcon", GH, crieG > 0.4 ? F("plisse", "inquiet", "o") : F("grand", "inquiet", "ferme", [0, 0.1]), { torse: 0.02 + 0.16 * crieG * (0.7 + 0.3 * Math.sin(T * 8)), tete: [tG[0] + (s.startsWith("PAP") ? 0.5 * fen(T, k.papaCrie - 0.4, k.papaCrie, k.oublie - 0.5, k.oublie - 0.1) : 0) + tour, tG[1] - 0.18 * crieG, 0], g: porteVoix(GH, FACE_MER, ECH.garcon, [tG[0], tG[1] - 0.12, 0], 0.12, "g"), d: porteVoix(GH, FACE_MER, ECH.garcon, [tG[0], tG[1] - 0.12, 0], 0.12, "d"), kg: crieG, kd: crieG, ouv: crieG > 0.3 ? ouvG : 0, fort: 0.5, plie: 0.05 * crieG });
  if (s === "PAS-1" || s === "PAS-2" || s === "PAS-4") { const p = pas(d, T); void p; return [papaDescend(d, T, s), pers(T, "garcon", s === "PAS-4" ? pDune(2.5, 61.5) : pDune(3.3, 60.4), F("grand", "inquiet", s === "PAS-4" ? "sourire" : "ferme", [0, 0.1]), { regard: s === "PAS-1" ? [P_HAUT[0] - 0.4, P_HAUT[1] + 2.0, P_HAUT[2] - 3.2] : M, ...coeur(s === "PAS-4" ? pDune(2.5, 61.5) : pDune(3.3, 60.4), FACE_MER, ECH.garcon), fort: 0.4 })]; }
  const tP = regarde(P_HAUT, FACE_MER, ECH.pere7, M), ouvP = T > k.oublie - 0.05 ? dit(d, T, 6, 52, 55) : appel > 0.6 ? bavarde(T, k.papaCrie - 0.1, k.oublie - 1.0) : 0, leve = 1;
  const papa = pers(T, "pere7", P_HAUT, crieP > 0.35 ? F("plisse", "inquiet", "o") : inspire > 0.3 ? F("ferme", "inquiet", "ferme") : F("normal", "inquiet", "ferme", [0, 0.1], undefined, s === "PAP-1" || s === "PAP-2" ? 1 : 0), { torse: 0.02 + 0.2 * crieP - 0.12 * inspire, tete: [tP[0] + (dansBAS ? -0.0 : 0) + (s === "CRI-1" ? -0.32 * (1 - crieP) : 0), tP[1] - 0.2 * crieP - 0.14 * inspire, 0], g: porteVoix(P_HAUT, FACE_MER, ECH.pere7, [tP[0], tP[1] - 0.12, 0], 0.16, "g"), kg: crieP, bd: [-0.3 - 1.75 * (0.25 + 0.75 * crieP) * leve, 0.32, -0.35], fort: 0.35, plie: 0.04 * crieP, ouv: ouvP, plus: lampeMain(1) });
  return [papa, garcon];
}

// ------------------------------------------------------------------ Chapitre 6 : en bas, maman
/** Où la tasse se casse. */
export const CASSE: V3 = [-43.35, 1.76, -5.42];
/** La chute de la tasse : part des mains à « Sa tasse », touche la pierre à « tombée ». Au ralenti. */
export function chuteTasse(d: Donnees, T: number, mains: V3): { p: V3; r: V3; vole: boolean; u: number } { const k = K(d), a = k.tombe + 0.06, b = k.casse, u = borne((T - a) / (b - a)), g = u * (0.35 + 0.65 * u); return { p: [mel(mains[0], CASSE[0], u), mel(mains[1], CASSE[1] + 0.05, g), mel(mains[2], CASSE[2], u)], r: [-1.5 * u, 0.6 * u, -0.7 * u], vole: T < b, u: T - b }; }
/** LE retournement : lacet de son corps (`corps`, rad depuis la mer, vers l'ouest), de sa tête, et azimut de la caméra autour d'elle (0 = côté mer, + = côté est). Partagé avec `plans.ts`. */
export function retournement(d: Donnees, T: number): { corps: number; tete: number; cam: number; leve: number; voit: number } {
  const k = K(d), a = deb(d, "TOURNE"), b = k.et + 0.12, D = PI / 180, c = ES(a - 0.2, b, T), q = ES(a + 0.12, b + 0.25, T);
  return { corps: 108 * D * q, tete: (mel(62, 54, c) - mel(114, -68, c)) * D - 108 * D * q, cam: mel(114, -68, c) * D, leve: k01(T, k.et - 0.35, k.et + 0.45), voit: k01(T, k.et + 0.25, k.et + 0.6) };
}
/** Tourner sur place à petits pas : chaque pied se pose, l'autre se lève (`a` = lacet du corps, `n` = nombre de pas). */
function pieds(p: V3, ry0: number, a: number, max: number, ech: number, pose: Pose, n = 8): Pose {
  const x = borne(a / max) * n, sq = squelette(p, ry0 + a, pose, ech), ang = (c: 0 | 1) => { const i = Math.floor((x + c) / 2), f = (x + c) / 2 - i, u = lisse(borne((f - 0.5) * 2)); return { a: borne((2 * i + 2 * u - c + 0.5) / n, 0, 1) * max, h: Math.sin(PI * u) * 0.07 * (x > 0.02 && x < n - 0.02 ? 1 : 0) }; };
  const P = (c: 1 | -1): V3 => { const q = ang(c > 0 ? 0 : 1), A = ry0 + mel(a, q.a, x > 0.02 && x < n - 0.02 ? 1 : 0); return [p[0] + Math.cos(A) * 0.23 * ech * c, p[1] + q.h, p[2] - Math.sin(A) * 0.23 * ech * c]; };
  return { ...pose, jg: jambeVers(sq, "g", P(1)), jd: jambeVers(sq, "d", P(-1)), pg: 0, pd: 0 };
}
function enBas(d: Donnees, T: number, s: Seg): ActeurM {
  const k = K(d), p = M_DEBOUT, e = ECH.mere, parle = dit(d, T, 6, 34, 41), sec = fen(T, k.secoue - 0.3, k.secoue + 0.05, deb(d, "CRI-4") + 0.1, deb(d, "CRI-4") + 0.6), non = 0.42 * sec * Math.sin((T - k.secoue + 0.3) * 6.6);
  const sac: ActeurM["plus"] = (L, sq) => sacToile(L, sq as Sq, 1), plein = (q: ActeurM["plus"]): ActeurM["plus"] => (L, sq, t) => { sac(L, sq, t); q?.(L, sq, t); };
  const tasse: ActeurM["plus"] = plein((L, sq) => tasse3(L, entreMains(sq as Sq), 0, T, [0, 0, 0], 0));
  const tient = (ry: number, dz = 0): { g: V3; d: V3 } => { const f: V3 = [Math.sin(ry), 0, Math.cos(ry)], r: V3 = [Math.cos(ry), 0, -Math.sin(ry)], C: V3 = [p[0] + f[0] * 0.62, p[1] + 1.36 + dz, p[2] + f[2] * 0.62]; return { g: [C[0] + r[0] * 0.17, C[1], C[2] + r[2] * 0.17], d: [C[0] - r[0] * 0.17, C[1], C[2] - r[2] * 0.17] }; };
  if (s === "TOURNE" || s === "VU") {
    const q = retournement(d, T), vu = s === "VU", ry = vu ? PI - (147 * PI) / 180 : FACE_MER + q.corps, a = q.corps, u = T - deb(d, "TOURNE"), v = T - k.vu;
    let po: Pose = { ...debout(T, 0.7), torse: 0.05 - 0.05 * q.leve, tete: vu ? [0.02, -0.22, 0.02] : [borne(q.tete, -1.0, 0.9), mel(0.3 * (1 - k01(T, k.dos - 0.9, k.dos)), -0.12, q.leve) + 0.02, 0.03], bg: [-0.5 - 0.1 * Math.sin(u * 1.1), 0.12, -1.05], bd: [-0.5, 0.12, -1.05] };
    const main = k01(T, k.et + 0.1, k.et + 0.75); po = respire(po, T, 0.3, 0.32);
    if (vu) { const C = pt(squelette(p, ry, po, e).tete, [0, 0.1, 0.62]); po = saisir(p, ry, e, po, { g: [C[0] + 0.1, C[1] - 0.86, C[2] - 0.02], d: [C[0] - 0.12, C[1] - 0.94, C[2] - 0.02] }, 1); } else if (main > 0) po = mixP(po, { ...po, bg: [-1.05, -0.3, -1.6], bd: [-0.95, -0.3, -1.55] }, main);
    po = vu ? plante(p, ry, e, po) : pieds(p, FACE_MER, a, (108 * PI) / 180, e, po);
    const f = vu ? (v < 0.42 ? F("grand", "haut", "o", [0, -0.15], undefined, 1) : F("grand", "triste", "sourire", [0, -0.15], undefined, 2)) : q.voit > 0.3 ? F("grand", "haut", "o", [0.3, -0.22], undefined, 1) : T < k.dos - 0.35 ? F("bas", "triste", "ferme", [0, 0.1], undefined, 1) : F("normal", "triste", "ferme", [0.16 * q.leve, -0.05], undefined, 1);
    return perso("mere", p, ry, po, f, { plus: sac, ouv: vu && v < 0.42 ? 1 : 0 });
  }
  if (s === "TAS-1") {
    const m = tient(FACE_MER), a = k.tombe, o = k01(T, a, a + 0.28), rec = k01(T, k.casse - 0.05, k.casse + 0.3), ecart: V3 = [m.d[0] + 0.24, m.d[1] + 0.12, m.d[2] + 0.12], ecartG: V3 = [m.g[0] - 0.24, m.g[1] + 0.12, m.g[2] + 0.12];
    return pers(T, "mere", p, F("grand", "haut", "o", [0, 0.1], undefined, 1), { g: vers(m.g, ecartG, o), d: vers(m.d, ecart, o), torse: 0.05 + 0.04 * rec, tete: [-0.2 * rec, 0.12 + 0.35 * rec, 0], fort: 0.2, plus: sac });
  }
  if (s === "PAP-3") { // « …mon écharpe ! » : ses yeux s'ouvrent
    const u = T - k.echarpe6, o = u > 0.34, m = tient(FACE_MER, 0.02), h = k01(T, k.echarpe6 + 0.75, k.echarpe6 + 1.6);
    return pers(T, "mere", p, o ? (u > 1.0 ? F("grand", "haut", "o", [-0.1, 0], undefined, 1) : F("grand", "haut", "ferme", [0, 0], undefined, 1)) : F("ferme", "triste", "ferme", undefined, undefined, 1), { g: m.g, d: m.d, tete: [-0.28 * h, 0.12 * (1 - k01(u, 0.2, 0.5)) - 0.03, 0], torse: 0.04, fort: 0.15, plus: tasse });
  }
  const serre = s === "CRI-3" || s === "CRI-4" ? 0.1 : 0, m = tient(FACE_MER, serre), ferme = s === "CRI-3" || (s === "CRI-4" && T < deb(d, "CRI-4") + 0.25);
  const face = ferme ? F("ferme", "triste", "force", undefined, undefined, 1) : parle ? F("normal", "inquiet", "triste", [0, -0.05], undefined, 1) : s === "CRI-4" ? F("normal", "triste", "triste", [0, -0.05], undefined, 1) : s === "CRI-2" ? F(T > k.crie + 0.75 ? "grand" : "normal", "inquiet", "ferme", [T > k.crie + 0.75 ? 0.22 : 0, 0], undefined, 0) : LOIN;
  const entend = s === "CRI-2" ? k01(T, k.crie + 0.7, k.crie + 1.15) : 0;
  return pers(T, "mere", p, face, { g: m.g, d: m.d, tete: [non + (s.startsWith("BAS") ? 0.08 * Math.sin(T * 0.7) : 0) - 0.0 * entend, (ferme ? 0.22 : 0) - (parle ? 0.05 + 0.03 * Math.sin(T * 9) : 0) - 0.05 * entend, 0.04 * sec], torse: 0.04 + 0.05 * sec, fort: parle ? 0.4 : 0.12, ouv: parle, plus: tasse });
}

// ------------------------------------------------------------------ La foule regarde les vagues
type Spect = { x: number; z: number; i: number; nom?: Nom };
const SPECT: Spect[] = [{ x: -7.75, z: 23.35, i: 4, nom: "perle" }, { x: -6.15, z: 23.3, i: 7 }, { x: -4.15, z: 23.4, i: 2, nom: "facteur" }, { x: -2.15, z: 23.3, i: 9 }, { x: -0.6, z: 23.3, i: 1, nom: "lou" }, { x: 1.0, z: 23.45, i: 12, nom: "glacier" }, { x: 2.65, z: 23.3, i: 3 }, { x: 4.55, z: 23.4, i: 6 }, { x: -6.4, z: 25.4, i: 13 }, { x: -3.2, z: 25.5, i: 0 }, { x: -1.5, z: 25.3, i: 8 }, { x: 1.7, z: 25.5, i: 5 }, { x: 3.4, z: 25.4, i: 11 }];
export const SPECT_LOIN: Passant[] = Array.from({ length: 64 }, (_, i) => { const c = i < 40, x = c ? -46 + 1.0 * i : 6 + 1.35 * (i - 40); return { p: [x + 0.4 * (alea(i * 3) - 0.5), Y_PROM, 23.7 + 1.9 * (i % 3) + 0.3 * alea(i)] as V3, ry: FACE_MER, i: i * 5 + 2, ech: 0.88 + 0.16 * alea(i * 2), bras: i % 3 ? "lampion" as const : "bas" as const, g: i }; }).filter((q) => q.p[0] < -8.4 || q.p[0] > 5.4);
const regardent = (d: Donnees, T: number): ActeurM[] => SPECT.map((q) => {
  const p: V3 = [q.x, Y_PROM, q.z], g = q.i * 1.7, f = [F("grand", "inquiet", "ferme", [0, -0.2]), F("grand", "inquiet", "pince", [0, -0.2]), F("grand", "haut", "ferme", [0, -0.22])][q.i % 3], tremble = 0.03 * Math.sin(T * 6 + g), h = q.i % 4, mains: Pick<O, "bg" | "bd"> = h === 0 ? { bg: [-0.9 + tremble, -0.5, -1.6], bd: [-0.9 - tremble, -0.5, -1.6] } : h === 1 ? { bd: [-1.55, -0.55, -2.1] } : h === 2 ? { bg: [-0.3, 0.2, -0.4], bd: [-0.35, 0.2, -0.45] } : {}, o: O = { ...mains, tete: [0.08 * Math.sin(T * 0.9 + g), -0.42 + 0.02 * Math.sin(T * 1.3 + g), 0], torse: -0.05, fort: 0.3 }; void d;
  return q.nom ? pers(T, q.nom, p, f, o) : hab(T, `s${q.i}`, q.i, p, f, o);
});

// ------------------------------------------------------------------ Les retrouvailles, au bord de l'eau
export const P_RIVE: V3 = sable(-31.5, 4.05), M_RIVE: V3 = sable(-29.95, 4.25), G_RIVE: V3 = sable(-33.75, 5.0);
const J_MAMAN = (d: Donnees) => trajet([[-25.6, 3.7], [-28.4, 4.35], [-29.95, 4.25]], K(d).pieds - 0.55, 1.75, { ryFin: -PI / 2 });
const FACE_P = F("normal", "doux", "sourire", [0, 0.1], undefined, 1);
/** L'écharpe qui descend autour du cou de papa (même dessin que le bisou du ponton, chapitre 2) : `k` 0 = au-dessus de sa tête, 1 = posée. */
function echarpePasse(L: ListeO, sq: Sq, T: number, k: number): void {
  const n = 22, y = mel(1.98, 1.0, k), r = mel(0.5, 0.43, k) + 0.13 * Math.sin(PI * k), P = (u: number): V3 => {
    const v = (u - 0.5) / 0.23, s = Math.sign(v) || 1, w = Math.abs(v); if (w <= 1) { const a = v * 2.35; return [r * 0.98 * Math.sin(a), y + 0.05 * Math.cos(a), -r * Math.cos(a) * 0.92]; }
    const q = (w - 1) * 0.86, a = s * 2.35, x = r * 0.98 * Math.sin(a), z = -r * Math.cos(a) * 0.92; return [x + s * 0.02 + 0.03 * Math.sin(T * 2.6 + s + q * 3), y - 0.06 - q, z + mel(0.02, 0.1, k) + 0.04 * Math.sin(T * 3.1 + q * 2 + s)];
  };
  for (let i = 0; i < n; i++) { const a = P(i / n), b = P((i + 1) / n), D: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...D), pan = i < 5 || i > n - 6; bx(L, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], pan ? [0.25, l + 0.04, 0.08] : [0.12, 0.24, l + 0.05], i === 1 || i === n - 2 ? CREME : ROUGE_ECHARPE, "laine", pan ? [Math.atan2(D[2], -D[1]) * -1, 0, Math.atan2(D[0], -D[1])] : [-Math.asin(borne(D[1] / Math.max(1e-4, l), -1, 1)), Math.atan2(D[0], D[2]), 0], sq.torse, undefined, false); }
}
function rive(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), eP = ECH.pere7, eM = ECH.mere, sac = (x: number): ActeurM["plus"] => (L, sq) => sacToile(L, sq as Sq, x);
  if (s === "RET-2") {
    const bas = k01(T, k.touche - 0.1, k.touche + 0.35) * (1 - k01(T, k.repart + 0.2, k.repart + 0.7)), m = suit(J_MAMAN(d), T, eM, (_x, z) => ySable(z), { amp: 1.0, haut: { torse: 0.08, tete: [0, -0.02, 0] } }), papa = pers(T, "pere7", P_RIVE, bas > 0.4 ? F("bas", "haut", "o") : F("normal", "doux", "sourire", [0, 0.05], undefined, 1), { tete: [mel(-0.5 * k01(T, k.repart + 0.3, k.repart + 0.8), 0, bas), 0.5 * bas + 0.05, 0], bg: [-0.15 - 0.3 * bas, 0.16 + 0.22 * bas, -0.4], bd: [-0.15 - 0.3 * bas, 0.16 + 0.22 * bas, -0.4], torse: 0.03 + 0.1 * bas, plus: undefined });
    return [papa, perso("mere", m.p, m.ry, m.pose, F("joie", "triste", "sourire", undefined, undefined, 2), { plus: sac(1) }), pers(T, "garcon", G_RIVE, F("grand", "haut", "sourire", [0, 0.1]), { regard: vers([P_RIVE[0], 0.3, P_RIVE[2] - 0.5], [m.p[0], 2.2, m.p[2]], 1 - bas), bg: [-0.2, 0.15, -0.5], bd: [-0.2, 0.15, -0.5], fort: 0.35 })];
  }
  if (s === "ECH-3") { // elle la sort de son sac, à pleines mains
    const a = k.sorti - 0.45, plonge = k01(T, a, a + 0.3), sort = k01(T, k.sorti - 0.08, k.sorti + 0.6), ryM = -PI / 2, p = M_RIVE, S = squelette(p, ryM, debout(0), eM), dans0 = pt(S.torse, [-0.6, 0.22, 0.14]), dev = (x: number): V3 => [p[0] - 0.62, p[1] + 1.52, p[2] - x], md = T < k.sorti - 0.08 ? vers([p[0] - 0.1, p[1] + 1.0, p[2] - 0.5], dans0, plonge) : vers(dans0, dev(0.3), sort), mg = vers([p[0] - 0.15, p[1] + 1.0, p[2] + 0.5], dev(-0.3), k01(T, k.sorti + 0.05, k.sorti + 0.55));
    const maman = perso("mere", p, ryM, tenue(T, p, ryM, eM, 0.7, { g: mg, d: md, tete: [0, mel(0.32, -0.02, sort), 0], torse: 0.05 }), sort > 0.6 ? F("joie", "triste", "sourire", undefined, undefined, 2) : F("bas", "doux", "sourire", undefined, undefined, 1), { etat: { saisit: ["echarpe"] }, plus: (L, sq) => { sacToile(L, sq as Sq, 1 - k01(T, k.sorti, k.sorti + 0.3)); if (T < k.sorti - 0.08) return; const g = pt(paume(sq as Sq, "g"), [0, 0, 0]), q = pt(paume(sq as Sq, "d"), [0, 0, 0]), o = k01(T, k.sorti + 0.35, k.sorti + 0.55); echarpeTenue(L, vers([q[0] + 0.05, q[1] - 0.03, q[2] + 0.06], g, o), q, T, 0.05 + 0.13 * sort); } });
    const papa = pers(T, "pere7", P_RIVE, sort > 0.5 ? F("grand", "haut", "o", [0, 0.1], undefined, 1) : FACE_P, { ry: PI / 2 + 0.25, tete: [0, 0.12, 0], bg: [-0.2, 0.12, -0.4 - 0.5 * sort], bd: [-0.2, 0.12, -0.4 - 0.5 * sort], fort: 0.3 });
    return [maman, papa, pers(T, "garcon", G_RIVE, F("joie", "haut", "rire"), { regard: [M_RIVE[0], 2.0, M_RIVE[2]], ...coeur(G_RIVE, FACE_MER, ECH.garcon), fort: 0.4 })];
  }
  // le bisou de plus : mêmes places, même cadre qu'au ponton ; puis le garçon se glisse entre eux
  const tp = k.mise - 0.32, tb = k.bisou - 0.32, passe = k01(T, tp, tp + 0.55), baise = k01(T, tb, tb + 0.32), pl = (a: number, b: number): V3 => [P_RIVE[0] - a, ySable(P_RIVE[2] - b), P_RIVE[2] - b], ry = FACE_MER, pP = P_RIVE, glisse = k01(T, k.bisou + 0.25, k.bisou + 1.0);
  let q: Pose = { ...debout(T, 1.3), bg: [-0.12, 0.12, -0.35], bd: [-0.12, 0.12, -0.35], torse: 0.02, roulis: 0.05 * baise - 0.09 * glisse, tete: [0.1 * baise * (1 - glisse), 0.03 + 0.1 * passe * (1 - baise) + 0.06 * glisse, mel(0.02, 0.2, baise * (1 - glisse))] };
  const pG = vers(pl(1.55, 0.75), pl(-0.6, 0.74), glisse), Gd = squelette(pG, ry, { ...debout(T), y: -0.14 }, ECH.garcon), epaule = glisse;
  if (epaule > 0) q = saisir(pP, ry, eP, q, { d: pt(Gd.torse, [-0.1, 0.96, -0.34]) }, epaule);
  q = flechit(pP, ry, eP, plante(pP, ry, eP, respire(q, T, 1)), 0.1 + 0.06 * baise);
  const papa = perso("pere7", pP, ry, q, baise > 0.4 ? F("joie", "doux", "sourire", undefined, undefined, 1) : F("normal", "doux", "sourire", undefined, undefined, 1), { etat: { touche: ["mere", "garcon"] } });
  const penche = baise * (1 - glisse), pM = pl(-1.2, -0.28), rm = ry + 0.82, S = papa.sq, h = mel(1.98, 1.0, passe); let m: Pose = { ...debout(T, 4), torse: mel(0.05, 0.19, penche), roulis: 0.02 - 0.04 * glisse, tete: [mel(0.1, 0.3, penche) - 0.35 * glisse, mel(-0.14, 0.02, penche) + 0.16 * glisse, mel(0, -0.16, penche)] };
  m = saisir(pM, rm, eM, m, { g: pt(S.torse, [-0.34, h + 0.02, -0.36]), d: pt(S.torse, [-0.42, h - mel(0.05, 0.22, passe), 0.34]) });
  const maman = perso("mere", pM, rm, plante(pM, rm, eM, m), baise > 0.4 && glisse < 0.5 ? F("ferme", "doux", "o", undefined, undefined, 1) : F("joie", "haut", "sourire", undefined, undefined, 1), { etat: { touche: ["pere7", "garcon"] }, plus: (L, sq) => { sacToile(L, sq as Sq, 0); if (passe >= 1) echarpeCouOuPasse(L, S as Sq, T); else echarpePasse(L, S as Sq, T, passe); } });
  const eG = ECH.garcon, garcon = perso("garcon", pG, ry, flechit(pG, ry, eG, plante(pG, ry, eG, { ...debout(T, 2), bg: [mel(-0.2, -0.35, glisse), mel(0.2, 0.75, glisse), -0.7], bd: [mel(-0.2, -0.35, glisse), mel(0.2, 0.75, glisse), -0.7], tete: [mel(-0.55, 0.05, glisse), -0.05, 0.06 * glisse], torse: 0.03 }), 0.14 + 0.1 * Math.sin(PI * glisse) + 0.2 * glisse), glisse > 0.5 ? F("joie", "haut", "sourire") : F("joie", "haut", "rire"), { etat: { touche: ["mere", "pere7"], glisse: true } });
  return [maman, papa, garcon];
}
const echarpeCouOuPasse = (L: ListeO, sq: Sq, T: number): void => echarpePasse(L, sq, T, 1);
void echarpeCou; void cy; void troisCoups;

// ------------------------------------------------------------------ Tout le monde, plan par plan
function calcule(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), a = deb(d, s);
  switch (s) {
    case "MAT-1": case "MAT-2": { const u = T - a, pieds0 = s === "MAT-2" ? fen(u, 0.35, 0.85, 1.9, 2.4) : 0; return [pers(T, "petit", PETIT_BORD, F("normal", "triste", "ferme", [0, 0.02], undefined, 1), { tete: [0.05 * Math.sin(T * 0.7), 0.02 + 0.48 * pieds0, 0], bg: [-0.04, 0.1, -0.15], plie: 0.03 * pieds0, plus: (L, sq) => lampeMorte(L, sq as Sq) })]; }
    case "MAT-3": { const j = J_PETIT(d), m = suit(j, T, ECH.petit, (_x, z) => ySable(z), { amp: 0.95, haut: { tete: [0, 0.2, 0] } }), v = k01(T, j.t1 - 0.2, j.t1 + 0.3), q = tenue(T, m.p, m.ry, ECH.petit, 0.4, { tete: [0.2, 0.5, 0], torse: 0.06 }); return [perso("petit", m.p, m.ry, T > j.t1 - 0.02 ? mixP(m.pose, q, v) : m.pose, F("grand", "triste", "ferme", [0, 0.2], undefined, 1), { plus: (L, sq) => lampeMorte(L, sq as Sq) })]; }
    case "VIL-1": return [...villeAlignee(T, 0), perleAssise(d, T, s), pers(T, "petit", sable(-9.75, 4.75), F("grand", "triste", "ferme", [0, 0.2], undefined, 1), { tete: [0.1, 0.4, 0], plus: (L, sq) => lampeMorte(L, sq as Sq) })];
    case "VIL-2": case "VIL-3": return [...villeAlignee(T, k01(T, k.aiguilles + 0.35, k.aiguilles + 1.15), -13), perleAssise(d, T, s)];
    case "ECH-1": return entree(d, T);
    case "ECH-2": return monte(d, T);
    case "SOIR-1": return lesSoirs(d, T);
    case "THE-1": case "THE-2": return deuxTasses(d, T, s);
    case "NEI-1": case "NEI-2": case "NEI-3": case "NEI-4": case "NEI-5": case "MAI-1": case "MAI-2": return hiver(d, T, s);
    case "DET-1": return deteste(d, T);
    case "DET-2": return [mAssise(T, { face: LOIN, plus: undefined })];
    case "DET-3": return [mAssise(T, { face: LOIN, plus: surGiron }), pers(T, "garcon", G_SABLE, F("normal", "triste", "triste", [0, -0.05], undefined, 1), { regard: [M_ASSISE[0], 4, M_ASSISE[2]], bg: [-0.05, 0.1, -0.25], bd: [mel(-0.05, -1.25, k01(T, a + 1.6, a + 2.5)), 0.05, -0.25], fort: 0.2 })];
    case "RET-2": case "ECH-3": case "ECH-4": case "BIS-1": return rive(d, T, s);
    case "PAS-3": return regardent(d, T);
    case "RET-1": return [...regardent(d, T), ...[]];
    case "BAS-2": case "BAS-3": case "CRI-3": case "CRI-4": case "PAP-3": case "TAS-1": return [enBas(d, T, s)];
    case "CRI-1": case "PAP-1": case "PAP-2": case "PAS-1": case "PAS-2": return enHaut(d, T, s);
    case "PAS-4": return enHaut(d, T, s);
    default: return [enBas(d, T, s), ...enHaut(d, T, s)];
  }
}
let dernier: { d: Donnees; T: number; A: ActeurM[] } | null = null;
export function jeu(d: Donnees, T: number): ActeurM[] { if (dernier && dernier.d === d && dernier.T === T) return dernier.A; const A = avecBarbe(calcule(d, T, H.seg(d, T) as Seg)); dernier = { d, T, A }; return A; }
void FACE;
