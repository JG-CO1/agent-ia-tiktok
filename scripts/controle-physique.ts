/**
 * Détecteur de physique : contrôle, image par image, que personne ne traverse personne ni aucun solide, que les pieds touchent le sol, que la marche
 * ne patine pas, que les gens assis sont posés sur leur siège et que les mains touchent vraiment ce qu'elles saisissent.
 *   npx tsx scripts/controle-physique.ts <id> [--json fichier] [--md fichier] [--debut s] [--fin s] [--tout]
 * Lit le récit, le minutage, les plans (pour savoir ce que voit la caméra) et la mise en scène, sans DOM ni rendu (quelques secondes).
 * Écrit histoires/sorties/<id>/physique.json ; code de sortie 1 s'il reste une alerte GRAVE. Règles et seuils : docs/PHYSIQUE-3D.md.
 */
import { prendrePlace } from "./place";

await prendrePlace(); // trois outils à la fois au plus ; le vrai programme est dans controle-physique-corps.ts
await import("./controle-physique-corps");
export {};
