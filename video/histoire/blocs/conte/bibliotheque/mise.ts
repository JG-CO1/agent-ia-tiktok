/**
 * « Chaque livre te vole un mot » (bibliothèque) — mise en scène : les personnages (habitants) et les instants clés (événements),
 * tous dérivés des MOTS de la voix (jamais de temps fixes). Voir histoire.ts.
 */
import type { Minutage, RecitBlocs } from "../../decoupage";
import { preparerConte } from "../lib";
import { evenements, habitants } from "./histoire";

export const preparer = (r: RecitBlocs, m: Minutage) => preparerConte(r, m, { habitants, evenements });
