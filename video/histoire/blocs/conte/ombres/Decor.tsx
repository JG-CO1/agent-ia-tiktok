/** « Règle n°12 : chacun doit tenir son ombre en laisse (lot 27 B) » — le monde (SQUELETTE à remplacer par l'agent de monde). */
import React from "react";
import type { EtatConte } from "../lib";

export const MondeOmbres: React.FC<{ e: EtatConte; frame: number; data: unknown }> = () => null;
export const cielOmbres = (e?: EtatConte) => e?.ciel ?? "#808890";
