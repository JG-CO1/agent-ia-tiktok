/**
 * Distribution FIXE de la vidéo longue : ces personnages gardent exactement les mêmes vêtements, couleurs et proportions dans tous les lieux
 * (seuls l'éclairage — teinte du lieu — et l'émotion changent). Les figurants propres à un lieu définissent leurs tenues dans leur dossier.
 * Échelle : adulte = 1 ; enfant ≈ 0,7–0,8 ; on garde les mêmes échelles partout.
 */
import type { Tenue } from "../../avatar";

/** LE NARRATEUR (jeune homme, ~25 ans) : veste sombre bleu nuit, jean, cheveux châtain, écharpe grise (repère visuel, jamais retirée). Tient souvent son carnet rouge (objet « carnet »). */
export const T_NAR: Tenue = { genre: "figurant", peau: "#F0C09A", haut: "#1E2538", bas: "#33405C", chaussures: "#1B1B20", cheveux: "#4A3022", echarpe: "#9AA0AC" };
export const E_NAR = 1.0;
/** LE NARRATEUR ENFANT (photos, souvenirs) : mêmes couleurs que l'adulte (même veste bleu nuit en plus petit), cheveux plus clairs. */
export const T_NAR_ENFANT: Tenue = { genre: "figurant", peau: "#F4C9A6", haut: "#2B3A66", bas: "#4F6E8E", chaussures: "#3A2A24", cheveux: "#6A4630" };
export const E_NAR_ENFANT = 0.72;
/** LA MÈRE (souvenirs, photos, silhouette derrière le rideau) : cardigan vert forêt, jupe brune, tablier crème, longue tresse brune. Le « pull de la photo » = ce cardigan vert. */
export const T_MERE: Tenue = { genre: "figurant", peau: "#F2C9A5", haut: "#2F6B4A", bas: "#5B4636", bas2: "#F2C9A5", chaussures: "#4A3426", cheveux: "#6B4226", robe: "#5B4636", tablier: "#F1E8D6", longs: "#6B4226" };
export const E_MERE = 1.0;
/** LE PETIT FRÈRE (photos, dessins, flashbacks) : plus petit que le narrateur enfant, pull corail, short bleu, cheveux blonds foncés. */
export const T_FRERE: Tenue = { genre: "figurant", peau: "#F6D0AE", haut: "#D86A5A", bas: "#4F6E8E", chaussures: "#F5F1E6", cheveux: "#B07A3E" };
export const E_FRERE = 0.6;

/** Identifiants conseillés pour les personnages récurrents dans chaque lieu : `${lieu}.nar`, `${lieu}.mere`, `${lieu}.frere`, `${lieu}.nar_enfant`. */
export const id = (lieu: string, qui: string) => `${lieu}.${qui}`;
