/** « La voix du télésiège n°9 (lot 32 A) » — le monde (SQUELETTE à remplacer par l'agent de monde). */
import React from "react";
import type { EtatConte } from "../lib";

export const MondeTelesiege: React.FC<{ e: EtatConte; frame: number; data: unknown }> = () => null;
export const cielTelesiege = (e?: EtatConte) => e?.ciel ?? "#808890";
