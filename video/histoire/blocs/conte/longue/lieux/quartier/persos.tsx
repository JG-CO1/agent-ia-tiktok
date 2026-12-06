/**
 * Lieu « quartier » — personnages : le narrateur (tenue du cast), le vieux voisin (cardigan, feutre, lunettes, canne), la petite fille (ciré jaune, tresses, bottes bleues),
 * sa mère (cardigan prune, chignon). Poses retouchées instant par instant par-dessus la marche de ville/foule.ts : prise de notes, geste du voisin, la petite fille qui tire sur la poignée,
 * la mère la main sur la clé, le narrateur qui photographie avec son téléphone.
 */
import React from "react";
import { Avatar, Bloc, poseDebout, type Pose, type Tenue, type Teinte, type Membre } from "../../../../avatar";
import type { Habitant } from "../../../../ville/foule";
import type { Emotion } from "../../../../textures";
import type { DonneesConte } from "../../../lib";
import { visiblesDe } from "../../contrat";
import { T_NAR } from "../../cast";
import { Carnet } from "../../objets-communs";
import { PI, type V3, type Amb, NAR_VOISIN, VOISIN_P, NAR_SOIR, NAR_SEUIL, FILLE_PORTE, FILLE_SALON, MERE_P, lumieresMaison } from "./repere";

export const T_VOISIN: Tenue = { genre: "figurant", peau: "#E0B494", haut: "#7A6A5C", bas: "#4A4640", chaussures: "#2A2018", cheveux: "#E6E2DA", lunettes: "#2A2A30", feutre: "#5A4A3A" };
export const E_FILLE = 0.72;
export const T_FILLE: Tenue = { genre: "figurant", peau: "#F2C9A5", haut: "#E8B93A", bas: "#3A4A7A", chaussures: "#2F6F8F", cheveux: "#4A2E1E", longs: "#4A2E1E", bandeau: "#D9486A" };
export const T_MERE_FILLE: Tenue = { genre: "figurant", peau: "#E8B896", haut: "#8A3A5A", bas: "#3A3A4A", chaussures: "#2A2020", cheveux: "#2A1E18", longs: "#2A1E18", robe: "#6A2F4A" };

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
const sm = (x: number) => {
  const k = Math.max(0, Math.min(1, x));
  return k * k * (3 - 2 * k);
};
const entre = (T: number, a: number, b: number) => sm((T - a) / (b - a));

// ------------------------------------------------------------------ Habitants (étapes datées sur les mots)
export function habitants(mot: (s: number, k: number) => number): Habitant[] {
  const tOuvre = mot(1, 98);
  const tSoir = mot(1, 58);
  const tEss = mot(1, 65);
  const ryPorte = PI; // face au nord (vers les façades du côté nord)
  const nar: Habitant = {
    id: "quartier.nar",
    tenue: T_NAR,
    graine: 4,
    etapes: [
      { t: 28.0, p: [-41, 0, -6.4], mode: "marche", ry: PI / 2 },
      { t: 40.7, p: NAR_VOISIN, mode: "debout", ry: 1.92 },
      { t: tSoir - 0.12, p: NAR_VOISIN, mode: "debout", ry: 1.92 },
      { t: tSoir - 0.1, p: NAR_SOIR, mode: "debout", ry: ryPorte },
      { t: tOuvre - 0.3, p: NAR_SOIR, mode: "debout", ry: ryPorte },
      { t: tOuvre + 3.7, p: NAR_SEUIL, mode: "debout", ry: ryPorte },
    ],
  };
  const voisin: Habitant = { id: "quartier.voisin", tenue: T_VOISIN, graine: 9, etapes: [{ t: 38.0, p: VOISIN_P, mode: "debout", ry: -1.92 }] };
  const fille: Habitant = {
    id: "quartier.fille",
    tenue: T_FILLE,
    graine: 12,
    echelle: E_FILLE,
    etapes: [
      { t: tSoir - 1.0, p: [-14, 0, -6.7], mode: "marche", ry: PI / 2 },
      { t: tEss - 0.2, p: FILLE_PORTE, mode: "debout", ry: ryPorte },
      { t: tOuvre + 0.2, p: FILLE_PORTE, mode: "debout", ry: ryPorte },
      { t: tOuvre + 1.6, p: FILLE_SALON, mode: "debout", ry: ryPorte },
    ],
  };
  const mere: Habitant = { id: "quartier.mere", tenue: T_MERE_FILLE, graine: 15, etapes: [{ t: 40, p: MERE_P, mode: "debout", ry: 0 }] };
  return [nar, voisin, fille, mere];
}

// ------------------------------------------------------------------ Poses retouchées
const base = (T: number, g: number) => poseDebout(T, g);
/** Prend des notes : carnet bas dans la main gauche, tête qui acquiesce. */
function poseNotes(T: number): Pose {
  const w = Math.sin(T * 7) * 0.04 * Math.max(0, Math.sin(T * 0.7));
  return { y: 0, torse: 0.05, tete: [0.1, 0.12 + Math.sin(T * 1.1) * 0.06], jambeG: mb(-0.05, 0.07), jambeD: mb(0.05, 0.07), brasG: mb(-0.5, -0.12, -1.0), brasD: mb(-0.75 + w, 0.15, -1.2) };
}
/** Écoute, bras ballants, carnet serré : tête levée vers la maison. */
function poseGuette(T: number): Pose {
  return { y: 0, torse: -0.02, tete: [0.04 * Math.sin(T * 0.5), -0.1], jambeG: mb(-0.05, 0.07), jambeD: mb(0.05, 0.07), brasG: mb(-0.45, -0.1, -1.0), brasD: mb(-0.05, 0.1) };
}
/** Le vieux voisin raconte : une main qui explique, l'autre sur la canne. */
function poseVoisin(T: number): Pose {
  const k = Math.sin(T * 1.9) * 0.5 + 0.5;
  return { y: 0, torse: 0.04, tete: [Math.sin(T * 0.8) * 0.14, 0.05 + Math.sin(T * 1.3) * 0.04], jambeG: mb(-0.05, 0.08), jambeD: mb(0.06, 0.08), brasG: mb(-0.35, -0.08, -0.5), brasD: mb(-0.6 - k * 0.55, -0.3, -0.7 - k * 0.5) };
}
/** La petite fille tire / pousse la poignée : bras droit levé, corps qui se rejette en arrière par saccades. */
function poseEssaie(T: number, t0: number, t1: number): Pose {
  const actif = T >= t0 && T < t1 ? 1 : 0;
  const s = Math.max(0, Math.sin(T * 13)) * actif;
  return { y: 0, torse: -0.1 * s, tete: [0, -0.25], jambeG: mb(-0.1, 0.12), jambeD: mb(0.1, 0.1), brasG: mb(-0.1 * s, -0.12, -0.2), brasD: mb(-1.65 + 0.1 * s, -0.12, -0.12) };
}
/** La mère : la main sur la clé, les épaules basses. */
function poseMereCle(T: number): Pose {
  return { y: 0, torse: 0.08, tete: [Math.sin(T * 0.7) * 0.08, 0.25], jambeG: mb(-0.05, 0.07), jambeD: mb(0.05, 0.07), brasG: mb(-0.5, -0.2, -1.3), brasD: mb(-1.15 + Math.sin(T * 3) * 0.02, -0.12, -0.45) };
}
/** Photographie : téléphone tenu à deux mains devant les yeux. */
function poseTel(T: number): Pose {
  return { y: 0, torse: -0.03, tete: [0, -0.04], jambeG: mb(-0.05, 0.07), jambeD: mb(0.05, 0.07), brasG: mb(-1.25, 0.2, -1.2), brasD: mb(-1.3 + Math.sin(T * 1.5) * 0.015, -0.15, -1.3) };
}
/** Debout, le téléphone baissé, regard dans le vague. */
function poseVague(T: number): Pose {
  return { ...base(T, 4), tete: [0.04 * Math.sin(T * 0.5), 0.1], brasG: mb(-0.55, -0.1, -1.0), brasD: mb(-0.55, 0.1, -1.0) };
}

export const Telephone: React.FC = () => (
  <>
    <Bloc p={[0, -0.18, 0.1]} s={[0.36, 0.05, 0.64]} c="#14141A" />
    <Bloc p={[0, -0.215, 0.1]} s={[0.31, 0.02, 0.57]} c="#8FB8E0" />
  </>
);
const Canne: React.FC = () => (
  <>
    <Bloc p={[0, -0.05, 0.08]} s={[0.1, 0.1, 0.34]} c="#5A3A28" />
    <Bloc p={[0, -1.45, 0.08]} s={[0.07, 2.8, 0.07]} c="#6E4A36" />
  </>
);

export type Retouche = { pose?: Pose; emotion?: Emotion; ry?: number; carnet?: boolean; tel?: boolean; opacite?: number };

function roleNar(T: number, ev: Record<string, number>): Retouche {
  const r: Retouche = {};
  if (T < 40.7) {
    r.emotion = "curieux";
    if (T > 35.5) r.carnet = true;
    return r;
  }
  if (T < ev["quartier.soir"] - 0.1) {
    r.carnet = true;
    r.pose = poseNotes(T);
    r.emotion = T < 43.8 ? "curieux" : T < 47 ? "inquiet" : "triste";
    return r;
  }
  if (T < ev["quartier.photo"] - 1.2) {
    r.carnet = true;
    r.pose = poseGuette(T);
    r.emotion = T < ev["quartier.eteint"] - 0.2 ? "inquiet" : T < ev["quartier.ouvre"] + 0.3 ? "effraye" : "surpris";
    return r;
  }
  if (T < ev["quartier.tel"]) {
    r.tel = true;
    r.pose = poseTel(T);
    r.emotion = T < ev["quartier.photo"] ? "attente" : "surpris";
    return r;
  }
  r.pose = poseVague(T);
  r.tel = true;
  r.emotion = T < ev["quartier.vieille"] ? "curieux" : "triste";
  return r;
}

export type PersosProps = { data: DonneesConte; T: number; frame: number; cam: V3; amb: Amb; teinte: Teinte };

export const PersosQuartier: React.FC<PersosProps> = ({ data, T, frame, cam, amb, teinte }) => {
  const ev = data.ev;
  const liste = visiblesDe("quartier", data, T, cam, 160);
  const lum = lumieresMaison(T, ev);
  const dedans = (p: V3) => Math.abs(p[0]) < 6.9 && p[2] < -9.4 && p[2] > -20;
  const teinteDe = (p: V3): Teinte => (dedans(p) ? [0.22 + 1.15 * lum, 0.25 + 0.88 * lum, 0.42 + 0.36 * lum] : teinte);
  return (
    <>
      {liste.map(({ id, a, d }) => {
        const nom = id.slice("quartier.".length);
        let r: Retouche = {};
        if (nom === "nar") r = roleNar(T, ev);
        else if (nom === "voisin") {
          if (T < 39.3 || T > ev["quartier.soir"] - 0.2) return null;
          r = { pose: poseVoisin(T), emotion: T < 41.7 ? "neutre" : T < 44.6 ? "sinistre" : "triste" };
        } else if (nom === "fille") {
          if (T < ev["quartier.soir"] - 0.1) return null;
          const entree = T >= ev["quartier.ouvre"] + 0.2;
          r = { pose: entree ? poseDebout(T, 12) : poseEssaie(T, ev["quartier.essaie"], ev["quartier.verrou"] + 0.5), emotion: T < ev["quartier.verrou"] ? "inquiet" : T < ev["quartier.ouvre"] ? "triste" : "vide" };
          if (T >= ev["quartier.ouvre"] + 1.6) r.ry = PI;
        } else if (nom === "mere") {
          const t0 = ev["quartier.verrou"] + 0.2;
          if (T < t0 || T > ev["quartier.eteint"] + 0.02) return null;
          return (
            <group key={id}>
              <Avatar p={a.p} ry={0} pose={poseMereCle(T)} tenue={a.tenue} emotion={T < ev["quartier.eteint"] - 0.5 ? "triste" : "effraye"} frame={frame} graine={a.graine} teinte={teinteDe(a.p)} opacite={entre(T, t0, t0 + 0.4)} sansClin />
            </group>
          );
        }
        const t = teinteDe(a.p);
        const sol = amb === "soir" ? 0.5 : 0.4;
        return (
          <group key={id}>
            <Avatar
              p={a.p}
              ry={r.ry ?? a.ry}
              pose={r.pose ?? a.pose}
              tenue={a.tenue}
              emotion={r.emotion ?? a.emotion}
              frame={frame}
              graine={a.graine}
              teinte={t}
              echelle={a.echelle}
              mainG={r.carnet ? <Carnet /> : nom === "voisin" ? <Canne /> : undefined}
              mainD={r.tel ? <Telephone /> : undefined}
            />
            {d < 60 && (
              <mesh position={[a.p[0], 0.12, a.p[2]]} rotation={[-PI / 2, 0, 0]} renderOrder={1}>
                <circleGeometry args={[1.0 * (a.echelle ?? 1), 16]} />
                <meshBasicMaterial color="#05070F" transparent opacity={sol} depthWrite={false} />
              </mesh>
            )}
          </group>
        );
      })}
    </>
  );
};
