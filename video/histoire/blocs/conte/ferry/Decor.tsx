/** « Dans ce ferry de nuit, le chien noir (lot 30 A) » — le monde (SQUELETTE à remplacer par l'agent de monde). */
import React from "react";
import type { EtatConte } from "../lib";

export const MondeFerry: React.FC<{ e: EtatConte; frame: number; data: unknown }> = () => null;
export const cielFerry = (e?: EtatConte) => e?.ciel ?? "#808890";
