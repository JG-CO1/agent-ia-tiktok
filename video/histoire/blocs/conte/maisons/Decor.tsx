/** « Règle n°16, les maisons qui marchent (lot 31 B) » — le monde (SQUELETTE à remplacer par l'agent de monde). */
import React from "react";
import type { EtatConte } from "../lib";

export const MondeMaisons: React.FC<{ e: EtatConte; frame: number; data: unknown }> = () => null;
export const cielMaisons = (e?: EtatConte) => e?.ciel ?? "#808890";
