/** Lieu « lumiere » : qui est là, plan par plan (acteurs), et où sont les objets que leurs mains tiennent. PUR. */
import type { Donnees } from "../../../atelier/temps";
import { suit, trajet } from "../../../physique/mouvement";
import { FOULE, GENS, MARIE, femme, jupeLongue, medailleOr, tubeRadium } from "../../commun";
import { TUBE_V, RAMBARDE } from "./decor-a";
import { BOITE, CAHIER_L, PLACES, SCENE, SIEGE_L, VIDE, couvercleM, pocheLuit } from "./decor-b";
import { MARIA_Z, TABLEAUX, Y } from "./decor-c";
import { K, deb, fin, H, type Seg } from "./coupe";
import { F, PI, alea, assis, borne, bx, cligne, fen, k01, livreFerme, loc, mel, plume, pt, respire, saisir, sp, squelette, tient, tr, tube, type ActeurM, type Face, type ListeO, type M4, type Style, type V3 } from "./outils";

type Sq = ActeurM["sq"];
// ------------------------------------------------------------------ Styles et visages
/** Vers 1921 : le manteau sombre par-dessus la robe noire. */
const MANTEAU: Style = { ...MARIE.age, tenue: "manteau", haut: "#4A4654", bas: "#2E2B36", c2: "#8E8494", c3: "#6A5A66", acc: ["lunettes"] };
const BLOUSE: Style = { ...MARIE.blouse, acc: ["lunettes"] };
const AGE = ["rides"] as const, LASSE = ["rides", "cernes"] as const;
const V = {
  regarde: F("grand", "doux", "doux", [0, 0.2], [...AGE]), calme: F("normal", "plat", "ferme", undefined, [...AGE]), triste: F("normal", "triste", "doux", undefined, [...AGE]), poche: F("bas", "triste", "pince", undefined, [...AGE]), sourit: F("normal", "doux", "sourire", undefined, [...AGE, "joues"]),
  lasse: F("bas", "triste", "ferme", undefined, [...LASSE]), dort: F("ferme", "triste", "ferme", undefined, [...LASSE]), pensive: F("normal", "inquiet", "ferme", [-0.2, 0], [...LASSE]),
};
const oeil = (f: Face, T: number, g = 0): Face => (cligne(T, g) ? { ...f, yeux: "ferme" } : f);
export const EM_ = 0.97, EE = 0.72;

// ------------------------------------------------------------------ Le tube de main en main
type Passeur = { style: Style; ech: number; femme?: boolean; face: Face };
const PASSEURS: Passeur[] = [
  { style: { peau: "#EBC09A", iris: "#4A5A6A", poil: "#8E8478", coupe: "couronne", tenue: "salopette", haut: "#B8C4D0", bas: "#3E5A7E", pied: "#3A2A20", c2: "#E8E0D0" }, ech: 1.02, face: F("grand", "haut", "sourire", undefined, ["moustache", "rides"]) },
  { style: { peau: "#C98A5E", iris: "#3A2A1E", poil: "#2A1E1A", coupe: "chignon", tenue: "chemise", haut: "#C8683E", bas: "#8A4430", pied: "#2A201A", c2: "#F2E4C8" }, ech: 0.96, femme: true, face: F("grand", "doux", "sourire", undefined, ["joues"]) },
  { style: { peau: "#F2D2B4", iris: "#5A7A8A", poil: "#C88A46", coupe: "petard", tenue: "pull", haut: "#D8A848", bas: "#5A4A3E", pied: "#3A2A20", c2: "#F0E6D0" }, ech: 0.72, face: F("grand", "haut", "rire", undefined, ["joues", "taches"]) },
  { style: { peau: "#F0D0B0", iris: "#4A5A4A", poil: "#D8D4CC", coupe: "chignon", tenue: "chemise", haut: "#7A5A8E", bas: "#5E4470", pied: "#2A201A", c2: "#EDE4F0", acc: ["lunettes"] }, ech: 0.93, femme: true, face: F("normal", "haut", "doux", undefined, ["rides", "joues"]) },
  { style: { peau: "#8A5A3E", iris: "#2A1E16", poil: "#1E1816", coupe: "court", tenue: "costume", haut: "#3E5A6E", bas: "#34495A", pied: "#1E1A1A", c2: "#FFFFFF", c3: "#C8883A", acc: ["noeud"] }, ech: 1.03, face: F("grand", "haut", "sourire", undefined, ["joues"]) },
];
const XP = (i: number) => (i - 2) * 1.84, ZP = 2.5;
/** Centre du tube pendant la chaîne : avance, avec un petit temps dans chaque main. */
export function tubeChaine(d: Donnees, T: number): V3 {
  const k = K(d), u = borne((T - k.passe0) / (k.passe1 - k.passe0)), v = mel(-0.18, 4.05, u), n = Math.floor(v), q = v - n, X = n + q - 0.09 * Math.sin(2 * PI * q), x = XP(X);
  const hy = (i: number) => (i === 2 ? 1.22 : 1.6), i = borne(Math.floor(X), 0, 3), y = mel(hy(i), hy(i + 1), k01(X - i, 0.25, 0.75));
  return [x, y + 0.05 * Math.sin(PI * q), ZP + 0.66];
}
const chaine = (d: Donnees, T: number): ActeurM[] => { const P = tubeChaine(d, T); return PASSEURS.map((q, i) => { const dx = P[0] - XP(i), pres = Math.exp(-dx * dx * 1.2); return tient(T, `passeur${i}`, q.style, pres > 0.3 ? q.face : { ...q.face, bouche: "doux", yeux: "normal" }, [XP(i), 0, ZP], 0, { ech: q.ech, femme: q.femme, g: i * 2.1, regard: [mel(P[0], XP(i), 0.35), P[1] + 0.1, P[2] + 1.0], kd: fen(dx, -1.22, -0.84, 0.0, 0.3), kg: fen(dx, -0.3, 0.0, 0.84, 1.22), md: [P[0] - 0.1, P[1] - 0.12, P[2] - 0.06], mg: [P[0] + 0.1, P[1] + 0.12, P[2] - 0.06], touche: PASSEURS.map((_, j) => `passeur${j}`), torse: 0.03 + 0.03 * pres }); }); };

// ------------------------------------------------------------------ Les mains abîmées
/** Petits pansements de toile et crevasses sur une main (repère du coude). */
function pansements(L: ListeO, M: M4, s: number): void {
  const B = (p: V3, t: V3, c: string, r?: V3) => bx(L, p, t, c, "tissu", r, M, undefined, false);
  for (let i = 0; i < 3; i++) for (const q of [-1, 1]) B([(-0.08 + i * 0.08), -0.475, q * 0.012 + 0.01], [0.008, 0.094, 0.334], "#DDB696");
  B([s * 0.118, -0.466, 0.07], [0.09, 0.112, 0.226], "#F4ECD8"); B([-s * 0.04, -0.47, 0.115], [0.086, 0.108, 0.136], "#E9DEC6"); for (const z of [0.0, 0.06, 0.12]) B([s * 0.118, -0.466, z + 0.02], [0.093, 0.115, 0.008], "#D6CAB0"); B([-s * 0.13, -0.405, 0.2], [0.122, 0.06, 0.145], "#F4ECD8", [0.3, 0, 0]);
  for (const [x, y] of [[0.05, -0.39], [-0.1, -0.42], [0.0, -0.36]]) for (const z of [0.178, -0.158]) B([x, y, z], [0.055, 0.012, 0.006], "#B0705A", [0, 0, 0.5 * (x > 0 ? 1 : -1)]);
}
const trembl = (T: number, k: number): V3 => [0.013 * k * Math.sin(T * 47) + 0.008 * k * Math.sin(T * 31), 0.012 * k * Math.sin(T * 53 + 1), 0.012 * k * Math.sin(T * 43 + 2)];
/** Ligne écrite 0..1 et pointe de la plume. */
export const ecrit = (d: Donnees, T: number): number => k01(T, deb(d, "MAI-1") + 0.1, K(d).calme + 0.1) * 0.86;
export function pointe(d: Donnees, T: number): V3 { const q = ecrit(d, T), k = 1 - 0.7 * k01(T, K(d).calme, K(d).calme + 0.4), v = trembl(T, k); return [CAHIER_L[0] + 0.285 + (0.42 - 0.81 * q) * 0.55 + v[0], CAHIER_L[1] + 0.082 + Math.max(0, v[1]), CAHIER_L[2] + 0.034 + v[2]]; }
/** La plume part de la pointe vers la main. */
const PLUME_R: V3 = [-0.42, 0, 0.34];
function bureau(d: Donnees, T: number): ActeurM {
  const k = K(d), M2 = T >= deb(d, "MAI-2"), P = pointe(d, T), c = k01(T, k.calme, k.calme + 0.38), S: V3 = [SIEGE_L[0], 0, SIEGE_L[2] + 0.06];
  const D: V3 = [P[0] - 0.1, P[1] + 0.235, P[2] - 0.13], G: V3 = [mel(0.3, D[0] + 0.25, c), mel(1.38, D[1] + 0.07, c) + 0.1 * Math.sin(PI * c), mel(-0.42, D[2] + 0.03, c)];
  const cl = k01(T, k.ferme, k.ferme + 0.25), sq0 = (L: ListeO, sq: Sq) => { pansements(L, sq.coudeG, 1); pansements(L, sq.coudeD, -1); };
  if (!M2) return assis(T, "marie", BLOUSE, V.lasse, S, 0, 0.46, { femme: true, ech: EM_, tete: [0.12, 0.3, 0], torse: 0.02, md: D, mg: G, plus: sq0 });
  return assis(T, "marie", BLOUSE, cl > 0.5 ? V.dort : V.lasse, S, 0, 0.46, { femme: true, ech: EM_, tete: [0.24 + 0.05 * cl, 0.1 + 0.22 * k01(T, k.ferme, k.ferme + 1.1), 0.05 * cl], torse: 0.06 + 0.07 * k01(T, k.ferme, k.ferme + 1.2), md: [-0.62, 1.33, -0.36], mg: [-0.3, 1.38, -0.34], plus: sq0 });
}
/** Debout à la fenêtre : la poche luit, elle ne regarde pas. */
const pocheM = (sq: Sq): M4 => tr(sq.torse, [0.24, 0.63, 0.29]);
function fenetreM(d: Donnees, T: number, s: Seg): ActeurM {
  const k = K(d), J = trajet([[2.95, -2.3], [1.95, -1.62]], deb(d, "MAI-3") - 0.35, 0.95, { ryFin: -0.4 }), m = suit(J, T, EM_, () => 0, { amp: 0.15, haut: { tete: [mel(-0.1, 0.12, k01(T, J.t1, J.t1 + 0.8)), 0.06, 0] } }), M3 = s === "MAI-3", u = M3 ? 1 : k01(T, k.ajoute - 0.05, k.ajoute + 0.45);
  const q = squelette(m.p, m.ry, m.pose, EM_), po = pocheM(q), base = { g: loc(m.p, m.ry, [0.13, 1.2, 0.5]), d: loc(m.p, m.ry, [-0.1, 1.16, 0.5]) }, tubeH = pt(po, [0.085, 0.24 + 0.3 * (1 - u), 0.17]);
  const kk = M3 ? 0 : k01(T, k.ajoute - 0.62, k.ajoute - 0.08) * (1 - k01(T, k.ajoute + 0.5, k.ajoute + 0.85)), bas: V3 = M3 ? base.g : loc(m.p, m.ry, [0.62, 0.98, 0.42]), g: V3 = [mel(bas[0], tubeH[0], kk), mel(bas[1], tubeH[1], kk), mel(bas[2], tubeH[2], kk)];
  const dr: V3 = M3 ? base.d : loc(m.p, m.ry, [-0.62, 0.98, 0.42]);
  const pose = saisir(m.p, m.ry, EM_, respire(m.pose, T, 1, 0.1), { g, d: dr }, 1);
  return femme("marie", m.p, m.ry, EM_, pose, BLOUSE, oeil(V.pensive, T, 3), { plus: (L, sq) => { pansements(L, sq.coudeG, 1); pansements(L, sq.coudeD, -1); if (M3 || kk > 0.98 || T > k.ajoute + 0.4) pocheLuit(L, pocheM(sq as Sq), T, 3, 1, u); else { pocheLuit(L, pocheM(sq as Sq), T, 2, 1, 1); tubeRadium(L, tr(null, [g[0], g[1] - 0.2, g[2] - 0.05], [0, m.ry, -0.11], 0.6), T, 1); } }, etat: { touche: ["marie"] } });
}

// ------------------------------------------------------------------ Stockholm
const savant = (i: number): { s: Style; f: boolean } => { const f = alea(i * 5) > 0.55, c = FOULE.haut[(i * 3) % 7]; return { f, s: { peau: FOULE.peau[i % 4], iris: "#4A4A52", poil: FOULE.poil[(i * 5) % 6], coupe: f ? "chignon" : (["court", "degrade", "couronne"] as const)[i % 3], tenue: f ? "chemise" : "costume", haut: f ? ["#8A3A4E", "#3E6A7E", "#6A4A7E", "#A8803E"][i % 4] : c, bas: f ? ["#8A3A4E", "#3E6A7E", "#6A4A7E", "#A8803E"][i % 4] : c, pied: "#16161A", c2: f ? "#EDE2CC" : "#FFFFFF", c3: "#F2EEE4", acc: f ? undefined : ["noeud"] } }; };
const clape = (T: number, g: number) => 0.5 + 0.5 * Math.sin(T * 17 + g * 2.3);
const salle = (T: number): ActeurM[] => PLACES.map((p, i) => { const { s, f } = savant(i), c = clape(T, i); return assis(T, `public${i}`, s, F("joie", "haut", "sourire"), [p[0], 0, p[2] - 0.03], PI, 0.46, { femme: f, figurant: true, g: i, bg: [-1.15, -0.34 + 0.16 * c, -0.85], bd: [-1.15, -0.34 + 0.16 * c, -0.85], regard: [mel(p[0], 0, 0.6), 3, SCENE.z] }); });
const jury = (T: number): ActeurM[] => Array.from({ length: 6 }, (_, i) => { const { s } = savant(i * 2 + 40), c = clape(T, i + 30), x = -5 + i * 2; return assis(T, `jury${i}`, { ...s, coupe: i % 2 ? "couronne" : "court", tenue: "costume", haut: "#24242E", bas: "#24242E", acc: ["noeud"], c2: "#FFFFFF", c3: "#F2EEE4" }, F("normal", "haut", "sourire", undefined, i % 2 ? ["moustache"] : ["rides"]), [x, SCENE.y, -9.44], 0, 0.46, { figurant: true, g: i, bg: [-1.1, -0.34 + 0.15 * c, -0.9], bd: [-1.1, -0.34 + 0.15 * c, -0.9], regard: [0, 3, -5] }); });
function laureat(T: number, id: "irene" | "frederic", x: number, face: Face, h: number, regard: V3): ActeurM {
  const st = id === "irene" ? GENS.ireneNobel : GENS.frederic, e = id === "irene" ? 0.97 : 1.03, p: V3 = [x, SCENE.y, SCENE.z], c: V3 = [x, SCENE.y + h * e, SCENE.z + 0.6 * e];
  return tient(T, id, st, face, p, 0, { femme: id === "irene", ech: e, g: id === "irene" ? 1 : 3, regard, mg: [c[0] + 0.2, c[1] - 0.1, c[2] - 0.06], md: [c[0] - 0.2, c[1] - 0.1, c[2] - 0.06], plus: (L) => { const M = tr(null, c, [-0.16, 0, 0]); bx(L, [0, 0, -0.05], [0.56, 0.5, 0.07], "#7A2A34", "cuir", undefined, M, undefined, false); bx(L, [0, 0, -0.012], [0.5, 0.44, 0.02], "#2A3A6A", "tissu", undefined, M, undefined, false); medailleOr(L, tr(M, [0, 0, 0.02]), 0.46); } });
}

// ------------------------------------------------------------------ Le Panthéon, 1995 : quelques visiteurs, de face, loin derrière
const visiteurs = (T: number, z: number, y = 0): ActeurM[] => Array.from({ length: 6 }, (_, i) => { const en = i === 2 || i === 3, f = i % 2 === 0; return tient(T, `visiteur${i}`, { peau: FOULE.peau[(i * 3) % 4], iris: "#4A4A52", poil: ["#2A2420", "#8A5A34", "#3A2E24", "#C89A5A", "#B8B2A8", "#4E3A2A"][i], coupe: f ? (["carre", "couettes", "long"] as const)[(i / 2) % 3] : (["court", "degrade", "court"] as const)[(i - 1) / 2], tenue: "manteau", haut: ["#5A6E8E", "#8A4A4E", "#C89A4A", "#4E7266", "#6A5A7E", "#7A6A5A"][i], bas: "#34384A", pied: "#241E1E", c2: "#E8E0D2" }, F("normal", "doux", "ferme"), [[-4.5, -2.65, -1.05, 0.4, 1.95, 3.85][i], y, z + 0.35 * (i % 2)], 0.04 * (2.5 - i), { ech: en ? 0.7 : 0.98, figurant: true, g: i * 1.7, regard: [0.4, 1.4, z + 6], bg: [-0.12, -0.12, -0.72], bd: [-0.12, -0.12, -0.72] }); });

// ------------------------------------------------------------------ L'archiviste aux gants blancs
const ARCHI: Style = { peau: "#8A5A3E", iris: "#3A2A1E", poil: "#1E1A1A", coupe: "degrade", tenue: "blouse", haut: "#BECAD6", bas: "#2E3A4E", pied: "#1E1E26", c2: "#E8EDF2", acc: ["lunettes"] };
const gants = (L: ListeO, sq: Sq) => { for (const [M, s] of [[sq.coudeG, 1], [sq.coudeD, -1]] as Array<[M4, number]>) { bx(L, [0, -0.43, 0.01], [0.345, 0.19, 0.355], "#E4E8E8", "tissu", undefined, M, undefined, false); bx(L, [0, -0.32, 0], [0.44, 0.1, 0.45], "#D4DADC", "tissu", undefined, M, undefined, false); bx(L, [-s * 0.13, -0.4, 0.2], [0.13, 0.15, 0.15], "#E4E8E8", "tissu", [0.3, 0, 0], M, undefined, false); } };
/** Sonde du compteur (bout sensible), tenue de la main gauche. */
export const sonde = (d: Donnees, T: number): V3 => { const k = k01(T, deb(d, "CAH-2"), K(d).crache); return [mel(0.5, 0.2, k), mel(1.72, 1.67, k) + 0.012 * Math.sin(T * 2), mel(-0.34, -0.12, k)]; };
function archiviste(d: Donnees, T: number, s: Seg): ActeurM {
  const k = K(d);
  if (s === "CAH-1") { const M = couvercleM(0.82 * k01(T, k.couvercle, k.couvercle + 0.95)); return tient(T, "archiviste", ARCHI, F("bas", "plat", "ferme"), [BOITE[0], 0, -1.08], 0, { md: pt(M, [-0.64, 0.02, -0.5]), mg: pt(M, [0.64, 0.02, -0.5]), tete: [0, 0.4, 0], torse: 0.1, plus: gants }); }
  const S = sonde(d, T), a = k01(T, k.crache, k.arret), b = k01(T, k.arret, k.arret + 0.35);
  const D: V3 = [mel(-0.98, -0.72, a) - 0.1 * b, mel(2.2, 2.02, a) + 0.16 * b, mel(-0.42, -0.12, a) - 0.26 * b];
  return tient(T, "archiviste", ARCHI, b > 0.4 ? F("grand", "inquiet", "pince", [0.3, 0.3]) : a > 0.2 ? F("normal", "inquiet", "ferme", [0.3, 0.4]) : F("bas", "plat", "ferme"), [-0.3, 0, -1.12], 0.12, { md: D, mg: [S[0] + 0.02, S[1], S[2] - 0.06], tete: [mel(0.12, 0.42, b), mel(0.3, 0.08, b), 0], torse: 0.1 - 0.06 * b, plus: gants });
}

// ------------------------------------------------------------------ La petite Maria
const livreM = (sq: Sq): M4 => tr(sq.torse, [0.13, 0.42, 0.37], [0, 0, 0.1]);
/** Tient son livre du bras gauche ; la main droite fait ce qu'on lui demande (`d` = point du monde, `kd`). */
function maria(T: number, p: V3, ry: number, face: Face, tete: [number, number, number], o: { d?: V3; kd?: number; torse?: number; plus?: (L: ListeO, sq: Sq) => void } = {}): ActeurM {
  const b = tient(T, "maria", MARIE.enfant, face, p, ry, { ech: EE, tete, torse: o.torse ?? 0.02, g: 2 }), M = livreM(b.sq);
  const pose = saisir(p, ry, EE, b.pose, { g: pt(M, [-0.02, -0.12, 0.12]) }, 1), pose2 = o.d ? saisir(p, ry, EE, pose, { d: o.d }, o.kd ?? 1) : pose;
  return femme("maria", p, ry, EE, pose2, MARIE.enfant, face, { bord: "#5A6A96", plus: (L, sq) => { livreFerme(L, livreM(sq as Sq)); o.plus?.(L, sq as Sq); } });
}
export const MAR1: V3 = [-0.7, Y, 1.75], MAR2: V3 = [0, Y, 0.78], MAR3: V3 = [0, Y, MARIA_Z];
/** Creux de la main droite, là où brille la petite lumière. */
export const PAUME: V3 = [-0.27, Y + 0.86, MARIA_Z + 0.5];
const VM = { attend: F("grand", "inquiet", "ferme", undefined, ["joues"]), leve: F("grand", "doux", "doux", [0, -0.4], ["joues"]), decide: F("normal", "colere", "pince", undefined, ["joues"]), nous: F("grand", "doux", "doux", undefined, ["joues"]), sourit: F("grand", "doux", "sourire", undefined, ["joues"]) };
/** Les enfants de la rue, un par tableau. */
const enfants = (T: number, t0: number): ActeurM[] => TABLEAUX.map(([x, z], i) => { const s = Math.sign(x), p: V3 = [x - s * 1.62, Y, z + 0.45], u = k01(T, t0 + -z / 30, t0 - z / 30 + 0.5); const M: V3 = [p[0] + s * 0.62, Y + 1.55 + 0.05 * Math.sin(T * 2 + i), z + 0.42]; return tient(T, `enfant${i}`, { peau: ["#F2D2B4", "#C98A5E", "#EBC09A", "#8A5A3E", "#F4D6BC"][i], iris: "#4A3A2E", poil: ["#C88A46", "#2A1E1A", "#1E1A1A", "#1A1614", "#8A5A34"][i], coupe: (["couettes", "court", "carre", "afro", "tresses"] as const)[i], tenue: (["robe", "pull", "salopette", "hoodie", "robe"] as const)[i], haut: ["#D86A5A", "#4A7AA8", "#E8B84A", "#5A8A6A", "#7A5AA0"][i], bas: ["#D86A5A", "#3A4458", "#4A6A9A", "#3A3A48", "#7A5AA0"][i], pied: "#3A2A24", c2: "#F6EEDC" }, u > 0.5 ? F("joie", "haut", "rire", undefined, ["joues"]) : F("grand", "haut", "sourire", undefined, ["joues"]), p, -s * 0.12, { ech: 0.66 + 0.05 * (i % 3), figurant: true, g: i * 2.2, ...(s > 0 ? { mg: M } : { md: M }), regard: [0, 2.0, z + 8] }); });

const jouer = (d: Donnees, T: number): ActeurM[] => {
  const s = H.seg(d, T), k = K(d), a = deb(d, s), b = fin(d, s);
  switch (s) {
    case "GRA-1": {
      const J = trajet([[5.3, 1.95], [0.75, 1.5]], a - 0.55, 1.62, { ryFin: -PI * 0.6 }), m = suit(J, T, EM_, () => 0, { amp: 0.7, regard: [-1.9, 1.7, 0.6] });
      const J2 = trajet([[14.2, 2.25], [6.4, 2.2]], a - 1, 1.25), n = suit(J2, T, 1.03, () => 0, { amp: 0.6 });
      return [femme("marie", m.p, m.ry, EM_, m.pose, MANTEAU, oeil(V.regarde, T, 1)), { ...tient(T, "passant", { ...GENS.ostwald }, F("normal", "plat", "ferme"), n.p, n.ry, { figurant: true, ech: 1.03 }), pose: n.pose, sq: squelette(n.p, n.ry, n.pose, 1.03) }];
    }
    case "GRA-2": return [];
    case "GRA-3": {
      const p: V3 = [0.42, 0, 1.12], u = k01(T, k.poches, k.poches + 0.42), w = k01(T, k.poches + 0.62, k.poches + 1.0), P = (q: number): V3 => loc(p, PI, [q * (0.5 + 0.12 * u), 1.06 + 0.03 * u, 0.42 + 0.06 * u]);
      const f = w > 0.5 ? V.triste : u > 0.2 ? V.poche : V.regarde, R: V3 = [mel(TUBE_V[0], 0.15, w), mel(1.5, 1.98, w), mel(-0.72, -2.3, w)];
      return [tient(T, "marie", MANTEAU, oeil(f, T, 4), p, PI, { femme: true, ech: EM_, regard: R, mg: P(1), md: P(-1), kg: k01(T, k.poches - 0.5, k.poches - 0.1), kd: k01(T, k.poches - 0.45, k.poches - 0.05), plus: (L, sq) => { if (u > 0.03) for (const c of [-1, 1]) { const N = tr((sq as Sq).bassin, [c * 0.4, 0.06, 0.34], [-0.5 * u, c * 0.3 * u, c * 0.34 * u]); bx(L, [0, -0.13 * u, 0.02], [0.26, 0.28 * u, 0.07], "#E6DECE", "tissu", undefined, N, undefined, false); bx(L, [0, -0.27 * u, 0.02], [0.2, 0.05, 0.08], "#D2C8B4", "tissu", undefined, N, undefined, false); } } })];
    }
    case "AME-2": {
      const w = k01(T, k.sourire, k.sourire + 0.4), R: V3 = [mel(-6, 1.9, w), mel(2.7, 2.35, w), mel(9, 3.6, w)];
      const gens = [[-2.7, -3.5, 0.5], [-4.7, -3.0, 0.9]].map(([x, z, ry], i) => tient(T, `voyageur${i}`, { ...savant(i * 7 + 3).s, tenue: "manteau", acc: i ? undefined : ["chapeau"], c3: "#5A4A3E" }, F("normal", "haut", "doux"), [x, 0, z], ry - 0.6, { figurant: true, femme: i === 1, regard: [-8, 3, 6], bg: [-0.1, 0.02, -0.5], bd: [-0.1, 0.02, -0.5] }));
      return [tient(T, "marie", MANTEAU, oeil(w > 0.5 ? V.sourit : V.calme, T, 2), [0.35, 0, 0], 0.12, { femme: true, ech: EM_, regard: R, mg: [0.72, RAMBARDE.y + 0.06, RAMBARDE.z - 0.02], md: [-0.12, RAMBARDE.y + 0.06, RAMBARDE.z - 0.02], torse: 0.07, plus: (L) => { void L; } }), ...gens];
    }
    case "AME-3": return chaine(d, T);
    case "MAI-1": case "MAI-2": return [bureau(d, T)];
    case "MAI-3": case "MAI-4": return [fenetreM(d, T, s)];
    case "FIL-1": case "FIL-2": return [laureat(T, "frederic", -0.92, F("normal", "haut", "sourire", undefined, ["joues"]), 1.56, [0, 2.4, 4]), laureat(T, "irene", 0.92, F("normal", "doux", s === "FIL-2" ? "sourire" : "doux", undefined, ["joues"]), 1.56, [0.6, 2.6, 4]), ...jury(T), ...(s === "FIL-1" ? salle(T) : [])];
    case "FIL-3": { const u = k01(T, k.cherche, k.cherche + 0.4), R: V3 = [mel(0.2, VIDE[0], u), mel(2.4, 1.0, u), mel(3.5, VIDE[2], u)]; return [laureat(T, "irene", 0.92, u > 0.5 ? F("normal", "triste", "doux", [0, 0.4], ["joues"], 1) : F("normal", "doux", "doux", undefined, ["joues"]), 1.6, R), ...jury(T).filter((q) => q.p[0] > -3), ...salle(T).filter((q) => q.p[2] < 0 && q.p[0] > 0)]; }
    case "PAN-1": return visiteurs(T, 7.2).slice(0, 5).map((q) => q);
    case "PAN-2": case "PAN-3": return visiteurs(T, -14.6);
    case "CAH-1": case "CAH-2": return [archiviste(d, T, s)];
    case "PET-1": { const u = k01(T, k.seTourne, k.seTourne + 0.6); return [maria(T, MAR1, 1.3, oeil(u > 0.6 ? VM.leve : VM.attend, T, 5), [mel(-0.72, 0.98, u), mel(-0.02, -0.42, u), 0])]; }
    case "PET-2": { const u = k01(T, k.pousse - 0.32, k.pousse + 0.02), v = k01(T, k.pousse, b); const q = 0.055 * v, p: V3 = [MAR2[0], Y, MAR2[2] - 0.16 * v]; return [maria(T, p, PI, u > 0.4 ? VM.decide : VM.attend, [mel(-1.04, -0.98, u), mel(0.02, -0.04, u), 0], { d: [0.42, Y + 1.36, 0.17 - 1.9 * Math.sin(1.48 * q)], kd: u, torse: 0.03 + 0.12 * v })]; }
    case "PET-3": return T < a + 1.1 ? [maria(T, [0, Y, 0.62], PI, VM.leve, [0, -0.3, 0]), ...enfants(T, k.ouvre)] : enfants(T, k.ouvre);
    case "QUE-1": case "QUE-2": case "QUE-3": case "QUE-4": {
      const g = 1 - k01(T, k.eteint, k.eteint + 3.4), so = s === "QUE-3" || s === "QUE-4", aube = k01(T, k.aube0, k.aube1);
      return [maria(T, MAR3, 0, oeil(so ? VM.sourit : VM.nous, T, s === "QUE-3" ? 7.3 : 2), [0.03 * Math.sin(T * 0.8), -0.03 + 0.03 * Math.sin(T * 0.6), 0.04 * k01(T, a, a + 1) * (so ? 1 : 0)], { d: [PAUME[0], PAUME[1] - 0.1 * aube, PAUME[2]], plus: (L) => { if (g > 0.02) { const r = 1 + 0.06 * Math.sin(T * 2.3), p: V3 = [PAUME[0], PAUME[1] + 0.12, PAUME[2] + 0.02]; sp(L, p, [0.13 * r * (0.5 + 0.5 * g), 0.13 * r * (0.5 + 0.5 * g), 0.13 * r * (0.5 + 0.5 * g)], "#8CFFD0", "lum", undefined, null, 0.95 * g + 0.15); } } }), ...enfants(T, k.ouvre)];
    }
    default: return [];
  }
};
const memo = new WeakMap<Donnees, Map<number, ActeurM[]>>();
export function jeu(d: Donnees, T: number): ActeurM[] {
  let m = memo.get(d); if (!m) memo.set(d, (m = new Map()));
  let r = m.get(T); if (!r) { if (m.size > 12) m.clear(); m.set(T, (r = jouer(d, T))); }
  return r;
}
/** Plume dans la main (plan des mains). */
export const plumeMain = (L: ListeO, d: Donnees, T: number): void => { const P = pointe(d, T); plume(L, tr(null, P, [-0.5, 0, 0.36])); };
export { PLUME_R, jupeLongue, tube };
