/** Lieu « enterrement » : qui est là, où, et ce qu'il fait, à chaque instant. PUR. Un objet tenu est dessiné dans `plus`, à partir des vraies mains. */
import * as THREE from "three";
import { bx, tube, type ListeO } from "../../../atelier/dessin";
import { dit, type Donnees } from "../../../atelier/temps";
import { G, PI, alea, borne, debout, fen, k01, lisse, mel, mixM, mixP, pt, tr, type M4, type Mb, type Pose, type V3 } from "../../../fleurs/poses";
import { assisSur, jambeVers, plante, regarde, respire, saisir, squelette, suit, trajet, type P2 } from "../../../physique/mouvement";
import { ARMAND_NU, ECH, F, FACE, FOSSES, aGenoux, bouquet, casquetteTenue, centreCloche, creuse, deuil, entreMains, habitant, lanterne, parTerre, paume, pelle, pelleObjet, perso, recueilli, voute, xChemin, ySol, type ActeurM, type Face, type Nom, type Passant, type Style } from "../../commun";
import { ARM, MOI, RY_ARM, RY_MOI, jeu as jeuOuverture } from "../colline/jeu";
import { H, K, av, deb, finDe, type Seg } from "./coupe";
import { BAS, PELLE, R_PELLE } from "./decor";
import { gobelet, parapluieTenu, sacoche, thermos, tricot } from "./objets";

type O = { ry?: number; bg?: Mb; bd?: Mb; tete?: [number, number, number?]; regard?: V3; torse?: number; fort?: number; ouv?: 0 | 1 | 2; g?: V3; d?: V3; kg?: number; kd?: number; plus?: ActeurM["plus"]; touche?: string[]; ech?: number; style?: Partial<Style>; dos?: number };
/** Pose debout, pieds plantés ; `g` / `d` : points du monde que touchent les mains ; `dos` : voûte. */
function tenue(T: number, p: V3, ry: number, ech: number, gr: number, o: O): Pose {
  let q: Pose = { ...debout(T, gr), torse: o.torse ?? 0.02 };
  if (o.bg) q.bg = o.bg; if (o.bd) q.bd = o.bd; if (o.dos) q = voute(q, o.dos);
  const b = q.tete ?? [0, 0, 0]; q.tete = o.tete ?? (o.regard ? regarde(p, ry, ech, o.regard) : [0.05 * Math.sin(T * 0.6 + gr), b[1] + 0.02, 0]);
  q = respire(q, T, gr, o.fort ?? 0.06);
  if (o.g) q = saisir(p, ry, ech, q, { g: o.g }, o.kg ?? 1); if (o.d) q = saisir(p, ry, ech, q, { d: o.d }, o.kd ?? 1);
  return plante(p, ry, ech, q);
}
const extra = (o: O): Partial<ActeurM> => ({ ouv: o.ouv, plus: o.plus, etat: { touche: o.touche } }) as Partial<ActeurM>;
const pers = (T: number, nom: Nom, p: V3, face: Face, o: O = {}): ActeurM => { const e = o.ech ?? ECH[nom], ry = o.ry ?? 0; return perso(nom, p, ry, tenue(T, p, ry, e, p[0] * 3 + p[2] * 5, { dos: nom === "armand" ? 0.12 : nom === "dame" ? 0.1 : undefined, ...o }), face, { ...extra(o), ech: e, style: o.style }); };
const E_N = (i: number) => 0.94 + 0.1 * alea(i * 5 + 2);
const noir = (T: number, id: string, i: number, p: V3, face: Face, o: O = {}): ActeurM => { const e = o.ech ?? E_N(i), ry = o.ry ?? 0; return deuil(id, i, p, ry, tenue(T, p, ry, e, i * 1.7, o), face, { ...extra(o), ech: e }); };
const vers = (a: V3, b: V3): number => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** Un point du repère du corps (x à sa gauche, z devant), en monde. */
const dev = (p: V3, ry: number, e: number, q: V3): V3 => pt(tr(null, p, [0, ry, 0], e), q);
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
/** Entre deux repères. */
export function melM(A: M4, B: M4, k: number): M4 { const a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion(), r = new THREE.Quaternion(), s = new THREE.Vector3(), u = new THREE.Vector3(); A.decompose(a, q, s); B.decompose(b, r, u); return new THREE.Matrix4().compose(a.lerp(b, k), q.slerp(r, k), s.lerp(u, k)); }

const FM = FOSSES.maman, CM = centreCloche("maman"), TERRE_P: V3 = [FM.x, 0.4, FM.z];
const JOINT: Mb = [-0.5, -0.42, -0.72];

// ------------------------------------------------------------------ L'assemblée : les mêmes rangs que dans l'ouverture
const PREMIER: V3[] = Array.from({ length: 10 }, (_, i) => [6.8 + i * 1.66 + 0.08 * (alea(i) - 0.5), 0, 2.75 + 0.22 * (alea(i * 3) - 0.5)] as V3), DERRIERE: V3[] = Array.from({ length: 20 }, (_, i) => [7.0 + (i % 10) * 1.5 + (i < 10 ? 0.75 : 0.1) + 0.2 * (alea(i * 5) - 0.5), 0, 4.25 + (i < 10 ? 0 : 1.45) + 0.2 * (alea(i * 7) - 0.5)] as V3);
const COTE: V3[] = Array.from({ length: 12 }, (_, i) => [8.5 - 1.25 * (i % 2) + 0.3 * alea(i), 0, -9.4 + 1.5 * Math.floor(i / 2) + 0.5 * (i % 2)] as V3);
/** Ouverture des parapluies quand les fleurs retombent (`i` = la personne). */
export const ouvre = (d: Donnees, T: number, i: number): number => { const a = K(d).e1 + 0.12 + 0.24 * alea(i * 3 + 1); return k01(T, a, a + 0.36); };
/** Combien de fleurs sur un parapluie ouvert. */
const poids = (d: Donnees, T: number, i: number) => Math.round(9 * borne((T - K(d).e1 - 0.75 - 0.2 * alea(i)) / 0.9));
/** Les rangs du fond, silhouettes en noir (dans `effets`) ; leurs parapluies : `parapluiesFond`. */
export function fond(d: Donnees, T: number, s: Seg): Passant[] {
  if (s === "VIL" || s === "COU" || s === "PLU" || s === "HAB") return [...(s === "HAB" ? DERRIERE.map((p) => [p[0], 0, p[2] + 1.7] as V3) : DERRIERE), ...(s === "HAB" || s === "PLU" ? [] : COTE)].map((p, i) => ({ p, ry: i < 20 ? PI + 0.2 * (alea(i * 3) - 0.5) : vers(p, [FM.x, 0, FM.z]), i: i + 3, ech: 0.95 + 0.12 * alea(i * 2), g: i * 1.7, bras: (s === "PLU" || s === "HAB") && i % 2 ? "chapeau" : "bas", penche: 0 }));
  if (s === "DIT" || s === "CHE" || s === "RIT") return [];
  if (s === "AUB-2") return [];
  if (s.startsWith("AUB") && s !== "AUB-1") return Array.from({ length: 22 }, (_, i) => { const p: V3 = [8.2 + (i % 11) * 1.32 + (i < 11 ? 0.6 : 0) + 0.2 * alea(i), 0, -10.3 - (i < 11 ? 0 : 1.35) - 0.2 * alea(i * 3)]; return { p, ry: 0.5 * vers(p, [FM.x, 0, FM.z + 3]), i: i + 2, ech: 0.98 + 0.12 * alea(i * 2), g: i * 1.7, penche: 0.03 }; });
  if (s === "AUB-1") { const u = (T - deb(d, "AUB-1")) * 1.75; return Array.from({ length: 22 }, (_, i) => { const r = Math.floor(i / 2), x = 0.4 - 1.5 * r - 0.5 * (i % 2) + u + 0.3 * alea(i); return { p: [x, 0, 5.1 + 1.7 * (i % 2) + 0.4 * alea(i * 3)] as V3, ry: PI / 2, i, ech: 0.94 + 0.12 * alea(i), phase: x / 0.33 + i, amp: 0.85, g: i }; }); }
  if (s === "SOI-1") { const u = (T - deb(d, "SOI-1")) * 1.9; return Array.from({ length: 40 }, (_, i) => { const z = 60 + 1.5 * i + 0.5 * alea(i) + u, x = xChemin(z) + 0.95 * (i % 2 ? 1 : -1) + 0.3 * alea(i * 3), dz = 0.4; return { p: [x, ySol(x, z), z] as V3, ry: Math.atan2(xChemin(z + dz) - xChemin(z), dz), i: i + 1, ech: 0.95 + 0.12 * alea(i), phase: z / 0.33 + i * 2, amp: 0.8, bras: i % 3 === 2 ? "bas" as const : "lanterne" as const, g: i }; }); }
  if (s === "MON") { const u = (T - deb(d, "MON")) * 1.9; return Array.from({ length: 26 }, (_, i) => { const z = 57 + 1.45 * Math.floor(i / 2) + 0.4 * alea(i) - u, x = xChemin(z) + 0.9 * (i % 2 ? 1 : -1), dz = 0.4; return { p: [x, ySol(x, z), z] as V3, ry: Math.atan2(xChemin(z - dz) - xChemin(z), -dz), i: i + 1, ech: 0.95 + 0.12 * alea(i), phase: -z / 0.33 + i * 2, amp: 0.8, g: i }; }); }
  return [];
}
/** Une silhouette sur deux tient un parapluie : fermé en canne, ou ouvert sous la pluie de fleurs. */
export function parapluiesFond(L: ListeO, d: Donnees, T: number, s: Seg, gens: Passant[]): void {
  if (!["MON", "VIL", "COU", "PLU", "HAB"].includes(s)) return;
  gens.forEach((q, i) => { if (i % 2 === 0) return; const e = q.ech ?? 1, u = s === "HAB" ? (i % 6 === 1 ? 1 : 0) : s === "PLU" ? ouvre(d, T, i + 20) : 0, bas = dev(q.p, q.ry, e, [-0.76, 1.0, 0.1]), haut = dev(q.p, q.ry, e, [-0.34, 1.62, 0.62]); parapluieTenu(L, m3(bas, haut, u), q.ry, u, u, { n: s === "HAB" ? 9 : poids(d, T, i + 20), g: i * 13, c: i % 3 ? "#2A2A34" : "#38333E" }); });
}
/** Le premier rang, vrais personnages. */
function rang(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d);
  return PREMIER.map((p, i) => {
    const ry = PI + 0.05 * (i - 4.5), e = E_N(i), par = i % 2 === 0, u = s === "PLU" ? ouvre(d, T, i) : 0, a = deb(d, "COU") + 0.05 * (i % 4), tourne = s === "COU" ? k01(T, a, a + 0.4) : s === "PLU" ? 1 : 0, r0 = regarde(p, ry, e, TERRE_P), r1 = regarde(p, ry, e, s === "PLU" ? [FM.x, 3.4, FM.z] : [CM[0], CM[1] + 0.4, CM[2]]);
    const tete: [number, number, number] = [mel(r0[0], r1[0], tourne), mel(0.3, r1[1], tourne), 0], bas: Mb = [-0.06, 0.05, -0.1], main = dev(p, ry, e, [-0.34, 1.62, 0.62]), leve = u > 0.01;
    const etonne = tourne > 0.4, pl = par ? (L: ListeO, sq: ReturnType<typeof squelette>) => parapluieTenu(L, pt(paume(sq, "d"), [0, 0, 0]), ry, u, u, { n: poids(d, T, i), g: i * 13, c: ["#2A2A34", "#3A3440", "#2A3040"][i % 3] }) : undefined;
    return noir(T, `n${i}`, i, p, etonne ? [F("grand", "haut", "ferme"), F("grand", "inquiet", "o"), F("grand", "haut", "pince")][i % 3] : T > k.descendu ? FACE.triste : [FACE.triste, FACE.ferme, FACE.doux][i % 3], { ry, tete, ech: e, bg: par ? [-0.1, 0.05, -0.2] : mixM(JOINT, [-2.3, -0.05, -1.5], s === "PLU" ? k01(T, k.e1 + 0.15, k.e1 + 0.5) * 0.9 : 0), bd: par ? bas : JOINT, ...(leve && par ? { d: main, kd: u } : {}), plus: pl });
  });
}

// ------------------------------------------------------------------ Maman malade ; la montée
export const SEUIL: V3 = [15.35, 0, 41.2];
function malade(d: Donnees, T: number): ActeurM[] {
  const a = deb(d, "MAL"), j = trajet([[13.9, 39.7], [11.8, 40.1], [8.4, 41.0]], a - 0.45, 1.35, { ry0: PI / 2 }), w = suit(j, T, 0.98, () => 0, { haut: { bd: [-0.05, 0.05, -0.12], tete: [0, 0.3, 0], torse: 0.1 } });
  const doc: Style = { peau: "#E2B48C", poil: "#C8C4BC", coupe: "couronne", iris: "#4A3A2A", tenue: "manteau", haut: "#6A5E4E", c2: "#8A7C66", c3: "#4A4034", bas: "#4A443C", pied: "#2A2422", mhaut: "laine", acc: ["chapeau"] };
  const med = { ...habitant("medecin", 8, w.p, w.ry, w.pose, F("bas", "triste", "ferme"), { ech: 0.98, plus: (L, sq) => sacoche(L, tr(null, pt(paume(sq, "d"), [0, 0, 0]), [0, w.ry, 0])) }), style: doc };
  return [pers(T, "moi", SEUIL, F("bas", "triste", "triste"), { ry: -PI / 2 + 0.1, regard: [w.p[0], 1.6, w.p[2]], torse: 0.1, bg: [-0.62, -0.42, -1.3], bd: [-0.62, -0.42, -1.3] }), med];
}
/** Le cercueil porté par les poignées, en ligne droite sur le plateau, jusqu'à l'arche. */
const A0: P2 = [3.75, 50.0], B0: P2 = [-0.35, 36.6], LG = Math.hypot(B0[0] - A0[0], B0[1] - A0[1]), UX = (B0[0] - A0[0]) / LG, UZ = (B0[1] - A0[1]) / LG, RY_C = Math.atan2(UX, UZ), V_C = 1.75;
const ligne = (d: Donnees, lat: number, av0: number) => { const o = (p: P2): P2 => [p[0] + UX * av0 + Math.cos(RY_C) * lat, p[1] + UZ * av0 - Math.sin(RY_C) * lat]; return trajet([o(A0), o(B0)], deb(d, "MON") - 1.6, V_C); };
export function cercueilMonte(d: Donnees, T: number): M4 { const w = suit(ligne(d, 0, 0), T, 1, ySol), y = 0.5 * (ySol(0, w.p[2] + 1.6) + ySol(0, w.p[2] - 1.6)); return tr(null, [w.p[0], y + 1.24 + 0.015 * Math.sin(T * 8.4), w.p[2]], [Math.atan2(ySol(0, w.p[2] + 1.6) - ySol(0, w.p[2] - 1.6), 3.2) * 1, RY_C, 0], undefined, "YXZ"); }
function montee(d: Donnees, T: number): ActeurM[] {
  const C = cercueilMonte(d, T), R: ActeurM[] = [];
  [[1, 1.05], [-1, 1.05], [1, -1.05], [-1, -1.05]].forEach(([c, z], n) => { const w = suit(ligne(d, c * 1.36, z), T, 0.98, ySol, { amp: 0.8, g: n, haut: { tete: [0, 0.16, 0] } }), cote = c > 0 ? "d" : "g", q = saisir(w.p, w.ry, 0.98, w.pose, { [cote]: pt(C, [c * 0.95, -0.02, z]) }, 1); R.push(deuil(`p${n}`, [0, 2, 6, 9][n], w.p, w.ry, q, [FACE.triste, FACE.ferme][n % 2], { ech: 0.98, etat: { touche: ["cercueil"] } })); });
  { const w = suit(ligne(d, 0.1, 3.7), T, ECH.armand, ySol, { amp: 0.7 }); R.push(perso("armand", w.p, w.ry, voute(w.pose, 0.12), FACE.triste)); }
  { const w = suit(ligne(d, 0, -3.3), T, 1, ySol, { amp: 0.35, haut: { tete: [0, 0.3, 0], torse: 0.1 } }); R.push(perso("moi", w.p, w.ry, w.pose, F("bas", "triste", "triste"))); }
  for (let i = 0; i < 4; i++) { const w = suit(ligne(d, i % 2 ? 0.95 : -0.95, -4.9 - 1.7 * Math.floor(i / 2)), T, 0.97, ySol, { amp: 0.5, g: i, haut: { bd: [-0.08, 0.05, -0.1], tete: [0, 0.18, 0] } }); R.push(deuil(`q${i}`, [1, 4, 7, 3][i], w.p, w.ry, w.pose, FACE.triste, { ech: 0.97, plus: (L, sq) => parapluieTenu(L, pt(paume(sq, "d"), [0, 0, 0]), w.ry, 0, 0) })); }
  return R;
}

// ------------------------------------------------------------------ Le cercueil descend, les cordes glissent
/** Hauteur du centre du cercueil : au ras de l'herbe, puis tout doucement vers le fond. */
export const yDescente = (d: Donnees, T: number): number => mel(0.62, -1.55, borne((T - deb(d, "DES") + 0.1) / (finDe(d, "DES") - deb(d, "DES") + 0.9)) ** 1.15);
type Porteur = { p: V3; ry: number; i: number; z: number; c: -1 | 1 };
const PORTEURS: Porteur[] = [{ p: [12.05, 0, -1.35], ry: 1.86, i: 0, z: -2.75, c: -1 }, { p: [12.05, 0, -6.15], ry: 1.28, i: 2, z: -5.05, c: -1 }, { p: [16.3, 0, -3.05], ry: -1.46, i: 6, z: -2.75, c: 1 }, { p: [16.3, 0, -5.2], ry: -1.52, i: 9, z: -5.05, c: 1 }];
/** Les deux mains d'un porteur : la corde file, une main après l'autre. */
export function mainsCorde(d: Donnees, T: number, q: Porteur, n: number): [V3, V3] { const a = deb(d, "DES") - 0.1, f = T > a ? Math.sin((T - a) * 5.2 + n * 0.8) : 0, e = 0.98; return [dev(q.p, q.ry, e, [0.1, 1.22 + 0.1 * f, 0.86 + 0.06 * f]), dev(q.p, q.ry, e, [-0.12, 1.2 - 0.1 * f, 0.52 - 0.06 * f])]; }
export const cordes = (d: Donnees, T: number) => [0, 1].map((k) => ({ z: k ? -5.05 : -2.75, g: mainsCorde(d, T, PORTEURS[k], k), dd: mainsCorde(d, T, PORTEURS[k + 2], k + 2) }));
function descente(d: Donnees, T: number, s: Seg): ActeurM[] {
  const P = PORTEURS.map((q, n) => { const [h1, h2] = mainsCorde(d, T, q, n), e = 0.98; return noir(T, `c${n}`, q.i, q.p, F("bas", "triste", "pince"), { ry: q.ry, ech: e, torse: -0.1, tete: [0, 0.36, 0], fort: 0.2, d: h2, g: h1 }); });
  const doux = 0.13 * Math.sin((T - deb(d, "DES")) * 4.2), A: V3 = [9.85, 0, -3.7], armand = pers(T, "armand", A, FACE.triste, { ry: 1.6, regard: [FM.x, 0, FM.z], ...(s === "DES" ? { bd: [-1.0 + doux, 0.1, -0.75], bg: [-0.2, 0.05, -0.3] } : { bg: JOINT, bd: JOINT }) });
  const moi = pers(T, "moi", MOI, F("bas", "triste", "triste", [0, 0], [], 1), { ry: RY_MOI, tete: [-0.3, 0.42, 0], bg: JOINT, bd: JOINT });
  return [moi, armand, ...P, ...(s === "VIL" ? rang(d, T, s) : [])];
}

// ------------------------------------------------------------------ La pelle : remettre la terre, creuser, creuser encore
export const P_CRE: V3 = [11.95, 0, -1.75], RY_CRE = 1.72;
/** Où la pelle attend, plantée devant lui, au deuxième creusement. */
const PELLE2: V3 = [12.6, 1.9, -1.15];
export const PER = { "CRE-1": 0.92, "CRE-2": 0.9, "CRE-3": 0.62 } as const;
export type Cre = keyof typeof PER;
/** Début du premier coup de pelle de chaque plan. */
export const tCre = (d: Donnees, s: Cre): number => (s === "CRE-2" ? K(d).pelle + 0.22 : deb(d, s) - 0.3);
function creuser(d: Donnees, T: number, s: Cre): ActeurM[] {
  const k = K(d), t0 = tCre(d, s), u = T < t0 ? 0 : ((T - t0) / PER[s]) % 1, pret = s === "CRE-2" ? k01(T, t0 - 0.3, t0 + 0.02) : 1, prend = s === "CRE-2" ? k01(T, k.repris - 0.35, k.repris + 0.05) : 1, tire = s === "CRE-2" ? k01(T, k.pelle - 0.2, t0 + 0.02) : 1;
  let q = creuse(u);
  if (pret < 1) { const crache = 0.12 * Math.sin((T - deb(d, "CRE-2")) * 9) * (1 - prend); let b: Pose = respire({ ...voute(debout(T, 2), 0.12), tete: [0.15 * (1 - prend), 0.12, 0], bg: [-0.8, -0.34 + crache, -1.05], bd: [-0.8, -0.34 - crache, -1.05] }, T, 2, 0.1); if (prend > 0) b = saisir(P_CRE, RY_CRE, ECH.armand, b, { d: [PELLE2[0], 2.05, PELLE2[2]], g: [PELLE2[0], 1.6, PELLE2[2]] }, prend); q = mixP(b, q, pret); }
  q = plante(P_CRE, RY_CRE, ECH.armand, q);
  const armand = perso("armand", P_CRE, RY_CRE, q, s === "CRE-3" ? F("grand", "inquiet", "pince") : s === "CRE-2" ? FACE.calme : FACE.triste, { plus: (L, sq) => { if (tire >= 1) return pelle(L, sq); pelleObjet(L, melM(tr(null, PELLE2, [0.04, 0.4, 0.05]), tr(sq.coudeD, [0, -0.5, 0.04]), tire)); } });
  const moi = pers(T, "moi", MOI, s === "CRE-1" ? F("bas", "triste", "triste", [0, 0], [], 1) : s === "CRE-2" ? F("normal", "inquiet", "ferme") : F("grand", "inquiet", "o"), { ry: RY_MOI, regard: s === "CRE-1" ? TERRE_P : s === "CRE-2" ? m3([ARM[0], 2, ARM[2]], TERRE_P, k01(T, k.creuse - 0.2, k.creuse + 0.4)) : TERRE_P, bg: s === "CRE-3" ? [-0.75, -0.3, -1.2] : JOINT, bd: s === "CRE-3" ? [-0.75, -0.3, -1.2] : JOINT, fort: s === "CRE-3" ? 0.4 : 0.08 });
  return [armand, moi];
}

// ------------------------------------------------------------------ Les fleurs ; la cloche ; la terre remonte
export const P_FLE: V3 = [16.1, 0, -3.3], POSE_F: V3 = [15.12, 0.5, -3.3];
function fleurs(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), ry = -PI / 2, a = deb(d, "FLE"), pose = k01(T, a - 0.35, a + 0.42), quitte = k01(T, a + 0.72, k.la - 0.1), leve = k01(T, k.la - 0.05, k.la + 0.35), frappe = k01(T, k.sonne - 0.06, k.sonne + 0.22), g0 = aGenoux(T, 1);
  const rg = regarde(P_FLE, ry, 1, CM, 1, 1.15), tete: [number, number, number] = [mel(0, rg[0], leve), mel(0.5, -0.05, leve) - 0.05 * frappe, 0], repos = dev(P_FLE, ry, 1, [0, 1.05, 0.62]), h = m3(m3(repos, [POSE_F[0], 0.86, POSE_F[2]], pose), repos, quitte), ec = 0.2;
  let q: Pose = { ...g0, torse: mel(mel(0.16, 0.5, pose), 0.12, quitte) - 0.16 * frappe, tete }; q = respire(q, T, 1, 0.1 + 0.3 * frappe); q = saisir(P_FLE, ry, 1, q, { g: [h[0], h[1], h[2] - ec * -1], d: [h[0], h[1], h[2] - ec] }, 1);
  const lache = T >= a + 0.62;
  return [perso("moi", P_FLE, ry, q, frappe > 0.3 ? F("grand", "haut", "o", [0, 0], [], 1) : leve > 0.5 ? F("grand", "inquiet", "ferme", [0, 0], [], 1) : F("bas", "triste", "triste", [0, 0], [], 1), { posture: "genoux", plus: (L: ListeO, sq: ReturnType<typeof squelette>) => { if (!lache) { const M = entreMains(sq); bouquet(L, tr(M, [0, -0.1, 0.06], [0.5, 0, 0]), 9, ["#FFFFFF", "#F6F2EA", "#F7DC4A"], 0.95); } } } as Partial<ActeurM>), ...(s === "CLO" ? [] : [])];
}
/** Où repose le bouquet lâché par le fils. */
export const lacheFleurs = (d: Donnees): number => deb(d, "FLE") + 0.62;
/** Le fils et Armand debout de part et d'autre, la première fois : personne ne s'y attend (sauf Armand). */
function premiers(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), monte = s === "COU" ? 0 : k01(T, k.dun - 0.05, k.dun + 0.3), gicle = s === "PLU" ? k01(T, k.e1 - 0.02, k.e1 + 0.26) : 0, y = mel(0.6, 3.2, gicle), but: V3 = s === "COU" ? CM : [FM.x, y, FM.z];
  const abri: Mb = [-1.75, -0.5, -1.5], abriD: Mb = [-1.35, -0.45, -1.3];
  return [
    pers(T, "moi", MOI, monte > 0.4 ? F("grand", "haut", "o") : F("grand", "inquiet", "ferme"), { ry: RY_MOI, regard: but, torse: mel(0.02, -0.14, Math.max(monte * 0.6, gicle)), bg: mixM(mixM([-0.1, 0.1, -0.35], [-0.7, 0.3, -1.0], monte), abri, gicle), bd: mixM(mixM([-0.1, 0.1, -0.35], [-0.7, 0.3, -1.0], monte), abriD, gicle), fort: 0.35 * monte }),
    pers(T, "armand", ARM, s === "COU" ? F("normal", "haut", "ferme") : gicle > 0.4 ? F("ferme", "haut", "pince") : F("normal", "haut", "pince"), { ry: RY_ARM, regard: but, bg: mixM([-0.12, 0.05, -0.3], [-1.9, -0.2, -1.6], gicle), bd: [-0.12, 0.05, -0.3], torse: 0.02 - 0.06 * gicle }),
  ];
}
/** Deuxième et troisième fois : les gestes mêmes de l'ouverture, au même instant de l'éruption. */
function reprise(d: Donnees, T: number, s: "REF-2" | "REF-3"): ActeurM[] {
  const k = K(d), A = jeuOuverture(d, borne(T - (s === "REF-2" ? k.e2 : k.e3), -5, 1.6)); if (s === "REF-3") return A;
  const u = k01(T, k.e2 - 0.1, k.e2 + 0.3), h = dev(ARM, RY_ARM, ECH.armand, [-0.62, 1.62, 0.5]);
  return [A[0], pers(T, "armand", ARM, u > 0.4 ? F("grand", "haut", "pince") : F("normal", "inquiet", "ferme"), { ry: RY_ARM, regard: TERRE_P, torse: 0.02 - 0.12 * u, d: h, bg: mixM([-0.12, 0.05, -0.3], [-1.5, 0.1, -1.4], u), plus: (L) => pelleObjet(L, tr(null, [h[0], 1.9, h[2]], [0, RY_ARM, 0])) })];
}

// ------------------------------------------------------------------ « Ici, on a l'habitude »
export const HABITUE: Array<{ x: number; z: number; i: number; assis?: boolean }> = [{ x: 10.35, z: 2.5, i: 7, assis: true }, { x: 11.98, z: 2.35, i: 0, assis: true }, { x: 13.8, z: 2.6, i: 5 }, { x: 15.5, z: 2.55, i: 4 }, { x: 17.16, z: 2.4, i: 2 }, { x: 18.95, z: 2.7, i: 3 }];
export const TASSE: V3 = [12.84, 1.3, 1.78];
function habitude(d: Donnees, T: number): ActeurM[] {
  const k = K(d), a = deb(d, "HAB"), verse = fen(T, k.habitude - 0.55, k.habitude - 0.2, k.habitude + 0.55, k.habitude + 0.85), ferme = 1 - k01(T, k.crie + 0.45, k.crie + 0.9), plie = 1 - k01(T, k.crie + 0.1, k.crie + 0.45);
  return HABITUE.map(({ x, z, i, assis }, n) => {
    const p: V3 = [x, 0, z], ry = PI + 0.08 * (2.5 - n), e = E_N(i), id = `h${n}`, bas = 0.28, face = [F("bas", "doux", "ferme"), F("normal", "doux", "ferme"), F("normal", "haut", "ferme"), F("normal", "plat", "pince"), F("bas", "haut", "ferme"), F("ferme", "haut", "o")][n];
    if (assis) {
      let q = respire(assisSur(T, 0.5, e, n, { bg: [-0.8, -0.1, -1.0], bd: [-0.8, -0.1, -1.0] }), T, n, 0.06);
      if (n === 0) { const f = 0.07 * Math.sin(T * 7), c = dev(p, ry, e, [0, 1.3, 0.72]); q.tete = [0.05 * Math.sin(T), 0.32 - 0.28 * fen(T, a + 0.5, a + 0.8, a + 1.2, a + 1.5), 0]; q = saisir(p, ry, e, q, { g: [c[0] - 0.17, c[1] + f, c[2]], d: [c[0] + 0.17, c[1] - f, c[2]] }, 1); return deuil(id, i, p, ry, q, face, { ech: e, posture: "assis", assise: true, plus: (L: ListeO, sq: ReturnType<typeof squelette>, T2: number) => tricot(L, tr(entreMains(sq), [0, 0, 0.1]), T2) } as Partial<ActeurM> & { ech?: number }); }
      const m = m3([12.72, 1.35, 1.75], [TASSE[0] - 0.08, 1.98, TASSE[2] - 0.06], verse); q.tete = [mel(-0.05, -0.5, verse), 0.12, 0]; q = saisir(p, ry, e, q, { d: m }, 1);
      return deuil(id, i, p, ry, q, face, { ech: e, posture: "assis", assise: true, plus: (L: ListeO, sq: ReturnType<typeof squelette>) => { const h = pt(paume(sq, "d"), [0, 0, 0]); thermos(L, tr(null, h, [0, 0, -1.75 * verse])); if (verse > 0.85) tube(L, [h[0] + 0.33, h[1] - 0.06, h[2]], [TASSE[0] + 0.42, TASSE[1] + 0.06, TASSE[2]], 0.05, "#8A5A2A", "lisse"); } } as Partial<ActeurM> & { ech?: number });
    }
    if (n === 2) return noir(T, id, i, p, face, { ry, ech: e, regard: m3([FM.x, 1.4, FM.z], TASSE, k01(T, k.habitude - 0.7, k.habitude - 0.35)), g: [TASSE[0] + 0.45, TASSE[1], TASSE[2]], bd: [-0.1, 0.05, -0.15], plus: (L, sq) => gobelet(L, tr(null, pt(paume(sq, "g"), [0, 0.06, 0]))) });
    if (n === 3) { const main = m3(dev(p, ry, e, [-0.72, 1.05, 0.15]), dev(p, ry, e, [-0.34, 1.62, 0.62]), ferme); return noir(T, id, i, p, face, { ry, ech: e, tete: [0.1 * Math.sin(T), mel(0.05, -0.25, ferme), 0], d: main, bg: [-0.1, 0.05, -0.2], plus: (L, sq) => parapluieTenu(L, pt(paume(sq, "d"), [0, 0, 0]), ry, ferme, plie, { n: plie > 0.85 ? 11 : 0, g: 5 }) }); }
    if (n === 4) { const r = k01(T, a + 0.25, a + 0.7); return noir(T, id, i, p, face, { ry, ech: e, tete: [mel(0, 0.32, r), mel(0.05, 0.46, r), 0], bg: mixM([-0.1, 0.05, -0.2], [-0.95, -0.42, -1.45], r), bd: G.hanche(), plus: (L, sq) => bx(L, [0, -0.36, 0.0], [0.4, 0.09, 0.43], "#D8B44A", "metal", undefined, sq.coudeG, undefined, false) }); }
    const b = fen(T, a + 1.0, a + 1.45, a + 2.0, a + 2.5); return noir(T, id, i, p, b > 0.3 ? face : F("normal", "plat", "ferme"), { ry, ech: e, tete: [-0.05, mel(0.04, -0.24, b), 0], bd: mixM(JOINT, G.bouche(), b), bg: [-0.5, -0.42, -0.72 - bas], ouv: b > 0.5 ? 2 : 0 });
  });
}

// ------------------------------------------------------------------ Armand rit presque, puis il voit le visage du fils
function rire(d: Donnees, T: number): ActeurM[] {
  const a = deb(d, "RIT"), voit = a + 1.02, r = 1 - k01(T, voit, voit + 0.3), secoue = 0.035 * Math.sin((T - a) * 15) * r, versPelle = 1 - k01(T, a + 0.35, a + 0.75), but = m3([MOI[0], 2.35, MOI[2]], [PELLE[0], 1.6, PELLE[2] + 1], versPelle * 0.0), monte = k01(T, voit + 0.28, voit + 0.66), rg = regarde(ARM, RY_ARM, ECH.armand, but);
  let q = respire(voute({ ...debout(T, 3), torse: 0.02 + secoue - 0.1 * r }, 0.12), T, 3, 0.1); q.tete = [mel(rg[0], -0.75, versPelle * 0.8), rg[1] - 0.12 * r + secoue + 0.16 * (1 - r), 0]; q.bg = mixM(mixM([-0.4, 0.1, -0.6], [-0.9, 0.3, -0.8], r), [-2.62, 0.1, -1.35], monte); q.bd = mixM([-0.12, 0.05, -0.3], G.hanche(), r); q = plante(ARM, RY_ARM, ECH.armand, q);
  const armand = perso("armand", ARM, RY_ARM, q, r > 0.5 ? F("joie", "haut", "rire") : F("normal", "triste", "ferme"), { ouv: r > 0.5 ? (Math.sin((T - a) * 15) > 0 ? 2 : 1) : 0 });
  return [armand, pers(T, "moi", MOI, F("bas", "triste", "triste", [0, 0], [], 1), { ry: RY_MOI, regard: [ARM[0], 2.2, ARM[2]], torse: 0.05, bg: [-0.1, 0.08, -0.3], bd: [-0.1, 0.08, -0.3], fort: 0.25 })];
}
export const P_DIT: V3 = [14.5, 0, -0.95], P_CHE: V3 = [15.02, 0, -0.9];
/** « Elle a quelque chose à te dire, mon garçon. Cherche. » */
function parole(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), che = s === "CHE", p = che ? P_CHE : P_DIT, e = ECH.armand, ry = 1.0, ryM = che ? -0.7 : -0.92, o = dit(d, T, 3, 88, 97), signe = che ? 0 : fen(T, k.dire - 0.75, k.dire - 0.35, k.dire + 0.15, k.dire + 0.55), nod = 0.05 * Math.sin((T - deb(d, "DIT")) * 5.5) * (o ? 1 : 0.2);
  const leve = k01(T, deb(d, "CHE") + 0.1, k.cherche + 0.5), moi = pers(T, "moi", MOI, che ? F("grand", "inquiet", "ferme", [0, 0], [], 1) : T > k.dire ? F("grand", "inquiet", "o", [0, 0], [], 1) : F("bas", "triste", "triste", [0, 0], [], 1), { ry: ryM, tete: che ? [mel(-0.4, -0.1, leve), mel(0.1, -0.08, leve), 0] : [-0.32, mel(0.2, -0.04, k01(T, k.dire - 0.1, k.dire + 0.3)), 0], torse: 0.05, bg: [-0.08, 0.06, -0.25], bd: [-0.08, 0.06, -0.25], fort: 0.2, touche: ["armand"] });
  let q = respire(voute(debout(T, 3), 0.1), T, 3, 0.06); const r = recueilli(q, 1); q = { ...q, tete: [0.42, 0.02 + nod, 0.04], bg: r.bg, bd: r.bd };
  if (signe > 0.01) q.bg = mixM(q.bg, [-0.72, 0.62, -0.4], signe); // il montre la cloche, derrière lui
  if (che) { const ep = pt(moi.sq.torse, [-0.5, 1.2, 0.34]); q = saisir(p, ry, e, q, { g: ep }, k01(T, deb(d, "CHE") - 0.2, deb(d, "CHE") + 0.22)); }
  q = plante(p, ry, e, q);
  return [perso("armand", p, ry, q, F("normal", "doux", "doux"), { ouv: o, style: ARMAND_NU, etat: { touche: ["moi"] }, plus: (L, sq) => casquetteTenue(L, tr(null, pt(paume(sq, "d"), [0, 0.04, 0]), [0, ry, 0], 0.95, "YXZ")) }), moi];
}

// ------------------------------------------------------------------ Le soir : assis par terre, comme au bord d'un lit
export const P_SOIR: V3 = [16.3, 0, -2.75], RY_SOIR = 0.42;
export const LANTERNE_SOIR: V3 = [14.95, 0.95, -1.35];
function soir(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), u = s === "SOI-2" ? k01(T, k.moi + 0.55, k.assis + 0.62) : 1, bute = 0.56, fw = (z: number, x = 0): V3 => dev(P_SOIR, RY_SOIR, 1, [x, 0, z]), p = fw(-bute * u), main = k01(T, k.elle - 0.5, k.elle + 0.05), touche = s === "SOI-2" ? main : 1, parle = dit(d, T, 3, 200, 203);
  const st = respire({ ...debout(T, 1), tete: [0.5, 0.36, 0], bg: JOINT, bd: JOINT }, T, 1, 0.05); let q = mixP(st, { ...parTerre(T), tete: [0, 0, 0] }, u); const creux = Math.sin(PI * u); q = { ...q, torse: (q.torse ?? 0) + 0.3 * creux, bd: mixM(q.bd, [0.5, 0.35, -0.3], creux * 0.8) };
  const leve = s === "SOI-3" ? k01(T, k.maman - 0.4, k.maman) : s === "SOI-4" ? 1 : 0, chute = s === "SOI-4" ? k01(T, k.finPas + 0.35, k.finPas + 1.1) : 0; q.tete = [mel(0.45, mel(0.62, 0.5, chute), Math.max(u * 0.5, leve)), mel(mel(0.36, 0.2, u), mel(0.02, 0.34, chute), leve) + 0.025 * Math.sin(T * 1.1), mel(0, 0.12, Math.max(leve, u * 0.4)) + 0.1 * chute];
  const sq = squelette(p, RY_SOIR, q, 1); q.jg = jambeVers(sq, "g", fw(0, 0.23)); q.jd = jambeVers(sq, "d", fw(0, -0.23)); q.pg = 0; q.pd = 0;
  if (touche > 0.01) q = saisir(p, RY_SOIR, 1, q, { g: [BAS[0] - 0.93, 1.34 + 0.012 * Math.sin(T * 2), -2.86] }, touche);
  return [perso("moi", p, RY_SOIR, q, parle ? F("bas", "triste", "ferme", [0.1, 0], [], 1) : F(chute > 0.5 ? "ferme" : "bas", "triste", "triste", [0.1, 0], [], 1), { ouv: parle, etat: { touche: ["cercueil"] }, ...(u > 0.9 ? { posture: "assis", assise: true } : {}) } as Partial<ActeurM>)];
}
/** Les derniers de la file, tout près : vrais personnages, lanterne à la main. */
function redescend(d: Donnees, T: number): ActeurM[] {
  const a = deb(d, "SOI-1"), pts = (c: number): P2[] => [50, 53, 56, 59, 62, 65, 68, 71].map((z) => [xChemin(z) + c, z] as P2);
  return Array.from({ length: 5 }, (_, i) => { const w = suit(trajet(pts(i % 2 ? 0.8 : -0.8), a - 6.6 + (4 - i) * 0.78 - 0.4, 1.75), T, 0.97, ySol, { amp: 0.5, g: i, haut: { tete: [i === 0 ? -0.9 : 0, 0.12, 0], ...(i % 2 ? {} : { bd: [-0.85, 0.05, -0.3] as Mb }) } }); return deuil(`s${i}`, [4, 1, 9, 3, 0][i], w.p, w.ry, w.pose, FACE.triste, { ech: 0.97, plus: i % 2 ? undefined : (L, sq) => lanterne(L, tr(null, pt(paume(sq, "d"), [0, 0.02, 0])), 1) }); });
}

// ------------------------------------------------------------------ L'aube
export const P_DAME: V3 = [8.15, 0, -0.75], P_ARM_A: V3 = [10.9, 0, -5.2];
/** Le village autour de la tombe, au matin : en demi-cercle derrière la pierre, visages vers nous. */
const MATIN: V3[] = Array.from({ length: 10 }, (_, i) => [8.7 + 1.32 * i, 0, -8.6 - 1.15 * (i % 2) + 0.3 * ((i - 4.5) / 4.5) ** 2 + 0.16 * (alea(i * 3) - 0.5)] as V3);
function arrivee(d: Donnees, T: number): ActeurM[] {
  const a = deb(d, "AUB-1");
  const R = Array.from({ length: 8 }, (_, i) => { const c = i % 2 ? 7.1 : 5.3, x = 7.4 - 1.65 * Math.floor(i / 2) - 0.6 * (i % 2), w = suit(trajet([[x - 3.2, c], [x + 6.4, c - 0.6]], a - 1.9, 1.75), T, E_N(i), () => 0, { amp: 0.6, g: i, haut: { tete: [i % 3 === 0 ? 0.35 : 0, 0.02, 0] }, }); return deuil(`m${i}`, i, w.p, w.ry, w.pose, [FACE.doux, FACE.calme, FACE.etonne, FACE.doux][i % 4], { ech: E_N(i), plus: i % 3 === 1 ? (L, sq) => bouquet(L, tr(null, pt(paume(sq, "g"), [0, 0.05, 0]), [0.3, i, 0]), 6, ["#FFFFFF", "#F7DC4A"], 0.8) : undefined }); });
  return R;
}
function aube(d: Donnees, T: number, s: Seg): ActeurM[] {
  const k = K(d), but: V3 = [FM.x, s === "AUB-5" ? 0.9 : 0.2, mel(FM.z + 2, FM.z - 1, av(d, T, "AUB-4"))], soleil: V3 = [36, 5, 0.5];
  const sourire = k01(T, k.couverture, k.couverture + 0.6);
  const rm = regarde(MOI, RY_MOI, 1, but), moiT: [number, number, number] = [rm[0], rm[1], 0.05 * Math.sin(T * 0.9)];
  const R: ActeurM[] = [];
  if (s === "AUB-5" || s === "AUB-6") { const p: V3 = [16.05, 0, -4.15], ry = -PI / 2, g = aGenoux(T, 1), c = k01(T, deb(d, "AUB-5") + 0.35, deb(d, "AUB-5") + 0.95); let q = respire({ ...g, torse: 0.18, tete: [0.12, mel(0.3, 0.02, c), 0.08] }, T, 1, 0.08); const h = dev(p, ry, 1, [0.05, 0.98, 0.8]); q = saisir(p, ry, 1, q, { d: [h[0], h[1], h[2] - 0.22], g: m3([h[0], h[1], h[2] + 0.22], [15.12, 0.8, -3.95], c) }, 1); R.push(perso("moi", p, ry, q, F("joie", "doux", "sourire", [0, 0], [], 1), { posture: "genoux" } as Partial<ActeurM>)); }
  else R.push(pers(T, "moi", MOI, s === "AUB-2" ? F("bas", "triste", "doux") : sourire > 0.4 ? F("joie", "doux", "sourire", [0, 0], [], 1) : F("bas", "doux", "doux", [0, 0], [], 1), s === "AUB-2" ? { ry: 1.5, regard: soleil, bg: [-0.1, 0.06, -0.2], bd: [-0.1, 0.06, -0.2] } : { ry: RY_MOI, tete: moiT, bg: JOINT, bd: JOINT }));
  { const fin = s === "AUB-5" || s === "AUB-6", pA = fin ? P_ARM_A : ARM; R.push(pers(T, "armand", pA, sourire > 0.5 ? FACE.doux : FACE.calme, { ry: fin ? 1.05 : s === "AUB-2" ? 1.5 : RY_ARM, regard: s === "AUB-2" ? soleil : but, style: ARMAND_NU, bg: [-0.5, -0.5, -0.75], bd: [-0.5, -0.5, -0.75], plus: (L, sq) => casquetteTenue(L, tr(entreMains(sq), [0, 0.04, 0.02])) })); }
  if (s === "AUB-6") { const u = k01(T, k.refuse - 0.3, k.refuse + 0.3), v = k01(T, k.nous - 0.1, k.nous + 0.5), ry = 1.2; R.push(pers(T, "dame", P_DAME, v > 0.5 ? F("grand", "haut", "o", [0, 0], [], 1) : F("normal", "doux", "doux", [0, 0], [], 1), { ry, tete: [mel(0.42, 0.3, v) + 0.03 * Math.sin(T), mel(0.14, -0.02, u), 0.06 * (1 - v)], bg: mixM(JOINT, [-1.05, -0.5, -1.75], v), bd: mixM(JOINT, [-1.05, -0.5, -1.75], v), torse: 0.05 })); }
  if (s !== "AUB-2") MATIN.forEach((p, i) => R.push(noir(T, `a${i}`, i, p, i % 3 === 1 ? F("joie", "doux", "sourire") : i % 3 ? FACE.doux : F("bas", "doux", "doux", [0, 0], [], 1), { ry: 0.6 * vers(p, [FM.x, 0, FM.z + 3]), regard: but, bg: JOINT, bd: JOINT })));
  return R;
}

/** Tout le monde, à l'instant T. */
export function jeu(d: Donnees, T: number): ActeurM[] {
  const s = H.seg(d, T);
  switch (s) {
    case "MAL": return malade(d, T);
    case "MON": return montee(d, T);
    case "VIL": case "DES": return descente(d, T, s);
    case "CRE-1": case "CRE-2": case "CRE-3": return creuser(d, T, s);
    case "FLE": case "CLO": return fleurs(d, T, s);
    case "COU": case "PLU": return [...premiers(d, T, s), ...rang(d, T, s)];
    case "REF-1": return premiers(d, T, s);
    case "REF-2": case "REF-3": return reprise(d, T, s);
    case "HAB": return habitude(d, T);
    case "RIT": return rire(d, T);
    case "DIT": case "CHE": return parole(d, T, s);
    case "SOI-1": return redescend(d, T);
    case "SOI-2": case "SOI-3": case "SOI-4": return soir(d, T, s);
    case "AUB-1": return arrivee(d, T);
    default: return aube(d, T, s);
  }
}
export { ARM, MOI, R_PELLE, lisse };
