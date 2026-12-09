/**
 * Distribution FIXE de la vidéo « La vie de Michael Jordan racontée façon Roblox » : personnage central stylisé en blocs, JAMAIS de visage réaliste,
 * aucun logo, aucun écusson, aucun numéro, aucun maillot officiel (couleurs génériques uniquement). On reconnaît Michael Jordan par le RÉCIT et par
 * la période (tenue), pas par un visage. Échelle : adulte = 1 ; enfant ≈ 0,72 ; adolescent ≈ 0,9. Les tenues ci-dessous sont les mêmes dans tous les lieux.
 * Les coéquipiers / adversaires / figurants définissent leurs propres tenues dans le dossier de leur lieu (couleurs génériques, sans marque).
 */
import type { Tenue } from "../../avatar";

const PEAU = "#8A5A3C"; // teinte chaude, évocation stylisée (pas un portrait)
/** Enfance (Wilmington) : t-shirt jaune, short bleu, cheveux courts noirs. */
export const T_MJ_ENFANT: Tenue = { genre: "figurant", peau: PEAU, haut: "#F2C230", bas: "#3E5C9A", chaussures: "#F2F2F2", cheveux: "#17120F" };
export const E_MJ_ENFANT = 0.72;
/** Lycée : t-shirt gris chiné, short vert foncé (maillot générique sans inscription). */
export const T_MJ_LYCEE: Tenue = { genre: "figurant", peau: PEAU, haut: "#B9BEC6", bas: "#2F5A45", chaussures: "#F2F2F2", cheveux: "#17120F" };
export const E_MJ_LYCEE = 0.9;
/** Université : maillot bleu ciel, short blanc (couleurs génériques, aucun écusson). */
export const T_MJ_UNIV: Tenue = { genre: "figurant", peau: PEAU, haut: "#7FB2E5", bas: "#F2F2F2", chaussures: "#F2F2F2", cheveux: "#17120F" };
/** Pro (Chicago) : maillot rouge, short noir (générique, sans inscription ni numéro) ; tête rasée. */
export const T_MJ_PRO: Tenue = { genre: "figurant", peau: PEAU, haut: "#D6252B", bas: "#1B1B1F", chaussures: "#F2F2F2", cheveux: "#0C0A09" };
/** Équipe olympique 1992 : maillot bleu marine liseré blanc, short bleu marine (générique). */
export const T_MJ_OLYMPIQUE: Tenue = { genre: "figurant", peau: PEAU, haut: "#1F3F8F", bas: "#1F3F8F", chaussures: "#F2F2F2", cheveux: "#0C0A09" };
/** Baseball (Birmingham 1994) : uniforme gris clair, casquette et ceinture rouges (générique, sans inscription). */
export const T_MJ_BASEBALL: Tenue = { genre: "figurant", peau: PEAU, haut: "#D9DCE2", bas: "#B7BBC4", chaussures: "#1B1B1F", cheveux: "#0C0A09", casquette: "#B3262C" };
/** Wizards (2001-2003) : maillot bleu nuit, short bleu nuit, liseré bronze (générique). */
export const T_MJ_WIZARDS: Tenue = { genre: "figurant", peau: PEAU, haut: "#1B2A57", bas: "#1B2A57", chaussures: "#F2F2F2", cheveux: "#0C0A09" };
/** Cérémonie / bureau (Wizards 2000, Hall of Fame 2009) : costume sombre, chemise claire, cheveux rasés. */
export const T_MJ_COSTUME: Tenue = { genre: "figurant", peau: PEAU, haut: "#23262F", bas: "#2B2F3A", chaussures: "#101014", cheveux: "#0C0A09" };
export const E_MJ = 1.0;

/** Identifiants conseillés dans chaque lieu : `${lieu}.mj`, `${lieu}.mj_enfant`, etc. */
export const id = (lieu: string, qui: string) => `${lieu}.${qui}`;
