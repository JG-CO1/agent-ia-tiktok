/** Lieu « colloredo » (à écrire). PUR. */
import { liste } from "../../../atelier/dessin";
import { ECLAIRAGES } from "../../../atelier/Scene";
import type { LieuAtelier } from "../../../atelier/longue";

export const LIEU: LieuAtelier = { id: "colloredo", acteurs: () => [], fixe: () => liste(), lumiere: () => ECLAIRAGES.jour };
