/** « La ville des bruitages humains (lot 32 C) » — le monde (SQUELETTE à remplacer par l'agent de monde). */
import React from "react";
import type { EtatConte } from "../lib";

export const MondeBruitages: React.FC<{ e: EtatConte; frame: number; data: unknown }> = () => null;
export const cielBruitages = (e?: EtatConte) => e?.ciel ?? "#808890";
