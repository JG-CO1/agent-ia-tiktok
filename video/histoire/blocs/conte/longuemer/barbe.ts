import { bx, type ListeO } from "../atelier/dessin";
import { mel, type M4, type V3 } from "../fleurs/poses";
import type { ActeurM } from "./commun";
import type { Sq } from "./lieux/rochers/objets";

/** « La barbe toute blanche » : le visage peint n'a qu'une ombre ; la barbe est posée dessus, en laine, la bouche libre. `k` 0..1 : elle pousse. */
export function barbeBlanche(L: ListeO, tete: M4, k = 1, c = "#F6F3EC"): void {
  if (k < 0.34) return; const B = (p: V3, s: V3) => bx(L, p, s, c, "laine", undefined, tete, undefined, false), h = mel(0.08, 0.27, k);
  B([0, 0.075 - h / 2, 0.3], [0.84, h, 0.34]); B([0, 0.06 - h, 0.34], [0.5 * k, 0.12, 0.24]); // le menton, et la pointe
  for (const s of [-1, 1]) { B([s * 0.355, 0.17 * k, 0.4], [0.13, 0.34 * k, 0.09]); B([s * 0.43, 0.2 * k, 0.2], [0.07, 0.42 * k, 0.42]); if (k > 0.6) B([s * 0.115, 0.248, 0.43], [0.2, 0.055, 0.07]); }
}
/** Papa après sept ans, dans tous les lieux : dune (chapitre 5 et fin) et rochers (chapitre 6). */
export const avecBarbe = (A: ActeurM[]): ActeurM[] => A.map((a) => (a.id === "pere7" ? { ...a, plus: (L, sq, t) => { a.plus?.(L, sq, t); barbeBlanche(L, (sq as Sq).tete); } } : a));
