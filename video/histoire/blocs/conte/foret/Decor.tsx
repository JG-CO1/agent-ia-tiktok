/** « La forêt qui retient tout (lot 31 A) » — le monde (SQUELETTE à remplacer par l'agent de monde). */
import React from "react";
import type { EtatConte } from "../lib";

export const MondeForet: React.FC<{ e: EtatConte; frame: number; data: unknown }> = () => null;
export const cielForet = (e?: EtatConte) => e?.ciel ?? "#808890";
