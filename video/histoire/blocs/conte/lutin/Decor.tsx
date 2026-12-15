/** « Le lutin a pété un câble (lot 27 C, humour) » — le monde (SQUELETTE à remplacer par l'agent de monde). */
import React from "react";
import type { EtatConte } from "../lib";

export const MondeLutin: React.FC<{ e: EtatConte; frame: number; data: unknown }> = () => null;
export const cielLutin = (e?: EtatConte) => e?.ciel ?? "#808890";
