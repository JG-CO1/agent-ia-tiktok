/** « Le dernier de la file (lot 30 C) » — le monde (SQUELETTE à remplacer par l'agent de monde). */
import React from "react";
import type { EtatConte } from "../lib";

export const MondeFile: React.FC<{ e: EtatConte; frame: number; data: unknown }> = () => null;
export const cielFile = (e?: EtatConte) => e?.ciel ?? "#808890";
