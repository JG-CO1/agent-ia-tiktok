/**
 * Lieu « ponton » : LES DEUX GESTES QUI REVIENNENT DANS LE FILM. PUR. À importer tel quel depuis `dune` (chapitre 6).
 *   bisou(T, t0, { p })        → [maman, papa] côte à côte, face à la mer : elle lui passe l'écharpe autour du cou, puis l'embrasse sur la joue. `p` = les pieds de PAPA.
 *                                Toujours la même durée (écharpe posée à t0 + 0,45 s, bisou de t0 + 0,55 à la fin) ; l'écharpe est dessinée avec maman.
 *   camBisou(p, k)             → LE cadre, le même à chaque fois : { pos, sujet, fov } (`k` 0..1 = la lente avancée).
 *   porteHaut(T, t0, { p })    → [papa, l'enfant] : il le soulève à bout de bras, l'enfant fait l'oiseau, tous les deux face à la mer.
 * `ry` tourne toute la scène (FACE_MER par défaut), `pere` / `enfant` choisissent la version du personnage (pere7, garcon), `y` se met dans `p`.
 */
import { bx, type ListeO } from "../../../atelier/dessin";
import { PI, borne, debout, k01, mel, pt, tr, type Pose, type V3 } from "../../../fleurs/poses";
import { flechit, plante, respire, saisir } from "../../../physique/mouvement";
import { CREME, ECH, F, FACE, FACE_MER, ROUGE_ECHARPE, perso, type ActeurM, type Face, type Nom } from "../../commun";
import type { Sq } from "./objets";

/** Point du sol de la scène : `a` vers la gauche de celui qui regarde la mer, `b` vers la mer. */
const place = (p: V3, ry: number, a: number, b: number): V3 => [p[0] + Math.cos(ry) * a + Math.sin(ry) * b, p[1], p[2] - Math.sin(ry) * a + Math.cos(ry) * b];

/** L'écharpe qui descend autour du cou de papa : un U ouvert devant, deux pans. `k` 0 = tenue au-dessus de sa tête, 1 = posée. Repère : son torse. */
function echarpeQuiPasse(L: ListeO, sq: Sq, T: number, k: number): void {
  const n = 22, y = mel(1.98, 1.0, k), r = mel(0.5, 0.43, k) + 0.13 * Math.sin(PI * k), P = (u: number): V3 => {
    const v = (u - 0.5) / 0.23, s = Math.sign(v) || 1, w = Math.abs(v); // |v| ≤ 1 : autour de la nuque ; au-delà : les deux pans
    if (w <= 1) { const a = v * 2.35; return [r * 0.98 * Math.sin(a), y + 0.05 * Math.cos(a), -r * Math.cos(a) * 0.92]; }
    const q = (w - 1) * 0.86, a = s * 2.35, x = r * 0.98 * Math.sin(a), z = -r * Math.cos(a) * 0.92; return [x + s * 0.02 + 0.03 * Math.sin(T * 2.6 + s + q * 3), y - 0.06 - q, z + mel(0.02, 0.1, k) + 0.04 * Math.sin(T * 3.1 + q * 2 + s)];
  };
  for (let i = 0; i < n; i++) { const a = P(i / n), b = P((i + 1) / n), d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), pan = i < 5 || i > n - 6; bx(L, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], pan ? [0.25, l + 0.04, 0.08] : [0.12, 0.24, l + 0.05], i === 1 || i === n - 2 ? CREME : ROUGE_ECHARPE, "laine", pan ? [Math.atan2(d[2], -d[1]) * -1, 0, Math.atan2(d[0], -d[1])] : [-Math.asin(borne(d[1] / Math.max(1e-4, l), -1, 1)), Math.atan2(d[0], d[2]), 0], sq.torse, undefined, false); }
}
export type OBisou = { p: V3; ry?: number; pere?: Nom; mere?: Nom; ech?: { pere?: number; mere?: number }; facePere?: Face; plus?: ActeurM["plus"] };
export function bisou(T: number, t0: number, o: OBisou): ActeurM[] {
  const ry = o.ry ?? FACE_MER, np = o.pere ?? "pere", nm = o.mere ?? "mere", eP = o.ech?.pere ?? ECH[np], eM = o.ech?.mere ?? ECH[nm];
  const passe = k01(T, t0, t0 + 0.45), baise = k01(T, t0 + 0.42, t0 + 0.72);
  // papa : il plie un peu les genoux, tend la joue, ferme les yeux
  const pP = o.p; let q: Pose = { ...debout(T, 1.3), bg: [-0.12, 0.12, -0.35], bd: [0.3, 0.04, -0.4], torse: 0.02, roulis: 0.05 * baise, tete: [0.06 * baise, 0.03, mel(0.02, 0.12, baise)] };
  q = flechit(pP, ry, eP, plante(pP, ry, eP, respire(q, T, 1)), 0.1 + 0.06 * baise);
  const papa = perso(np, pP, ry, q, o.facePere ?? (baise > 0.4 ? F("joie", "doux", "sourire") : F("normal", "doux", "sourire")), { ech: eP, etat: { touche: [nm] } });
  // maman : un pas devant son épaule (on voit son visage), une main à la nuque, une main sur le pan de l'écharpe
  const pM = place(pP, ry, -1.4, 0.36), rm = ry + 1.3, S = papa.sq, h = mel(1.98, 1.0, passe);
  let m: Pose = { ...debout(T, 4), torse: mel(0.08, 0.3, baise), roulis: 0.02, tete: [mel(-0.3, -0.26, baise), mel(-0.14, -0.14, baise), mel(0, -0.1, baise)] };
  m = saisir(pM, rm, eM, m, { g: pt(S.torse, [-0.36, h + mel(0, 0.1, passe), -0.34]), d: pt(S.torse, [mel(-0.4, -0.3, passe), h - mel(0, 0.3, passe), mel(0.4, 0.56, passe)]) });
  const maman = perso(nm, pM, rm, plante(pM, rm, eM, m), baise > 0.4 ? F("ferme", "doux", "o") : F("joie", "haut", "sourire"), { ech: eM, etat: { touche: [np] }, plus: (L, sq, t) => { echarpeQuiPasse(L, S as Sq, t, passe); o.plus?.(L, sq, t); } });
  return [maman, papa];
}
/** Le cadre du bisou, une fois pour toutes (côté mer, presque de face : on voit le visage de maman contre la joue de papa, les deux en entier). */
export function camBisou(p: V3, k: number, ry = FACE_MER): { pos: V3; sujet: V3; fov: number } {
  const c = place(p, ry, -0.42, 0); return { pos: ((q) => [q[0], p[1] + mel(1.5, 1.55, k), q[2]] as V3)(place(p, ry, mel(0.15, -0.15, k), mel(7.0, 6.5, k))), sujet: [c[0], p[1] + 1.5, c[2]], fov: 34 };
}
/** Papa soulève l'enfant au-dessus de sa tête : l'enfant plane, bras ouverts. Les mains le tiennent sous le ventre. `p` = les pieds de papa. */
export function porteHaut(T: number, t0: number, o: { p: V3; ry?: number; pere?: Nom; enfant?: Nom; vol?: number }): ActeurM[] {
  const ry = o.ry ?? FACE_MER, np = o.pere ?? "pere", ne = o.enfant ?? "petit", eP = ECH[np], eE = ECH[ne], k = k01(T, t0, t0 + 0.62), v = (o.vol ?? 1) * k01(T, t0 + 0.5, t0 + 0.9);
  const f: V3 = [Math.sin(ry), 0, Math.cos(ry)], g: V3 = [Math.cos(ry), 0, -Math.sin(ry)], bal = 0.09 * v * Math.sin((T - t0) * 3.1), H: V3 = [0, 1, 2].map((i) => o.p[i] + f[i] * (mel(0.86, 0.6, k) + 0.24 * Math.sin(PI * k)) * eP + g[i] * bal + (i === 1 ? eP * mel(1.45, 2.74, k) + 0.05 * v * Math.sin((T - t0) * 6.2) : 0)) as V3;
  const phi = mel(0.12, 1.3, k) + 0.08 * v * Math.sin((T - t0) * 3.1 + 1), a: V3 = [f[0] * Math.sin(phi), Math.cos(phi), f[2] * Math.sin(phi)], b: V3 = [f[0] * Math.cos(phi), -Math.sin(phi), f[2] * Math.cos(phi)];
  const pE = [0, 1, 2].map((i) => H[i] - a[i] * 1.3 * eE - b[i] * 0.33 * eE) as V3, aile = 0.16 * Math.sin((T - t0) * 9);
  const enfant = perso(ne, pE, ry, { bg: [mel(-0.2, 0.15, k), mel(0.3, 1.5, k) + aile, -0.08], bd: [mel(-0.2, 0.15, k), mel(0.3, 1.5, k) + aile, -0.08], jg: [0.1 + 0.18 * v * Math.sin(T * 7), 0.12, 0.25], jd: [0.1 - 0.18 * v * Math.sin(T * 7), 0.12, 0.25], tete: [0.06 * Math.sin(T * 3), -0.62 * k, 0], roulis: 0.1 * bal }, FACE.rit, { rx: phi, etat: { enLair: true, touche: [np] }, ouv: 1 });
  let q: Pose = { ...debout(T, 2), torse: mel(0.16, -0.06, k), tete: [0, mel(0, -0.3, k), 0] };
  const prise = (c: number): V3 => [H[0] - f[0] * 0.42 * k + c * g[0] * mel(0.24, 0.5, k), H[1] + 0.02 * k, H[2] - f[2] * 0.42 * k + c * g[2] * mel(0.24, 0.5, k)]; q = saisir(o.p, ry, eP, q, { g: prise(1), d: prise(-1) }); // il le tient par les hanches, les bras de part et d'autre de sa tête : son visage reste dégagé
  return [perso(np, o.p, ry, flechit(o.p, ry, eP, plante(o.p, ry, eP, q), 0.22 * (1 - k)), k > 0.5 ? FACE.rit : FACE.sourit, { etat: { touche: [ne] }, ouv: k > 0.5 ? 1 : 0 }), enfant];
}
void tr;
