/** « Dans ce phare… » (lot 34 A) — le monde (SQUELETTE à remplacer par l'agent de monde). */
import React from "react";
import type { EtatConte } from "../lib";

export const MondePhare: React.FC<{ e: EtatConte; frame: number; data: unknown }> = () => null;
export const cielPhare = (e?: EtatConte) => e?.ciel ?? "#808890";
