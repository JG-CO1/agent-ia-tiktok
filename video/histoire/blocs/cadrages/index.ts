/** Écrit par scripts/recadrer.ts : ne pas modifier à la main (les réglages sont dans les .json). */
import type { Reglages } from "../cadrage";
import R_ascenseur_ages from "./ascenseur-ages.json";
import R_bus_fenetre from "./bus-fenetre.json";
import R_cabine_jumeau from "./cabine-jumeau.json";
import R_chat_cravate from "./chat-cravate.json";
import R_coiffeur_papi from "./coiffeur-papi.json";
import R_humour_batterie from "./humour-batterie.json";
import R_humour_compliments from "./humour-compliments.json";
import R_humour_garantie from "./humour-garantie.json";
import R_humour_hoquet from "./humour-hoquet.json";
import R_humour_maman_trouve from "./humour-maman-trouve.json";
import R_humour_objets from "./humour-objets.json";
import R_humour_soustitres from "./humour-soustitres.json";
import R_metro_petit_dej from "./metro-petit-dej.json";
import R_mur_ballon from "./mur-ballon.json";
import R_planetarium_mamie from "./planetarium-mamie.json";
import R_regle_attendre from "./regle-attendre.json";
import R_regle_fenetre from "./regle-fenetre.json";
import R_regle_lits from "./regle-lits.json";
import R_regle_mer from "./regle-mer.json";
import R_regle_plustard from "./regle-plustard.json";
import R_regle_pull from "./regle-pull.json";
import R_regle_telephone from "./regle-telephone.json";
import R_sportif_ali from "./sportif-ali.json";
import R_sportif_zidane from "./sportif-zidane.json";
import R_test_reel from "./test-reel.json";
import R_vie_curie from "./vie-curie.json";

export const CADRAGES: Record<string, Reglages | undefined> = {
  "ascenseur-ages": R_ascenseur_ages as Reglages,
  "bus-fenetre": R_bus_fenetre as Reglages,
  "cabine-jumeau": R_cabine_jumeau as Reglages,
  "chat-cravate": R_chat_cravate as Reglages,
  "coiffeur-papi": R_coiffeur_papi as Reglages,
  "humour-batterie": R_humour_batterie as Reglages,
  "humour-compliments": R_humour_compliments as Reglages,
  "humour-garantie": R_humour_garantie as Reglages,
  "humour-hoquet": R_humour_hoquet as Reglages,
  "humour-maman-trouve": R_humour_maman_trouve as Reglages,
  "humour-objets": R_humour_objets as Reglages,
  "humour-soustitres": R_humour_soustitres as Reglages,
  "metro-petit-dej": R_metro_petit_dej as Reglages,
  "mur-ballon": R_mur_ballon as Reglages,
  "planetarium-mamie": R_planetarium_mamie as Reglages,
  "regle-attendre": R_regle_attendre as Reglages,
  "regle-fenetre": R_regle_fenetre as Reglages,
  "regle-lits": R_regle_lits as Reglages,
  "regle-mer": R_regle_mer as Reglages,
  "regle-plustard": R_regle_plustard as Reglages,
  "regle-pull": R_regle_pull as Reglages,
  "regle-telephone": R_regle_telephone as Reglages,
  "sportif-ali": R_sportif_ali as Reglages,
  "sportif-zidane": R_sportif_zidane as Reglages,
  "test-reel": R_test_reel as Reglages,
  "vie-curie": R_vie_curie as Reglages,
};
