/**
 * « Statue qui craque » — décor dynamique : la statue de pierre articulée (index qui se plie, bras qui se lève par à-coups, tête qui tourne,
 * doigts qui se replient un à un), éclairs de craquement (fissures blanches), place de nuit / de jour gris / à l'aube sous brume et rais de lune,
 * chambre de Théo (lampe ambre qui baisse, couloir pâle en contre-jour), tente de la couverture, rue du commissariat (panneau, voisins aux fenêtres).
 * Seul le lieu où se trouve la caméra est dessiné (lieux éloignés de plus de 400 unités).
 */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Avatar, Bloc, HANCHE, melPose, type Pose, type Teinte } from "../../avatar";
import { halo, type Emotion } from "../../textures";
import { poseAllonge } from "../poses";
import { Ciel, Faisceau, Lueur, Ombre, Tache, Zone, visibles, type DonneesConte, type EtatConte } from "../lib";
import { entre, lisse, mel } from "../../maths";
import type { Acteur } from "../../ville/foule";
import {
  CH, CHAMBRE, CH_D, CH_H, CH_W, COUL, FENETRE_CH, LAMPE_CH, PANNEAU_RUE, PORTE_CH, RUE, RUE_PORTE_X, SOCLE, TENTE, construireStatuecraque, type ZonesStatue,
} from "./monde";
import {
  BONNETS, E_STATUE_CH, E_STATUE_PLACE, EST, H_COUCHE, H_LIT, THEO_ASSIS, THEO_COUCHE, doigtsTheo, eclat, etatStatueChambre, etatStatuePlace, type EtatStatue,
} from "./histoire";
import { Craquometre, Eclair, Main, type Doigts } from "./objets";
import { poseAvertit, poseChuchote, poseCou, poseCoupable, poseDetecte, poseGenoux, poseGarde, poseLitAssis, poseLitPoignet, poseMainDevant, posePleure, poseRegardeHaut, poseSursaut, poseTenteMain } from "./poses";
import { texCouverture, texPanneau, texPolice, texVisageStatue, texVoisin } from "./toile";

export const cielStatuecraque = (e?: EtatConte) => e?.ciel ?? "#06101C";

type Lieu = "place" | "chambre" | "tente" | "rue";
export const lieuDe = (p: V3): Lieu => (p[0] < -520 && p[0] > -575 ? "tente" : p[0] < -300 ? "chambre" : p[0] > 300 ? "rue" : "place");
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const mix3 = (a: Teinte, b: Teinte, k: number): Teinte => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const hex = (c: [number, number, number]) => "#" + c.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("");
const mixHex = (a: [number, number, number], b: [number, number, number], k: number) => hex([mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)]);

// ------------------------------------------------------------------ Ambiance de la place : nuit, jour gris du lendemain, aube
export type AmbPlace = { tint: Teinte; lum: Teinte; fog: [string, number, number]; ciel: string; nuit: number; jour: number; aube: number };
export function ambPlace(T: number, ev: Record<string, number>): AmbPlace {
  const jour = lisse(entre(T, ev.jour0, ev.jour0 + 0.4)) * (1 - lisse(entre(T, ev.nuit1, ev.nuit1 + 0.2)));
  const aube = lisse(entre(T, ev.aube0, ev.aube0 + 1.6)) * (1 - lisse(entre(T, ev.nuit2, ev.nuit2 + 0.2)));
  const nuit = Math.max(0, 1 - jour - aube);
  let tint = mix3([0.5, 0.68, 0.8], [1.0, 1.08, 1.14], jour);
  tint = mix3(tint, [0.82, 0.95, 1.1], aube);
  let lum = mix3([1.35, 1.05, 0.66], [0.9, 0.82, 0.6], jour);
  lum = mix3(lum, [1.0, 0.9, 0.7], aube);
  const fogN: [number, number, number] = [10, 28, 40];
  const fogJ: [number, number, number] = [170, 188, 198];
  const fogA: [number, number, number] = [112, 146, 170];
  let c = fogN;
  c = [mel(c[0], fogJ[0], jour), mel(c[1], fogJ[1], jour), mel(c[2], fogJ[2], jour)];
  c = [mel(c[0], fogA[0], aube), mel(c[1], fogA[1], aube), mel(c[2], fogA[2], aube)];
  const col = hex(c);
  return { tint, lum, fog: [col, mel(mel(26, 40, jour), 30, aube), mel(mel(150, 190, jour), 170, aube)], ciel: col, nuit, jour, aube };
}
/** Lampe de chevet : allumée, puis qui baisse (« sans un bruit ») et s'éteint avant le craquement. */
export function lampe(T: number, ev: Record<string, number>): number {
  if (T < ev.lampe0) return 1;
  const k = 1 - lisse(entre(T, ev.lampe0, ev.lampe1));
  const scint = T < ev.lampe1 ? 1 + 0.12 * Math.sin(T * 31) * (1 - k) : 1;
  return Math.max(0, k * scint);
}

// ------------------------------------------------------------------ Particules (points)
type Fn = (i: number, T: number, out: V3) => boolean;
const Nuage: React.FC<{ n: number; T: number; taille: number; couleur: string; opacite: number; additif?: boolean; fn: Fn; fog?: boolean }> = ({ n, T, taille, couleur, opacite, additif = false, fn, fog = true }) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    return g;
  }, [n]);
  useLayoutEffect(() => {
    const att = geo.getAttribute("position") as THREE.BufferAttribute;
    const out: V3 = [0, 0, 0];
    for (let i = 0; i < n; i++) {
      if (fn(i, T, out)) att.setXYZ(i, out[0], out[1], out[2]);
      else att.setXYZ(i, 0, -500, 0);
    }
    att.needsUpdate = true;
  });
  return (
    <points geometry={geo} frustumCulled={false} renderOrder={5}>
      <pointsMaterial map={halo()} size={taille} sizeAttenuation transparent opacity={opacite} color={couleur} depthWrite={false} blending={additif ? THREE.AdditiveBlending : THREE.NormalBlending} fog={fog} />
    </points>
  );
};
/** Brume basse qui rampe au sol : couches de halos plats et nuées de grosses particules. */
const Brume: React.FC<{ T: number; centre: V3; rayon: number; couleur: string; o: number }> = ({ T, centre, rayon, couleur, o }) => (
  <>
    {[0.5, 1.3, 2.2].map((y, i) => (
      <Tache key={i} p={[centre[0] + Math.sin(T * 0.12 + i) * 2, y, centre[2] + Math.cos(T * 0.1 + i * 2) * 2]} s={[rayon * 2.2, rayon * 2.2]} c={couleur} o={o * (0.55 - i * 0.12)} />
    ))}
    <Nuage
      n={46}
      T={T}
      taille={9}
      couleur={couleur}
      opacite={o * 0.45}
      fn={(i, t, out) => {
        const a = alea(i * 3) * Math.PI * 2 + t * 0.035 * (i % 2 ? 1 : -1);
        const r = Math.sqrt(alea(i * 5 + 1)) * rayon;
        out[0] = centre[0] + Math.sin(a) * r;
        out[1] = 0.8 + alea(i * 7 + 2) * 2.6 + Math.sin(t * 0.3 + i) * 0.25;
        out[2] = centre[2] + Math.cos(a) * r;
        return true;
      }}
    />
  </>
);
/** Poussière de pierre qui jaillit d'un point à l'instant t0 (retombe en 1,4 s). */
const Eclats: React.FC<{ T: number; t0: number; p: V3; n?: number; r?: number }> = ({ T, t0, p, n = 30, r = 1.2 }) => {
  if (T < t0 || T > t0 + 1.6) return null;
  return (
    <Nuage
      n={n}
      T={T}
      taille={0.28}
      couleur="#D9E3E8"
      opacite={0.8 * (1 - lisse(entre(T, t0 + 0.6, t0 + 1.6)))}
      additif={false}
      fn={(i, t, o) => {
        const u = t - t0;
        const a = alea(i * 7) * Math.PI * 2;
        const v = 0.6 + alea(i * 11) * 1.6;
        o[0] = p[0] + Math.sin(a) * v * u * r;
        o[1] = p[1] + alea(i * 3) * 0.6 + v * u * 0.8 - 1.6 * u * u;
        o[2] = p[2] + Math.cos(a) * v * u * r;
        return true;
      }}
    />
  );
};
/** Poussière en suspension dans une boîte. */
const Poussiere: React.FC<{ T: number; centre: V3; demi: V3; n?: number; opacite?: number; couleur?: string; taille?: number }> = ({ T, centre, demi, n = 120, opacite = 0.45, couleur = "#FFF1D2", taille = 0.07 }) => (
  <Nuage
    n={n}
    T={T}
    taille={taille}
    couleur={couleur}
    opacite={opacite}
    additif
    fn={(i, t, o) => {
      const h = 2 * demi[1];
      const y = (((alea(i * 3 + 1) * h - t * (0.07 + alea(i) * 0.09)) % h) + h) % h;
      o[0] = centre[0] + (alea(i * 7 + 2) - 0.5) * 2 * demi[0] + Math.sin(t * 0.25 + i) * 0.3;
      o[1] = centre[1] - demi[1] + y;
      o[2] = centre[2] + (alea(i * 11 + 3) - 0.5) * 2 * demi[2] + Math.cos(t * 0.2 + i * 1.3) * 0.3;
      return true;
    }}
  />
);

// ------------------------------------------------------------------ Éclair plein écran : fissure blanche qui traverse l'image
const EclairEcran: React.FC<{ e: EtatConte; o: number; k?: number }> = ({ e, o, k = 0 }) => {
  if (o < 0.02) return null;
  const { pos, look, fov } = e.cam;
  const f = new THREE.Vector3(look[0] - pos[0], look[1] - pos[1], look[2] - pos[2]).normalize().multiplyScalar(0.8);
  const h = 2 * 0.8 * Math.tan((fov * Math.PI) / 360);
  return (
    <group position={[pos[0] + f.x, pos[1] + f.y, pos[2] + f.z]}>
      <Eclair s={h * 1.15} o={o} k={k} rot={(k % 2 ? 1 : -1) * 0.35} />
    </group>
  );
};

// ------------------------------------------------------------------ La statue
const PIERRE = "#AEB7BA"; // mains, bras, visage
const MANTEAU = "#7B858A"; // manteau et jupe (plus sombres : les mains ressortent)
const VEINE = COUL.veine;
const Statue: React.FC<{ p: V3; ry: number; s: number; st: EtatStatue; t: Teinte; pas?: number; T: number }> = ({ p, ry, s, st, t, pas, T }) => {
  const tex = useMemo(() => texVisageStatue(), []);
  const colFace = useMemo(() => new THREE.Color().setRGB(Math.min(1.2, t[0]), Math.min(1.2, t[1]), Math.min(1.2, t[2])), [t[0], t[1], t[2]]);
  const marche = pas !== undefined;
  const ph = pas ?? 0;
  const bob = marche ? Math.abs(Math.sin(ph)) * 0.18 : 0;
  const veines = useMemo(() => Array.from({ length: 16 }, (_, i) => ({ x: (alea(i * 3) - 0.5) * 2.4, y: 0.9 + alea(i * 5) * 3.2, w: 0.1 + alea(i * 7) * 0.45, h: 0.05 + alea(i * 11) * 0.5 })), []);
  const bras = (cote: 1 | -1, actif: boolean) => {
    const levee = actif ? st.levee : 0.06;
    const ecart = actif ? st.ecart : 0.1;
    const coude = actif ? st.coude : -0.1;
    const d: Doigts = actif ? st.doigts : [0.3, 0.2, 0.28, 0.32, 0.36];
    const [px, pz] = actif ? st.poignet : [0.05, 0];
    const roulis = actif ? st.roulis : 0;
    const E = st.eclairs;
    return (
      <group key={cote} position={[cote * 1.95, 2.0, 0]} rotation={[levee, 0, cote * ecart]}>
        <Bloc p={[0, -1.0, 0]} s={[0.95, 2.0, 0.95]} c={PIERRE} t={t} />
        <Bloc p={[0, -0.8, 0.5]} s={[0.7, 0.05, 0.02]} c={VEINE} t={t} />
        <group position={[0, -2.0, 0]} rotation={[coude, 0, 0]}>
          <Bloc p={[0, -0.9, 0]} s={[0.85, 1.8, 0.85]} c={PIERRE} t={t} />
          <Bloc p={[0, -0.9, 0]} s={[0.92, 0.18, 0.92]} c={VEINE} t={t} />
          <group position={[0, -1.8, 0]} rotation={[px, roulis, pz, "YXZ"]}>
            <Main peau={PIERRE} doigts={d} t={t} s={1.6} cote={cote} />
            {actif && (
              <>
                <Eclair p={[0, 0.1, 0.2]} s={1.9} o={E.poignet} k={1} />
                <Eclair p={[cote * -0.1, -0.74, 0.26]} s={1.3} o={E.index} k={2} />
                {E.doigts.map((o, i) => (
                  <Eclair key={i} p={[cote * -0.2, -0.95, [0.43, 0.26, 0.09, -0.09, -0.26][i]]} s={0.75} o={o * 0.9} k={i + 3} />
                ))}
              </>
            )}
          </group>
          {actif && <Eclair p={[0, 0, 0.5]} s={2.4} o={E.coude} k={0} />}
        </group>
        {actif && <Eclair p={[0, 0, 0.6]} s={2.8} o={E.epaule} k={3} />}
      </group>
    );
  };
  return (
    <group position={[p[0], p[1] + bob * s, p[2]]} rotation={[0, ry, 0]} scale={s}>
      {/* bottes (qui marchent sous le manteau) et jupe du manteau */}
      {[-1, 1].map((c) => {
        const sw = marche ? Math.sin(ph + (c > 0 ? 0 : Math.PI)) : 0;
        return (
          <group key={c} position={[c * 0.72, 1.0 + (marche ? Math.max(0, sw) * 0.25 : 0), marche ? sw * 0.95 : 0.1]}>
            <Bloc p={[0, -0.5, 0.1]} s={[1.05, 1.0, 1.9]} c="#7E898E" t={t} />
          </group>
        );
      })}
      <Bloc p={[0, 1.55, 0]} s={[3.1, 1.9, 2.5]} c={MANTEAU} t={t} />
      <Bloc p={[0, 3.0, 0]} s={[2.9, 1.1, 2.3]} c={MANTEAU} t={t} />
      <Bloc p={[0, 3.75, 0]} s={[2.7, 0.55, 2.1]} c={MANTEAU} t={t} />
      <Bloc p={[0, 0.9, 1.26]} s={[3.1, 0.14, 0.04]} c={VEINE} t={t} />
      {veines.map((v, i) => (
        <Bloc key={i} p={[v.x, v.y, 1.28 - (v.y > 2.4 ? 0.1 : 0) + (v.y > 3.5 ? -0.1 : 0)]} s={[v.w, v.h, 0.03]} c={VEINE} t={t} />
      ))}
      {/* haut du corps : pivote autour de la hanche */}
      <group position={[0, 4.2, 0]} rotation={[st.torse, 0, 0]}>
        <Bloc p={[0, 0.17, 0]} s={[2.8, 0.35, 2.0]} c="#7A8589" t={t} />
        <Bloc p={[0, 1.3, 0]} s={[2.9, 2.2, 1.9]} c={MANTEAU} t={t} />
        <Bloc p={[-0.62, 1.45, 0.98]} s={[0.55, 1.9, 0.1]} c="#7A8589" t={t} r={[0, 0, 0.16]} />
        <Bloc p={[0.62, 1.45, 0.98]} s={[0.55, 1.9, 0.1]} c="#7A8589" t={t} r={[0, 0, -0.16]} />
        {[0.5, 1.0, 1.5].map((y) => (
          <Bloc key={y} p={[0, y, 0.99]} s={[0.16, 0.16, 0.06]} c="#6C777C" t={t} />
        ))}
        <Bloc p={[0, -0.55, -1.15]} s={[3.5, 5.3, 0.5]} c="#6E787D" t={t} />
        <Bloc p={[0, 1.6, -1.0]} s={[3.2, 1.3, 0.3]} c="#7A8589" t={t} />
        {[-1, 1].map((c) => (
          <Bloc key={c} p={[c * 1.95, 2.32, 0]} s={[1.15, 0.5, 1.25]} c="#7A8589" t={t} />
        ))}
        {bras(1, true)}
        {bras(-1, false)}
        <Bloc p={[0, 2.62, 0]} s={[0.95, 0.5, 0.95]} c={PIERRE} t={t} />
        <group position={[0, 2.85, 0]} rotation={[st.tete[1], st.tete[0], 0, "YXZ"]}>
          <Bloc p={[0, 0.78, 0]} s={[1.45, 1.55, 1.45]} c={PIERRE} t={t} />
          <mesh position={[0, 0.78, 0.731]}>
            <planeGeometry args={[1.45, 1.55]} />
            <meshBasicMaterial map={tex} color={colFace} />
          </mesh>
          <Bloc p={[0, -0.0, 0.84]} s={[1.0, 0.42, 0.3]} c="#8A9498" t={t} />
          <Bloc p={[0, 1.6, 0]} s={[2.3, 0.17, 2.1]} c="#7A8589" t={t} />
          <Bloc p={[0, 2.0, -0.05]} s={[1.6, 0.65, 1.5]} c={PIERRE} t={t} />
          <Bloc p={[0, 1.78, 0.02]} s={[1.66, 0.14, 1.56]} c="#6C777C" t={t} />
          {[-1, 1].map((c) => (
            <group key={c}>
              <mesh position={[c * 0.283, 0.855, 0.737]} renderOrder={6}>
                <planeGeometry args={[0.4, 0.2]} />
                <meshBasicMaterial color="#D2E8FF" transparent opacity={Math.min(1, st.yeux)} toneMapped={false} fog={false} depthWrite={false} />
              </mesh>
              {st.yeux > 0.05 && <Lueur p={[c * 0.283, 0.86, 0.9]} s={1.5 + 0.2 * Math.sin(T * 9 + c)} c="#BFE0FF" o={0.55 * st.yeux} />}
            </group>
          ))}
          <Eclair p={[0, -0.2, 0.6]} s={2.1} o={st.eclairs.cou} k={2} />
        </group>
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ Personnages
type Retouche = { ry?: number; pose?: Pose; emotion?: Emotion; objet?: string; p?: V3; rx?: number };
const pmel = melPose;

/** Aiguille du craquomètre : bruit de fond, sursaut à chaque articulation citée dans la règle. */
export function lectureCraquometre(T: number, ev: Record<string, number>): number {
  const base = T < ev.polArrive ? 0.1 : 0.14 + 0.03 * Math.sin(T * 13);
  const bonds: Array<[number, number]> = [[ev.spike0, 0.45], [ev.spike1, 0.62], [ev.spike2, 0.78], [ev.spike3, 0.58], [ev.spike4, 0.97]];
  let v = base;
  for (const [t0, a] of bonds) {
    const u = T - t0;
    if (u >= -0.02 && u < 0.9) v = Math.max(v, base + (a - base) * Math.exp(-Math.max(0, u) * 3.4) * (u < 0 ? 0.5 : 1));
  }
  return Math.min(1, v);
}
/** Flexion du poignet de Théo (rad) : l'autre main pousse, puis le poignet claque et revient. */
export function poignetTheo(T: number, ev: Record<string, number>): number {
  const u = T - ev.craquePoignet;
  if (T < ev.craquePoignet - 1.0 || u > 0.9) return 0;
  if (u < 0) return 0.95 * lisse(entre(T, ev.craquePoignet - 1.0, ev.craquePoignet - 0.04));
  return -0.4 * (1 - lisse(u / 0.7)) * Math.exp(-u * 1.5);
}
/** Position de Théo à l'instant T : assis ou couché, avec la bascule du lit. */
function theoLit(T: number, ev: Record<string, number>): Retouche {
  const k = lisse(entre(T, ev.couche, ev.couche + 0.55)) * (1 - lisse(entre(T, ev.nuit1 - 0.6, ev.nuit1 - 0.1)));
  const k2 = lisse(entre(T, ev.nuit2 - 0.2, ev.nuit2 + 0.3)) * (1 - lisse(entre(T, ev.retourne, ev.retourne + 0.5)));
  const couche = Math.max(k, k2);
  const sit = poseLitAssis(T, H_LIT);
  const lie = poseAllonge();
  let pose = couche > 0.5 ? lie : sit;
  if (couche > 0.001 && couche < 0.999) pose = pmel(sit, lie, couche);
  // poignet qui craque (assis, scène 4) ; se retourne (scène 6)
  if (T >= ev.nuit1 - 0.1 && T < ev.nuit1 + 3.2 && couche < 0.5) {
    const kk = lisse(entre(T, ev.craquePoignet - 0.25, ev.craquePoignet));
    pose = poseLitPoignet(T, H_LIT, kk);
  }
  if (T >= ev.retourne && T < ev.retourne + 0.9) pose = pmel(sit, { ...sit, tete: [1.1, 0.05] }, 0);
  const y = mel(0, H_COUCHE, couche);
  const px = mel(THEO_ASSIS[0], THEO_COUCHE[0], couche);
  return { p: [px, y, THEO_ASSIS[2]], rx: -Math.PI / 2 * couche, pose };
}
function retouche(id: string, a: Acteur, T: number, ev: Record<string, number>): Retouche {
  switch (id) {
    case "theoRue": {
      if (T >= 4.76 && T < 5.55) return { pose: poseCou(T, lisse(entre(T, 4.76, 5.0))) };
      if (T >= 5.55 && T < 6.6) return { pose: poseGenoux(T, lisse(entre(T, 5.55, 5.85))) };
      if (T >= 2.1 && T < 3.75) return { pose: poseSursaut(T) };
      return { pose: poseMainDevant(T, 1) };
    }
    case "pol1":
      return T < ev.polArrive ? { objet: "craquometre" } : { pose: poseDetecte(T, lisse(entre(T, ev.polArrive, ev.polArrive + 0.5))), objet: "craquometre" };
    case "pol2":
      return { pose: poseGarde(T), objet: "craquometre" };
    case "theo":
      return theoLit(T, ev);
    case "theoTente": {
      const k = lisse(entre(T, ev.craqueDoigt - 0.9, ev.craqueDoigt)) * (1 - lisse(entre(T, ev.craqueDoigt, ev.craqueDoigt + 0.2)));
      return { pose: poseTenteMain(T, k) };
    }
    case "theoPlace":
      return { pose: poseCoupable(T, 0.3) };
    case "v5":
      return T >= ev.avertit - 0.2 && T < ev.apprend + 1.2 ? { pose: poseAvertit(T, 1) } : T >= ev.larmes ? { pose: posePleure(T, 1.7) } : { pose: poseChuchote(T, 4) };
    case "v1":
    case "v2":
      return T >= ev.larmes ? { pose: posePleure(T, id === "v1" ? 0.4 : 2.2) } : { pose: poseChuchote(T, id === "v1" ? 0 : 1.3), ry: a.ry + (id === "v1" ? -0.55 : 0.5) };
    case "v3":
    case "v4":
    case "v6":
      return T >= ev.larmes ? { pose: posePleure(T, id === "v3" ? 1.1 : id === "v4" ? 3.1 : 4.4) } : { pose: poseRegardeHaut(T, id.length * 1.7, id === "v3" ? -0.55 : -0.6) };
    default:
      return {};
  }
}

const Accessoires: React.FC<{ id: string; t: Teinte; zone: "corps" | "tete" }> = ({ id, t, zone }) => {
  const fam = id.startsWith("theo") ? "theo" : id.startsWith("pol") ? "pol" : id === "statue" ? "statue" : "voisin";
  if (zone === "corps") {
    if (fam === "theo") {
      return (
        <>
          {[0.1, 0.3, 0.5, 0.7, 0.9].map((y) => (
            <Bloc key={y} p={[0, y, 0]} s={[0.945, 0.07, 0.475]} c="#E4ECF8" t={t} />
          ))}
          <Bloc p={[0, 0.02, 0]} s={[0.95, 0.08, 0.48]} c="#3C5E96" t={t} />
        </>
      );
    }
    if (fam === "pol") {
      return (
        <>
          <Bloc p={[0, 0.08, 0]} s={[0.95, 0.12, 0.49]} c="#121214" t={t} />
          <Bloc p={[0, 0.08, 0.255]} s={[0.14, 0.12, 0.03]} c="#D9B44A" t={t} />
          {[0.8, 0.58, 0.36].map((y) => (
            <Bloc key={y} p={[0, y, 0.245]} s={[0.07, 0.07, 0.03]} c="#D9B44A" t={t} />
          ))}
          <Bloc p={[-0.26, 0.8, 0.245]} s={[0.17, 0.17, 0.03]} c="#D9B44A" t={t} />
          <Bloc p={[0.4, 0.92, 0]} s={[0.12, 0.1, 0.5]} c="#D9B44A" t={t} />
          <Bloc p={[-0.4, 0.92, 0]} s={[0.12, 0.1, 0.5]} c="#D9B44A" t={t} />
        </>
      );
    }
    if (fam === "voisin") {
      return (
        <>
          <Bloc p={[0, 0.05, 0.25]} s={[0.96, 0.1, 0.04]} c="#EFE6D6" t={t} />
          <Bloc p={[0.0, 0.52, 0.255]} s={[0.12, 0.95, 0.03]} c="#EFE6D6" t={t} />
        </>
      );
    }
    return null;
  }
  if (fam === "theo") {
    return (
      <>
        <Bloc p={[-0.2, 0.98, 0.08]} s={[0.2, 0.22, 0.2]} c="#4A2F1F" t={t} r={[0, 0.4, 0.3]} />
        <Bloc p={[0.14, 1.02, -0.12]} s={[0.2, 0.26, 0.2]} c="#4A2F1F" t={t} r={[0, 0.2, -0.35]} />
        <Bloc p={[0.32, 0.94, 0.22]} s={[0.16, 0.2, 0.16]} c="#4A2F1F" t={t} r={[0.3, 0, -0.5]} />
        <Bloc p={[-0.05, 1.04, 0.2]} s={[0.14, 0.2, 0.14]} c="#4A2F1F" t={t} r={[0.4, 0.3, 0.2]} />
      </>
    );
  }
  if (fam === "pol") {
    return (
      <>
        <Bloc p={[0, 0.96, 0]} s={[0.92, 0.2, 0.92]} c="#17306A" t={t} />
        <Bloc p={[0, 1.12, 0]} s={[0.84, 0.2, 0.84]} c="#2D5FA8" t={t} />
        <Bloc p={[0, 0.88, 0.58]} s={[0.8, 0.05, 0.4]} c="#101012" t={t} />
        <Bloc p={[0, 1.0, 0.47]} s={[0.15, 0.15, 0.04]} c="#D9B44A" t={t} />
        <Bloc p={[0, 0.28, 0.445]} s={[0.54, 0.1, 0.06]} c={id === "pol2" ? "#6A6A6A" : "#2A1D14"} t={t} />
      </>
    );
  }
  if (fam === "voisin") {
    const c = BONNETS[id] ?? "#C0C0C0";
    return (
      <>
        <Bloc p={[0, 0.98, 0]} s={[0.92, 0.3, 0.92]} c={c} t={t} />
        <Bloc p={[0, 0.84, 0]} s={[0.96, 0.14, 0.96]} c="#F0EBDD" t={t} />
        <Bloc p={[0, 1.2, 0]} s={[0.22, 0.2, 0.22]} c="#F0EBDD" t={t} />
      </>
    );
  }
  return null;
};

type Lite = { id: string; a: Acteur; objet?: string };
const Perso: React.FC<{ l: Lite; frame: number; t: Teinte; T: number; ev: Record<string, number>; rx?: number }> = ({ l, frame, t, T, ev, rx }) => {
  const { a, id } = l;
  const [lacet, tang] = a.pose.tete ?? [0, 0];
  const mainD =
    l.objet === "craquometre" ? (
      <Craquometre lecture={lectureCraquometre(T, ev)} T={T} incl={-(a.pose.brasD.x + (a.pose.brasD.pli ?? 0))} />
    ) : id === "theoRue" || id === "theoTente" || id === "theo" ? (
      <group rotation={[id === "theo" ? poignetTheo(T, ev) : 0, 0, 0]}>
        <Main peau={a.tenue.peau} doigts={doigtsTheo(T, ev)} t={t} s={1.05} cote={-1} roulis={Math.PI / 2} />
        {id === "theo" && <Eclair p={[0, -0.3, 0.2]} s={1.5} o={eclat(T, ev.craquePoignet, 0.4)} k={3} />}
      </group>
    ) : undefined;
  return (
    <Avatar p={a.p} ry={a.ry} pose={a.pose} tenue={a.tenue} emotion={a.emotion} frame={frame} graine={a.graine} teinte={t} echelle={a.echelle} sansClin={a.sansClin} clinRapide={a.clinRapide} rx={rx ?? a.rx} mainD={mainD}>
      <group position={[0, HANCHE + (a.pose.y ?? 0), 0]} rotation={[a.pose.torse ?? 0, 0, 0]}>
        <Accessoires id={id} t={t} zone="corps" />
        <group position={[0, 1.0, 0]} rotation={[tang, lacet, 0, "YXZ"]}>
          <Accessoires id={id} t={t} zone="tete" />
        </group>
      </group>
    </Avatar>
  );
};

/** Calcule la liste des acteurs d'un lieu, retouchés (poses propres à l'instant). */
function acteursDe(data: DonneesConte, T: number, cam: V3, lieu: Lieu, portee: number) {
  const ev = data.ev;
  const lieuId = (p: V3) => lieuDe(p);
  return visibles(data, T, cam, portee)
    .filter((v) => lieuId(v.a.p) === lieu && v.id !== "statue")
    .filter((v) => !(v.id.startsWith("v") && v.id.length === 2 && T >= ev.nuit2))
    .map(({ id, a, d }) => {
      const r = retouche(id, a, T, ev);
      const aa: Acteur = { ...a, ry: r.ry ?? a.ry, pose: r.pose ?? a.pose, emotion: r.emotion ?? a.emotion, p: r.p ?? a.p, rx: r.rx ?? a.rx };
      return { id, a: aa, d, objet: r.objet ?? a.objet };
    });
}

// ------------------------------------------------------------------ Place
const Place: React.FC<{ zones: ZonesStatue; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const amb = ambPlace(T, ev);
  const st = useMemo(() => etatStatuePlace(T, ev), [T, ev]);
  const liste = acteursDe(data, T, cam, "place", 110);
  const nuitLum = Math.max(amb.nuit, amb.aube * 0.7, amb.jour * 0.25);
  const lampes = zones.donneesPlace.lampes;
  const fen = useMemo(() => zones.donneesPlace.fenetres, [zones]);
  const proches = fen.filter((w) => Math.hypot(w[0] - cam[0], w[2] - cam[2]) < 85).slice(0, 70);
  const handPos: V3 = [1.75 * E_STATUE_PLACE, SOCLE + 1.6, 0.2];
  const kS = mel(1.0, 0.78, amb.jour);
  const tintS: Teinte = [Math.min(1.1, amb.tint[0] * kS), Math.min(1.1, amb.tint[1] * kS), Math.min(1.1, amb.tint[2] * kS)];
  return (
    <>
      <Zone g={zones.place} t={amb.tint} />
      <Zone g={zones.placeLum} t={amb.lum} />
      {amb.jour < 0.6 && (
        <group position={cam}>
          <Ciel lune={[-70, 135, -270]} rayonLune={26} couleurLune="#EAF6FF" etoiles />
        </group>
      )}
      <Statue p={[0, SOCLE, 0]} ry={0} s={E_STATUE_PLACE} st={st} t={tintS} T={T} />
      {/* lumière inquiétante venant d'en dessous : cônes froids depuis le socle, halo au pied */}
      {[[-3.0, 3.0], [3.0, 3.0]].map(([x, z], i) => (
        <Faisceau key={i} p={[x, 0.7, z]} dir={[-x * 0.07, 1, -z * 0.12]} long={42} rayon={6} c="#7FE0E8" o={0.05 * (0.15 + 0.85 * nuitLum) * (1 - 0.8 * amb.jour)} />
      ))}
      <Lueur p={[0, 1.2, 4.2]} s={12} c="#7FE0E8" o={0.32 * nuitLum * (1 - 0.8 * amb.jour)} />
      <Tache p={[0, 0.12, 0]} s={[22, 22]} c="#7FE0E8" o={0.26 * nuitLum} />
      {/* rais de lune */}
      {[[-18, 38, -26], [-8, 40, -30], [4, 42, -34]].map((p, i) => (
        <Faisceau key={i} p={p as V3} dir={[0.5 + i * 0.1, -1, 0.7 + i * 0.12]} long={52} rayon={4.4 + i} c="#9DDCF0" o={0.022 * amb.nuit} />
      ))}
      <Tache p={[-4, 0.14, 6]} s={[16, 11]} c="#BFE8FF" o={0.2 * amb.nuit} />
      {/* lampadaires ambre */}
      {lampes.map((l, i) => {
        const d = Math.hypot(l[0] - cam[0], l[2] - cam[2]);
        if (d > 120) return null;
        return (
          <group key={i}>
            <Lueur p={l} s={9.5} c="#FFC766" o={0.78 * (0.35 + 0.65 * nuitLum)} />
            <Tache p={[l[0], 0.16, l[2]]} s={[15, 15]} c="#FFB454" o={0.5 * nuitLum} />
          </group>
        );
      })}
      {proches.map((w, i) => (
        <Lueur key={i} p={w} s={3.2} c="#FFC766" o={0.4 * (0.4 + 0.6 * nuitLum)} />
      ))}
      <Brume T={T} centre={[0, 0, 4]} rayon={26} couleur={amb.jour > 0.5 ? "#D8E4EA" : "#B4D8E2"} o={mel(0.34, 0.5, amb.jour)} />
      {/* poussière de pierre : index (jour), bras (aube) */}
      <Eclats T={T} t0={ev.index} p={handPos} n={26} />
      <Eclats T={T} t0={ev.leve0 + 0.02} p={[1.9, SOCLE + 5.4, 0.5]} n={30} r={1.6} />
      <Eclats T={T} t0={ev.leve0 + 0.54} p={[1.5, SOCLE + 9.2, 0.5]} n={20} r={1.2} />
      {liste.map(({ id, a, d, objet }) => (
        <group key={id}>
          <Perso l={{ id, a, objet }} frame={frame} T={T} ev={ev} t={[Math.min(1.2, amb.tint[0] * 1.2), Math.min(1.2, amb.tint[1] * 1.2), Math.min(1.2, amb.tint[2] * 1.2)]} />
          {d < 50 && a.rx === 0 && <Ombre x={a.p[0]} z={a.p[2]} y={0.14} r={0.8 * a.echelle} o={0.4} etire={1.3} />}
        </group>
      ))}
    </>
  );
};

// ------------------------------------------------------------------ Chambre
const Chambre: React.FC<{ zones: ZonesStatue; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const lp = lampe(T, ev);
  const tint = mix3([0.48, 0.62, 0.92], [0.92, 0.7, 0.5], lp);
  const lum = mix3([0.3, 0.3, 0.38], [1.4, 1.05, 0.68], lp);
  const liste = acteursDe(data, T, cam, "chambre", 90);
  const st = etatStatueChambre(T, ev);
  const sPlace = useMemo(() => etatStatuePlace(T, ev), [T, ev]);
  const sAct = T >= ev.retourne - 0.5;
  const a = data.acteur("statue", T);
  const marcheT = a ? (() => {
    const b = data.acteur("statue", T + 0.05);
    return b && Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]) > 0.002;
  })() : false;
  const pas = a && marcheT ? ((T - ev.entre0) * 5.2) % (Math.PI * 2) : undefined;
  const apr = lisse(entre(T, ev.apparait, ev.apparait + 0.4));
  const porte: V3 = CH([CH_W + 0.4, 3.2, 0]);
  const nuitCh = 1 - lp;
  return (
    <>
      <Zone g={zones.chambre} t={tint} />
      <Zone g={zones.chambreLum} t={lum} />
      <Zone g={zones.dehors} t={[1, 1, 1]} />
      <group position={cam}>
        <Ciel lune={[-6, 120, -270]} rayonLune={26} couleurLune="#EAF6FF" />
      </group>
      {/* la statue lointaine, visible par la fenêtre */}
      <Statue p={CH([-12.5, 4.0, -46])} ry={0} s={E_STATUE_PLACE * 1.2} st={sPlace} t={[0.7, 0.85, 1.05]} T={T} />
      <Eclair p={CH([-12.5 + 2.1, 4.0 + 2.9, -44.2])} s={4.2} o={eclat(T, ev.repond) * 0.95} k={1} />
      {/* lampe de chevet */}
      <Lueur p={CH(LAMPE_CH)} s={6.5} c="#FFC766" o={0.6 * lp} />
      <Tache p={CH([-6.5, 2.2, -1.8])} s={[9, 6]} c="#FFB454" o={0.35 * lp} />
      <Tache p={CH([-5.5, 0.06, -3.5])} s={[14, 10]} c="#FFB454" o={0.38 * lp} />
      <Faisceau p={CH(LAMPE_CH)} dir={[0.8, -0.35, 0.5]} long={12} rayon={4.2} c="#FFC766" o={0.03 * lp} />
      {/* clair de lune par la fenêtre */}
      <Faisceau p={CH([(FENETRE_CH.x0 + FENETRE_CH.x1) / 2 - 1, FENETRE_CH.y1 - 0.4, -CH_D + 0.2])} dir={[0.28, -0.6, 1]} long={16} rayon={2.9} c="#9CC8FF" o={0.045 + 0.04 * nuitCh} />
      <Tache p={CH([-0.6, 0.07, 4.2])} s={[8, 11]} c="#BFD8FF" o={0.2 + 0.2 * nuitCh} />
      <Lueur p={CH([-2, 4.3, -6.3])} s={6} c="#9CC8FF" o={0.2 + 0.2 * nuitCh} />
      {/* le couloir pâle : contre-jour de la porte */}
      <Lueur p={porte} s={13} c="#BFD6EE" o={0.55 * apr + 0.12} />
      <Faisceau p={CH([CH_W + 0.5, 3.4, 0])} dir={[-1, -0.12, 0]} long={17} rayon={5.4} c="#BFD6EE" o={0.05 * apr} />
      <Tache p={CH([6.2, 0.07, 0])} s={[13, 9]} c="#BFD6EE" o={0.3 * apr} />
      <Poussiere T={T} centre={CH([-1, 3.2, 0])} demi={[7.8, 3.1, 5.8]} n={120} opacite={0.45} couleur={lp > 0.4 ? "#FFE9C2" : "#CFE0FF"} />
      {/* éclair de craquement sur le plafond (cou) */}
      {[eclat(T, ev.craqueCou, 0.5), eclat(T, ev.craqueCou2, 0.5)].map((o, i) => (
        <Eclair key={i} p={CH([-5 + i * 3, CH_H - 0.25, i ? -1.5 : 0.8])} s={7.5} o={o} k={i + 1} rot={i ? 0.5 : -0.3} />
      ))}
      {/* la porte : se referme sur le couloir, puis s'ouvre en grinçant sur la statue */}
      <group position={CH([CH_W - 0.1, 0, PORTE_CH.z0])} rotation={[0, -1.75 * lisse(entre(T, ev.porte0, ev.porte1)), 0]}>
        <Bloc p={[0, 3.25, 2.3]} s={[0.22, 6.5, 4.6]} c="#5A4430" t={tint} />
        <Bloc p={[-0.1, 3.3, 3.9]} s={[0.1, 0.22, 0.22]} c="#C9A24A" t={tint} />
        <Bloc p={[-0.12, 4.6, 2.3]} s={[0.05, 1.6, 3.4]} c="#6B5238" t={tint} />
        <Bloc p={[-0.12, 1.7, 2.3]} s={[0.05, 2.2, 3.4]} c="#6B5238" t={tint} />
      </group>
      {T < ev.porte0 && <Tache p={CH([8.4, 0.07, 0])} s={[2.4, 5]} c="#BFD6EE" o={0.5} />}
      {/* la statue dans la chambre */}
      {sAct && a && (
        <group>
          <Statue p={[a.p[0], 0, a.p[2]]} ry={a.ry} s={E_STATUE_CH} st={st} t={mix3([0.3, 0.4, 0.6], [0.52, 0.62, 0.82], lisse(entre(T, ev.porte1 + 1.0, ev.porte1 + 3.5)))} pas={pas} T={T} />
          <Ombre x={a.p[0]} z={a.p[2]} y={0.06} r={1.6} o={0.5} etire={1.2} angle={a.ry} />
        </group>
      )}
      {sAct && a && marcheT && <Eclats T={T} t0={Math.floor(T * 2.2) / 2.2} p={[a.p[0], 0.2, a.p[2]]} n={10} r={0.5} />}
      {liste.map(({ id, a: ac, d }) => (
        <group key={id}>
          <Perso l={{ id, a: ac }} frame={frame} T={T} ev={ev} t={mix3([0.62, 0.78, 1.0], [1.15, 0.95, 0.78], lp)} />
          {d < 50 && ac.rx === 0 && <Ombre x={ac.p[0]} z={ac.p[2]} y={0.06} r={0.7 * ac.echelle} o={0.35} etire={1.2} />}
        </group>
      ))}
    </>
  );
};

// ------------------------------------------------------------------ Tente (sous la couverture)
const Tente: React.FC<{ T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ T, frame, e, data }) => {
  const ev = data.ev;
  const tex = useMemo(() => {
    const t = texCouverture().clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 1.2);
    t.needsUpdate = true;
    return t;
  }, []);
  const c = CH(TENTE);
  const liste = acteursDe(data, T, e.cam.pos, "tente", 60);
  const pulse = 1 - 0.1 * Math.sin(T * 1.3);
  const eclair = eclat(T, ev.craqueDoigt, 0.42);
  return (
    <>
      <mesh position={[c[0], 1.7, c[2]]}>
        <boxGeometry args={[9, 3.4, 5.6]} />
        <meshBasicMaterial map={tex} color="#7FA8D0" side={THREE.BackSide} />
      </mesh>
      <mesh position={[c[0], 0.03, c[2]]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.8, 5.4]} />
        <meshBasicMaterial color="#5E6E80" />
      </mesh>
      <Lueur p={[c[0] - 1.6, 2.2, c[2] - 1.8]} s={5 * pulse} c="#FFB454" o={0.5} />
      <Lueur p={[c[0] + 2.8, 2.6, c[2] - 0.5]} s={4} c="#FFC766" o={0.25} />
      <Tache p={[c[0] - 1.2, 0.05, c[2]]} s={[6, 4]} c="#FFB454" o={0.32} />
      <Poussiere T={T} centre={[c[0], 1.7, c[2]]} demi={[4, 1.5, 2.6]} n={50} opacite={0.55} taille={0.06} />
      {liste.map(({ id, a }) => (
        <Perso key={id} l={{ id, a }} frame={frame} T={T} ev={ev} t={[1.05, 0.92, 0.84]} />
      ))}
      <Eclair p={[c[0] - 0.4, 2.1, c[2] + 0.8]} s={2.4} o={eclair} k={1} />
    </>
  );
};

// ------------------------------------------------------------------ Rue
const Rue: React.FC<{ zones: ZonesStatue; T: number; frame: number; e: EtatConte; data: DonneesConte }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const liste = acteursDe(data, T, cam, "rue", 120);
  const tint: Teinte = [0.5, 0.68, 0.8];
  const lampes = zones.donneesRue.lampes;
  const fen = zones.donneesRue.fenetres;
  const voisins = useMemo(() => fen.filter((w) => Math.abs(w[0] - RUE[0]) < 44), [zones]);
  const lect = lectureCraquometre(T, ev);
  return (
    <>
      <Zone g={zones.rue} t={tint} />
      <Zone g={zones.rueLum} t={[1.35, 1.05, 0.66]} />
      <group position={cam}>
        <Ciel lune={[-60, 135, -270]} rayonLune={26} couleurLune="#EAF6FF" />
      </group>
      {/* panneau d'interdiction et plaque du commissariat (canvas) */}
      <mesh position={[RUE[0] + PANNEAU_RUE[0], PANNEAU_RUE[1], PANNEAU_RUE[2]]} renderOrder={2}>
        <planeGeometry args={[4.5, 3.0]} />
        <meshBasicMaterial map={texPanneau()} toneMapped={false} color="#C8D4DC" />
      </mesh>
      <Lueur p={[RUE[0] + PANNEAU_RUE[0], PANNEAU_RUE[1] + 0.2, PANNEAU_RUE[2] + 1.6]} s={7} c="#FFE0A0" o={0.35} />
      <mesh position={[RUE[0] + RUE_PORTE_X + 0.4, 4.9, -7.8]} renderOrder={2}>
        <planeGeometry args={[4.4, 1.1]} />
        <meshBasicMaterial map={texPolice()} toneMapped={false} color="#C8D4DC" />
      </mesh>
      <Lueur p={[RUE[0] + 4.9, 4.8, -7.2]} s={5.5} c="#5AA0FF" o={0.75} />
      <Lueur p={[RUE[0] + 4.9, 4.8, -5.5]} s={9} c="#5AA0FF" o={0.2} />
      {/* voisins aux fenêtres : silhouettes dans la vitre éclairée */}
      {voisins.map((w, i) => {
        const nord = w[2] - RUE[2] < 0;
        return (
          <mesh key={i} position={[w[0], w[1] - 0.05, w[2] + (nord ? -0.24 : 0.24)]} rotation={[0, nord ? 0 : Math.PI, 0]} renderOrder={1}>
            <planeGeometry args={[1.2, 1.7]} />
            <meshBasicMaterial map={texVoisin(i % 6)} toneMapped={false} color="#E8D0A8" />
          </mesh>
        );
      })}
      {voisins.map((w, i) => (i % 2 === 0 ? <Lueur key={`l${i}`} p={[w[0], w[1], w[2] + (w[2] - RUE[2] < 0 ? 0.6 : -0.6)]} s={3.4} c="#FFC766" o={0.4} /> : null))}
      {lampes.map((l, i) => {
        const d = Math.hypot(l[0] - cam[0], l[2] - cam[2]);
        if (d > 90) return null;
        return (
          <group key={i}>
            <Lueur p={l} s={9.5} c="#FFC766" o={0.78} />
            <Tache p={[l[0], 0.16, l[2] + (l[2] - RUE[2] < 0 ? 2 : -2)]} s={[13, 13]} c="#FFB454" o={0.5} />
          </group>
        );
      })}
      <Brume T={T} centre={[cam[0], 0, 0]} rayon={30} couleur="#9CC8D4" o={0.3} />
      <Faisceau p={[RUE[0] + 9, 6, -6]} dir={[-0.3, -1, 0.5]} long={9} rayon={2.5} c="#FFC766" o={0.02} />
      {liste.map(({ id, a, d, objet }) => (
        <group key={id}>
          <Perso l={{ id, a, objet }} frame={frame} T={T} ev={ev} t={[0.95, 0.98, 1.02]} />
          {d < 60 && <Ombre x={a.p[0]} z={a.p[2]} y={0.12} r={0.8 * a.echelle} o={0.4} etire={1.3} />}
        </group>
      ))}
      <Eclair p={[RUE[0] - 1.9, 5.4, -1.5]} s={0.001} o={0} />
      <mesh visible={false}>
        <sphereGeometry args={[lect * 0.001 + 0.001]} />
      </mesh>
    </>
  );
};
void CHAMBRE;
void CH_W;
void PORTE_CH;
void COUL;
void Eclair;

// ------------------------------------------------------------------ Le monde
export const MondeStatuecraque: React.FC<{ e: EtatConte; frame: number; data: DonneesConte }> = ({ e, frame, data }) => {
  const zones = useMemo(() => construireStatuecraque(), []);
  const T = frame / 30;
  const lieu = lieuDe(e.cam.pos);
  const ev = data.ev;
  // éclairs plein écran à chaque craquement visible à l'image (doigt, poignet, cou) : bref et sec
  const nuit = e.fx?.flash ? 0 : 0;
  void nuit;
  const ecr = Math.max(
    eclat(T, ev.craqueDoigt, 0.3) * (lieu === "tente" ? 1 : 0),
    eclat(T, ev.craquePoignet, 0.3) * (lieu === "chambre" ? 1 : 0),
    eclat(T, ev.craqueCou, 0.28) * (lieu === "chambre" ? 0.8 : 0),
    eclat(T, ev.index, 0.3) * (lieu === "place" ? 0.9 : 0),
  );
  return (
    <>
      {lieu === "place" && <Place zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "chambre" && <Chambre zones={zones} T={T} frame={frame} e={e} data={data} />}
      {lieu === "tente" && <Tente T={T} frame={frame} e={e} data={data} />}
      {lieu === "rue" && <Rue zones={zones} T={T} frame={frame} e={e} data={data} />}
      <EclairEcran e={e} o={ecr * 0.85} k={Math.floor(T * 3) % 4} />
    </>
  );
};
void SOCLE;
void H_COUCHE;
void THEO_COUCHE;
void THEO_ASSIS;
void EST;
void E_STATUE_CH;
