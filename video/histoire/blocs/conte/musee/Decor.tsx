/** « Dans ce musée, on expose le battement de cœur (lot 28 A) » — le monde (SQUELETTE à remplacer par l'agent de monde). */
import React from "react";
import type { EtatConte } from "../lib";

export const MondeMusee: React.FC<{ e: EtatConte; frame: number; data: unknown }> = () => null;
export const cielMusee = (e?: EtatConte) => e?.ciel ?? "#808890";
