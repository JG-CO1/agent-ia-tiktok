/** « Veto » — les briques de l'atelier utilisées par les décors, réunies pour n'avoir qu'une seule ligne d'import. */
export { ASSISE, affiche, cadre, chaise, commode, etagere, fenetre, lit, mur, nuance, pileLivres, plante, porte, radiateur, repere, sol, suspension, table, tapis, tasse } from "../atelier/decors";
import type { ListeO } from "../atelier/dessin";
/** Un décor fixe par nom, calculé une fois. */
export function memoLieu(f: (ou: string) => ListeO): (ou: string) => ListeO { const m = new Map<string, ListeO>(); return (ou) => m.get(ou) ?? (m.set(ou, f(ou)), m.get(ou)!); }
