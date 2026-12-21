/** « Personne ne finit ses phrases » (lot 34 C) — le monde (SQUELETTE à remplacer par l'agent de monde). */
import React from "react";
import type { EtatConte } from "../lib";

export const MondePhrases: React.FC<{ e: EtatConte; frame: number; data: unknown }> = () => null;
export const cielPhrases = (e?: EtatConte) => e?.ciel ?? "#808890";
