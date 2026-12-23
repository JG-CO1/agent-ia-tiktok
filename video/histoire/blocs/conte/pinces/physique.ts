import { bloc } from "../physique/corps";
import { physiqueDe } from "../physique/solides";
import type { Donnees } from "../atelier/temps";
import { DEF, lieuDe } from "./def";
import { MX, MZ, PLANCHER, VITRE_H } from "./histoire";
const base = physiqueDe(DEF);
const y = PLANCHER, h = VITRE_H - PLANCHER;
/** Les quatre vitres sont dessinées en plaques transparentes : on les déclare ici comme de vrais murs. */
const VITRES = [bloc(0, y, MZ, [2 * MX, h, 0.04], 0, "vitre"), bloc(0, y, -MZ, [2 * MX, h, 0.04], 0, "vitre"), bloc(MX, y, 0, [0.04, h, 2 * MZ], 0, "vitre"), bloc(-MX, y, 0, [0.04, h, 2 * MZ], 0, "vitre")];
export const physique: typeof base = (data) => {
  const b = base(data);
  return { ...b, solides: (T) => (lieuDe(data as Donnees, T) === "foire" ? [...b.solides(T), ...VITRES] : b.solides(T)) };
};
