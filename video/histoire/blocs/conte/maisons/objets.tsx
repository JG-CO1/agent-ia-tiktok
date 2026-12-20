/** « Règle n°16 » (maisons) — primitives de dessin (boîtes, cylindres, sphères, plaques), ciel et sol : celles des mondes précédents. */
export { Ciel, EnvCiel, bx, cy, Dessin, face, fondre, liste, pq, repereEcran, sp, tache, tube } from "../meches/objets";
export type { Bt, Fam, ListeO, Pq, SpecCiel } from "../meches/objets";
export { Champ, axe, type FnChamp } from "../meches/objets";
import { alea, type V3 } from "./poses";
import { sp as spM } from "../meches/objets";
import type { ListeO as ListeM } from "../meches/objets";

/** Neige qui tombe (même tirage que ../bougies/objets), SANS les flocons à moins de `vide` de la caméra : sinon, dans les plans
 *  serrés (mansarde, gros plans), un flocon devant l'objectif devient une énorme tache blanche. */
export function neige(L: ListeM, cam: V3, look: V3, T: number, k = 1, n = 300, vide = 4): void {
  if (k <= 0.01) return;
  const dir: V3 = [look[0] - cam[0], 0, look[2] - cam[2]];
  const dl = Math.hypot(dir[0], dir[2]) || 1;
  const c: V3 = [cam[0] + (dir[0] / dl) * 9, cam[1], cam[2] + (dir[2] / dl) * 9];
  const B = 11;
  const nb = Math.round(n * Math.min(1.6, k));
  for (let i = 0; i < nb; i++) {
    const v = 0.55 + alea(i * 3.7) * 0.5;
    const ox = alea(i * 1.3) * 2 * B;
    const oz = alea(i * 2.9) * 2 * B;
    const oy = alea(i * 5.1) * 2 * B;
    const y = c[1] + B - ((((oy + T * v) % (2 * B)) + 2 * B) % (2 * B));
    const x = c[0] - B + ((((ox + 0.35 * Math.sin(T * 0.6 + i) - c[0]) % (2 * B)) + 2 * B) % (2 * B));
    const z = c[2] - B + ((((oz + 0.3 * Math.cos(T * 0.5 + i * 1.7) - c[2]) % (2 * B)) + 2 * B) % (2 * B));
    if (Math.hypot(x - cam[0], y - cam[1], z - cam[2]) < vide) continue;
    const s = 0.045 + alea(i * 7.3) * 0.05;
    spM(L, [x, y, z], [s, s, s], "#F4F8FF", "lum", undefined, null, 0.8);
  }
}
