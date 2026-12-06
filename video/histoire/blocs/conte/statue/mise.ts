/** Branchement de « statue » sur le moteur : personnages, événements, et les paroles (bouches) calées sur les mots de la voix. */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";
import { evenements, habitants } from "./histoire";
import type { Parole } from "./etat";
import type { DonneesStatueConte } from "./persos";

/** Les mots `k0`..`k1` de la scène `scene` (indices du minutage, ponctuation comprise) deviennent des syllabes de bouche d'amplitude `amp`. */
function paroles(m: Minutage, liste: Array<[number, number, number, number]>): Parole[] {
  const out: Parole[] = [];
  for (const [scene, k0, k1, amp] of liste) {
    const mots = m.mots.filter((w) => w.scene === scene);
    for (let k = k0; k <= k1 && k < mots.length; k++) {
      const w = mots[k];
      if (!/[a-zà-ÿ]/i.test(w.texte)) continue;
      out.push({ t0: w.debut, t1: Math.max(w.fin, w.debut + 0.14), amp });
    }
  }
  return out.sort((a, b) => a.t0 - b.t0);
}

export const preparer = (r: RecitBlocs, m: Minutage): DonneesStatueConte => {
  const d = preparerConte(r, m, { habitants, evenements });
  return {
    ...d,
    // la statue : lèvres qui bougent à peine (scène 5), elle répète « Maman me manque », puis parle (scènes 6 et 8), raconte l'année (9), répond (10)
    paroles: paroles(m, [[4, 13, 17, 0.2], [4, 19, 21, 0.3], [4, 24, 26, 0.6], [5, 16, 20, 0.95], [7, 22, 31, 1.0], [7, 32, 36, 1.0], [8, 5, 13, 0.55], [9, 9, 11, 0.4]]),
    parolesGar: paroles(m, [[2, 18, 25, 0.42], [9, 3, 7, 0.55]]),
    parolesMere: paroles(m, [[6, 5, 14, 0.38]]),
    parolesVoisins: paroles(m, [[4, 6, 8, 0.8]]),
  };
};
