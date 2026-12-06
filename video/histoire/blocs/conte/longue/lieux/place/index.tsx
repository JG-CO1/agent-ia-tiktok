/** Lieu « place » — SQUELETTE DE TEST du socle (à remplacer par le vrai décor). */
import React from "react";
import type { Lieu } from "../../contrat";
import { PLANS } from "./plans";
import { Avatar, poseDebout } from "../../../../avatar";
import { T_NAR } from "../../cast";

export const lieu: Lieu = {
  id: "place",
  Monde: ({ frame, T }) => (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[200, 200]} /><meshBasicMaterial color="#2A3358" /></mesh>
      <Avatar p={[0, 0, 0]} ry={0} pose={poseDebout(T)} tenue={T_NAR} frame={frame} />
    </>
  ),
  ciel: () => "#0B1030",
  habitants: () => [],
  plans: PLANS,
  sons: () => [],
};
