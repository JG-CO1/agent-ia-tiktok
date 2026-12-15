/** « Dans ce supermarché, un caddie abandonné revient toujours (lot 27 A) » — le monde (SQUELETTE à remplacer par l'agent de monde). */
import React from "react";
import type { EtatConte } from "../lib";

export const MondeSupermarche: React.FC<{ e: EtatConte; frame: number; data: unknown }> = () => null;
export const cielSupermarche = (e?: EtatConte) => e?.ciel ?? "#808890";
