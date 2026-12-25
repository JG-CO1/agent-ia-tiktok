/**
 * Géographie du film : EXACTEMENT celle du Short (`conte/plage/monde.ts`), réexportée. La MER est vers −z, la ville vers +z. Un habitant « face à la mer » : ry = π.
 * sable : y = 0,05·z de z = 0 à 21 · promenade : y = 2,4 de z = 21 à 30 · façades à z = 30 · rue x ∈ [−3,2 ; 3,2] · dune et cabane à z ≈ 64, CACHÉES avant le chapitre 5.
 * Quartiers ajoutés (repères conseillés, chacun dessine le sien dans son lieu) : le port et sa place vers x = −26, le ponton vers le large au même x, les rochers noirs x ≈ −44.
 */
export { BORD, CAB, CABANE, CABANES, ESCALIER, KIOSQUE, PANNEAU, PENTE, PROM, ROCHER_MERE, RUE, Y_PROM, Z_CAB_AV, Z_FACADE, Z_FOND, Z_MUR, Z_PROM1, sol, ySable, yDune } from "../plage/monde";
/** Tout le monde regarde la mer. */
export const FACE_MER = Math.PI;
/** Abscisse conseillée du port (place, ponton). */
export const X_PORT = -26;
