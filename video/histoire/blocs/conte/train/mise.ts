/** Branchement de « Dans ce train de nuit… » sur le moteur : données = acteurs (évalués à la demande) + instants des mots + marche du train. */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerTrain, type DonneesTrain } from "./histoire";

export const preparer = (r: RecitBlocs, m: Minutage): DonneesTrain => preparerTrain(r, m);
