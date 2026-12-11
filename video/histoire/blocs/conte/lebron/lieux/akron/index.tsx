/** Lieu « akron » (vidéo LeBron) : enfance à Akron (scène 1), école I PROMISE et conclusion (scène 6) — voir monde.ts, Decor.tsx, histoire.ts, plans.ts, sons.ts. */
import React from "react";
import type { Lieu } from "../../../longue/contrat";
import { PLANS } from "./plans";
import { MondeAkron } from "./Decor";
import { evenements, habitants } from "./histoire";
import { sonsAkron } from "./sons";
import { ambDe } from "./ambiances";

export const lieu: Lieu = {
  id: "akron",
  Monde: ({ e, T, frame, data }) => <MondeAkron e={e} T={T} frame={frame} data={data} />,
  ciel: (e) => e.ciel ?? ambDe((e.ambiance ?? "jour").split("|")[0]).fond,
  habitants,
  evenements,
  plans: PLANS,
  sons: sonsAkron,
};
