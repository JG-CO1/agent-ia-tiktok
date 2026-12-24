/** « Règle n°30 » (dessin) — composant 3D : le monde de l'atelier, plus les feuilles et les rubans de papier. */
import React, { useMemo } from "react";
import type { EtatConte } from "../lib";
import { creerMonde } from "../atelier/Scene";
import { DEF } from "./def";
import { feuilles, rubans } from "./feuilles";
import type { Donnees } from "./histoire";
import { Papiers } from "./Papiers";

const M = creerMonde(DEF);
const Monde: React.FC<{ e: EtatConte; frame: number; data: unknown }> = (p) => { const d = p.data as Donnees, T = p.frame / 30, f = useMemo(() => feuilles(d, T), [d, T]), r = useMemo(() => rubans(d, T), [d, T]); return <><M.Monde {...p} /><Papiers f={f} r={r} /></>; };
export const DESSIN = { ...M, Monde };
