/**
 * Distribution FIXE de la vidéo « La vie de LeBron James racontée façon Roblox » (série sportifs n°2) : personnage central stylisé en blocs,
 * JAMAIS de visage réaliste, aucun logo, aucun écusson, aucun numéro, aucune inscription, aucun maillot officiel (couleurs génériques uniquement).
 * On reconnaît LeBron James par le RÉCIT et par la période (tenue, taille), pas par un visage. Les tenues ci-dessous sont les mêmes dans tous les lieux.
 * Échelles : enfant ≈ 0,72 ; adolescent ≈ 0,92 ; jeune pro = 1 ; adulte mature ≈ 1,06 (silhouette plus imposante).
 * Coéquipiers, adversaires, figurants : tenues propres à chaque lieu (couleurs génériques, sans marque), fixes dans un lieu.
 */
import type { Tenue } from "../../avatar";

const PEAU = "#7A4E34"; // teinte chaude, évocation stylisée (pas un portrait)
const CHEV = "#120E0C";

/** Enfance (Akron, années 1980-1990) : t-shirt bleu ciel, short rouge brique, baskets blanches, cheveux courts. */
export const T_LBJ_ENFANT: Tenue = { genre: "figurant", peau: PEAU, haut: "#6FA8DC", bas: "#A8462E", chaussures: "#F2F2F2", cheveux: CHEV };
export const E_LBJ_ENFANT = 0.72;
/** Lycée (Akron, 1999-2003) : maillot vert sapin liseré or, short vert sapin (tenue scolaire générique, sans inscription). */
export const T_LBJ_LYCEE: Tenue = { genre: "figurant", peau: PEAU, haut: "#1F5A3A", bas: "#1F5A3A", chaussures: "#F2F2F2", cheveux: CHEV, bandeau: "#E8C14A" };
export const E_LBJ_LYCEE = 0.92;
/** Cérémonie de draft 2003 : costume clair (crème), chemise blanche. */
export const T_LBJ_DRAFT: Tenue = { genre: "figurant", peau: PEAU, haut: "#E9E2CF", bas: "#E1D8C2", chaussures: "#2A221C", cheveux: CHEV };
/** Cleveland (2003-2010 et 2014-2018) : maillot bordeaux, short bordeaux, bandeau blanc (couleurs génériques, aucune inscription). */
export const T_LBJ_CLEVELAND: Tenue = { genre: "figurant", peau: PEAU, haut: "#6E1F2E", bas: "#6E1F2E", chaussures: "#F2F2F2", cheveux: CHEV, bandeau: "#F2F2F2" };
/** Miami (2010-2014) : maillot noir, short noir, liseré rouge via le bandeau (générique). */
export const T_LBJ_MIAMI: Tenue = { genre: "figurant", peau: PEAU, haut: "#1A1A1E", bas: "#1A1A1E", chaussures: "#F2F2F2", cheveux: CHEV, bandeau: "#C8242B" };
/** Los Angeles (2018-) : maillot or, short or, bandeau violet (générique). */
export const T_LBJ_LA: Tenue = { genre: "figurant", peau: PEAU, haut: "#E2B33C", bas: "#E2B33C", chaussures: "#F2F2F2", cheveux: CHEV, bandeau: "#55307E" };
/** Équipe nationale (Paris 2024) : maillot bleu marine, short bleu marine, bandeau blanc (générique, sans drapeau ni inscription). */
export const T_LBJ_NATION: Tenue = { genre: "figurant", peau: PEAU, haut: "#1F3366", bas: "#1F3366", chaussures: "#F2F2F2", cheveux: CHEV, bandeau: "#F2F2F2" };
/** Adulte en civil (école, héritage, annonce télévisée) : costume bleu nuit, chemise claire. */
export const T_LBJ_COSTUME: Tenue = { genre: "figurant", peau: PEAU, haut: "#1E2740", bas: "#242C44", chaussures: "#101014", cheveux: CHEV };
export const E_LBJ = 1.0;
export const E_LBJ_ADULTE = 1.06;

/** Sa mère, Gloria (évocation stylisée, jamais de portrait) : pull prune, pantalon bleu jean, cheveux courts. */
export const T_GLORIA: Tenue = { genre: "dame", peau: PEAU, haut: "#7B4A7E", bas: "#3E5C86", bas2: "#3E5C86", chaussures: "#2B2B2B", cheveux: CHEV };
export const E_GLORIA = 0.95;

/** Identifiants conseillés dans chaque lieu : `${lieu}.lbj`, `${lieu}.lbj_enfant`, `${lieu}.gloria`… */
export const id = (lieu: string, qui: string) => `${lieu}.${qui}`;
