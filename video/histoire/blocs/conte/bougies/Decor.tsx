/** « Règle n°13 : une bougie par habitant (lot 28 B) » — le monde (SQUELETTE à remplacer par l'agent de monde). */
import React from "react";
import type { EtatConte } from "../lib";

export const MondeBougies: React.FC<{ e: EtatConte; frame: number; data: unknown }> = () => null;
export const cielBougies = (e?: EtatConte) => e?.ciel ?? "#808890";
