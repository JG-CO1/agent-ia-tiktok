/** Lieu « lisbonne » (vidéo Ronaldo) — SQUELETTE à remplacer par l'agent du lieu (voir docs/sportif-ronaldo-regie.md). */
import React from "react";
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { evenements, habitants } from "./histoire";
import { sonsLisbonne } from "./sons";

export const lieu: Lieu = {
  id: "lisbonne",
  Monde: () => (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[60, 60]} />
      <meshBasicMaterial color="#556070" />
    </mesh>
  ),
  ciel: () => "#20263A",
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsLisbonne,
};
