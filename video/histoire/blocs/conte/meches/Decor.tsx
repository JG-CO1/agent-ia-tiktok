/** « Règle n°15 — les mèches blanches (lot 30 B) » — le monde (SQUELETTE à remplacer par l'agent de monde). */
import React from "react";
import type { EtatConte } from "../lib";

export const MondeMeches: React.FC<{ e: EtatConte; frame: number; data: unknown }> = () => null;
export const cielMeches = (e?: EtatConte) => e?.ciel ?? "#808890";
