/** « Dans cette piscine, le couloir 6 (lot 29 A) » — le monde (SQUELETTE à remplacer par l'agent de monde). */
import React from "react";
import type { EtatConte } from "../lib";

export const MondePiscine: React.FC<{ e: EtatConte; frame: number; data: unknown }> = () => null;
export const cielPiscine = (e?: EtatConte) => e?.ciel ?? "#808890";
