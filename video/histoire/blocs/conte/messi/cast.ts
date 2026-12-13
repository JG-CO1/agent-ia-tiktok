/**
 * Distribution FIXE de la vidéo « La vie de Lionel Messi racontée façon Roblox » (série sportifs n°3) : personnage central stylisé en blocs,
 * JAMAIS de visage réaliste, aucun logo, aucun écusson, aucun numéro, aucune inscription, aucun maillot officiel (couleurs génériques unies,
 * sans rayures ni motif reconnaissable). On reconnaît Lionel Messi par le RÉCIT, la période (tenue) et sa PETITE TAILLE, jamais par un visage.
 * Échelles : enfant de Rosario 0,58 (nettement plus petit que les autres enfants, 0,70) ; jeune de La Masia 0,78 ; adulte 0,94 (un peu plus petit
 * que les autres joueurs adultes, 1,0 à 1,06). Coéquipiers, adversaires, figurants : tenues propres à chaque lieu, génériques, fixes dans un lieu.
 */
import type { Tenue } from "../../avatar";

const PEAU = "#E3B38C"; // teinte claire, évocation stylisée (pas un portrait)
const CHEV = "#5A3A22"; // châtain

/** Enfance à Rosario (fin des années 1980 - 1990) : t-shirt jaune paille, short en jean, baskets blanches, cheveux courts. */
export const T_LM_ENFANT: Tenue = { genre: "figurant", peau: PEAU, haut: "#E9CF6A", bas: "#46689E", chaussures: "#F2F2F2", cheveux: CHEV };
export const E_LM_ENFANT = 0.58;
/** Équipes de jeunes à Rosario (Newell's Old Boys, couleurs génériques) : maillot rouge brique, short noir. */
export const T_LM_NEWELLS: Tenue = { genre: "figurant", peau: PEAU, haut: "#B5332E", bas: "#1C1C1E", chaussures: "#F2F2F2", cheveux: CHEV };
export const E_LM_NEWELLS = 0.62;
/** La Masia (Barcelone, 2000-2004) : survêtement bleu nuit, short bleu nuit (générique). */
export const T_LM_MASIA: Tenue = { genre: "figurant", peau: PEAU, haut: "#24407F", bas: "#24407F", chaussures: "#F2F2F2", cheveux: CHEV };
export const E_LM_MASIA = 0.78;
/** Barcelone, équipe première (2004-2021) : maillot bleu roi, short grenat (générique, uni, sans rayures ni inscription). */
export const T_LM_BARCA: Tenue = { genre: "figurant", peau: PEAU, haut: "#1F4AA8", bas: "#7A1E3A", chaussures: "#F2F2F2", cheveux: CHEV };
/** Sélection argentine (jeunes 2005, olympique 2008, A) : maillot bleu ciel uni, short blanc (générique, sans rayures ni écusson). */
export const T_LM_ARG: Tenue = { genre: "figurant", peau: PEAU, haut: "#86C3EC", bas: "#F4F4F4", chaussures: "#1C1C1C", cheveux: CHEV };
/** Brassard de capitaine (2014-2026) : à ajouter avec `bandeau` (bande au bras impossible) → on garde le bandeau blanc comme repère discret. */
export const T_LM_ARG_CAPITAINE: Tenue = { ...T_LM_ARG, bandeau: "#F4F4F4" };
/** Paris (2021-2023) : maillot bleu marine, short bleu marine (générique). */
export const T_LM_PARIS: Tenue = { genre: "figurant", peau: PEAU, haut: "#1B2648", bas: "#1B2648", chaussures: "#F2F2F2", cheveux: CHEV };
/** Inter Miami (2023-) : maillot rose, short noir (générique, sans inscription). */
export const T_LM_MIAMI: Tenue = { genre: "figurant", peau: PEAU, haut: "#F2A3C2", bas: "#18181B", chaussures: "#F2F2F2", cheveux: CHEV };
/** En civil (cérémonies de récompense, départs, annonces) : costume bleu nuit, chemise claire. */
export const T_LM_COSTUME: Tenue = { genre: "figurant", peau: PEAU, haut: "#1C2236", bas: "#20263C", chaussures: "#0F0F12", cheveux: CHEV };
export const E_LM = 0.94;

/** Sa grand-mère (évocation stylisée, jamais de portrait) : gilet lilas, jupe grise, cheveux gris. */
export const T_GRAND_MERE: Tenue = { genre: "dame", peau: PEAU, haut: "#A78BB8", bas: "#6D6A72", bas2: "#6D6A72", chaussures: "#3A3030", cheveux: "#C9C5C0" };
export const E_GRAND_MERE = 0.9;
/** Ses parents (silhouettes de famille, jamais nommés à l'écran) : père chemise brune, mère robe vert sauge. */
export const T_PERE: Tenue = { genre: "figurant", peau: PEAU, haut: "#7A5A3E", bas: "#3A3F4A", chaussures: "#2A2420", cheveux: "#3A2A1E" };
export const T_MERE: Tenue = { genre: "dame", peau: PEAU, haut: "#7E9C7A", bas: "#5A6A58", bas2: "#5A6A58", chaussures: "#2B2B2B", cheveux: "#3A2A1E" };
export const E_PARENT = 1.0;

/** Identifiants conseillés dans chaque lieu : `${lieu}.lm`, `${lieu}.lm_enfant`, `${lieu}.grand_mere`… */
export const id = (lieu: string, qui: string) => `${lieu}.${qui}`;
