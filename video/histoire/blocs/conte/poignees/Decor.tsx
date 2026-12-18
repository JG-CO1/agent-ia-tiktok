/** « La police des poignées de main (lot 29 C) » — le monde (SQUELETTE à remplacer par l'agent de monde). */
import React from "react";
import type { EtatConte } from "../lib";

export const MondePoignees: React.FC<{ e: EtatConte; frame: number; data: unknown }> = () => null;
export const cielPoignees = (e?: EtatConte) => e?.ciel ?? "#808890";
