/** Lieu « maison » — en attente. PUR. */
import { lieuVide } from "../attente";
import { GALERIE } from "./galerie";
const V = lieuVide("maison", "soir");
export const LIEU: typeof V = { ...V, ou: (_d, T) => (T > 900 ? "galerie" : "base"), acteurs: (d, T) => (T > 900 ? GALERIE.acteurs(d, T) : V.acteurs(d, T)), fixe: (ou, d) => (ou === "galerie" ? GALERIE.fixe(ou, d) : V.fixe(ou, d)), effets: (d, T, cam, ou) => (T > 900 ? GALERIE.effets!(d, T, cam, ou) : V.effets!(d, T, cam, ou)), lumiere: (d, T, ou) => (T > 900 ? GALERIE.lumiere(d, T, ou) : V.lumiere(d, T, ou)) };
