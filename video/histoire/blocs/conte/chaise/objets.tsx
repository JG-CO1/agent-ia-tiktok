/**
 * « Règle n°18 » (chaise) — briques de dessin (celles de « maisons ») et L'OBJET CENTRAL : la chaise (assise, quatre pieds, dossier à trois
 * barreaux horizontaux, étoile gravée sur celui du milieu, éclat bleu sur les barreaux). La même chaise sert partout : bleue, marron, bois brut.
 */
import { bx, face, pq, tache, type Fam, type ListeO } from "../maisons/objets";
import { LATTES, Z_AR, repereChaise, type ChaiseS, type Teinte } from "./histoire";
import { PI, type V3 } from "./poses";
import { BLEU_VIF, texEclat, texEtoile, texHalo } from "./toile";

export { Ciel, Dessin, EnvCiel, bx, cy, face, liste, neige, pq, repereEcran, sp, tache, tube, type Fam, type ListeO, type SpecCiel } from "../maisons/objets";

const COUL: Record<Teinte, [string, string]> = { bleu: ["#1668F2", "#0F52CC"], marron: ["#8E5528", "#75431E"], bois: ["#D9AE74", "#C2955A"] };

export function chaise(L: ListeO, q: ChaiseS, cam: V3): void {
  const M = repereChaise(q);
  const k: Fam = "lisse";
  const n = 10;
  const pk = q.peint ?? 0;
  // ordre de peinture : pieds, assise, montants, barreaux de bas en haut
  const col = (i: number, j = 0) => COUL[q.vers && pk > (i + 1) / n ? q.vers : q.c][j];
  for (const [i, x, z] of [[0, -1, 1], [0, 1, 1], [1, -1, -1], [1, 1, -1]] as Array<[number, number, number]>) bx(L, [x * 0.42, 0.18, z * 0.4], [0.13, 0.36, 0.13], col(i, 1), k, undefined, M);
  for (const x of [-1, 1]) bx(L, [x * 0.42, 0.16, 0], [0.07, 0.07, 0.7], col(1, 1), k, undefined, M);
  bx(L, [0, 0.4, 0], [1.02, 0.1, 0.98], col(2), k, undefined, M);
  for (const [i, x] of [[3, -1], [4, 1]] as Array<[number, number]>) bx(L, [x * 0.45, 1.09, -Z_AR], [0.13, 1.32, 0.13], col(i, 1), k, undefined, M);
  LATTES.forEach((y, j) => {
    const h = j === 2 ? 0.32 : 0.24;
    const i = 5 + j;
    const a = i / n;
    const b = (i + 1.6) / n;
    if (q.vers && pk > a && pk < b) {
      // barreau en cours : la peinture avance de gauche à droite
      const u = (pk - a) / (b - a);
      bx(L, [-0.45 + 0.45 * u, y, -Z_AR], [0.9 * u, h, 0.085], COUL[q.vers][0], k, undefined, M);
      bx(L, [0.45 * u, y, -Z_AR], [0.9 * (1 - u), h, 0.075], COUL[q.c][0], k, undefined, M);
    } else bx(L, [0, y, -Z_AR], [0.9, h, 0.08], COUL[q.vers && pk >= b ? q.vers : q.c][0], k, undefined, M);
  });
  // l'étoile gravée (barreau du milieu, deux faces)
  if (q.etoile) for (const s of [1, -1]) pq(L, [0.24, LATTES[1], -Z_AR + s * 0.058], [0.2, 0.2], texEtoile(), { M, r: s > 0 ? undefined : [0, PI, 0], alpha: true, rug: 0.7 });
  // le BLEU sous la peinture : plein sur le barreau du haut, puis les autres
  const e = q.eclat ?? 0;
  // juste après le choc : une écaille manque, on ne distingue pas encore la couleur
  if (e < 0) pq(L, [-0.02, LATTES[2], -Z_AR + 0.054], [0.86, 0.32], texEclat(0.58, 5, true), { M, alpha: true, rug: 0.9 });
  if (e > 0) {
    const couv = [Math.max(0, Math.min(1, (e - 2.2) * 0.62)), Math.max(0, Math.min(1, (e - 1.35) * 0.6)), Math.min(1, 0.58 + 0.28 * (e - 1))];
    LATTES.forEach((y, j) => {
      if (couv[j] < 0.05) return;
      const h = j === 2 ? 0.32 : 0.24;
      pq(L, [j === 2 ? -0.02 : 0, y, -Z_AR + 0.054], [0.86, h], texEclat(couv[j], j + 3), { M, alpha: true, brut: 0.72 });
      if (j === 2) {
        // l'éclat mord aussi sur la tranche du dessus
        bx(L, [-0.05, y + h / 2, -Z_AR], [0.46 + 0.12 * Math.min(3, e), 0.02, 0.078], BLEU_VIF, "lum", undefined, M, 0.72);
      }
    });
    // face arrière (e = 4 : grattée partout)
    if (e >= 2) pq(L, [0, LATTES[2], -Z_AR - 0.054], [0.86, 0.32], texEclat(0.5, 9), { M, r: [0, PI, 0], alpha: true, brut: 0.72 });
  }
  // un petit trésor : halo discret, au sol et derrière le dossier
  if (q.lueur && !q.rx) {
    tache(L, [q.p[0], q.p[1] + 0.07, q.p[2]], [2.3, 2.3], 0.5 * q.lueur, 0, texHalo());
    const dc = Math.hypot(cam[0] - q.p[0], cam[1] - q.p[1] - 1, cam[2] - q.p[2]);
    // halo seulement vu de loin (de près, il voilerait l'image)
    if (dc > 7) face(L, [q.p[0], q.p[1] + 1.1, q.p[2]], 2.6, 0.3 * q.lueur * Math.min(1, (dc - 7) / 2), cam, texHalo());
  }
}
