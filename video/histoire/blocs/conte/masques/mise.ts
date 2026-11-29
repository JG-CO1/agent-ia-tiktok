/** Branchement de « masques » sur le moteur : acteurs ajustés (rotations fluides, regards) et états des masques. */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";
import { creerAjusteur, evenements, habitants, type DonneesMasques } from "./histoire";

export const preparer = (r: RecitBlocs, m: Minutage) => {
  const d = preparerConte(r, m, { habitants, evenements });
  const aj = creerAjusteur(d.habitants, d.ev);
  d.acteur = aj.acteur;
  return Object.assign(d, { masque: aj.masque, reflet: aj.reflet }) as typeof d & Pick<DonneesMasques, "masque" | "reflet">;
};
