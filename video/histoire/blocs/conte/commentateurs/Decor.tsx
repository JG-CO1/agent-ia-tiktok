/** « Commentateurs sportifs » (lot 33 C) — le monde (SQUELETTE à remplacer par l'agent de monde). */
import React from "react";
import type { EtatConte } from "../lib";

export const MondeCommentateurs: React.FC<{ e: EtatConte; frame: number; data: unknown }> = () => null;
export const cielCommentateurs = (e?: EtatConte) => e?.ciel ?? "#808890";
