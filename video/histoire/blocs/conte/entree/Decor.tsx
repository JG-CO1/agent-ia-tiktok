/** « Tout le monde a une musique d'entrée… sauf moi (lot 28 C, humour) » — le monde (SQUELETTE à remplacer par l'agent de monde). */
import React from "react";
import type { EtatConte } from "../lib";

export const MondeEntree: React.FC<{ e: EtatConte; frame: number; data: unknown }> = () => null;
export const cielEntree = (e?: EtatConte) => e?.ciel ?? "#808890";
