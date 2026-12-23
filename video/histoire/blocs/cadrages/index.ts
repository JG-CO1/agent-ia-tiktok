/** Écrit par scripts/recadrer.ts : ne pas modifier à la main (les réglages sont dans les .json). */
import type { Reglages } from "../cadrage";
import R_chat_cravate from "./chat-cravate.json";
import R_humour_compliments from "./humour-compliments.json";
import R_humour_garantie from "./humour-garantie.json";
import R_regle_fenetre from "./regle-fenetre.json";
import R_sportif_ali from "./sportif-ali.json";
import R_vie_curie from "./vie-curie.json";

export const CADRAGES: Record<string, Reglages | undefined> = {
  "chat-cravate": R_chat_cravate as Reglages,
  "humour-compliments": R_humour_compliments as Reglages,
  "humour-garantie": R_humour_garantie as Reglages,
  "regle-fenetre": R_regle_fenetre as Reglages,
  "sportif-ali": R_sportif_ali as Reglages,
  "vie-curie": R_vie_curie as Reglages,
};
