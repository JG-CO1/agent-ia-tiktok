/**
 * Caméra et décor : cherche, image par image, les plans où l'objectif TRAVERSE un mur, un meuble ou un panneau, ou se trouve DANS un objet.
 *   npx tsx scripts/controle-camera.ts <id> [--pas 1]        (code de sortie 1 s'il reste une traversée grave)
 * Né d'un vrai défaut (longue Ali, 5:13 : la caméra passait à travers le mur du dernier étage du stade), que ni le détecteur de physique
 * ni le contrôle de cadrage ne voyaient. Le décor fixe est contrôlé à chaque image, le mobile toutes les 3 images. Verre, lumières et voiles transparents ignorés.
 */
import { prendrePlace } from "./place";

await prendrePlace();
await import("./controle-camera-corps");
export {};
