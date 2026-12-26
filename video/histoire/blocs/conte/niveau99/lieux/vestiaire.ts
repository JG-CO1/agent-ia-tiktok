/** « Vestiaire » : hors du film (T ≥ TENUES0), la planche des tenues de combat. Deux rangées : les cinq qui s'affrontent (z = 0), les quatre Nino (z = 60), et les dos (z = 120). PUR. */
import { bx, cy, liste, sp, type ListeO } from "../../atelier/dessin";
import type { ActeurM } from "../../atelier/persos";
import type { Eclairage } from "../../atelier/Scene";
import { PI, alea, type Pose, type V3 } from "../../fleurs/poses";
import { campe, type Appui } from "../combat";
import { FACE, HEURE, ECH, chiffre, cielOublies, perso, taille, type Cam3, type Donnees, type LieuAtelier, type Nom, type OptPerso } from "../commun";

export const TENUES0 = 3000;
const R2 = 60, R3 = 120;
type Fiche = { nom: Nom; p: V3; ry: number; q: Pose; a: Appui; face: (typeof FACE)[keyof typeof FACE]; o?: OptPerso; id: string; n: number };
const GARDE_ELIO: Pose = { y: -0.17, torse: 0.13, roulis: 0.02, tete: [-0.12, -0.08, 0], bg: [-1.35, 0.16, -0.42], bd: [0.55, 0.55, -1.75], jg: [0], jd: [0] };
const LIBRE: Pose = { y: 0, torse: 0, tete: [0, 0, 0], bg: [0, 0.1, -0.1], bd: [0, 0.1, -0.1], jg: [0], jd: [0] };
const GENS: Fiche[] = [
  { id: "elio", nom: "elio", n: 61, p: [-8.7, 0, 4.0], ry: 0.4, q: GARDE_ELIO, a: { g: [0.34, 0.72], d: [-0.42, -0.62], td: 0.35 }, face: FACE.decide, o: { habit: { vent: [-1.25, 0.42, 0.15], charge: 0.55 } } },
  { id: "g40", nom: "g40", n: 40, p: [-4.6, 0, 2.6], ry: 0.62, q: { ...LIBRE, y: -0.24, torse: 0.3, tete: [-0.4, -0.22, 0], bg: [-0.95, 0.3, -1.1], bd: [0.8, 0.62, -0.4] }, a: { g: [0.3, 0.74], d: [-0.34, -0.72], td: 0.5 }, face: FACE.loin, o: { habit: { vent: [-1.9, 0.85, -0.9], masque: 1 } } },
  { id: "n99", nom: "n99", n: 99, p: [0, 0, -1.4], ry: 0.0, q: { ...LIBRE, tete: [0, 0.14, 0], bg: [-0.12, 0.34, -0.25], bd: [-0.12, 0.34, -0.25] }, a: { g: [0.27, 0.1], d: [-0.27, -0.1] }, face: FACE.vide, o: { habit: { vent: [0.1, 0.12, 0.16], charge: 0.35 } } },
  { id: "g60", nom: "g60", n: 60, p: [4.5, 0, 2.4], ry: -0.36, q: { ...LIBRE, y: -0.1, torse: -0.03, tete: [0.12, 0.02, 0], bg: [0.42, 0.5, -1.2], bd: [-1.38, 0.12, -0.42] }, a: { g: [0.3, -0.5], d: [-0.16, 0.5] }, face: FACE.loin, o: { habit: { vent: [0.6, 0.1, -0.25] } } },
  { id: "bako", nom: "bako", n: 20, p: [9.0, 0, 0.6], ry: -0.4, q: { ...LIBRE, y: -0.26, torse: 0.2, tete: [0.05, -0.18, 0], bg: [-0.62, 0.62, -1.35], bd: [-2.35, 0.55, -1.05] }, a: { g: [0.52, 0.42], d: [-0.52, -0.3] }, face: FACE.rit, o: { habit: { vent: [0.55, 0.1, -0.3] } } },
  { id: "nino-0", nom: "nino", n: 0, p: [-4.6, 0, R2], ry: 0.25, q: { ...LIBRE, y: -0.1, torse: 0.06, tete: [-0.1, -0.1, 0], bg: [-1.0, 0.14, -1.35], bd: [-0.75, 0.16, -1.6] }, a: { g: [0.27, 0.26], d: [-0.27, -0.2] }, face: FACE.inquiet },
  { id: "nino-9", nom: "nino", n: 9, p: [-1.6, 0, R2], ry: 0.38, q: { ...LIBRE, y: -0.22, torse: 0.2, tete: [-0.14, -0.2, 0], bg: [-1.4, 0.12, -0.55], bd: [0.3, 0.5, -1.8] }, a: { g: [0.32, 0.66], d: [-0.38, -0.55], td: 0.3 }, face: FACE.force, o: { habit: { vent: [-0.75, 0.22, -0.5], charge: 0.5 } } },
  { id: "nino-41", nom: "nino", n: 41, p: [1.6, 0, R2], ry: -0.3, q: { ...LIBRE, y: -0.32, torse: 0.34, tete: [0.08, -0.3, 0], bg: [0.5, 0.45, -0.7], bd: [-1.15, 0.2, -1.2] }, a: { g: [0.34, -0.7], d: [-0.3, 0.7], tg: 0.4 }, face: FACE.decide, o: { habit: { vent: [0.85, 0.25, -0.5] } } },
  { id: "nino-97", nom: "nino", n: 97, p: [4.6, 0, R2], ry: 0.0, q: { ...LIBRE, tete: [0, 0.1, 0], bg: [-0.1, 0.32, -0.25], bd: [-0.1, 0.32, -0.25] }, a: { g: [0.25, 0.08], d: [-0.25, -0.08] }, face: FACE.vide, o: { habit: { vent: [0.1, 0.14, 0.1], charge: 0.25 } } },
  { id: "dos-elio", nom: "elio", n: 61, p: [-1.7, 0, R3], ry: PI - 0.45, q: { ...GARDE_ELIO, tete: [0.5, -0.05, 0] }, a: { g: [0.34, 0.72], d: [-0.42, -0.62], td: 0.35 }, face: FACE.decide, o: { habit: { vent: [1.2, 0.5, 0.35] } } },
  { id: "dos-nino", nom: "nino", n: 9, p: [1.4, 0, R3 + 0.4], ry: PI - 0.3, q: { ...LIBRE, y: -0.06, torse: 0.04, tete: [0.5, 0, 0], bg: [0.2, 0.3, -0.4], bd: [0.2, 0.3, -0.4] }, a: { g: [0.26, 0.2], d: [-0.26, -0.15] }, face: FACE.decide, o: { habit: { vent: [0.45, 0.12, 0.2] } } },
];
const acteurs = (T: number): ActeurM[] => GENS.map((f) => { const e = f.nom === "n99" ? taille(f.n) : ECH[f.nom]; return perso(f.nom, f.p, f.ry, campe(f.p, f.ry, e, f.q, f.a), f.face, { ...f.o, id: f.id, n: f.n }); }).map((a) => { void T; return a; });
let F: ListeO | null = null;
function sol(): ListeO {
  if (F) return F; const L = liste();
  for (const z0 of [0, R2, R3]) {
    for (let i = -9; i <= 9; i++) for (let j = -2; j <= 2; j++) bx(L, [i * 2.6 + (j % 2 ? 1.3 : 0), -0.16 + 0.02 * alea(i * 7 + j), z0 + j * 2.6], [2.52, 0.32, 2.52], ["#5E6C90", "#66759A", "#586688"][Math.abs(i * 3 + j) % 3], "pierre");
    for (let i = 0; i < 46; i++) { const x = (alea(i + z0) - 0.5) * 44, z = z0 - 3 - 4 * alea(i * 3 + z0), t = 0.12 + 0.34 * alea(i * 5); bx(L, [x, t * 0.4, z], [t, t * 0.8, t * 1.1], "#6E7CA0", "pierre", [0, i, 0.2 * alea(i)]); }
    bx(L, [0, 6, z0 - 9], [60, 13, 0.4], "#2A3A66", "platre"); for (let i = -6; i <= 6; i++) { bx(L, [i * 4.4, 5.6, z0 - 8.6], [0.8, 12, 0.8], "#34467A", "pierre"); } cy(L, [0, -0.6, z0], [70, 0.5, 14], "#46547A", "pierre");
  }
  return (F = L);
}
const BASE: Eclairage = { ...HEURE.nuit, hemi: ["#C2D0FA", "#6A7496", 1.35], soleil: { dir: [0.45, 0.8, 0.75], c: "#FFF4E6", i: 2.5, ombre: 0.55 }, appoint: ["#FFF6EE", 0.2] };
export const VESTIAIRE: LieuAtelier = {
  id: "vestiaire", ou: () => "vestiaire", acteurs: (_d, T) => acteurs(T), fixe: () => sol(), mobile: () => liste(),
  effets: (_d: Donnees, T: number, cam: Cam3) => { const L = liste(); cielOublies(L, T, { centre: [0, -20, cam.look[2] - 60], n: 60 }); for (const a of acteurs(T)) { const f = GENS.find((x) => x.id === a.id)!; if (Math.abs(f.p[2] - cam.look[2]) < 20) chiffre(L, a, f.n, T, cam, { fixe: true, taille: f.id === "n99" ? 1.0 : 0.42 + 0.24 * a.ech }); } for (let i = 0; i < 40; i++) { const z = cam.look[2]; sp(L, [(alea(i) - 0.5) * 26, 0.3 + 6 * alea(i * 3), z - 3 + 5 * alea(i * 7)], [0.045, 0.045, 0.045], "#CFE0FF", "lum", undefined, null, 0.9); } return L; },
  lumiere: (_d, _T) => ({ ...BASE, lampes: [] }),
};
