/**
 * Boîtes très longues et très fines qui traversent le plan de la caméra : elles peuvent noircir ou pointiller des pixels au rendu.
 *   npx tsx scripts/minces.ts <id> [rapport mini, 150] [--debut s] [--fin s]
 * Trois instants par plan. Remède : tronçons courts (≤ 6 u) et épaisseur ≥ 0,05. Aucun navigateur.
 */
import { prendrePlace } from "./place";

await prendrePlace(); // trois outils à la fois au plus ; le vrai programme est dans minces-corps.ts
await import("./minces-corps");
export {};
