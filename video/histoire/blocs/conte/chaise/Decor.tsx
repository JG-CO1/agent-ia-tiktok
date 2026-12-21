/** « Règle n°18 : la chaise vide » (lot 33 B) — le monde (SQUELETTE à remplacer par l'agent de monde). */
import React from "react";
import type { EtatConte } from "../lib";

export const MondeChaise: React.FC<{ e: EtatConte; frame: number; data: unknown }> = () => null;
export const cielChaise = (e?: EtatConte) => e?.ciel ?? "#808890";
