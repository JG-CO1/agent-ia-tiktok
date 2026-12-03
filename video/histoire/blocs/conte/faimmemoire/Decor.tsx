/**
 * « Faim-mémoire » — décor dynamique : ville rationnée (cantine à cloches, distributeur de gélules, brèche dorée), verger caché (un seul
 * pommier, pomme rouge qui brille), toit de l'école (poursuite, bulle de souvenir dorée, nuage « ??? »), commissariat (femme de ménage au
 * sourire vide, barrette en étoile, verre d'eau) et cuisine de la famine (souvenir sépia : le dernier pain, la bulle de la mère).
 * Seul le lieu où se trouve la caméra est dessiné (lieux éloignés de plus de 400 unités).
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Avatar, Bloc, HANCHE, melPose, type Pose, type Teinte } from "../../avatar";
import { halo, type Emotion } from "../../textures";
import { Faisceau, Lueur, Ombre, Tache, Zone, visibles, type DonneesConte, type EtatConte } from "../lib";
import { entre, lisse, mel } from "../../maths";
import { duree, type Acteur } from "../../ville/foule";
import {
  BUREAU, CUISINE, COMMIS, COMPTOIR_Z, DIST_CM, DIST_X, DIST_Z, FACADE_Z, FENETRE_CM, FENETRE_K, KU, LAMPE_VERTE, PAIN_K, PLAT_Y, POMME_V, TABLE_K, TOIT_Z0, BRECHE_X, COMMIS_X, H_TOIT,
  construireFaimmemoire, cm, cu, ru, to, vg, type ZonesFaim,
} from "./monde";
import {
  E_PETITE, MERE_A, MERE_K, MERE_M, NINA_BORD, NINA_N, NINA_POMMIER, NORD, PETITE_K, PORTE_TOIT, BRISK_TOIT, BRISK_BUREAU, COUR, POS_AG1, POS_HG, SUD, evenements,
} from "./histoire";
import { Assiette, Bulle, Cloche, Detecteur, Etincelles, Gelule, Nuage, Pain, Poussiere, Pomme, Tige, Verre } from "./objets";
import {
  poseAdmire, poseAppelle, poseAssiette, poseBouche, poseBulle, poseCapitaine, poseCloche, poseCoince, poseCueille, poseDetecte, poseDetourne, poseDonne, poseEcrit, poseGarde, poseGrave,
  poseKepi, posePolie, poseRecoit, poseRegardeHaut, poseResigne, poseSerpillere, poseServir, poseSonnee, poseTend, mainFin,
} from "./poses";
import { texAffiche, texCarte, texCommissariat, texDistributeur, texEcole, texEtoile, texInterro, texJours, texMereVide, texMereVivante, texNinaPetite, texPere, texStores } from "./toile";

export const cielFaimmemoire = (e?: EtatConte) => e?.ciel ?? "#8A949C";

export type Lieu = "rue" | "verger" | "toit" | "commis" | "cuisine";
export const lieuDe = (p: V3): Lieu => (p[2] > 300 ? "commis" : p[2] < -300 ? "cuisine" : p[0] > 300 ? "verger" : p[0] < -300 ? "toit" : "rue");
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
const mb = (x = 0, z = 0, pli = 0) => ({ x, z, pli });
const plus3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const tt = (c: [number, number, number]): Teinte => c;

// ------------------------------------------------------------------ Ambiances (Zone teintée + Zone lumineuse)
const TINT: Record<Lieu, [Teinte, Teinte]> = {
  rue: [tt([0.88, 0.92, 0.98]), tt([1.3, 1.25, 1.1])],
  verger: [tt([1.12, 1.08, 0.94]), tt([1.2, 1.1, 0.9])],
  toit: [tt([0.94, 0.97, 1.02]), tt([1.2, 1.2, 1.15])],
  commis: [tt([0.92, 0.98, 1.06]), tt([1.2, 1.2, 1.2])],
  cuisine: [tt([1.18, 0.98, 0.76]), tt([1.25, 1.05, 0.8])],
};

// ------------------------------------------------------------------ Ciel : nuages plombés (sprites très lointains, insensibles au brouillard)
const Nuages: React.FC<{ cam: V3; couleur?: string; o?: number; haut?: number }> = ({ cam, couleur = "#D5DADD", o = 0.4, haut = 1 }) => (
  <group position={cam}>
    {Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2 + alea(i) * 0.3;
      const r = 260 + alea(i + 3) * 40;
      const s = 130 + alea(i + 7) * 120;
      return (
        <sprite key={i} position={[Math.sin(a) * r, (45 + alea(i + 9) * 90) * haut, Math.cos(a) * r]} scale={[s * 1.8, s * 0.6, 1]} renderOrder={-8}>
          <spriteMaterial map={halo()} color={couleur} transparent opacity={o * (0.6 + 0.4 * alea(i + 11))} depthWrite={false} fog={false} />
        </sprite>
      );
    })}
  </group>
);

/** Brume basse qui rampe au sol. */
const Brume: React.FC<{ T: number; centre: V3; rayon: number; couleur: string; o: number }> = ({ T, centre, rayon, couleur, o }) => (
  <>
    {[0.5, 1.3, 2.2].map((y, i) => (
      <Tache key={i} p={[centre[0] + Math.sin(T * 0.12 + i) * 2, centre[1] + y, centre[2] + Math.cos(T * 0.1 + i * 2) * 2]} s={[rayon * 2.2, rayon * 2.2]} c={couleur} o={o * (0.55 - i * 0.12)} />
    ))}
    <Nuage
      n={34}
      T={T}
      taille={8}
      couleur={couleur}
      opacite={o * 0.4}
      additif={false}
      fog
      fn={(i, t, out) => {
        const a = alea(i * 3) * Math.PI * 2 + t * 0.035 * (i % 2 ? 1 : -1);
        const r = Math.sqrt(alea(i * 5 + 1)) * rayon;
        out[0] = centre[0] + Math.sin(a) * r;
        out[1] = centre[1] + 0.8 + alea(i * 7 + 2) * 2.6 + Math.sin(t * 0.3 + i) * 0.25;
        out[2] = centre[2] + Math.cos(a) * r;
        return true;
      }}
    />
  </>
);

// ------------------------------------------------------------------ Personnages
type Retouche = { ry?: number; pose?: Pose; emotion?: Emotion; objet?: string; kepi?: number };
const arrivee = (t0: number, a: V3, b: V3, v: number) => t0 + duree(a, b, v);

function retoucheBase(id: string, a: Acteur, T: number, ev: Record<string, number>): Retouche {
  if (/^h[1-7]$/.test(id)) {
    const g = id.charCodeAt(1) * 0.9;
    if (id === "h4") {
      const k = k01(T, ev.cloche1 - 0.15, ev.cloche1 + 0.35);
      return { pose: melPose(poseAssiette(T, g), poseResigne(T, g), k), emotion: T < ev.cloche1 - 0.05 ? "attente" : "triste" };
    }
    return { pose: poseAssiette(T, g) };
  }
  if (/^c[1-8]$/.test(id)) {
    const i = Number(id.slice(1));
    return T < ev.detourne ? { pose: poseRegardeHaut(T, i * 1.3, -0.5) } : { pose: poseDetourne(T, k01(T, ev.detourne, ev.detourne + 0.4), i % 2 ? 1 : -1) };
  }
  switch (id) {
    case "ag1":
      return { pose: poseCloche(T, k01(T, ev.cloche0, ev.cloche1)) };
    case "ag2":
      return { pose: poseDetecte(T, 1), objet: "detecteur" };
    case "ag3":
      return { pose: poseGarde(T) };
    case "hG": {
      if (T < ev.tend0) return { pose: poseResigne(T, 2) };
      if (T < ev.bouche0) return { pose: poseTend(T, k01(T, ev.tend0, ev.tend1)), objet: T >= ev.gelPrend ? "gelule" : undefined };
      if (T < ev.avale + 0.1) return { pose: melPose(poseTend(T, 1), poseBouche(T, 1), k01(T, ev.bouche0, ev.bouche1)), objet: T < ev.avale ? "gelule" : undefined };
      return { pose: melPose(poseBouche(T, 1), poseResigne(T, 2), k01(T, ev.avale + 0.1, ev.avale + 0.6)) };
    }
    case "nina": {
      if (T >= ev.appelle - 0.4 && T < ev.poli + 1.5) {
        const r3 = Math.PI - 0.62 * k01(T, ev.appelle - 0.4, ev.appelle - 0.1);
        const pose = T < ev.merci + 0.3 ? poseAppelle(T, k01(T, ev.appelle - 0.1, ev.appelle + 0.3)) : poseSonnee(T);
        return { pose, ry: r3 };
      }
      if (T >= ev.leve - 0.15 && T < ev.cueille) return { pose: poseCueille(T, k01(T, ev.leve - 0.1, ev.cueille - 0.25)) };
      if (T >= ev.cueille && T < ev.voit) return { pose: melPose(poseCueille(T, 1), poseAdmire(T, 1), k01(T, ev.cueille, ev.cueille + 0.55)) };
      if (T >= ev.voit && T < ev.fuit0 + 0.05) return { pose: melPose(poseAdmire(T, 1), poseCoince(T), k01(T, ev.voit, ev.voit + 0.18)) };
      if (T >= ev.coince && T < ev.leveMain - 0.1) return { pose: poseCoince(T) };
      if (T >= ev.leveMain - 0.1 && T < ev.croque + 0.9) return { pose: melPose(poseCoince(T), poseBouche(T, 1), k01(T, ev.leveMain - 0.1, ev.bouche)) };
      if (T >= ev.croque + 0.9 && T < ev.fond0) return { pose: melPose(poseBouche(T, 1), poseBulle(T, 1), k01(T, ev.bulle0 - 0.2, ev.bulle0 + 0.6)) };
      if (T >= ev.fond0 && T < ev.rue1) return { pose: melPose(poseBulle(T, 1), poseSonnee(T), k01(T, ev.fond0 + 0.2, ev.oublie + 0.2)) };
      if (T >= arrivee(ev.entre + 0.1, [5.8, 0, 2.5], [1.2, 0, 1.5], 3.0) && T < ev.appelle - 0.2) {
        const v = k01(T, ev.verreDonne - 0.35, ev.verreDonne + 0.1);
        const s = poseSonnee(T);
        return { pose: { ...s, brasG: { x: mel(s.brasG.x, -1.1, v), z: mel(s.brasG.z ?? 0, 0.06, v), pli: mel(s.brasG.pli ?? 0, -0.55, v) } } };
      }
      if (T >= ev.appelle - 0.2 && T < ev.merci + 0.3) return { pose: poseAppelle(T, k01(T, ev.appelle - 0.1, ev.appelle + 0.3)) };
      if (T >= ev.merci + 0.3 && T < ev.pomme - 0.2) return { pose: poseSonnee(T) };
      if (T >= ev.pomme - 0.2) return { pose: poseAdmire(T, k01(T, ev.pomme - 0.2, ev.pomme + 0.5)) };
      return {};
    }
    case "brisk": {
      const arr = arrivee(ev.toit0 + 0.62, PORTE_TOIT, BRISK_TOIT, 2.6);
      if (T >= ev.brisk0 && T < ev.fuit0) return { pose: poseCapitaine(T) };
      if (T >= arr && T < ev.kepi0) return { pose: poseCapitaine(T) };
      if (T >= ev.kepi0 && T < ev.rue1 - 0.4) {
        const k = k01(T, ev.kepi0, ev.kepi1);
        const dep = k01(T, ev.kepi1 + 0.35, ev.kepi1 + 0.9);
        const pose = T < ev.kepi1 + 0.35 ? melPose(poseCapitaine(T), poseKepi(T, 1), k) : melPose(poseKepi(T, 1), poseGrave(T), dep);
        return { pose, kepi: T < ev.kepi0 ? 0 : T < ev.kepi1 ? k01(T, ev.kepi0 + 0.3, ev.kepi1) : 1 };
      }
      if (T >= ev.rue1 - 0.4 && T < ev.entre + 0.1) return { pose: { ...a.pose, brasD: mb(-0.62, -0.62, -0.18) }, kepi: 1 };
      if (T >= ev.entre + 0.1 && T < arrivee(ev.entre + 0.1, [7.4, 0, 2.5], [6.8, 0, -3.4], 3.0)) return { pose: { ...a.pose, brasD: mb(-0.62, -0.62, -0.18) }, kepi: 1 };
      if (T >= ev.rue1 - 0.4 && T < ev.appelle - 0.3) return { pose: poseEcrit(T), kepi: 1 };
      if (T >= ev.appelle - 0.3) return { pose: poseGrave(T), kepi: 1 };
      return {};
    }
    case "ag1b":
      return T >= arrivee(ev.toit0 + 1.02, PORTE_TOIT, [6.6, 14, -2.6], 2.4) ? { pose: poseDetecte(T, 1), objet: "detecteur" } : {};
    case "ag2b":
      return T >= arrivee(ev.toit0 + 1.32, PORTE_TOIT, [8.0, 14, -4.2], 2.4) ? { pose: poseGarde(T) } : {};
    case "mere": {
      if (T >= ev.appelle - 0.4 && T < ev.poli + 1.5) return { pose: posePolie(T), ry: 0.62 * k01(T, ev.appelle - 0.4, ev.appelle - 0.1) };
      if (T < ev.tourne0) return { pose: poseSerpillere(T, 0.5), ry: NORD };
      if (T < ev.mereVa) {
        const k = k01(T, ev.tourne0, ev.tourne1);
        return { pose: melPose(poseSerpillere(T, 0.5), posePolie(T), k), ry: NORD * (1 - k) };
      }
      const arr = arrivee(ev.mereVa, MERE_A, MERE_M, 3.8);
      if (T < arr - 0.15) return { pose: { ...a.pose, brasD: poseServir(T, 1).brasD, brasG: a.pose.brasG } };
      if (T < ev.verreDonne + 0.45) return { pose: poseServir(T, k01(T, arr - 0.35, arr)) };
      return { pose: melPose(poseServir(T, 1), posePolie(T), k01(T, ev.verreDonne + 0.45, ev.verreDonne + 0.95)) };
    }
    case "mereM": {
      // la mère du souvenir : debout devant la table, rompt le pain, le donne, mange, sa bulle s'envole
      if (T < ev.painLeve - 0.25) return { pose: posePolie(T, 1.3) };
      if (T < ev.mange - 0.1) return { pose: poseDonne(T, k01(T, ev.painLeve - 0.25, ev.painLeve + 0.4)) };
      if (T < ev.mange + 0.9) return { pose: melPose(poseDonne(T, 1), poseBouche(T, 1, 0.4), k01(T, ev.mange - 0.1, ev.mange + 0.3)) };
      return { pose: melPose(poseBouche(T, 1, 0.4), poseSonnee(T), k01(T, ev.mange + 0.9, ev.envol + 0.4)) };
    }
    case "ninaP": {
      if (T < ev.donne - 0.2) return { pose: { ...poseResigne(T, 3), tete: [0, -0.3] } };
      return { pose: poseRecoit(T, k01(T, ev.donne - 0.15, ev.recoit)) };
    }
    default:
      return {};
  }
}

/** Retouches de cap communes : l'habitant du distributeur se retourne vers nous (visage lisible) ; Nina et sa mère se tournent de trois quarts avant la révélation. */
function retouche(id: string, a: Acteur, T: number, ev: Record<string, number>): Retouche {
  const b = retoucheBase(id, a, T, ev);
  if (id === "hG" && T >= ev.gelPrend + 0.05) return { ...b, ry: NORD * (1 - k01(T, ev.gelPrend + 0.05, ev.gelPrend + 0.35)) };
  if (id === "nina" && T >= ev.barrette + 0.5) return { ...b, ry: NORD - 0.62 * k01(T, ev.barrette + 0.5, ev.barrette + 0.85) };
  if (id === "mere" && T >= ev.barrette + 0.5) return { ...b, ry: 0.62 * k01(T, ev.barrette + 0.5, ev.barrette + 0.85) };
  return b;
}

/** Accessoires propres à chaque personnage (aplats cohérents : un même look d'un plan à l'autre). */
const NAVY = "#1B2F63";
const NAVY2 = "#2A4C93";
const OR = "#D9B44A";
const Accessoires: React.FC<{ id: string; t: Teinte; zone: "corps" | "tete"; kepi?: number; T: number }> = ({ id, t, zone, kepi = 0, T }) => {
  const fam = id.startsWith("nina") ? "nina" : id === "brisk" ? "brisk" : id.startsWith("ag") ? "agent" : id.startsWith("mere") ? "mere" : "autre";
  if (zone === "corps") {
    if (fam === "nina") {
      return (
        <>
          <Bloc p={[0, 1.0, 0]} s={[0.66, 0.2, 0.52]} c="#8E9298" t={t} />
          <Bloc p={[0.2, 0.72, 0.27]} s={[0.15, 0.55, 0.05]} c="#8E9298" t={t} />
          <Bloc p={[0, 0.02, 0]} s={[1.0, 0.1, 0.56]} c="#7A6320" t={t} />
        </>
      );
    }
    if (fam === "brisk") {
      return (
        <>
          <Bloc p={[0, 0.08, 0]} s={[0.96, 0.14, 0.5]} c="#0E0E12" t={t} />
          <Bloc p={[0, 0.08, 0.265]} s={[0.15, 0.12, 0.03]} c={OR} t={t} />
          {[0.84, 0.64, 0.44].map((y) => (
            <Bloc key={y} p={[0, y, 0.245]} s={[0.08, 0.08, 0.03]} c={OR} t={t} />
          ))}
          <Bloc p={[-0.26, 0.8, 0.245]} s={[0.2, 0.2, 0.03]} c={OR} t={t} />
          <Bloc p={[0.4, 0.95, 0]} s={[0.14, 0.1, 0.52]} c={OR} t={t} />
          <Bloc p={[-0.4, 0.95, 0]} s={[0.14, 0.1, 0.52]} c={OR} t={t} />
          <Bloc p={[0, 0.92, 0.24]} s={[0.3, 0.12, 0.05]} c="#C0302A" t={t} />
        </>
      );
    }
    if (fam === "agent") {
      return (
        <>
          <Bloc p={[0, 0.08, 0]} s={[0.95, 0.12, 0.49]} c="#101014" t={t} />
          <Bloc p={[0, 0.08, 0.255]} s={[0.13, 0.12, 0.03]} c="#C9CED4" t={t} />
          <Bloc p={[0, 0.78, 0.245]} s={[0.1, 0.45, 0.03]} c="#0E1A38" t={t} />
          <Bloc p={[-0.26, 0.78, 0.245]} s={[0.15, 0.15, 0.03]} c="#C9CED4" t={t} />
        </>
      );
    }
    return null;
  }
  if (fam === "nina") {
    return (
      <>
        {[-1, 1].map((c) => (
          <group key={c}>
            <Bloc p={[c * 0.5, 0.3, -0.06]} s={[0.17, 0.98, 0.22]} c="#5A3A22" t={t} />
            <Bloc p={[c * 0.5, -0.24, -0.06]} s={[0.19, 0.12, 0.24]} c="#C0302A" t={t} />
            <Bloc p={[c * 0.5, -0.4, -0.06]} s={[0.15, 0.2, 0.18]} c="#5A3A22" t={t} />
          </group>
        ))}
      </>
    );
  }
  if (fam === "brisk") {
    return (
      <>
        <Bloc p={[0, 0.27, 0.446]} s={[0.7, 0.13, 0.07]} c="#2A1F16" t={t} />
        <Bloc p={[-0.37, 0.2, 0.44]} s={[0.12, 0.18, 0.07]} c="#2A1F16" t={t} />
        <Bloc p={[0.37, 0.2, 0.44]} s={[0.12, 0.18, 0.07]} c="#2A1F16" t={t} />
        <group position={[0, -0.14 * kepi, 0.06 * kepi]} rotation={[0.34 * kepi, 0, 0]}>
          <Bloc p={[0, 0.97, 0]} s={[0.98, 0.22, 0.98]} c={NAVY} t={t} />
          <Bloc p={[0, 1.16, 0.0]} s={[0.9, 0.2, 0.9]} c={NAVY2} t={t} />
          <Bloc p={[0, 0.94, 0.5]} s={[0.98, 0.07, 0.04]} c={OR} t={t} />
          <Bloc p={[0, 0.9, 0.62]} s={[0.86, 0.05, 0.46]} c="#0C0C10" t={t} />
          <Bloc p={[0, 1.02, 0.5]} s={[0.18, 0.18, 0.05]} c={OR} t={t} />
        </group>
      </>
    );
  }
  if (fam === "agent") {
    return (
      <>
        <Bloc p={[0, 0.96, 0]} s={[0.92, 0.2, 0.92]} c={NAVY} t={t} />
        <Bloc p={[0, 1.12, 0]} s={[0.84, 0.2, 0.84]} c={NAVY2} t={t} />
        <Bloc p={[0, 0.88, 0.58]} s={[0.8, 0.05, 0.4]} c="#101012" t={t} />
        <Bloc p={[0, 1.0, 0.47]} s={[0.14, 0.14, 0.04]} c="#C9CED4" t={t} />
      </>
    );
  }
  if (fam === "mere") {
    const vide = id === "mere";
    return (
      <>
        <Bloc p={[0, 0.9, -0.02]} s={[0.94, 0.2, 0.94]} c="#6C7C8C" t={t} />
        <Bloc p={[0, 0.5, -0.44]} s={[0.92, 0.7, 0.14]} c="#6C7C8C" t={t} />
        <Bloc p={[0, 0.8, 0.42]} s={[0.94, 0.1, 0.06]} c="#6C7C8C" t={t} />
        <FacePlate vide={vide} t={t} />
        {vide && (
          <>
            <mesh position={[-0.27, 0.78, 0.5]} renderOrder={8}>
              <planeGeometry args={[0.34, 0.34]} />
              <meshBasicMaterial map={texEtoile()} transparent depthWrite={false} toneMapped={false} />
            </mesh>
            <sprite position={[-0.27, 0.78, 0.56]} scale={[0.9 + 0.15 * Math.sin(T * 4), 0.9 + 0.15 * Math.sin(T * 4), 1]} renderOrder={9}>
              <spriteMaterial map={halo()} color="#FFD25A" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
            </sprite>
          </>
        )}
      </>
    );
  }
  return null;
};
/** Visage opaque posé sur le décalque de l'avatar : sourire poli et vide (mère aujourd'hui) ou sourire vivant (souvenir). */
const FacePlate: React.FC<{ vide: boolean; t: Teinte }> = ({ vide, t }) => {
  const g = Math.min(1.2, (t[0] + t[1] + t[2]) / 3 + 0.1);
  return (
    <mesh position={[0, 0.4, 0.409]} renderOrder={2}>
      <planeGeometry args={[0.8, 0.8]} />
      <meshBasicMaterial map={vide ? texMereVide() : texMereVivante()} color={new THREE.Color(Math.min(1.1, t[0] * 0.95 + 0.05), Math.min(1.1, t[1] * 0.95 + 0.05), Math.min(1.1, t[2] * 0.95 + 0.05))} toneMapped={false} />
    </mesh>
  );
  void g;
};

type Lite = { id: string; a: Acteur; objet?: string; kepi?: number };
const Perso: React.FC<{ l: Lite; frame: number; t: Teinte; T: number; ev: Record<string, number>; lieu: Lieu }> = ({ l, frame, t, T, ev, lieu }) => {
  const { a, id } = l;
  const [lacet, tang] = a.pose.tete ?? [0, 0];
  const mordue = T >= ev.croque ? Math.min(1, (T - ev.croque) / 0.1) : 0;
  const mainD =
    l.objet === "pomme" ? (
      <group position={[0, -0.14, 0.08]}>
        <Pomme s={0.27} mordue={mordue} t={t} />
        {(lieu === "verger" || lieu === "toit") && <Lueur p={[0, 0, 0.1]} s={1.5} c="#FFB890" o={lieu === "verger" ? 0.4 : 0.22} />}
      </group>
    ) : l.objet === "detecteur" ? (
      <Detecteur T={T} t={t} />
    ) : l.objet === "gelule" ? (
      <Gelule s={1.3} t={t} />
    ) : l.objet === "verre" ? (
      <Verre t={t} />
    ) : undefined;
  const mainG = id === "nina" && T >= ev.verreDonne + 0.1 && T < ev.appelle - 0.12 ? <Verre t={t} /> : undefined;
  return (
    <Avatar p={a.p} ry={a.ry} pose={a.pose} tenue={a.tenue} emotion={a.emotion} frame={frame} graine={a.graine} teinte={t} echelle={a.echelle} sansClin={a.sansClin} clinRapide={a.clinRapide} rx={a.rx} mainD={mainD} mainG={mainG}>
      <group position={[0, HANCHE + (a.pose.y ?? 0), 0]} rotation={[a.pose.torse ?? 0, 0, 0]}>
        <Accessoires id={id} t={t} zone="corps" T={T} />
        <group position={[0, 1.0, 0]} rotation={[tang, lacet, 0, "YXZ"]}>
          <Accessoires id={id} t={t} zone="tete" kepi={l.kepi} T={T} />
        </group>
      </group>
    </Avatar>
  );
};

/** Acteur tel qu'il est dessiné (cap et pose retouchés) : les caméras doivent viser celui-là, pas l'acteur brut du moteur. */
export function acteurAff(data: DonneesConte, id: string, T: number): Acteur | null {
  const a = data.acteur(id, T);
  if (!a) return null;
  const r = retouche(id, a, T, data.ev);
  return { ...a, ry: r.ry ?? a.ry, pose: r.pose ?? a.pose };
}

/** Acteurs d'un lieu avec leurs poses retouchées. */
function acteursDe(data: DonneesConte, T: number, cam: V3, lieu: Lieu, portee: number) {
  const ev = data.ev;
  return visibles(data, T, cam, portee)
    .filter((v) => lieuDe(v.a.p) === lieu)
    .map(({ id, a, d }) => {
      const r = retouche(id, a, T, ev);
      const aa: Acteur = { ...a, ry: r.ry ?? a.ry, pose: r.pose ?? a.pose, emotion: r.emotion ?? a.emotion };
      return { id, a: aa, d, objet: r.objet !== undefined ? r.objet : a.objet, kepi: r.kepi };
    });
}
const Foule: React.FC<{ liste: ReturnType<typeof acteursDe>; frame: number; T: number; ev: Record<string, number>; t: Teinte; lieu: Lieu; yOmbre?: number; oOmbre?: number }> = ({ liste, frame, T, ev, t, lieu, yOmbre = 0.08, oOmbre = 0.42 }) => (
  <>
    {liste.map(({ id, a, d, objet, kepi }) => (
      <group key={id}>
        <Perso l={{ id, a, objet, kepi }} frame={frame} T={T} ev={ev} t={t} lieu={lieu} />
        {d < 60 && a.rx === 0 && <Ombre x={a.p[0]} z={a.p[2]} y={a.p[1] + yOmbre} r={0.82 * a.echelle} o={oOmbre} etire={1.25} />}
      </group>
    ))}
  </>
);

// ------------------------------------------------------------------ RUE ET CANTINE
const Rue: React.FC<{ zones: ZonesFaim; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const liste = acteursDe(data, T, cam, "rue", 170);
  const d = zones.donneesRue;
  const ag1 = liste.find((x) => x.id === "ag1");
  const kc = k01(T, ev.cloche0, ev.cloche1);
  const cloche = (() => {
    if (!ag1) return null;
    const m = mainFin(ag1.a.p, ag1.a.ry, ag1.a.echelle, poseCloche(T, kc), -1);
    return [m.o[0], m.o[1] - 0.5, m.o[2]] as V3;
  })();
  const plaques = useMemo(() => Array.from({ length: 15 }, (_, i) => -17.5 + i * 2.5), []);
  const posAffiche: Array<[number, number]> = [[-8, 8.55], [8, 8.55]];
  const lampes = d.lampes.filter((l) => Math.hypot(l[0] - cam[0], l[2] - cam[2]) < 110);
  const fen = useMemo(() => d.fenetres.filter((_, i) => i % 2 === 0), [zones]);
  const proches = fen.filter((w) => Math.hypot(w[0] - cam[0], w[2] - cam[2]) < 70).slice(0, 40);
  const tubes = d.tubes.filter((p) => Math.hypot(p[0] - cam[0], p[2] - cam[2]) < 60);
  const capsule = T >= ev.gelTombe0 && T < ev.gelPrend;
  const uC = Math.min(1, Math.max(0, (T - ev.gelTombe0) / 0.28));
  return (
    <>
      <Zone g={zones.rue} t={TINT.rue[0]} />
      <Zone g={zones.rueLum} t={TINT.rue[1]} />
      <Nuages cam={cam} />
      {/* assiettes vides alignées sur le comptoir */}
      {plaques.map((x) => (
        <group key={x} position={ru([x, PLAT_Y, COMPTOIR_Z - 0.15])}>
          <Assiette r={0.62} t={TINT.rue[0]} />
        </group>
      ))}
      {/* cloches posées sur trois assiettes (les agents ne les ont pas encore soulevées) */}
      {[-7, 3.5, 10.5].map((x) => (
        <group key={x} position={ru([x, PLAT_Y + 0.05, COMPTOIR_Z - 0.15])}>
          <Cloche s={0.46} t={TINT.rue[0]} />
        </group>
      ))}
      {/* la cloche que soulève l'agent (assiette vide en dessous) */}
      {cloche && (
        <group position={cloche}>
          <Cloche s={0.46} t={TINT.rue[0]} />
        </group>
      )}
      {/* affiches « INTERDIT DE MANGER » sur le mur du fond, étiquette du distributeur */}
      {posAffiche.map(([x, y], i) => (
        <mesh key={i} position={ru([x, y, -15.62])} renderOrder={2}>
          <planeGeometry args={[3.7, 4.6]} />
          <meshBasicMaterial map={texAffiche()} toneMapped={false} color="#E6E2D8" />
        </mesh>
      ))}
      {[-57, -47].map((x, i) => (
        <mesh key={x} position={ru([x, 5.2, FACADE_Z - 0.06])} rotation={[0, Math.PI, 0]} renderOrder={2}>
          <planeGeometry args={[3.2, 4.0]} />
          <meshBasicMaterial map={texAffiche()} toneMapped={false} color={i ? "#D8D4CA" : "#E6E2D8"} />
        </mesh>
      ))}
      <mesh position={ru([DIST_X, 5.9, DIST_Z + 0.215])} renderOrder={2}>
        <planeGeometry args={[2.9, 1.45]} />
        <meshBasicMaterial map={texDistributeur()} toneMapped={false} />
      </mesh>
      <Lueur p={ru([DIST_X, 3.9, DIST_Z + 1.2])} s={6} c="#9FD8C0" o={0.35} />
      <Tache p={ru([DIST_X, 0.07, DIST_Z + 2.2])} s={[8, 6]} c="#BFE8D6" o={0.28} />
      {capsule && (
        <group position={ru([mel(DIST_X + 0.65, DIST_X + 0.68, uC), mel(2.45, 2.14, uC * uC), DIST_Z + mel(0.45, 1.0, uC)])}>
          <Gelule s={1.4} t={TINT.rue[0]} />
        </group>
      )}
      {/* plaque et lanterne du commissariat */}
      <mesh position={ru([COMMIS_X, 8.2, FACADE_Z - 0.32])} rotation={[0, Math.PI, 0]} renderOrder={2}>
        <planeGeometry args={[7.2, 1.8]} />
        <meshBasicMaterial map={texCommissariat()} toneMapped={false} />
      </mesh>
      <Lueur p={ru([COMMIS_X - 4.8, 5.9, FACADE_Z - 1.1])} s={7} c="#5AA0FF" o={0.8} />
      <Lueur p={ru([COMMIS_X, 3.6, FACADE_Z - 1.2])} s={8} c="#DDE8F4" o={0.3} />
      {/* brèche dorée dans le mur aveugle */}
      <Lueur p={ru([BRECHE_X, 2.0, FACADE_Z - 0.9])} s={15} c="#FFC847" o={0.85} />
      <Lueur p={ru([BRECHE_X, 2.2, FACADE_Z - 3.0])} s={26} c="#FFD879" o={0.38} />
      <Tache p={ru([BRECHE_X, 0.1, FACADE_Z - 6.5])} s={[16, 18]} c="#FFC847" o={0.62} />
      <Lueur p={ru([BRECHE_X, 1.8, FACADE_Z + 0.8])} s={7} c="#FFE9A0" o={0.95 * k01(T, ev.verger0 - 0.25, ev.verger0 - 0.02) * (1 - k01(T, ev.verger0 + 0.05, ev.verger0 + 0.35))} />
      <Faisceau p={ru([BRECHE_X, 2.4, FACADE_Z - 0.4])} dir={[0.04, -0.1, -1]} long={26} rayon={5.2} c="#FFC847" o={0.07} />
      <Poussiere T={T} centre={ru([BRECHE_X, 2.4, FACADE_Z - 4.5])} demi={[3.6, 2.4, 4.5]} n={70} opacite={0.7} couleur="#FFD879" taille={0.14} />
      {/* néons de la cantine : tubes froids, rais */}
      {tubes.map((p, i) => (
        <group key={i}>
          <Lueur p={[p[0], p[1] - 0.2, p[2]]} s={6.5} c="#DDEBFF" o={0.3} />
          {i % 2 === 0 && <Faisceau p={[p[0], p[1] - 0.3, p[2]]} dir={[0, -1, 0.05]} long={10} rayon={3.0} c="#DDEBFF" o={0.035} />}
        </group>
      ))}
      <Tache p={ru([0, 0.08, -8])} s={[36, 14]} c="#E6F0FF" o={0.2} />
      {lampes.map((l, i) => (
        <group key={i}>
          <Lueur p={l} s={8.5} c="#EAF2FF" o={0.55} />
          <Tache p={[l[0], 0.1, l[2] + (l[2] > 8 ? -2 : 2)]} s={[11, 11]} c="#DDEBFF" o={0.35} />
        </group>
      ))}
      {proches.map((w, i) => (
        <Lueur key={i} p={w} s={3} c="#FFE2A0" o={0.3} />
      ))}
      <Brume T={T} centre={[cam[0], 0, 6]} rayon={36} couleur="#B7C0C6" o={0.34} />
      <Nuage n={60} T={T} taille={0.07} couleur="#E6E8E4" opacite={0.5} additif fn={(i, t, o) => {
        o[0] = cam[0] + (alea(i * 3) - 0.5) * 50 + Math.sin(t * 0.2 + i) * 0.5;
        o[1] = 0.6 + alea(i * 5 + 1) * 10;
        o[2] = cam[2] + (alea(i * 7 + 2) - 0.5) * 36 + t * 0.3 * alea(i);
        return true;
      }} />
      <Foule liste={liste} frame={frame} T={T} ev={ev} t={[0.95, 0.98, 1.02]} lieu="rue" />
    </>
  );
};

// ------------------------------------------------------------------ VERGER CACHÉ
const Verger: React.FC<{ zones: ZonesFaim; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const liste = acteursDe(data, T, cam, "verger", 120);
  const pommes = zones.donneesVerger.pommes;
  const pv = vg(POMME_V);
  return (
    <>
      <Zone g={zones.verger} t={TINT.verger[0]} />
      <group position={cam}>
        <Nuages cam={[0, 0, 0]} couleur="#FFF1C0" o={0.5} haut={1.3} />
        <sprite position={[-90, 130, -180]} scale={[170, 170, 1]} renderOrder={-9}>
          <spriteMaterial map={halo()} color="#FFE9A0" transparent opacity={0.9} depthWrite={false} fog={false} />
        </sprite>
      </group>
      {/* rais dorés à travers le feuillage, halo de soleil, herbe baignée de lumière */}
      {[[-16, 46, -12, 0.34, 0.3], [-4, 48, -22, 0.26, 0.38], [10, 46, -14, -0.2, 0.34], [-24, 44, 6, 0.4, -0.1]].map(([x, y, z, dx, dz], i) => (
        <Faisceau key={i} p={vg([x, y, z])} dir={[dx, -1, dz]} long={60} rayon={5.2 + i} c="#FFD96A" o={0.05} />
      ))}
      <Lueur p={vg([0, 6.5, 0])} s={30} c="#FFD879" o={0.28} />
      <Tache p={vg([0, 0.16, 2])} s={[30, 30]} c="#FFE58A" o={0.3} />
      <Tache p={vg([2.8, 0.18, 5])} s={[9, 9]} c="#FFF2B0" o={0.34} />
      <Poussiere T={T} centre={vg([0, 6, 2])} demi={[16, 7, 14]} n={170} opacite={0.75} couleur="#FFE9A0" taille={0.17} />
      <Brume T={T} centre={vg([0, 0, 0])} rayon={22} couleur="#FFEBB0" o={0.26} />
      {/* la pomme sur sa branche (avant d'être cueillie) : rouge qui brille comme un bijou */}
      {T < ev.cueille && (
        <group position={pv}>
          <Pomme s={0.36} t={[1.15, 1.1, 1.0]} brille />
          <Lueur p={[0, 0.05, 0.3]} s={2.4} c="#FF9A7A" o={0.4} />
          <Lueur p={[0, 0.05, 0.2]} s={5.5} c="#FFE08A" o={0.3} />
        </group>
      )}
      {pommes.slice(0, 12).map((p, i) => (
        <Lueur key={i} p={p} s={1.1} c="#FFD6A0" o={0.18} />
      ))}
      <Foule liste={liste} frame={frame} T={T} ev={ev} t={[1.12, 1.08, 0.95]} lieu="verger" yOmbre={0.07} oOmbre={0.34} />
    </>
  );
};

// ------------------------------------------------------------------ TOIT DE L'ÉCOLE : bulle de souvenir, « ??? »
export const tetesNina = (): V3 => [NINA_BORD[0], NINA_BORD[1] + 2.0, NINA_BORD[2]];
const Toit: React.FC<{ zones: ZonesFaim; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const liste = acteursDe(data, T, cam, "toit", 120);
  const tete = tetesNina();
  const bouche: V3 = [tete[0], tete[1] - 0.3, tete[2] + 0.4];
  const hover: V3 = [tete[0] + 0.1, tete[1] + 2.9, tete[2] + 1.0];
  const kb = k01(T, ev.bulle0, ev.bulle1);
  const kf = k01(T, ev.fond0, ev.fond1);
  const actif = T >= ev.bulle0 && T < ev.fond1 + 0.12;
  const p0: V3 = [tete[0], tete[1] + 0.45, tete[2] + 0.1];
  const pRise: V3 = [mel(p0[0], hover[0], kb), mel(p0[1], hover[1], kb) + 0.1 * Math.sin(T * 3) * (1 - kf), mel(p0[2], hover[2], kb)];
  const pos: V3 = [mel(pRise[0], bouche[0], kf * kf), mel(pRise[1], bouche[1], kf * kf), mel(pRise[2], bouche[2], kf * kf)];
  const r = mel(mel(0.2, 1.3, lisse(entre(T, ev.bulle0, ev.bulle0 + 0.9))), 0.08, kf);
  const o = 1 - lisse(entre(T, ev.fond1 - 0.12, ev.fond1 + 0.1));
  const faceO = k01(T, ev.face0, ev.face1);
  const interro = k01(T, ev.interro0, ev.interro0 + 0.3) * (1 - k01(T, ev.interro1, ev.interro1 + 0.4));
  const bec = Math.abs(Math.sin(T * 2.2)) * 0.1;
  return (
    <>
      <Zone g={zones.toit} t={TINT.toit[0]} />
      <Zone g={zones.toitLum} t={TINT.toit[1]} />
      <Nuages cam={cam} couleur="#DDE1E4" o={0.5} />
      {/* bannière de l'école sur la façade nord, sous le bord du toit */}
      <mesh position={to([0, 8.4, TOIT_Z0 - 1.75])} rotation={[0, Math.PI, 0]} renderOrder={2}>
        <planeGeometry args={[9, 2.25]} />
        <meshBasicMaterial map={texEcole()} toneMapped={false} color="#E0DCD0" />
      </mesh>
      {/* éclaircissements doux sur le toit (lumière plombée, bord vers le vide) */}
      <Tache p={to([0, H_TOIT + 0.16, -2])} s={[40, 26]} c="#E6EEF6" o={0.18} />
      <Tache p={to([3, H_TOIT + 0.16, -7])} s={[16, 10]} c="#F2F6FA" o={0.2} />
      <Brume T={T} centre={to([0, 0, -20])} rayon={30} couleur="#C8D0D6" o={0.3} />
      <Nuage n={50} T={T} taille={0.12} couleur="#D9DCDC" opacite={0.5} additif={false} fn={(i, t, out) => {
        out[0] = to([0, 0, 0])[0] - 20 + ((alea(i * 3) * 60 + t * (6 + alea(i) * 5)) % 60);
        out[1] = H_TOIT + 0.4 + alea(i * 5 + 1) * 4;
        out[2] = -12 + alea(i * 7 + 2) * 22;
        return true;
      }} />
      {/* la bulle dorée : naît de la tête de Nina, monte, montre le visage du père, fond sur sa langue */}
      {actif && (
        <>
          <Bulle p={pos} r={r} tex={texPere()} o={o} T={T} faceO={faceO * (1 - kf)} />
          <Lueur p={pos} s={Math.max(1, r * 6)} c="#FFC83A" o={0.5 * o} />
          <Tache p={[NINA_BORD[0], H_TOIT + 0.17, NINA_BORD[2]]} s={[7, 7]} c="#FFC83A" o={0.3 * o * kb} />
          <Etincelles T={T} t0={ev.bulle0} p={p0} n={24} r={0.9} dur={1.3} />
        </>
      )}
      <Etincelles T={T} t0={ev.fond1 - 0.1} p={bouche} n={34} r={0.7} dur={0.9} />
      <Etincelles T={T} t0={ev.croque} p={[tete[0], tete[1] - 0.2, tete[2] + 0.55]} n={18} r={0.5} dur={0.7} couleur="#FFF1D0" taille={0.1} />
      {/* nuage « ??? » au-dessus de la tête de Nina */}
      {interro > 0.01 && (
        <sprite position={[tete[0] + 0.15, tete[1] + 2.1 + bec, tete[2] + 0.5]} scale={[3.5 * (0.6 + 0.4 * interro), 2.2 * (0.6 + 0.4 * interro), 1]} renderOrder={9}>
          <spriteMaterial map={texInterro()} transparent opacity={interro} depthWrite={false} fog={false} />
        </sprite>
      )}
      <Foule liste={liste} frame={frame} T={T} ev={ev} t={[0.97, 1.0, 1.04]} lieu="toit" yOmbre={0.17} oOmbre={0.4} />
    </>
  );
};

// ------------------------------------------------------------------ COMMISSARIAT
const Commissariat: React.FC<{ zones: ZonesFaim; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const liste = acteursDe(data, T, cam, "commis", 90);
  const f = FENETRE_CM;
  const fx = (f.x0 + f.x1) / 2;
  const mere = liste.find((x) => x.id === "mere");
  // serpillère : manche tenu à deux mains avant que la femme de ménage se retourne, puis posée contre le mur
  const mop = (() => {
    if (!mere) return null;
    if (T < ev.tourne1) {
      const m = mainFin(mere.a.p, mere.a.ry, 1, mere.a.pose, -1);
      const tip: V3 = [m.o[0] + Math.sin(mere.a.ry) * 1.0, 0.12, m.o[2] + Math.cos(mere.a.ry) * 1.0];
      return { a: m.o, b: tip, tete: tip };
    }
    const b = cm([-5.2, 0.12, -0.2]);
    return { a: cm([-5.0, 5.2, -0.8]), b, tete: b };
  })();
  return (
    <>
      <Zone g={zones.commis} t={TINT.commis[0]} />
      <Zone g={zones.commisLum} t={TINT.commis[1]} />
      {/* fenêtre à store : rais de lumière froids */}
      <mesh position={cm([fx, (f.y0 + f.y1) / 2, -9.46])} renderOrder={2}>
        <planeGeometry args={[f.x1 - f.x0, f.y1 - f.y0]} />
        <meshBasicMaterial map={texStores()} transparent depthWrite={false} toneMapped={false} opacity={0.8} />
      </mesh>
      <Lueur p={cm([fx, 6.3, -8.8])} s={11} c="#CFE0F0" o={0.45} />
      <Faisceau p={cm([fx, 6.4, -9.3])} dir={[0.45, -0.7, 1]} long={22} rayon={3.4} c="#CFE0F0" o={0.06} />
      <Faisceau p={cm([fx + 1.5, 7.4, -9.3])} dir={[0.5, -0.75, 1]} long={20} rayon={2.4} c="#E4F0FA" o={0.045} />
      <Tache p={cm([fx + 5.5, 0.06, -3])} s={[12, 8]} c="#CFE0F0" o={0.26} />
      {/* plan de la ville, lisible */}
      <mesh position={cm([6.2, 7.5, -9.66])} renderOrder={2}>
        <planeGeometry args={[6.6, 5.5]} />
        <meshBasicMaterial map={texCarte()} toneMapped={false} />
      </mesh>
      <mesh position={cm([DIST_CM.x, 3.9, DIST_CM.z + 0.93])} renderOrder={2}>
        <planeGeometry args={[2.1, 1.05]} />
        <meshBasicMaterial map={texDistributeur()} toneMapped={false} />
      </mesh>
      {/* lampe verte du bureau, néons froids */}
      <Lueur p={cm([LAMPE_VERTE[0] - 0.2, LAMPE_VERTE[1] + 1.55, LAMPE_VERTE[2]])} s={5} c="#FFE9A0" o={0.65} />
      <Lueur p={cm([LAMPE_VERTE[0] - 0.2, LAMPE_VERTE[1] + 1.55, LAMPE_VERTE[2]])} s={9} c="#8FD8A0" o={0.18} />
      <Tache p={cm([(BUREAU.x0 + BUREAU.x1) / 2, BUREAU.h + 0.04, -6.4])} s={[5, 4]} c="#FFE9A0" o={0.3} />
      {[[-8, -4], [0, -4], [8, -4], [-8, 2], [0, 2], [8, 2]].map(([x, z], i) => (
        <group key={i}>
          <Lueur p={cm([x, 11.2, z])} s={7} c="#E4F0FF" o={0.28} />
          <Tache p={cm([x, 0.06, z])} s={[10, 8]} c="#E4F0FF" o={0.12} />
        </group>
      ))}
      <Poussiere T={T} centre={cm([0, 5, -2])} demi={[12, 5, 7]} n={90} opacite={0.5} couleur="#E8F0F8" taille={0.07} />
      {mop && (
        <>
          <Tige a={mop.a} b={mop.b} w={0.09} c="#7A5C3A" t={TINT.commis[0]} />
          <group position={[mop.tete[0], mop.tete[1] + 0.08, mop.tete[2]]} rotation={[0, mere ? mere.a.ry : 0, 0]}>
            <Bloc p={[0, 0, 0]} s={[1.0, 0.16, 0.46]} c="#9AA0A6" t={TINT.commis[0]} />
            <Bloc p={[0, -0.07, 0]} s={[1.04, 0.07, 0.5]} c="#C8CCCF" t={TINT.commis[0]} />
          </group>
          {T < ev.tourne1 && <Tache p={[mop.tete[0], 0.05, mop.tete[2]]} s={[2.8, 1.8]} c="#E4F0FF" o={0.35} />}
        </>
      )}
      <Foule liste={liste} frame={frame} T={T} ev={ev} t={[0.97, 1.0, 1.06]} lieu="commis" yOmbre={0.05} oOmbre={0.4} />
    </>
  );
};

// ------------------------------------------------------------------ CUISINE DE LA FAMINE (souvenir)
const Moitie: React.FC<{ cote: 1 | -1; s: number; t?: Teinte }> = ({ cote, s, t }) => (
  <group scale={s} rotation={[0, 0, cote * 0.1]}>
    <Bloc p={[0, 0.25, 0]} s={[0.74, 0.5, 0.86]} c="#C58A3E" t={t} />
    <Bloc p={[0, 0.54, 0]} s={[0.66, 0.2, 0.74]} c="#D6A055" t={t} />
    <Bloc p={[0, 0.02, 0]} s={[0.76, 0.1, 0.88]} c="#94601F" t={t} />
    <Bloc p={[-cote * 0.375, 0.27, 0]} s={[0.04, 0.46, 0.78]} c="#F2DCA6" t={t} />
    <Bloc p={[0, 0.66, 0]} s={[0.07, 0.04, 0.5]} c="#8A5A22" t={t} r={[0, 0.5, 0]} />
  </group>
);
const Cuisine: React.FC<{ zones: ZonesFaim; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const liste = acteursDe(data, T, cam, "cuisine", 70);
  const t = TINT.cuisine[0];
  const mereA = liste.find((x) => x.id === "mereM")?.a;
  const petiteA = liste.find((x) => x.id === "ninaP")?.a;
  const board = cu([PAIN_K[0], PAIN_K[1] + 0.1, PAIN_K[2]]);
  const SP = 1.2;
  const apresRompt = T >= ev.painRompt;
  // mains de la mère (pain tenu entre les deux mains pendant qu'elle le rompt et le donne)
  const mains = (() => {
    if (!mereA) return null;
    const g = mainFin(mereA.p, mereA.ry, 1, mereA.pose, 1).o;
    const d = mainFin(mereA.p, mereA.ry, 1, mereA.pose, -1).o;
    return { mid: [(g[0] + d[0]) / 2, (g[1] + d[1]) / 2, (g[2] + d[2]) / 2] as V3, d, g };
  })();
  const mainsP = (() => {
    if (!petiteA) return null;
    const g = mainFin(petiteA.p, petiteA.ry, petiteA.echelle, petiteA.pose, 1).o;
    const d = mainFin(petiteA.p, petiteA.ry, petiteA.echelle, petiteA.pose, -1).o;
    return { mid: [(g[0] + d[0]) / 2, (g[1] + d[1]) / 2, (g[2] + d[2]) / 2] as V3 };
  })();
  const wLeve = k01(T, ev.painLeve, ev.painLeve + 0.4);
  const pain: V3 = mains ? [mel(board[0], mains.mid[0], wLeve), mel(board[1], mains.mid[1] - 0.2 * SP, wLeve), mel(board[2], mains.mid[2], wLeve)] : board;
  const coupe = k01(T, ev.painRompt, ev.painRompt + 0.3);
  // moitié donnée à l'enfant (côté +x : la petite Nina est à droite de la mère dans l'image) et moitié de la mère (qu'elle mange)
  const kd = k01(T, ev.donne, ev.recoit);
  const demiEnfant: V3 = mains && mainsP ? [mel(mains.mid[0] + 0.55, mainsP.mid[0], kd), mel(mains.mid[1] - 0.2 * SP, mainsP.mid[1] - 0.2 * SP, kd), mel(mains.mid[2], mainsP.mid[2], kd)] : pain;
  const km = k01(T, ev.mange - 0.05, ev.mange + 0.35);
  const bouchePos: V3 = mains ? [mains.d[0], mains.d[1] - 0.2 * SP, mains.d[2]] : pain;
  const demiMere: V3 = mains ? [mel(mains.mid[0] - 0.55, bouchePos[0], km), mel(mains.mid[1] - 0.2 * SP, bouchePos[1], km), mel(mains.mid[2], bouchePos[2], km)] : pain;
  const mange = 1 - k01(T, ev.mange + 0.4, ev.mange + 0.8);
  // bulle de la mère (visage de la petite Nina) : naît à sa tête, s'envole vers le haut en rétrécissant
  const hb: V3 = [MERE_K[0], 2.5, MERE_K[2] - 0.1];
  const kn = k01(T, ev.bulleMere0, ev.bulleMere0 + 0.3);
  const kv = k01(T, ev.envol, ev.envol + 1.1);
  const bPos: V3 = [hb[0] + 0.3 * kv, hb[1] + 0.8 * kn + 2.6 * kv, hb[2] - 0.2 * kv];
  const bR = mel(0.95 * kn, 0.45, kv);
  const bO = kn * (1 - k01(T, ev.envol + 0.7, ev.envol + 1.4));
  const fk = FENETRE_K;
  return (
    <>
      <Zone g={zones.cuisine} t={t} />
      <Zone g={zones.cuisineLum} t={TINT.cuisine[1]} />
      {/* traits des jours sur le mur du fond (sud) */}
      <mesh position={cu([-3.2, 4.4, KU.z1 - 0.07])} rotation={[0, Math.PI, 0]} renderOrder={2}>
        <planeGeometry args={[4.4, 2.2]} />
        <meshBasicMaterial map={texJours()} toneMapped={false} color="#D9C8A0" />
      </mesh>
      {/* fenêtre : lumière pâle, rais dorés, poussière */}
      <Lueur p={cu([(fk.x0 + fk.x1) / 2, (fk.y0 + fk.y1) / 2, KU.z0 + 1.0])} s={13} c="#FFE0A0" o={0.5} />
      <Faisceau p={cu([(fk.x0 + fk.x1) / 2, (fk.y0 + fk.y1) / 2, KU.z0 + 0.5])} dir={[-0.55, -0.75, 1]} long={17} rayon={3.2} c="#FFE0A0" o={0.07} />
      <Faisceau p={cu([(fk.x0 + fk.x1) / 2 - 1, fk.y1 - 0.4, KU.z0 + 0.5])} dir={[-0.5, -0.7, 1]} long={15} rayon={2.0} c="#FFEBC0" o={0.05} />
      <Tache p={cu([0.4, 0.06, 0.2])} s={[14, 10]} c="#FFD98A" o={0.3} />
      <Tache p={cu([0, TABLE_K.h + 0.03, -3.4])} s={[8, 4]} c="#FFE9B0" o={0.3} />
      <Poussiere T={T} centre={cu([0, 4.5, -2])} demi={[8, 4, 6]} n={110} opacite={0.8} couleur="#FFE9B0" taille={0.1} />
      {/* le dernier pain : entier sur la planche, rompu en deux, deux moitiés */}
      {!apresRompt && (
        <group position={pain}>
          <Pain s={SP} coupe={0} t={t} />
        </group>
      )}
      {apresRompt && (
        <>
          <group position={[demiMere[0] - 0.4 * SP * (1 - coupe) * 0, demiMere[1], demiMere[2]]} scale={mange}>
            <Moitie cote={-1} s={SP} t={t} />
          </group>
          <group position={[demiEnfant[0] + 0.4 * SP * 0, demiEnfant[1], demiEnfant[2]]}>
            <Moitie cote={1} s={SP * (T > ev.recoit ? 0.8 : 1)} t={t} />
          </group>
        </>
      )}
      {/* bulle de la mère : le visage de la petite Nina qui s'envole */}
      {bO > 0.01 && (
        <>
          <Bulle p={bPos} r={bR} tex={texNinaPetite()} o={bO} T={T} />
          <Lueur p={bPos} s={Math.max(1, bR * 6)} c="#FFC83A" o={0.5 * bO} />
          <Etincelles T={T} t0={ev.bulleMere0} p={hb} n={22} r={0.8} dur={1.1} />
          <Etincelles T={T} t0={ev.envol} p={bPos} n={18} r={0.6} dur={1.2} taille={0.16} />
        </>
      )}
      <Foule liste={liste} frame={frame} T={T} ev={ev} t={[1.15, 0.98, 0.8]} lieu="cuisine" yOmbre={0.05} oOmbre={0.4} />
    </>
  );
};

// ------------------------------------------------------------------ Le monde
export const MondeFaimmemoire: React.FC<{ e: EtatConte; frame: number; data: DonneesConte }> = ({ e, frame, data }) => {
  const zones = useMemo(() => construireFaimmemoire(), []);
  const T = frame / 30;
  const lieu = lieuDe(e.cam.pos);
  return (
    <>
      {lieu === "rue" && <Rue zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "verger" && <Verger zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "toit" && <Toit zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "commis" && <Commissariat zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "cuisine" && <Cuisine zones={zones} T={T} frame={frame} e={e} data={data} />}
    </>
  );
};

void [CUISINE, COMMIS, E_PETITE, MERE_A, NINA_N, NINA_POMMIER, PETITE_K, POS_AG1, POS_HG, SUD, BRISK_BUREAU, COUR, evenements, texInterro, poseAdmire];
