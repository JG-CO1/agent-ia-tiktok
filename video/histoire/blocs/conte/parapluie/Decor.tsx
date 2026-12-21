/** « Règle n°17 : le parapluie (lot 32 B) » — le monde (SQUELETTE à remplacer par l'agent de monde). */
import React from "react";
import type { EtatConte } from "../lib";

export const MondeParapluie: React.FC<{ e: EtatConte; frame: number; data: unknown }> = () => null;
export const cielParapluie = (e?: EtatConte) => e?.ciel ?? "#808890";
