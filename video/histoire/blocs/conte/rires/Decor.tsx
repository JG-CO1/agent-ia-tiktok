/** « Règle n°19 : les rires » (lot 34 B) — le monde (SQUELETTE à remplacer par l'agent de monde). */
import React from "react";
import type { EtatConte } from "../lib";

export const MondeRires: React.FC<{ e: EtatConte; frame: number; data: unknown }> = () => null;
export const cielRires = (e?: EtatConte) => e?.ciel ?? "#808890";
