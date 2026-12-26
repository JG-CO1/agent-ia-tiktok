/** LE DERNIER PRÉNOM — hors du film (T ≥ TENUES0) : la planche des tenues, dans la rue. Rang 1 (T < +10) : Maël, Elma, Elma grise, Minuit, Mamie ; rang 2 : Iris, Gros Silence, les Jumeaux. PUR. */
import { liste, type ListeO } from "../atelier/dessin";
import { personnage, type ActeurM } from "../atelier/persos";
import type { LieuAtelier } from "../atelier/longue";
import type { Pose, V3 } from "../fleurs/poses";
import { campe, type Appui } from "../niveau99/combat";
import { contour, miroir } from "./encre";
import { BLEU_PRENOM, ORANGE_PRENOM, prenom } from "./neon";
import { ECH, FACE, perso, surTete, type Nom, type Opt } from "./persos";
import { NUIT, pluie, rueFixe } from "./rue";

export const TENUES0 = 3000;
const LIBRE: Pose = { y: 0, torse: 0, tete: [0, 0, 0], bg: [0, 0.1, -0.1], bd: [0, 0.1, -0.1], jg: [0], jd: [0] };
type Fiche = { id: string; nom: Nom; p: V3; ry: number; q: Pose; a: Appui; face: (typeof FACE)[keyof typeof FACE]; o?: Opt; txt?: string; c?: string; k?: number };
const R1: Fiche[] = [
  { id: "mael", nom: "mael", p: [-8.6, 0, 0.6], ry: 0.36, q: { ...LIBRE, y: -0.16, torse: 0.14, tete: [-0.1, -0.12, 0], bg: [-1.35, 0.2, -0.75], bd: [-0.55, 0.5, -1.5] }, a: { g: [0.34, 0.66], d: [-0.42, -0.5], td: 0.3 }, face: FACE.decide, o: { braises: 4, habit: { vent: [-0.9, 0.3, -0.3] } }, txt: "MAËL", c: ORANGE_PRENOM },
  { id: "elma", nom: "elma", p: [-5.0, 0, 1.4], ry: 0.12, q: { ...LIBRE, tete: [-0.08, 0, 0.1], bg: [0.1, 0.35, -0.3], bd: [-2.5, 0.3, -0.4] }, a: { g: [0.25, 0.08], d: [-0.25, -0.05] }, face: FACE.rit, txt: "ELMA", c: BLEU_PRENOM },
  { id: "elma-grise", nom: "elma", p: [-2.6, 0, 1.4], ry: -0.05, q: { ...LIBRE, tete: [0.16, 0, 0], bg: [0.02, 0.12, -0.1], bd: [0.02, 0.12, -0.1] }, a: { g: [0.24, 0.02], d: [-0.24, 0.02] }, face: FACE.triste, o: { gris: 1 } },
  { id: "minuit", nom: "minuit", p: [2.2, 0, -0.9], ry: -0.04, q: { ...LIBRE, tete: [0.08, 0.12, 0], bg: [-0.15, 0.5, -0.9], bd: [-0.55, 0.62, -0.55] }, a: { g: [0.26, 0.1], d: [-0.26, -0.08] }, face: FACE.dedain, o: { habit: { vent: [0.3, 0.08, 0.05] } } },
  { id: "mamie", nom: "mamie", p: [7.6, 0, 0.6], ry: -0.34, q: { ...LIBRE, y: -0.14, torse: 0.06, tete: [-0.02, 0.1, 0], bg: [-0.5, 0.75, -1.35], bd: [-0.95, 0.5, -0.75] }, a: { g: [0.36, 0.3], d: [-0.42, -0.35] }, face: FACE.decide, o: { eclairs: 1 }, txt: "MAMIE", c: "#FFD21E" },
];
const R2: Fiche[] = [
  { id: "iris", nom: "iris", p: [-8.2, 0, 0.8], ry: 0.34, q: { ...LIBRE, y: -0.24, torse: 0.16, tete: [-0.08, -0.1, 0], bg: [-1.5, 0.35, -0.15], bd: [0.5, 0.7, -0.9] }, a: { g: [0.36, 0.78], d: [-0.4, -0.66], td: 0.4 }, face: FACE.froid, o: { habit: { vent: [-1.3, 0.5, -0.3] } }, txt: "IRIS", c: "#35E6FF" },
  { id: "silence", nom: "silence", p: [-2.2, 0, -0.9], ry: 0.1, q: { ...LIBRE, y: -0.1, torse: 0.06, tete: [0.05, 0, 0], bg: [-0.2, 0.55, -0.5], bd: [-0.2, 0.55, -0.5] }, a: { g: [0.42, 0.1], d: [-0.42, 0] }, face: FACE.calme, txt: "SILENCE", c: "#9FB0D6" },
  { id: "midiG", nom: "midiG", p: [4.2, 0, 0.2], ry: 0.12, q: { ...LIBRE, y: -0.06, torse: 0.02, tete: [0, 0.18, 0], bg: [-0.25, 0.3, -2.05], bd: [-1.45, 0.2, -0.3] }, a: { g: [0.28, -0.2], d: [-0.28, 0.4] }, face: FACE.ruse, txt: "MIDI", c: "#FFCF4A" },
  { id: "midiD", nom: "midiD", p: [8.2, 0, 0.2], ry: -0.12, q: { ...LIBRE, y: -0.06, torse: 0.02, tete: [0, -0.18, 0], bg: [-1.45, 0.2, -0.3], bd: [-0.25, 0.3, -2.05] }, a: { g: [0.28, 0.4], d: [-0.28, -0.2] }, face: FACE.ruse, txt: "MIDI", c: "#FFCF4A" },
];
const gens = (T: number): Fiche[] => (T < TENUES0 + 10 ? R1 : R2);
const acteurs = (T: number): ActeurM[] => gens(T).map((f) => perso(f.nom, f.p, f.ry, campe(f.p, f.ry, ECH[f.nom], f.q, f.a), f.face, { ...f.o, id: f.id }));
export const PLANCHE: LieuAtelier = {
  id: "planche", ou: () => "planche", acteurs: (_d, T) => acteurs(T), fixe: () => rueFixe("fond-nu"), mobile: () => liste(),
  effets: (_d, T, cam) => { const L = liste(), C: ListeO = liste(); for (const a of acteurs(T)) personnage(C, a, T); contour(L, C, cam); miroir(L, C); for (const a of acteurs(T)) { const f = gens(T).find((x) => x.id === a.id)!; if (f.txt) prenom(L, a, f.txt, T, cam, { c: f.c, dy: surTete(f.nom), taille: 0.62, fixe: true }); } pluie(L, T, cam, { n: 1300, zmax: -2.2, loin: 60, k: 0.8 }); return L; },
  lumiere: () => ({ ...NUIT, soleil: { ...NUIT.soleil, dir: [0.3, 0.62, 0.95], c: "#F2F0FF", i: 3.3 }, hemi: ["#C4CEFF", "#4A4FA0", 1.35], lampes: [{ p: [-12, 5, -5], c: "#FF3EA5", i: 150, dd: 22 }, { p: [0.5, 6.4, -4.6], c: "#9A5CFF", i: 190, dd: 22 }, { p: [12, 5, -5], c: "#27D8FF", i: 150, dd: 22 }] }),
};
