/**
 * Croquis de cadrage : dessine n'importe quel instant d'un monde d'atelier SANS navigateur ni file d'attente (petit rendu logiciel, moins d'une seconde par image).
 *   npx tsx scripts/croquis.ts <id> <s,s,s…> <fichier.jpg> [colonnes, 6] [largeur d'une vignette : 270 (Short) ou 480 (longue)]
 * Miniature : à la place d'une seconde, donner le fichier JSON de la miniature (`{"nom","t","cam","taille"}`) : on règle le cadre avant de prendre la file d'attente.
 * On y voit : le cadre exact, qui est où, qui cache qui, les bras, les objets coupés, les visages (yeux et bouche simplifiés), la lumière approchée,
 * et la bande où passent les sous-titres avec le mot dit. On n'y voit PAS : les vraies textures, la brillance, le flou, le bloom, les visages dessinés.
 * Sert à régler caméras, poses et objets ; la planche réelle (`sous-verrou.sh planche`) reste obligatoire ensuite, une fois, pour la lumière et la matière.
 * Les fichiers à relire sont ceux du moment : aucun paquet à refaire. Méthode : boîtes, cylindres et sphères du monde, triangles, tampon de profondeur.
 */
import { prendrePlace } from "./place";

await prendrePlace(); // trois outils à la fois au plus ; le vrai programme est dans croquis-corps.ts
await import("./croquis-corps");
export {};
