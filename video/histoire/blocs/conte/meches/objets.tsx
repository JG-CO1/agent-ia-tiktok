/**
 * « Règle n°15 » (meches) — briques de dessin du mode cinéma : celles des mondes « ombres » et « bougies » (listes de boîtes, cylindres et
 * sphères instanciés, un appel de dessin par famille de matériau et par forme ; plaques texturées ; halos additifs tournés vers la caméra ;
 * ciel et environnement du monde « plage »). Aucune horloge : chaque liste est recalculée à partir de l'image courante.
 */
export { Ciel, EnvCiel, bx, cy, Dessin, face, fondre, liste, pq, repereEcran, sp, tache, tube } from "../bougies/objets";
export type { Bt, Fam, ListeO, Pq, SpecCiel } from "../bougies/objets";
export { Champ, axe, type FnChamp } from "../plage/objets";
