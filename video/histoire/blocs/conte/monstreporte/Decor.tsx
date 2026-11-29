/**
 * « Le monstre à la porte » — décor dynamique.
 *  RUE   : maisons identiques dont les lumières de porche (orange sodium) s'éteignent une à une du fond de la rue jusqu'à la nôtre, numéros
 *          peints (même « 7 », couleurs différentes), brume basse sur la chaussée, lune pâle, ombre démesurée de la visiteuse sur les façades,
 *          voisins aux fenêtres puis volets qui claquent, masque du trou de serrure (plan subjectif).
 *  SALON : salon d'époque poussiéreux (papier peint fané, horloge arrêtée à minuit, lampe à pétrole contre le bleu glacial du dehors),
 *          armoire poussée devant la porte, porte qui s'ouvre sur la nuit ; puis le « salon d'avant » en surimpression (papier peint neuf,
 *          photos de famille, tapis, rideaux, feu) tandis que la famille d'Inès devient translucide.
 * Seul le lieu où se trouve la caméra est dessiné (lieux éloignés de plus de 400 unités).
 */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { versMonde } from "../../geo";
import { Avatar, Bloc, HANCHE, type Pose, type Teinte } from "../../avatar";
import { halo, type Emotion } from "../../textures";
import { Ciel, Faisceau, Lueur, Ombre, Tache, Zone, visibles, type DonneesConte, type EtatConte } from "../lib";
import { entre, lisse, mel } from "../../maths";
import type { Acteur } from "../../ville/foule";
import { ARMOIRE, COUL, COULS, FAC, FEN_FOND, FENETRES, FOYER, HORLOGE, I_DEBUT, I_FIN, LAMPE, MAI, NOTRE_I, PORTE_S, PONT_Y, SD, SERRURE, SH, SW, TABLE, VOLETS_MOBILES, ZM, S, construireRue, construireSalon, repereMaison } from "./monde";
import { E_FEMME, E_INES, E_PERE, H_ASSIS_FEMME, xArmoire } from "./histoire";
import { posePousse } from "../poses";
import { poseAbattu, poseAgite, poseAssiseDame, poseCaresse, poseEffroi, poseFrappe, poseJudas, poseMainBois, poseMarcheVoutee, poseRegarde, poseRegardeMains, poseTire, poseVoutee } from "./poses";
import { texCadran, texDehors, texNumero, texOmbre, texPapier, texPhotoFamille, texSerrure, texVoile, texVoisin } from "./toile";

export const cielMonstreporte = (e?: EtatConte) => e?.ciel ?? "#08161C";

export const lieuDe = (p: V3): "rue" | "salon" => (p[0] > 300 ? "salon" : "rue");
const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const mix3 = (a: Teinte, b: Teinte, k: number): Teinte => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const plus = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ------------------------------------------------------------------ Lumières de la rue : une vague d'extinction du fond jusqu'à nous
/** Instant où la maison (côté, index) s'éteint : la vague part du fond de la rue (z très négatif) et remonte vers la caméra. */
export function heureExtinction(cote: -1 | 1, i: number, ev: Record<string, number>): number {
  const mob = VOLETS_MOBILES.findIndex((v) => v.cote === cote && v.i === i);
  if (mob >= 0) return ev.cache + 1.0 + 0.45 * mob; // les voisins ferment leurs volets (« chacun se cache ») puis éteignent
  const k = Math.min(1, Math.max(0, (ZM(i) + 146) / 176));
  return ev.lum0 + (ev.lum1 - ev.lum0) * k + (cote === 1 ? 0.07 : 0);
}
/** Intensité (0..1) d'une lumière qui s'éteint à `toff` : deux sursauts, puis noir. */
export function allume(T: number, toff: number): number {
  if (T < toff - 0.42) return 1;
  if (T < toff - 0.3) return 0.3;
  if (T < toff - 0.2) return 0.95;
  if (T < toff - 0.1) return 0.2;
  if (T < toff) return 0.6;
  return 0;
}
const estNotre = (cote: -1 | 1, i: number) => cote === -1 && i === NOTRE_I;
const NUMEROS = ["#2E9AA8", "#D6C23A", "#B9467A", "#7B6FD0", "#E8E4D0", "#4CAF6B", "#D95D5D", "#9AA0A8", "#3C7DD9", "#8FD14F", "#C65AD6", "#6FD6C9"];
export const couleurNumero = (cote: -1 | 1, i: number) => (estNotre(cote, i) ? "#FF7A1A" : NUMEROS[(i * 5 + (cote === 1 ? 4 : 1) + 12) % NUMEROS.length]);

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
const Poussiere: React.FC<{ T: number; centre: V3; demi: V3; n?: number; opacite?: number; taille?: number }> = ({ T, centre, demi, n = 120, opacite = 0.5, taille = 0.085 }) => (
  <Nuage
    n={n}
    T={T}
    taille={taille}
    couleur="#FFF1D2"
    opacite={opacite}
    additif
    fn={(i, t, o) => {
      const h = 2 * demi[1];
      const y = (((alea(i * 3 + 1) * h - t * (0.07 + alea(i) * 0.09)) % h) + h) % h;
      o[0] = centre[0] + (alea(i * 7 + 2) - 0.5) * 2 * demi[0] + Math.sin(t * 0.25 + i) * 0.35;
      o[1] = centre[1] - demi[1] + y;
      o[2] = centre[2] + (alea(i * 11 + 3) - 0.5) * 2 * demi[2] + Math.cos(t * 0.2 + i * 1.3) * 0.35;
      return true;
    }}
  />
);

// ------------------------------------------------------------------ Personnages
const DEFAUT_POSE: Pose = poseVoutee(0);
type Retouche = { ry?: number; pose?: Pose; emotion?: Emotion };
/** Voile d'ombre sur le visage de la visiteuse (1 = visage noir sous le chapeau). */
export function voile(T: number, ev: Record<string, number>, lieu: "rue" | "salon"): number {
  if (lieu === "rue") return 1.0;
  return 1.0 * (1 - lisse(entre(T, ev.visage0, ev.visage1)));
}
/** Opacité d'un membre de la famille : 1 puis translucide au fil de la révélation. */
export function opaciteFamille(id: string, T: number, ev: Record<string, number>): number {
  if (id === "pere") return 1 - 0.58 * lisse(entre(T, ev.ghostP0, ev.ghostP0 + 0.9));
  if (id === "ines") return 1 - 0.58 * lisse(entre(T, ev.ghostI0, ev.ghostI0 + 0.9));
  return 1;
}
function retouche(id: string, a: Acteur, T: number, ev: Record<string, number>): Retouche {
  switch (id) {
    case "monstre": {
      const surPerron = a.p[1] > 0.55;
      const frappe = (t0: number) => Math.max(0, 1 - Math.abs(T - t0 - 0.08) / 0.14);
      const k = Math.max(frappe(ev.coup1), frappe(ev.coup2), frappe(ev.coup3), frappe(ev.coupB1), frappe(ev.coupB2));
      const murm = lisse(entre(T, ev.murmure - 0.1, ev.murmure + 0.5));
      if (surPerron && T >= ev.arrivee && T < ev.repart0) {
        if (T >= ev.main0 - 0.2 && T < ev.coupB1 - 0.35) return { pose: poseMainBois(T, 0.5 + 0.12 * lisse(entre(T, ev.main0 - 0.2, ev.main0 + 0.3))) };
        return { pose: poseFrappe(T, k, 0.46) };
      }
      if (!surPerron && T >= ev.revient0 && T < ev.murmure + 0.85) return { pose: poseVoutee(T, mel(0.5, 0.95, murm), mel(0.2, 0.34, murm)) };
      if (surPerron && T >= ev.murmure + 1.8) return { pose: poseVoutee(T, 0.95, 0.34) };
      const marche = a.pose.jambeG.x !== 0 || a.pose.jambeD.x !== 0;
      if (marche) return { pose: { ...a.pose, torse: 0.2, tete: [0, 0.5], brasG: { x: a.pose.brasG.x * 0.4, z: 0.1, pli: -0.2 }, brasD: { x: a.pose.brasD.x * 0.4, z: 0.1, pli: -0.2 } } };
      return { pose: poseVoutee(T, 0.5, 0.2) };
    }
    case "femme": {
      const modWalk = (k: number): Pose => ({ ...a.pose, torse: mel(0.18, 0.4, k), tete: [0, mel(0.5, 0.6, k)] as [number, number], brasG: { x: a.pose.brasG.x * 0.4, z: 0.1, pli: -0.2 }, brasD: { x: a.pose.brasD.x * 0.4, z: 0.1, pli: -0.2 } });
      if (T < ev.entre0) return { pose: poseVoutee(T, 0.55, 0.2) };
      if (T >= ev.assoit0 + 0.7) {
        // assise : mains sur la table, puis le bras gauche écarté vers le mur d'à côté (le papier peint) à travers l'épaule du père
        const k = lisse(entre(T, ev.traverse0, ev.traverse1)) * (1 - lisse(entre(T, ev.monstre + 0.2, ev.monstre + 1.0)));
        const tete = mel(0.5, 0.0, lisse(entre(T, ev.assoit0 + 0.6, ev.parle0 - 0.1)));
        return { pose: poseCaresse(T, H_ASSIS_FEMME, k, tete) };
      }
      if (T >= ev.regarde0 + 0.6 && T < ev.assoit0 - 0.14) return { pose: poseRegarde(T, ev.regarde0 + 0.6, ev.assoit0 - 0.14) };
      const passe = lisse(entre(T, ev.entre0 + 0.15, ev.entre0 + 0.5)) * (1 - lisse(entre(T, ev.entre0 + 0.9, ev.entre0 + 1.4)));
      return { pose: modWalk(passe) };
    }
    case "ines": {
      const jud = lisse(entre(T, ev.judas0, ev.judas0 + 0.5)) * (1 - lisse(entre(T, ev.desarm0 - 0.4, ev.desarm0 - 0.1)));
      if (jud > 0.01 && T < ev.desarm0) {
        // deux fois elle se détourne du trou et regarde la pièce, les yeux grands ouverts (face visible de l'ouest)
        const tourne = [[ev.ecoute1a, ev.ecoute1b], [ev.ecoute2a, ev.ecoute2b]].reduce((m, [a0, a1]) => Math.max(m, lisse(entre(T, a0, a0 + 0.2)) * (1 - lisse(entre(T, a1 - 0.15, a1)))), 0);
        const pose = poseJudas(T, jud * (1 - 0.45 * tourne));
        pose.tete = [-1.35 * tourne, mel(pose.tete?.[1] ?? 0, 0.02, tourne)];
        return { pose, emotion: tourne > 0.5 ? (T > ev.murmure - 2 ? "surpris" : "effraye") : "inquiet" };
      }
      if (T >= ev.tw0 - 0.1 && T < ev.ghostI0 + 0.6) return { pose: poseAgite(T, lisse(entre(T, ev.tw0 - 0.1, ev.tw0 + 0.2))) };
      if (T >= ev.ghostI0 + 0.6 && T < ev.derriere0 + 1.4) return { pose: poseRegardeMains(T) };
      if (T >= ev.desarm0 && T < ev.desarm1) return { pose: posePousse(), emotion: "resolu" };
      if (T >= ev.desarm1 + 0.05 && T < ev.porte0 + 0.1) return {};
      if (T >= ev.porte0 + 0.1 && T < ev.porte1 + 0.1) return { pose: poseTire(T), emotion: "effraye" };
      if (T >= ev.porte1 + 0.1 && T < ev.assoit0 + 0.3) return { pose: poseEffroi(T) };
      if (T >= ev.assoit0 + 0.3 && T < ev.tw0 - 0.1) return {};
      if (T >= ev.derriere0 + 1.4) return { pose: poseAbattu(T) };
      return {};
    }
    case "pere": {
      if (T >= ev.arm0 && T < ev.arm1 + 0.3) return { pose: { y: -0.05, torse: 0.4, tete: [0, 0.1], jambeG: { x: -0.5, z: 0, pli: 0.3 }, jambeD: { x: 0.5, z: 0, pli: 0.1 }, brasG: { x: -1.5, z: 0.1, pli: -0.1 }, brasD: { x: -1.5, z: -0.1, pli: -0.1 } } };
      if (T >= ev.arm1 + 0.3 && T < ev.tw0) return { pose: poseEffroi(T) };
      if (T >= ev.tw0 && T < ev.ghostP0 + 0.2) return { pose: poseEffroi(T) };
      if (T >= ev.derriere0 + 1.4) return { pose: poseAbattu(T) };
      return { pose: poseAbattu(T) };
    }
    default:
      return {};
  }
}

/** Main de la visiteuse : doigts longs et maigres, sans griffes, qui tremblent ; la manche de manteau cache le poignet. */
const Mains: React.FC<{ T: number; t: Teinte; cote: 1 | -1 }> = ({ T, t, cote }) => (
  <>
    <Bloc p={[0, 0.17, 0]} s={[0.47, 0.1, 0.47]} c="#4A3426" t={t} />
    {[-0.15, -0.05, 0.05, 0.15].map((x, i) => (
      <Bloc key={i} p={[x, -0.17, 0.03]} s={[0.07, 0.34, 0.09]} c="#CDB8A2" t={t} r={[Math.sin(T * 38 + i * 1.7 + cote) * 0.05, 0, 0]} />
    ))}
    <Bloc p={[cote * 0.24, -0.1, 0.1]} s={[0.07, 0.22, 0.09]} c="#CDB8A2" t={t} r={[0, 0, -cote * 0.5]} />
  </>
);

type Lite = { id: string; a: Acteur };
/** Un personnage : avatar du moteur + accessoires propres à chacun (barbe et cardigan du père, chapeau et manteau de la visiteuse). */
const Perso: React.FC<{ l: Lite; frame: number; t: Teinte; T: number; lieu: "rue" | "salon"; ev: Record<string, number> }> = ({ l, frame, t, T, lieu, ev }) => {
  const { a, id } = l;
  const [lacet, tang] = a.pose.tete ?? [0, 0];
  const op = opaciteFamille(id, T, ev);
  const femme = id === "femme" || id === "monstre";
  const vo = femme ? voile(T, ev, lieu) : 0;
  const assise = (a.pose.y ?? 0) < -0.25;
  return (
    <Avatar p={a.p} ry={a.ry} pose={a.pose} tenue={a.tenue} emotion={a.emotion} frame={frame} graine={a.graine} teinte={t} echelle={a.echelle} sansClin={a.sansClin} clinRapide={a.clinRapide} rx={a.rx} opacite={op} mainG={femme ? <Mains T={T} t={t} cote={1} /> : undefined} mainD={femme ? <Mains T={T} t={t} cote={-1} /> : undefined}>
      <group position={[0, HANCHE + (a.pose.y ?? 0), 0]} rotation={[a.pose.torse ?? 0, 0, 0]}>
        {id === "pere" && (
          <>
            <Bloc p={[0, 0.5, 0.245]} s={[0.26, 0.98, 0.03]} c="#9AA0A8" t={t} />
            <Bloc p={[0, 0.96, 0.25]} s={[0.4, 0.1, 0.05]} c="#9AA0A8" t={t} />
            {[0.75, 0.5, 0.25].map((y) => (
              <Bloc key={y} p={[0.2, y, 0.265]} s={[0.05, 0.05, 0.03]} c="#2A1E14" t={t} />
            ))}
          </>
        )}
        {id === "ines" && <Bloc p={[0, 0.52, 0.245]} s={[0.5, 0.2, 0.03]} c="#C95E12" t={t} />}
        <group position={[0, 1.0, 0]} rotation={[tang, lacet, 0, "YXZ"]}>
          {id === "pere" && (
            <>
              <Bloc p={[0, 0.09, 0.41]} s={[0.82, 0.18, 0.06]} c="#2B2118" t={t} />
              <Bloc p={[0, 0.24, 0.41]} s={[0.4, 0.05, 0.05]} c="#2B2118" t={t} />
              <Bloc p={[-0.405, 0.18, 0.1]} s={[0.04, 0.34, 0.5]} c="#2B2118" t={t} />
              <Bloc p={[0.405, 0.18, 0.1]} s={[0.04, 0.34, 0.5]} c="#2B2118" t={t} />
            </>
          )}
          {femme && (
            <>
              <group position={[0, 0.9, 0.12]} rotation={[-tang * 0.75, 0, 0]}>
                <Bloc s={[1.75, 0.07, 1.75]} c="#15130F" t={t} />
                <Bloc p={[0, -0.08, 0.45]} s={[1.3, 0.05, 0.4]} c="#0C0B09" t={t} />
              </group>
              {vo > 0.01 && (
                <mesh position={[0, 0.4, 0.44]} renderOrder={4}>
                  <planeGeometry args={[0.86, 0.9]} />
                  <meshBasicMaterial map={texVoile()} transparent opacity={vo} depthWrite={false} />
                </mesh>
              )}
            </>
          )}
        </group>
        {femme && <Bloc p={[0, 1.02, 0.05]} s={[1.0, 0.12, 0.6]} c="#3A281C" t={t} />}
      </group>
      {femme && !assise && <Bloc p={[0, 0.2, 0]} s={[1.06, 0.42, 0.6]} c="#4A3426" t={t} />}
    </Avatar>
  );
};
void DEFAUT_POSE;
void poseMarcheVoutee;
void poseAssiseDame;
void E_FEMME;
void E_INES;
void E_PERE;

/** Petits nuages de souffle froid devant la bouche de la visiteuse (très visible dans la nuit glacée). */
const Souffle: React.FC<{ a: Acteur; T: number }> = ({ a, T }) => {
  const e = a.echelle;
  const sy = Math.sin(a.ry);
  const cy = Math.cos(a.ry);
  const tang = a.pose.tete?.[1] ?? 0;
  const bouche: V3 = [a.p[0] + sy * 0.62 * e, a.p[1] + (1.95 + 1.0 - 0.12 + (a.pose.y ?? 0) - tang * 0.35) * e - 0.25 * e, a.p[2] + cy * 0.62 * e];
  return (
    <>
      {[0, 1, 2, 3].map((i) => {
        const u = (((T * 0.62 + i / 4) % 1) + 1) % 1;
        return <Lueur key={i} p={[bouche[0] + sy * u * 1.1, bouche[1] - 0.15 + u * 0.7, bouche[2] + cy * u * 1.1]} s={0.5 + u * 1.8} c="#D5EEEA" o={0.5 * (1 - u) * Math.min(1, u * 5)} />;
      })}
    </>
  );
};

// ------------------------------------------------------------------ RUE
const FOG_PTS = (T: number) => {
  void T;
  return null;
};
void FOG_PTS;

const MaisonDyn: React.FC<{ cote: -1 | 1; i: number; T: number; ev: Record<string, number>; d: number }> = ({ cote, i, T, ev, d }) => {
  const r = repereMaison(cote, i);
  const toff = heureExtinction(cote, i, ev);
  const on = allume(T, toff);
  const notre = estNotre(cote, i);
  const lanterne = notre ? 0.92 + Math.sin(T * 9.1) * 0.03 + (Math.sin(T * 2.3) > 0.95 ? -0.15 : 0) : on;
  const warm = useMemo(() => new THREE.Color("#FFB866"), []);
  const dark = useMemo(() => new THREE.Color("#16222B"), []);
  const num = couleurNumero(cote, i);
  const mobile = VOLETS_MOBILES.filter((v) => v.cote === cote && v.i === i);
  const lampe = versMonde([cote * 8.2, 0, ZM(i) + 4.2], r.ry, [0, 5.2, 1.12]);
  const near = d < 80;
  const ferme = (f: number) => (mobile.some((v) => v.f === f) ? lisse(entre(T, toff - 0.75, toff - 0.4)) : 0);
  const aVoisin = (f: number) => mobile.some((v) => v.f === f) || (notre && f === 2) || (!notre && (i * 5 + f + (cote === 1 ? 3 : 0)) % 7 === 0 && f >= 2);
  const pulse = notre ? lisse(entre(T, ev.nous, ev.nous + 0.35)) * (1 - lisse(entre(T, ev.nous + 1.6, ev.nous + 2.4))) * (0.85 + 0.15 * Math.sin(T * 9)) : 0;
  const lueurLampe = on * (1 - 0.0);
  return (
    <>
      <group position={r.o} rotation={[0, r.ry, 0]}>
        {FENETRES.map((f, k) => {
          const lit = on * (k >= 2 ? 0.9 : 1);
          const ferm = ferme(k);
          return (
            <group key={k}>
              <mesh position={[f.x, f.y, 0.115]}>
                <planeGeometry args={[f.w, f.h]} />
                <meshBasicMaterial color={dark.clone().lerp(warm, lit)} />
              </mesh>
              {lit > 0.05 && aVoisin(k) && ferm < 0.9 && (
                <mesh position={[f.x + (k % 2 ? 0.2 : -0.2), f.y - 0.3, 0.125]} scale={[1 - ferm, 1, 1]}>
                  <planeGeometry args={[f.w * 0.58, f.h * 0.78]} />
                  <meshBasicMaterial map={texVoisin()} transparent depthWrite={false} color="#10141A" />
                </mesh>
              )}
              {near && lit > 0.05 && <Lueur p={[f.x, f.y, 0.7]} s={f.w * 2.2} c="#FFB866" o={0.13 * lit} />}
              {mobile.some((v) => v.f === k) &&
                [-1, 1].map((s) => {
                  const pivot = f.x + s * (f.w / 2 + 0.2);
                  const ang = s * (1 - ferm) * Math.PI;
                  return (
                    <group key={s} position={[pivot, f.y, 0.14]} rotation={[0, -ang, 0]}>
                      <Bloc p={[-s * 0.6, 0, 0.02]} s={[1.2, f.h + 0.1, 0.1]} c={COUL.volet} t={[0.5, 0.66, 0.7]} />
                      {[0, 1, 2, 3, 4].map((j) => (
                        <Bloc key={j} p={[-s * 0.6, -f.h / 2 + 0.22 + j * ((f.h - 0.3) / 4), 0.085]} s={[1.0, 0.06, 0.04]} c={COUL.volet} t={[0.4, 0.5, 0.54]} />
                      ))}
                    </group>
                  );
                })}
            </group>
          );
        })}
        {pulse > 0.02 && <Lueur p={[0, 5.95, 0.6]} s={6.5} c="#FF8A2A" o={0.75 * pulse} />}
        <mesh position={[0, 5.95, 0.115]}>
          <planeGeometry args={[1.7, 1.7]} />
          <meshBasicMaterial map={texNumero(num)} />
        </mesh>
        {/* lanterne du porche : verre, halo, flaque orange sur le perron et la pelouse */}
        <mesh position={[2.04, 3.6, 0.25]}>
          <boxGeometry args={[0.2, 0.44, 0.2]} />
          <meshBasicMaterial color={dark.clone().lerp(new THREE.Color("#FFB45C"), lanterne)} />
        </mesh>
        {lanterne > 0.05 && (
          <>
            <Lueur p={[2.0, 3.6, 0.5]} s={notre ? 2.6 : 3.2} c="#FFA848" o={0.6 * lanterne} />
            <Tache p={[0.2, PONT_Y + 0.04, 1.3]} s={[6.5, 6.5]} c="#FFA040" o={0.5 * lanterne} />
            {near && <Tache p={[0, 0.07, 5.4]} s={[12, 9]} c="#FF9A38" o={0.3 * lanterne} />}
          </>
        )}
      </group>
      {/* lampadaire de trottoir */}
      {lueurLampe > 0.05 && (
        <>
          <Lueur p={lampe} s={6.5} c="#FFB468" o={0.95 * lueurLampe} />
          {near && <Tache p={[lampe[0] - cote * 0.2, 0.12, lampe[2]]} s={[17, 17]} c="#FFA848" o={0.4 * lueurLampe} />}
          {near && <Faisceau p={[lampe[0], lampe[1] - 0.25, lampe[2]]} dir={[0, -1, 0]} long={5.0} rayon={2.6} c="#FFB36B" o={0.05 * lueurLampe} />}
        </>
      )}
    </>
  );
};

/** Brume basse : nappes de halo posées au ras de la chaussée, qui dérivent lentement (accélérées pendant « attend dix minutes »). */
const Brume: React.FC<{ T: number; ev: Record<string, number>; cam: V3 }> = ({ T, ev, cam }) => {
  const acc = lisse(entre(T, ev.attend0, ev.attend0 + 0.15)) * (1 - lisse(entre(T, ev.attend1 - 0.1, ev.attend1)));
  const tt = T + acc * 0 + (T > ev.attend0 ? Math.min(T, ev.attend1) - ev.attend0 : 0) * 7;
  const out: React.ReactNode[] = [];
  const z0 = Math.round(cam[2] / 10) * 10;
  for (let k = 0; k < 22; k++) {
    const z = z0 + 20 - k * 8;
    const x = Math.sin(k * 1.7 + tt * 0.16) * 5 + (k % 2 ? 2 : -2);
    const y = 0.5 + (k % 3) * 0.5;
    out.push(<Tache key={k} p={[x, y, z]} s={[34, 24]} c="#8FB8B2" o={0.1 + 0.03 * (k % 3)} />);
  }
  return <>{out}</>;
};

/** Ombre démesurée de la visiteuse sur les façades, tant que des lumières brillent. */
const OmbreFacade: React.FC<{ a: Acteur; T: number; ev: Record<string, number> }> = ({ a, T, ev }) => {
  const toff = ev.lum0 + 0.6;
  const k = 1 - lisse(entre(T, toff, ev.lum1));
  if (k < 0.02 || a.p[1] > 0.5) return null;
  const h = 10.5 * a.echelle;
  return (
    <>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (FAC - 0.18), h / 2, a.p[2] + (s < 0 ? 1.2 : -1.2)]} rotation={[0, s < 0 ? Math.PI / 2 : -Math.PI / 2, 0]} renderOrder={1}>
          <planeGeometry args={[h * 0.5, h]} />
          <meshBasicMaterial map={texOmbre()} transparent opacity={0.55 * k * Math.max(0.3, 1 - Math.abs(a.p[0]) / 12)} depthWrite={false} fog={false} />
        </mesh>
      ))}
    </>
  );
};

const Serrure: React.FC<{ cam: EtatConte["cam"] }> = ({ cam }) => {
  const q = useMemo(() => {
    const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...cam.pos), new THREE.Vector3(...cam.look), new THREE.Vector3(0, 1, 0));
    return new THREE.Quaternion().setFromRotationMatrix(m);
  }, [cam.pos[0], cam.pos[1], cam.pos[2], cam.look[0], cam.look[1], cam.look[2]]);
  const dist = 0.4;
  const hh = 2 * dist * Math.tan((cam.fov * Math.PI) / 360) * 1.04;
  return (
    <group position={cam.pos} quaternion={q}>
      <mesh position={[0, 0, -dist]} renderOrder={999}>
        <planeGeometry args={[(hh * 9) / 16, hh]} />
        <meshBasicMaterial map={texSerrure()} transparent depthTest={false} depthWrite={false} fog={false} toneMapped={false} />
      </mesh>
    </group>
  );
};

const teinteRue = (p: V3, T: number, ev: Record<string, number>): Teinte => {
  // froid de la lune ; un reflet orange près de notre lanterne de porche
  const dn = Math.hypot(p[0] - -11.2, p[2] - ZM(NOTRE_I));
  const chaud = Math.max(0, 1 - dn / 9.5);
  const vague = allume(T, ev.lum0 + 0.8 + (ZM(Math.round((2 - p[2]) / 16)) < -50 ? 0 : 0));
  const base: Teinte = [0.5 + 0.18 * vague, 0.66 + 0.04 * vague, 0.72];
  return [base[0] + 0.85 * chaud, base[1] + 0.4 * chaud, base[2] - 0.05 * chaud];
};

const Rue: React.FC<{ zones: ReturnType<typeof construireRue>; e: EtatConte; frame: number; data: DonneesConte }> = ({ zones, e, frame, data }) => {
  const T = frame / 30;
  const ev = data.ev;
  const cam = e.cam.pos;
  const liste = visibles(data, T, cam, 160).filter((v) => lieuDe(v.a.p) === "rue");
  const lk = lisse(entre(T, ev.attend0, ev.attend1));
  const lx = -60 + 170 * lk;
  const maisons: React.ReactNode[] = [];
  for (const cote of [-1, 1] as const) {
    for (let i = I_DEBUT; i <= I_FIN; i++) {
      const d = Math.hypot(cote * FAC - cam[0], ZM(i) - cam[2]);
      if (d > 165) continue;
      maisons.push(<MaisonDyn key={`${cote}${i}`} cote={cote} i={i} T={T} ev={ev} d={d} />);
    }
  }
  return (
    <>
      <Ciel etoiles />
      <group position={cam}>
        <Ciel etoiles={false} lune={[lx, 140 - 30 * lk, -330]} rayonLune={24} couleurLune="#DDF3EE" />
        <Lueur p={[lx, 140 - 30 * lk, -330]} s={170} c="#9FD0CC" o={0.26} />
      </group>
      <Zone g={zones.rue} t={[0.44, 0.6, 0.68]} />
      {maisons}
      <Brume T={T} ev={ev} cam={cam} />
      {liste.map(({ id, a, d }) => {
        const r = retouche(id, a, T, ev);
        const aa: Acteur = { ...a, ry: r.ry ?? a.ry, pose: r.pose ?? a.pose, emotion: r.emotion ?? a.emotion };
        return (
          <group key={id}>
            <Perso l={{ id, a: aa }} frame={frame} T={T} t={teinteRue(a.p, T, ev)} lieu="rue" ev={ev} />
            {d < 60 && <Ombre x={a.p[0]} z={a.p[2]} y={a.p[1] + 0.08} r={0.95 * a.echelle} o={0.55} etire={1.2} angle={0} />}
            <OmbreFacade a={aa} T={T} ev={ev} />
            <Souffle a={aa} T={T} />
          </group>
        );
      })}
      {e.ambiance === "serrure" && <Serrure cam={e.cam} />}
    </>
  );
};

// ------------------------------------------------------------------ SALON
type Tints = { zone: Teinte; mur: Teinte; acteur: Teinte; avant: number };
function tintes(T: number, ev: Record<string, number>): Tints {
  const avant = lisse(entre(T, ev.avant0, ev.avant1));
  const zone = mix3([0.98, 0.96, 1.0], [1.2, 1.02, 0.84], avant);
  return { zone, mur: mix3([0.9, 0.9, 0.92], [1.2, 1.04, 0.86], avant), acteur: mix3([0.9, 0.9, 1.0], [1.12, 1.0, 0.88], avant), avant };
}
function teinteActeurSalon(p: V3, tn: Tints, ghost: number): Teinte {
  const lx = p[0] - SALON_X();
  const dl = Math.hypot(lx - LAMPE[0], p[2] - LAMPE[2]);
  const chaud = Math.max(0, 1 - dl / 7) * (1 - tn.avant);
  const base: Teinte = [tn.acteur[0] + 0.28 * chaud, tn.acteur[1] + 0.1 * chaud, tn.acteur[2] - 0.12 * chaud];
  return mix3(base, [0.75, 1.05, 1.4], ghost * 0.85);
}
const SALON_X = () => 600;

const Papier: React.FC<{ x0: number; x1: number; y0: number; y1: number; c: V3; rot: number; neuf: boolean; o: number; tint: Teinte }> = ({ x0, x1, y0, y1, c, rot, neuf, o, tint }) => {
  if (o < 0.005) return null;
  const w = Math.abs(x1 - x0);
  const h = Math.abs(y1 - y0);
  const tex = texPapier(neuf, Math.max(0.2, w / 3.2), Math.max(0.2, h / 3.2));
  return (
    <mesh position={[c[0], (y0 + y1) / 2, c[2]]} rotation={[0, rot, 0]} renderOrder={neuf ? 2 : 1}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} color={new THREE.Color().setRGB(Math.min(1.25, tint[0]), Math.min(1.25, tint[1]), Math.min(1.25, tint[2]))} transparent opacity={o} depthWrite={false} polygonOffset polygonOffsetFactor={neuf ? -3 : -2} polygonOffsetUnits={-2} toneMapped={false} />
    </mesh>
  );
};

/** Le pendule de l'horloge et ses aiguilles : arrêtée à minuit dans le salon d'aujourd'hui, elle reprend dans le salon d'avant. */
function horloge(T: number, ev: Record<string, number>) {
  const reprise = Math.max(0, T - ev.avant0 - 0.4);
  const avant = lisse(entre(T, ev.avant0, ev.avant1));
  const minute = T < ev.minuit ? -(ev.minuit - T) * 0.28 + 0 : avant > 0 ? -reprise * 2.0 : 0;
  const heure = T < ev.minuit ? -0.02 - (ev.minuit - T) * 0.02 : avant > 0 ? -reprise * 0.15 : 0;
  const bat = T < ev.minuit || avant > 0 ? Math.sin(Math.max(0, avant > 0 ? reprise : T) * Math.PI) * 0.26 : 0;
  return { minute, heure, bat };
}

const Salon: React.FC<{ zones: ReturnType<typeof construireSalon>; e: EtatConte; frame: number; data: DonneesConte }> = ({ zones, e, frame, data }) => {
  const T = frame / 30;
  const ev = data.ev;
  const cam = e.cam.pos;
  const tn = tintes(T, ev);
  const av = tn.avant;
  const ouverte = lisse(entre(T, ev.porte0, ev.porte1));
  const xA = xArmoire(T, ev);
  const liste = visibles(data, T, cam, 80).filter((v) => lieuDe(v.a.p) === "salon" && (v.id !== "femme" || T >= ev.porte0 + 0.05));
  if (frame === 1479) console.log("DBG-SALON", JSON.stringify(liste.map((v) => [v.id, v.a.p.map((x) => +x.toFixed(1)), v.d.toFixed(1)])));
  const h = horloge(T, ev);
  const flamme = 0.92 + Math.sin(T * 13.1) * 0.05 + Math.sin(T * 5.3 + 1) * 0.04;
  const feu = av * (0.85 + Math.sin(T * 11.3) * 0.12);
  const coups = [ev.coup1, ev.coup2, ev.coup3, ev.coupB1, ev.coupB2];
  const glaceBleu = new THREE.Color().lerpColors(new THREE.Color("#3E6B7C"), new THREE.Color("#F0D79A"), av);
  const vitre = glaceBleu;
  const Z = (x: number, y: number, z: number): V3 => S(x, y, z);
  const f = FEN_FOND;
  const p = PORTE_S;
  const OFF = 0.035;
  return (
    <>
      <Zone g={zones.salon} t={tn.zone} />
      {/* éléments d'aujourd'hui (drap, toiles d'araignée, poussière) qui s'effacent */}
      <mesh geometry={zones.poussiere} position={[SALON_X(), 0, 0]} renderOrder={2}>
        <meshBasicMaterial vertexColors color={new THREE.Color().setRGB(tn.zone[0], tn.zone[1], tn.zone[2])} transparent opacity={1 - av} depthWrite={av < 0.5} />
      </mesh>
      {/* éléments d'avant (tapis, canapé, rideaux, vase) qui apparaissent */}
      {av > 0.003 && (
        <mesh geometry={zones.avant} position={[SALON_X(), 0, 0]} renderOrder={2}>
          <meshBasicMaterial vertexColors color={new THREE.Color().setRGB(tn.zone[0], tn.zone[1], tn.zone[2])} transparent opacity={av} depthWrite={av > 0.95} />
        </mesh>
      )}

      {/* papier peint : fané aujourd'hui, neuf dans le salon d'avant */}
      <Papier x0={-SD} x1={SD} y0={0.5} y1={SH} c={Z(-SW + OFF, 0, 0)} rot={Math.PI / 2} neuf={false} o={1 - av} tint={tn.mur} />
      <Papier x0={-SD} x1={SD} y0={0.5} y1={SH} c={Z(-SW + OFF + 0.02, 0, 0)} rot={Math.PI / 2} neuf o={av} tint={tn.mur} />
      <Papier x0={-SD} x1={SD} y0={0.5} y1={SH} c={Z(SW - OFF, 0, 0)} rot={-Math.PI / 2} neuf={false} o={1 - av} tint={tn.mur} />
      <Papier x0={-SD} x1={SD} y0={0.5} y1={SH} c={Z(SW - OFF - 0.02, 0, 0)} rot={-Math.PI / 2} neuf o={av} tint={tn.mur} />
      {/* mur nord (autour de la fenêtre) */}
      {[
        [-SW, f.x0, 0.5, SH],
        [f.x1, SW, 0.5, SH],
        [f.x0, f.x1, f.y1, SH],
        [f.x0, f.x1, 0.5, f.y0],
      ].map(([a, b, c0, c1], k) => (
        <React.Fragment key={k}>
          <Papier x0={a} x1={b} y0={c0} y1={c1} c={Z((a + b) / 2, 0, -SD + OFF)} rot={0} neuf={false} o={1 - av} tint={tn.mur} />
          <Papier x0={a} x1={b} y0={c0} y1={c1} c={Z((a + b) / 2, 0, -SD + OFF + 0.02)} rot={0} neuf o={av} tint={tn.mur} />
        </React.Fragment>
      ))}
      {/* mur sud (autour de la porte) */}
      {[
        [-SW, p.x0 - 0.2, 0.5, SH],
        [p.x1 + 0.2, SW, 0.5, SH],
        [p.x0 - 0.2, p.x1 + 0.2, p.h + 0.3, SH],
      ].map(([a, b, c0, c1], k) => (
        <React.Fragment key={k}>
          <Papier x0={a} x1={b} y0={c0} y1={c1} c={Z((a + b) / 2, 0, SD - OFF)} rot={Math.PI} neuf={false} o={1 - av} tint={tn.mur} />
          <Papier x0={a} x1={b} y0={c0} y1={c1} c={Z((a + b) / 2, 0, SD - OFF - 0.02)} rot={Math.PI} neuf o={av} tint={tn.mur} />
        </React.Fragment>
      ))}

      {/* fenêtre du fond : nuit bleue, soleil couchant dans le salon d'avant */}
      <mesh position={Z((f.x0 + f.x1) / 2, (f.y0 + f.y1) / 2, -SD - 0.1)} renderOrder={1}>
        <planeGeometry args={[f.x1 - f.x0, f.y1 - f.y0]} />
        <meshBasicMaterial color={vitre} fog={false} />
      </mesh>
      <Faisceau p={Z((f.x0 + f.x1) / 2, (f.y0 + f.y1) / 2 + 0.3, -SD + 0.2)} dir={[0.22, -0.34, 1]} long={13} rayon={3.0} c={av > 0.5 ? "#FFD79A" : "#8CC0D8"} o={mel(0.025, 0.028, av)} />
      <Lueur p={Z((f.x0 + f.x1) / 2, (f.y0 + f.y1) / 2, -SD + 0.5)} s={7} c={av > 0.5 ? "#FFE0A8" : "#9FD0E6"} o={mel(0.42, 0.22, av)} />
      <Tache p={Z(-2.2, 0.06, -3.4)} s={[6.5, 7]} c={av > 0.5 ? "#FFD79A" : "#7FB4CC"} o={mel(0.22, 0.18, av)} />

      {/* lampe à pétrole : la seule chaleur du salon (aujourd'hui), flamme qui vacille */}
      <Lueur p={Z(LAMPE[0], LAMPE[1] + 0.72, LAMPE[2])} s={4.6 * flamme} c="#FFB040" o={mel(0.95, 0.45, av) * flamme} />
      <Tache p={Z(LAMPE[0], TABLE.h + 0.02, LAMPE[2])} s={[7.5, 6]} c="#FFAA44" o={0.55 * flamme} />
      <Tache p={Z(LAMPE[0], 0.07, LAMPE[2])} s={[14, 11]} c="#FF9A38" o={0.4 * flamme} />
      <Faisceau p={Z(LAMPE[0], LAMPE[1] + 0.9, LAMPE[2])} dir={[0, -1, 0]} long={4.2} rayon={2.4} c="#FFB050" o={0.035 * flamme} />
      <mesh position={Z(LAMPE[0], LAMPE[1] + 0.72, LAMPE[2])}>
        <boxGeometry args={[0.22, 0.34, 0.22]} />
        <meshBasicMaterial color="#FFD890" fog={false} />
      </mesh>

      {/* le feu de la cheminée n'existe que dans le salon d'avant */}
      {feu > 0.02 && (
        <>
          <Lueur p={Z(SW - 0.9, 1.0, 0)} s={6.5} c="#FF8A30" o={0.8 * feu} />
          <Tache p={Z(SW - 2.8, 0.08, 0)} s={[8, 8]} c="#FF9A44" o={0.45 * feu} />
          <mesh position={Z(SW - 0.75, 0.55, 0)}>
            <boxGeometry args={[0.5, 0.5, 1.4]} />
            <meshBasicMaterial color="#FF8A22" transparent opacity={feu} fog={false} />
          </mesh>
        </>
      )}
      {av > 0.02 && <Tache p={Z(-2.0, 0.09, 1.0)} s={[16, 12]} c="#FFD79A" o={0.3 * av} />}

      {/* horloge arrêtée à minuit : cadran, aiguilles, pendule */}
      <group position={Z(HORLOGE[0], HORLOGE[1], HORLOGE[2] + 0.43)}>
        <mesh>
          <planeGeometry args={[1.5, 1.5]} />
          <meshBasicMaterial map={texCadran()} color={new THREE.Color().setRGB(Math.min(1.2, tn.mur[0]), Math.min(1.2, tn.mur[1]), Math.min(1.2, tn.mur[2]))} toneMapped={false} />
        </mesh>
        <group position={[0, 0, 0.02]} rotation={[0, 0, h.heure * Math.PI * 2 * 0.6]}>
          <Bloc p={[0, 0.2, 0]} s={[0.1, 0.46, 0.03]} c="#14100C" brut />
        </group>
        <group position={[0, 0, 0.04]} rotation={[0, 0, h.minute * Math.PI * 2 * 0.28]}>
          <Bloc p={[0, 0.3, 0]} s={[0.07, 0.68, 0.03]} c="#14100C" brut />
        </group>
      </group>
      <group position={Z(HORLOGE[0], 3.1, HORLOGE[2] + 0.3)} rotation={[0, 0, h.bat]}>
        <Bloc p={[0, -0.7, 0]} s={[0.06, 1.4, 0.04]} c="#C8A24A" brut />
        <Bloc p={[0, -1.5, 0]} s={[0.46, 0.46, 0.06]} c="#E0B94C" brut />
      </group>

      {/* photos de famille (salon d'avant) */}
      {av > 0.01 && (
        <>
          {[
            [-SW + 0.06, 3.9, 0.6, 0],
            [-SW + 0.06, 3.7, 2.4, 1],
            [-SW + 0.06, 4.1, -1.4, 2],
          ].map(([x, y, z, v], k) => (
            <mesh key={k} position={Z(x, y, z)} rotation={[0, Math.PI / 2, 0]} renderOrder={3}>
              <planeGeometry args={[1.5, 1.9]} />
              <meshBasicMaterial map={texPhotoFamille(v)} transparent opacity={av} toneMapped={false} depthWrite={false} />
            </mesh>
          ))}
          <mesh position={Z(-4.4, 4.5, -SD + 0.1)} renderOrder={3}>
            <planeGeometry args={[1.5, 1.9]} />
            <meshBasicMaterial map={texPhotoFamille(2)} transparent opacity={av} toneMapped={false} depthWrite={false} />
          </mesh>
          <mesh position={Z(SW - 0.1, 4.0, -3.0)} rotation={[0, -Math.PI / 2, 0]} renderOrder={3}>
            <planeGeometry args={[1.5, 1.9]} />
            <meshBasicMaterial map={texPhotoFamille(0)} transparent opacity={av} toneMapped={false} depthWrite={false} />
          </mesh>
        </>
      )}

      {/* la porte, son trou de serrure, l'armoire qui la barre */}
      <group position={Z(p.x1, 0, SD)} rotation={[0, -1.75 * ouverte, 0]}>
        <Zone g={zones.porte} t={tn.zone} />
      </group>
      <group position={Z(xA, 0, ARMOIRE.z)}>
        <Zone g={zones.armoire} t={tn.zone} />
      </group>
      {ouverte < 0.02 && <Faisceau p={Z(SERRURE[0], SERRURE[1], SERRURE[2] - 0.2)} dir={[0.04, -0.05, -1]} long={6.5} rayon={0.55} c="#8FD3E6" o={0.14} />}
      {ouverte < 0.02 && <Lueur p={Z(SERRURE[0], SERRURE[1], SERRURE[2] - 0.22)} s={0.7} c="#BFE8F0" o={0.8} />}

      {/* dehors, par la porte ouverte : la vraie rue (même géométrie que le dehors, sans nos voisins de l'ouest), posée de façon que notre porte coïncide avec celle du salon */}
      <group position={[581, -0.6, 18]} rotation={[0, -Math.PI / 2, 0]}>
        <Zone g={zones.vue} t={[0.44, 0.6, 0.68]} />
        <MaisonDyn cote={-1} i={NOTRE_I} T={T} ev={ev} d={20} />
        {Array.from({ length: I_FIN - I_DEBUT + 1 }, (_, k) => (
          <MaisonDyn key={k} cote={1} i={I_DEBUT + k} T={T} ev={ev} d={50} />
        ))}
      </group>
      {ouverte > 0.02 && (
        <>
          <Lueur p={Z((p.x0 + p.x1) / 2, 3.2, SD + 0.4)} s={11} c="#BFE8F0" o={0.45 * ouverte} />
          <Faisceau p={Z((p.x0 + p.x1) / 2, 3.4, SD)} dir={[-0.05, -0.12, -1]} long={11} rayon={3.4} c="#8FD3E6" o={0.07 * ouverte} />
          <Tache p={Z((p.x0 + p.x1) / 2 - 0.4, 0.09, SD - 2.4)} s={[6, 9]} c="#8FD3E6" o={0.3 * ouverte} />
        </>
      )}

      <Poussiere T={T} centre={Z(0, 3.2, 0)} demi={[7.5, 3.1, 5.0]} n={110} opacite={0.42 * (1 - 0.5 * av)} />
      {/* poussière qui tombe du linteau à chaque coup */}
      <Nuage
        n={70}
        T={T}
        taille={0.16}
        couleur="#E6DDC6"
        opacite={0.75}
        additif
        fn={(i, t, o) => {
          for (let c = 0; c < coups.length; c++) {
            const u = t - coups[c] - alea(i * 5 + c) * 0.25;
            if (u > 0 && u < 2.4 && i % coups.length === c) {
              o[0] = SALON_X() + mel(-2.3, 0.3, alea(i * 3)) + (alea(i * 9) - 0.5) * 1.4;
              o[1] = Math.max(0.2, 6.0 - u * (1.4 + alea(i) * 1.6));
              o[2] = SD - 0.4 - alea(i * 11) * 1.6;
              return true;
            }
          }
          return false;
        }}
      />

      {/* personnages */}
      {liste.map(({ id, a, d }) => {
        const r = retouche(id, a, T, ev);
        const aa: Acteur = { ...a, ry: r.ry ?? a.ry, pose: r.pose ?? a.pose, emotion: r.emotion ?? a.emotion };
        const op = opaciteFamille(id, T, ev);
        const ghost = id === "pere" || id === "ines" ? 1 - op : 0;
        const gk = ghost / 0.58;
        return (
          <group key={id}>
            <Perso l={{ id, a: aa }} frame={frame} T={T} t={teinteActeurSalon(a.p, tn, gk)} lieu="salon" ev={ev} />
            {d < 50 && aa.rx === 0 && gk < 0.95 && <Ombre x={a.p[0]} z={a.p[2]} y={0.06} r={0.8 * a.echelle} o={0.45 * (1 - gk)} etire={1.2} />}
            {gk > 0.01 && (
              <>
                <Lueur p={[a.p[0], a.p[1] + 1.7 * a.echelle, a.p[2]]} s={6.0 * a.echelle} c="#9FD8FF" o={0.4 * gk} />
                <Lueur p={[a.p[0], a.p[1] + 0.7 * a.echelle, a.p[2]]} s={4.0 * a.echelle} c="#BFE6FF" o={0.28 * gk} />
              </>
            )}
            {id === "femme" && <Souffle a={aa} T={T} />}
          </group>
        );
      })}
      <Nuage
        n={40}
        T={T}
        taille={0.14}
        couleur="#BFE6FF"
        opacite={0.8}
        additif
        fn={(i, t, o) => {
          const u = Math.min(1, Math.max(0, (t - ev.ghostP0) / 0.9));
          if (u < 0.05) return false;
          const quoi = i % 2 ? "pere" : "ines";
          const h = data.acteur(quoi, t);
          if (!h) return false;
          const cyc = (((t * 0.5 + alea(i)) % 1) + 1) % 1;
          o[0] = h.p[0] + (alea(i * 7) - 0.5) * 1.3;
          o[1] = h.p[1] + 0.3 + cyc * 3.2 * h.echelle;
          o[2] = h.p[2] + (alea(i * 13) - 0.5) * 1.0;
          return true;
        }}
      />
    </>
  );
};
void COULS;
void SERRURE;
void MAI;
void FOYER;
void plus;
void versMonde;

// ------------------------------------------------------------------ Le monde
export const MondeMonstreporte: React.FC<{ e: EtatConte; frame: number; data: DonneesConte }> = ({ e, frame, data }) => {
  const rue = useMemo(() => construireRue(), []);
  const salon = useMemo(() => construireSalon(), []);
  if (lieuDe(e.cam.pos) === "salon") return <Salon zones={salon} e={e} frame={frame} data={data} />;
  return <Rue zones={rue} e={e} frame={frame} data={data} />;
};
