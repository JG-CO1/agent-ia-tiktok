/** LE DERNIER PRÉNOM — la scène 3D : la scène générique de l'atelier. */
import { creerMonde } from "../atelier/Scene";
import { DEF } from "./def";

export const PRENOM = creerMonde(DEF);
export const { Monde, ciel } = PRENOM;
