/** « Le permis de s'asseoir (lot 31 C) » — le monde (SQUELETTE à remplacer par l'agent de monde). */
import React from "react";
import type { EtatConte } from "../lib";

export const MondeAssise: React.FC<{ e: EtatConte; frame: number; data: unknown }> = () => null;
export const cielAssise = (e?: EtatConte) => e?.ciel ?? "#808890";
