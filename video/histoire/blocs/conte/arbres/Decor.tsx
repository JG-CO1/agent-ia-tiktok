/** « Règle n°14 : un arbre par habitant (lot 29 B) » — le monde (SQUELETTE à remplacer par l'agent de monde). */
import React from "react";
import type { EtatConte } from "../lib";

export const MondeArbres: React.FC<{ e: EtatConte; frame: number; data: unknown }> = () => null;
export const cielArbres = (e?: EtatConte) => e?.ciel ?? "#808890";
