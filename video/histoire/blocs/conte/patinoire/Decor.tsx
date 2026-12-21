/** « Dans cette patinoire… » (lot 33 A) — le monde (SQUELETTE à remplacer par l'agent de monde). */
import React from "react";
import type { EtatConte } from "../lib";

export const MondePatinoire: React.FC<{ e: EtatConte; frame: number; data: unknown }> = () => null;
export const cielPatinoire = (e?: EtatConte) => e?.ciel ?? "#808890";
