/**
 * Distribution FIXE de la vidéo « La vie de Cristiano Ronaldo racontée façon Roblox » (série sportifs n°4) : personnage central stylisé
 * en blocs, JAMAIS de visage réaliste, aucun logo, aucun écusson, aucun numéro, aucune inscription, aucun maillot officiel (couleurs génériques
 * unies, sans rayures, cerceaux ni motif reconnaissable). On reconnaît Cristiano Ronaldo par le RÉCIT, la période (tenue) et sa grande
 * silhouette athlétique, jamais par un visage.
 * Échelles : enfant de Madère 0,62 ; adolescent du Sporting 0,86 ; adulte 1,04 (un peu plus grand que les autres joueurs, 1,0).
 * Coéquipiers, adversaires, figurants : tenues propres à chaque lieu, génériques, fixes dans un lieu.
 */
import type { Tenue } from "../../avatar";

const PEAU = "#D9A47C"; // teinte mate, évocation stylisée (pas un portrait)
const CHEV = "#231A14"; // brun très foncé, coupe courte

/** Enfance à Madère (fin des années 1980 - 1990) : t-shirt bleu océan, short beige, baskets blanches. */
export const T_CR_ENFANT: Tenue = { genre: "figurant", peau: PEAU, haut: "#3E86C6", bas: "#C9B48A", chaussures: "#F2F2F2", cheveux: CHEV };
export const E_CR_ENFANT = 0.62;
/** Club de jeunes à Madère (Nacional, couleurs génériques) : maillot noir uni, short blanc. */
export const T_CR_MADERE_CLUB: Tenue = { genre: "figurant", peau: PEAU, haut: "#1E1E22", bas: "#F2F2F2", chaussures: "#F2F2F2", cheveux: CHEV };
export const E_CR_MADERE_CLUB = 0.74;
/** Sporting, Lisbonne (2001-2003) : maillot vert uni (sans cerceaux), short blanc (générique). */
export const T_CR_SPORTING: Tenue = { genre: "figurant", peau: PEAU, haut: "#1F8A4C", bas: "#F2F2F2", chaussures: "#1C1C1C", cheveux: CHEV };
export const E_CR_ADO = 0.86;
/** Manchester (2003-2009, puis 2021-2022) : maillot rouge uni, short blanc (générique, sans inscription). */
export const T_CR_MANCHESTER: Tenue = { genre: "figurant", peau: PEAU, haut: "#C8202B", bas: "#F2F2F2", chaussures: "#1C1C1C", cheveux: CHEV };
/** Madrid (2009-2018) : tenue blanche unie (générique, sans liseré ni écusson). */
export const T_CR_MADRID: Tenue = { genre: "figurant", peau: PEAU, haut: "#F5F5F2", bas: "#F5F5F2", chaussures: "#1C1C1C", cheveux: CHEV };
/** Turin (2018-2021) : maillot gris anthracite uni, short blanc (générique, jamais de rayures noir/blanc). */
export const T_CR_TURIN: Tenue = { genre: "figurant", peau: PEAU, haut: "#3A3C42", bas: "#F2F2F2", chaussures: "#F2F2F2", cheveux: CHEV };
/** Arabie saoudite (2023-) : maillot jaune uni, short bleu (générique, sans inscription). */
export const T_CR_RIYAD: Tenue = { genre: "figurant", peau: PEAU, haut: "#F2C230", bas: "#1E3D8F", chaussures: "#F2F2F2", cheveux: CHEV };
/** Sélection du Portugal : maillot rouge sombre uni, short vert sombre (générique, sans écusson). */
export const T_CR_PORTUGAL: Tenue = { genre: "figurant", peau: PEAU, haut: "#9E1B2B", bas: "#1E5B3A", chaussures: "#1C1C1C", cheveux: CHEV };
/** Brassard de capitaine : repère discret par le bandeau blanc. */
export const T_CR_PORTUGAL_CAPITAINE: Tenue = { ...T_CR_PORTUGAL, bandeau: "#F4F4F4" };
/** Capitaine en Arabie saoudite (2026). */
export const T_CR_RIYAD_CAPITAINE: Tenue = { ...T_CR_RIYAD, bandeau: "#F4F4F4" };
/** En civil (présentation au stade, cérémonies de récompense, annonces) : costume bleu nuit, chemise claire. */
export const T_CR_COSTUME: Tenue = { genre: "figurant", peau: PEAU, haut: "#1C2236", bas: "#20263C", chaussures: "#0F0F12", cheveux: CHEV };
export const E_CR = 1.04;

/** Sa mère (évocation stylisée, jamais de portrait) : tablier clair sur robe bleu-gris, cheveux bruns. */
export const T_MERE: Tenue = { genre: "dame", peau: PEAU, haut: "#6E86A6", bas: "#5A6A80", bas2: "#5A6A80", chaussures: "#2B2B2B", cheveux: "#3A2A1E" };
/** Son père (silhouette de famille, jamais nommé à l'écran) : polo vert bouteille de responsable de l'équipement, pantalon gris. */
export const T_PERE: Tenue = { genre: "figurant", peau: PEAU, haut: "#2F5A3C", bas: "#4A4E58", chaussures: "#2A2420", cheveux: "#2A1E16" };
/** Frères et sœurs plus âgés (silhouettes génériques). */
export const T_FRATRIE_1: Tenue = { genre: "figurant", peau: PEAU, haut: "#D8A23A", bas: "#3A4A6A", chaussures: "#F2F2F2", cheveux: CHEV };
export const T_FRATRIE_2: Tenue = { genre: "dame", peau: PEAU, haut: "#C0607A", bas: "#4A3A5A", bas2: "#4A3A5A", chaussures: "#F2F2F2", cheveux: CHEV };
export const E_PARENT = 1.0;

/** Identifiants conseillés dans chaque lieu : `${lieu}.cr`, `${lieu}.cr_enfant`, `${lieu}.mere`… */
export const id = (lieu: string, qui: string) => `${lieu}.${qui}`;
