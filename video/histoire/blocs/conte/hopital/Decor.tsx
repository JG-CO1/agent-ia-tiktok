/**
 * « Dans cet hôpital… » — décor dynamique : lumière « cuite » par ambiance (jour clair, nuit bleue, archives poussiéreuses, souvenir doré et flou, aile B verdâtre,
 * chevet de maman, or final), néons qui vacillent, portes battantes, calendrier qui s'effeuille, dessin sous la porte, mur de dessins, tiroir des archives,
 * moniteurs cardiaques animés, perfusion, flaque dorée du bracelet de maman, tube entre les deux lits du souvenir, poussière, particules dorées, larmes.
 * Ambiance : `e.ambiance` ∈ jour | nuit | archives | souvenir | aile | chevet | or (donnée par chaque plan).
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Bloc, type Teinte } from "../../avatar";
import { Faisceau, Lueur, Ombre, Tache, Zone, type EtatConte } from "../lib";
import { entre, lisse, mel } from "../../maths";
import {
  AI, AR, CA, CB, CO, LITS_SO, MA, MERE_PIEDS, O, TIROIR, RAMPE, alea, lieuDe, ai, ar, ca, cb, co, ma, so,
  construireAile, construireArchives, construireCantine, construireChambre, construireCouloir, construireMaman, construireSouvenir, type Lieu, type Zone as ZoneH,
} from "./monde";
import { evaluer, lueur, poignetG, type ActeurH, type DonneesHopital } from "./histoire";
import { Perso } from "./persos";
import { Calendrier, Dessin, Eclat, Moniteur, PageTombe, Perfusion, PortesBattantes, Points, Poussiere } from "./objets";
import { texPanneau } from "./toile";

const PI = Math.PI;
const sm = (x: number) => {
  const k = Math.max(0, Math.min(1, x));
  return k * k * (3 - 2 * k);
};

// ------------------------------------------------------------------ Ambiances
export type Ambiance = "jour" | "nuit" | "archives" | "souvenir" | "aile" | "chevet" | "or";
type Amb = { sol: Teinte; lum: Teinte; fen: Teinte; perso: Teinte; fond: string };
const AMB: Record<Ambiance, Amb> = {
  jour: { sol: [1.04, 1.07, 1.09], lum: [1.5, 1.55, 1.6], fen: [1.2, 1.25, 1.3], perso: [1.03, 1.03, 1.05], fond: "#CFE9F7" },
  nuit: { sol: [0.4, 0.52, 0.74], lum: [1.0, 1.3, 1.6], fen: [0.16, 0.26, 0.5], perso: [0.66, 0.76, 1.0], fond: "#0E1A32" },
  archives: { sol: [0.78, 0.83, 0.92], lum: [1.9, 1.55, 1.0], fen: [0.4, 0.4, 0.4], perso: [0.95, 0.98, 1.05], fond: "#161C24" },
  souvenir: { sol: [1.22, 1.05, 0.9], lum: [1.7, 1.5, 1.15], fen: [1.5, 1.35, 1.1], perso: [1.25, 1.08, 0.92], fond: "#FFE9CC" },
  aile: { sol: [0.8, 1.0, 1.1], lum: [1.05, 1.45, 1.5], fen: [0.3, 0.45, 0.55], perso: [1.0, 1.15, 1.2], fond: "#0A1620" },
  chevet: { sol: [0.4, 0.52, 0.68], lum: [1.0, 1.4, 1.3], fen: [0.12, 0.22, 0.5], perso: [0.78, 0.88, 1.02], fond: "#08101C" },
  or: { sol: [1.3, 1.12, 0.84], lum: [1.8, 1.5, 0.98], fen: [1.5, 1.3, 0.95], perso: [1.25, 1.08, 0.86], fond: "#FFE2A0" },
};
export const ambDe = (a?: string): Ambiance => (a && a in AMB ? (a as Ambiance) : "jour");
export const fondDe = (a?: string) => AMB[ambDe(a)].fond;
const mixT = (a: Teinte, b: Teinte, k: number): Teinte => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];

// ------------------------------------------------------------------ Aides
const Veil: React.FC<{ e: EtatConte; couleur: string; o: number; s?: number }> = ({ e, couleur, o, s = 16 }) => {
  const f = new THREE.Vector3(...e.cam.look).sub(new THREE.Vector3(...e.cam.pos)).normalize();
  const p: V3 = [e.cam.pos[0] + f.x * 3, e.cam.pos[1] + f.y * 3, e.cam.pos[2] + f.z * 3];
  return <Eclat p={p} s={s} c={couleur} o={o} />;
};
const LarmesH: React.FC<{ T: number; a: ActeurH }> = ({ T, a }) => {
  const n = 12;
  const p = a.p;
  const ry = a.ry;
  const e = a.echelle;
  const haut = 2.39 + (a.pose.y ?? 0);
  return (
    <Points n={n} T={T} taille={0.17 * e} couleur="#CFEFFF" opacite={0.95} additif={false} fn={(i, _t, o) => {
      const oeil = i % 2 ? 1 : -1;
      const u = (((T / 0.7 + alea(i * 3) * 4 + i * 0.37) % 1) + 1) % 1;
      const lx = oeil * (0.14 + 0.05 * u) + (alea(i) - 0.5) * 0.05;
      const ly = haut - 0.08 - u * u * 1.0 - u * 0.1;
      const lz = 0.43 + 0.1 * u;
      o[0] = p[0] + (lx * Math.cos(ry) + lz * Math.sin(ry)) * e;
      o[1] = p[1] + ly * e;
      o[2] = p[2] + (-lx * Math.sin(ry) + lz * Math.cos(ry)) * e;
      return u < 0.92;
    }} />
  );
};
/** Particules dorées qui montent d'un bracelet allumé. */
const Etincelles: React.FC<{ T: number; p: V3; k: number; n?: number; rayon?: number }> = ({ T, p, k, n = 34, rayon = 0.5 }) =>
  k < 0.05 ? null : (
    <Points n={n} T={T} taille={0.2} couleur="#FFD36A" opacite={0.95 * k} fn={(i, t, o) => {
      const u = (((t * (0.5 + alea(i) * 0.4) + alea(i * 5) * 3) % 1) + 1) % 1;
      const a = alea(i * 7) * 6.28 + t * 0.6;
      o[0] = p[0] + Math.cos(a) * rayon * (0.3 + u) ;
      o[1] = p[1] + u * 2.2;
      o[2] = p[2] + Math.sin(a) * rayon * (0.3 + u);
      return u < 0.95;
    }} />
  );

/** Battement des portes : s'ouvrent d'un coup à `t0`, se referment lentement. */
const battant = (T: number, t0: number) => {
  const u = T - t0;
  if (u < 0) return 0;
  const k = sm(u / 0.22) * (1 - sm((u - 2.4) / 1.0));
  const rebond = u > 3.4 ? 0.1 * Math.exp(-(u - 3.4) * 1.6) * Math.sin((u - 3.4) * 9) : 0;
  return Math.max(0, k + rebond);
};

type Zones = { co: ZoneH; ca: ZoneH; cb: ZoneH; ar: ReturnType<typeof construireArchives>; so: ZoneH; ai: ZoneH; ma: ZoneH };

// ------------------------------------------------------------------ Le monde
export const MondeHopital: React.FC<{ e: EtatConte; frame: number; data: DonneesHopital }> = ({ e, frame, data }) => {
  const zones = useMemo<Zones>(
    () => ({ co: construireCouloir(), ca: construireCantine(), cb: construireChambre(), ar: construireArchives(), so: construireSouvenir(), ai: construireAile(), ma: construireMaman() }),
    [],
  );
  return <Scene zones={zones} T={frame / 30} frame={frame} e={e} data={data} />;
};

const Scene: React.FC<{ zones: Zones; T: number; frame: number; e: EtatConte; data: DonneesHopital }> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const lieu: Lieu = lieuDe(cam);
  const amb = ambDe(e.ambiance);
  const A = AMB[amb];
  const nuit = amb === "nuit" || amb === "chevet" || amb === "aile";
  // vacillement des néons (nuit) : creux brefs
  const vac = amb === "nuit" ? 0.78 + 0.2 * Math.sin(T * 9.1) * Math.sin(T * 3.7) - (Math.sin(T * 41) > 0.93 ? 0.5 : 0) : amb === "aile" ? 0.85 + 0.12 * Math.sin(T * 6.3) - (Math.sin(T * 29 + 1) > 0.95 ? 0.4 : 0) : 1;
  const tSol = A.sol;
  const tLum: Teinte = [A.lum[0] * vac, A.lum[1] * vac, A.lum[2] * vac];
  const tFen = A.fen;
  const tPerso = A.perso;
  const lampes = (lieu === "couloir" ? zones.co : lieu === "cantine" ? zones.ca : lieu === "chambre" ? zones.cb : lieu === "archives" ? zones.ar.zone : lieu === "souvenir" ? zones.so : lieu === "aile" ? zones.ai : zones.ma).lampes;
  const lamp = lampes.filter((l) => Math.hypot(l[0] - cam[0], l[2] - cam[2]) < (lieu === "aile" ? 60 : 38));
  const acteurs: Array<{ id: string; a: ActeurH }> = [];
  for (const h of data.habitants) {
    const a = data.acteur(h.id, T);
    if (!a) continue;
    if (lieuDe(a.p) !== lieu) continue;
    acteurs.push({ id: h.id, a });
  }
  const get = (id: string) => acteurs.find((x) => x.id === id)?.a ?? null;
  const nar = get("nar");
  const maman = get("maman");
  const lumMaman = lueur(data, "maman", T);
  const lumNar = lueur(data, "nar", T);

  // ----- coulisses de chaque lieu
  const couloir = lieu === "couloir";
  const gelDoor = Math.max(battant(T, ev.s1 - 0.25), battant(T, ev.portes - 0.15));
  const calPage = T < ev.depuis + 0.25 ? 0 : T < ev.depuis + 0.7 ? 1 : T < ev.mois - 0.1 ? 2 : 3;
  const chute = (t0: number) => (T - t0) / 0.8;
  const glissade = sm((T - (ev.trouve - 0.15)) / 1.0);
  const piste = zones.so;
  void piste;

  return (
    <>
      {/* ---------- COULOIR */}
      {couloir && (
        <>
          <Zone g={zones.co.sol} t={tSol} />
          <Zone g={zones.co.lum} t={tLum} />
          <Zone g={zones.co.fen} t={tFen} />
          <PortesBattantes p={co(CO.X0, 0, 0)} ouverture={gelDoor} t={tSol} />
          <Lueur p={co(CO.X0 - 2, 3.2, 0)} s={20} c="#F4FBFF" o={0.28 + 0.6 * gelDoor} />
          <mesh position={co(CO.X1 - 0.45, 5.7, 0)} rotation={[0, -PI / 2, 0]}>
            <planeGeometry args={[5.6, 1.4]} />
            <meshBasicMaterial map={texPanneau("AILE B  ▶", "#2F7F68", "#FFFFFF", 768, 192)} color={new THREE.Color().setRGB(Math.min(1.2, tSol[0]), Math.min(1.2, tSol[1]), Math.min(1.2, tSol[2]))} toneMapped={false} />
          </mesh>
          {lamp.map((l, i) => (
            <group key={i}>
              {amb !== "jour" && amb !== "or" ? <Tache p={[l[0], 0.1, l[2]]} s={[12, 7]} c={amb === "nuit" ? "#BFD8FF" : "#FFFFFF"} o={(nuit ? 0.2 : 0.24) * vac} /> : <Tache p={[l[0], 0.08, l[2]]} s={[10, 6]} c="#FFFFFF" o={0.16} />}
              <Lueur p={[l[0], l[1] - 0.2, l[2]]} s={nuit ? 2.6 : 3.4} c={amb === "or" ? "#FFE2A0" : "#EAF6FF"} o={(nuit ? 0.5 : 0.35) * vac} />
            </group>
          ))}
          {nuit && (
            <>
              <Lueur p={co(15.4, 2.8, 4.6)} s={7} c="#FFD58A" o={0.7} />
              <Tache p={co(16.5, 0.1, 3.0)} s={[10, 8]} c="#FFC870" o={0.35} />
              <Faisceau p={co(15.4, 2.6, 4.6)} dir={[0.2, -1, -0.3]} long={4} rayon={2.4} c="#FFC870" o={0.06} />
              <Lueur p={co(23.6, 2.0, 4.3)} s={4} c="#FFD58A" o={0.25} />
            </>
          )}
          {amb === "jour" && <Poussiere T={T} centre={[cam[0], 2.6, cam[2]]} demi={[8, 2.6, 4.5]} n={40} opacite={0.35} taille={0.1} />}
          {amb === "or" && (
            <>
              <Poussiere T={T} centre={[cam[0] - 4, 3, cam[2]]} demi={[12, 3, 5]} n={110} couleur="#FFD36A" opacite={0.8} taille={0.2} />
              <Lueur p={co(-18.5, 3.2, 0.8)} s={26} c="#FFD27A" o={0.35} />
              <Lueur p={co(-10, 4.8, 0)} s={30} c="#FFC24A" o={0.22} />
            </>
          )}
        </>
      )}

      {/* ---------- CANTINE */}
      {lieu === "cantine" && (
        <>
          <Zone g={zones.ca.sol} t={tSol} />
          <Zone g={zones.ca.lum} t={tLum} />
          <Zone g={zones.ca.fen} t={tFen} />
          {T >= ev.plateau + 0.3 && (
            <group position={ca(-15.5, CA.TABLE, -1.0)}>
              <Bloc p={[0, 0.04, 0]} s={[1.5, 0.08, 1.0]} c="#E8453A" t={tSol} />
              <Bloc p={[-0.35, 0.13, 0]} s={[0.45, 0.1, 0.45]} c="#FFFFFF" t={tSol} />
              <Bloc p={[0.3, 0.2, -0.2]} s={[0.22, 0.24, 0.22]} c="#F4D22A" t={tSol} />
              <Bloc p={[0.3, 0.22, 0.2]} s={[0.2, 0.3, 0.2]} c="#8FC8F0" t={tSol} />
            </group>
          )}
          {lamp.map((l, i) => <Tache key={i} p={[l[0], 0.08, l[2]]} s={[11, 8]} c="#FFFFFF" o={0.14} />)}
          <Lueur p={ca(13, 3, 0)} s={22} c="#FFF2D0" o={0.18} />
          <Poussiere T={T} centre={[cam[0], 3, cam[2]]} demi={[10, 3, 6]} n={36} opacite={0.3} taille={0.1} />
        </>
      )}

      {/* ---------- CHAMBRE du narrateur */}
      {lieu === "chambre" && (
        <>
          <Zone g={zones.cb.sol} t={tSol} />
          <Zone g={zones.cb.lum} t={tLum} />
          <Zone g={zones.cb.fen} t={tFen} />
          <Tache p={cb(-1.5, 0.08, -3.5)} s={[12, 14]} c="#FFFFFF" o={0.22} />
          <Lueur p={cb(0.4, 4.6, CB.Z0 + 0.5)} s={15} c="#FFFFFF" o={0.3} />
          {/* calendrier de l'est : trois mois qui s'effeuillent */}
          <group position={cb(CB.X1 - 0.34, 4.0, 5.4)} rotation={[0, -PI / 2, 0]}>
            <Calendrier page={calPage} w={2.6} />
          </group>
          {[0, 1, 2].map((i) => (
            <PageTombe key={i} p={cb(CB.X1 - 0.5, 4.0, 5.4)} k={chute([ev.depuis + 0.2, ev.depuis + 0.65, ev.mois - 0.12][i])} page={i} />
          ))}
          {/* mur de dessins (liège) */}
          {[[-5.6, 2.5, 0], [-3.2, 2.7, 1], [-0.6, 2.4, 2], [1.6, 2.8, 3], [-5.2, 4.2, 4], [-2.4, 4.4, 5], [0.2, 4.0, 0], [2.0, 4.5, 1], [-4.2, 5.8, 2], [-1.2, 5.7, 3], [1.4, 5.9, 4]].map(([z, y, k], i) => (
            <group key={i} position={cb(CB.X1 - 0.34, y as number, z as number)} rotation={[0, -PI / 2, Math.sin(i * 2.1) * 0.1]}>
              <Dessin kind={k as number} w={1.5} t={tSol} />
            </group>
          ))}
          {T >= ev.chaque + 0.35 && (
            <group position={cb(CB.X1 - 0.36, 3.4, -2.5)} rotation={[0, -PI / 2, 0.06]}>
              <Dessin kind={3} w={1.5} t={tSol} />
            </group>
          )}
          {/* le dessin glisse sous la porte */}
          {T >= ev.trouve - 0.2 && T < ev.chaque - 0.04 && (
            <group position={cb(0.2 + glissade * 0.4, 0.08, 8.7 - glissade * 2.6)} rotation={[-PI / 2, 0, 0.35 - glissade * 0.2]}>
              <Dessin kind={3} w={1.5} t={tSol} />
            </group>
          )}
          <Poussiere T={T} centre={[cam[0], 3.2, cam[2]]} demi={[5, 3, 5]} n={36} opacite={0.4} taille={0.1} />
        </>
      )}

      {/* ---------- ARCHIVES */}
      {lieu === "archives" && (
        <>
          <Zone g={zones.ar.zone.sol} t={tSol} />
          <Zone g={zones.ar.zone.lum} t={tLum} />
          <Zone g={zones.ar.rampeSol} t={tSol} />
          <Zone g={zones.ar.rampeLum} t={tLum} />
          {/* tiroir du bas : sorti d'un coup, le dossier dedans */}
          {(() => {
            const k = sm((T - (ev.note - 0.3)) / 0.35);
            const z0 = TIROIR.zFace - 1.4 * k;
            return (
              <group position={ar(TIROIR.x, 0.5, z0 - 0.7 + 0.7)}>
                <Bloc p={[0, 0, 0.7]} s={[2.9, 0.78, 1.4]} c="#7C8B94" t={tSol} />
                <Bloc p={[0, 0.5, 0.7]} s={[2.6, 0.04, 1.3]} c="#4C5962" t={tSol} />
                {T < ev.note + 0.15 && <Bloc p={[0, 0.27, 0.7]} s={[1.9, 0.2, 1.2]} c="#E6C98A" t={tSol} />}
                <Bloc p={[0, 0.0, -0.04]} s={[2.9, 0.78, 0.05]} c="#B2C2CB" t={tSol} />
                <Bloc p={[0, 0.15, -0.1]} s={[0.9, 0.1, 0.1]} c="#3E4A52" t={tSol} />
              </group>
            );
          })()}
          {lamp.map((l, i) => (
            <group key={i}>
              <Lueur p={[l[0], l[1] + 0.2, l[2]]} s={6} c="#FFE0A0" o={0.6} />
              <Faisceau p={[l[0], l[1], l[2]]} dir={[0, -1, 0]} long={10} rayon={3.6} c="#FFE0A0" o={0.05} />
              <Tache p={[l[0], 0.08, l[2]]} s={[11, 11]} c="#FFE0A0" o={0.3} />
            </group>
          ))}
          {nar?.objet === "lampe" && <Tache p={[nar.p[0], nar.p[1] + 0.12, nar.p[2]]} s={[7, 7]} c="#FFF2C8" o={0.4} />}
          <Poussiere T={T} centre={[cam[0], 5, cam[2]]} demi={[10, 5, 7]} n={90} couleur="#FFF3DC" opacite={0.65} taille={0.14} />
        </>
      )}

      {/* ---------- SOUVENIR (bloc opératoire chaud, flou) */}
      {lieu === "souvenir" && (
        <>
          <Zone g={zones.so.sol} t={tSol} />
          <Zone g={zones.so.lum} t={tLum} />
          <Zone g={zones.so.fen} t={tFen} />
          <Tube T={T} ev={ev} />
          {lamp.map((l, i) => (
            <group key={i}>
              <Lueur p={[l[0], l[1] - 0.3, l[2]]} s={9} c="#FFF0D0" o={0.6} />
              <Tache p={[l[0], 0.1, l[2]]} s={[14, 14]} c="#FFE2B0" o={0.28} />
            </group>
          ))}
          <Veil e={e} couleur="#FFE9CC" o={0.22} s={22} />
          <Points n={46} T={T} taille={0.34} couleur="#FFE3B8" opacite={0.5} fn={(i, t, o) => {
            o[0] = cam[0] + (alea(i * 3) - 0.5) * 14 + Math.sin(t * 0.4 + i) * 0.8;
            o[1] = 1 + ((alea(i * 5) * 7 + t * 0.2 * (0.4 + alea(i))) % 7);
            o[2] = cam[2] + (alea(i * 7) - 0.5) * 14 + Math.cos(t * 0.3 + i) * 0.8;
            return true;
          }} />
        </>
      )}

      {/* ---------- AILE B */}
      {lieu === "aile" && (
        <>
          <Zone g={zones.ai.sol} t={tSol} />
          <Zone g={zones.ai.lum} t={tLum} />
          <Lueur p={ai(AI.X1 - 1.2, 2.8, 0.2)} s={8 + 4 * sm((cam[0] - O.aile[0] - 150) / 50)} c="#8FF0C8" o={0.65} />
          <Tache p={ai(AI.X1 - 4, 0.1, 0)} s={[9, 5]} c="#8FF0C8" o={0.25} />
          {lamp.map((l, i) => <Tache key={i} p={[l[0], 0.08, l[2]]} s={[11, 6]} c="#CFEFF2" o={0.2 * vac} />)}
          <Poussiere T={T} centre={[cam[0], 3, cam[2]]} demi={[12, 3, 3.5]} n={50} couleur="#BFE8F0" opacite={0.4} taille={0.12} />
        </>
      )}

      {/* ---------- CHAMBRE de maman */}
      {lieu === "maman" && (
        <>
          <Zone g={zones.ma.sol} t={tSol} />
          <Zone g={zones.ma.lum} t={tLum} />
          <Zone g={zones.ma.fen} t={tFen} />
          <Bloc p={ma(0, 1.78, -4.95)} s={[2.3, 0.48, 1.25]} c="#9ED6BE" t={tSol} />
          <Bloc p={ma(0, 1.62, -5.5)} s={[2.4, 0.2, 0.2]} c="#8CC3AC" t={tSol} />
          {/* moniteurs : l'ECG qui défile */}
          <group position={ma(-3.8, 4.4, MA.Z0 + 0.72)}>
            <Moniteur T={T} bpm={60} w={2.6} h={2.4} />
          </group>
          <group position={ma(3.45, 4.3, MA.Z0 + 0.66)}>
            <Moniteur T={T + 0.7} bpm={60} w={1.5} h={1.65} />
          </group>
          {/* perfusion vers le bras de maman */}
          <group position={ma(-2.55, 5.0, -6.3)}>
            <Perfusion T={T} t={tSol} />
          </group>
          <Bloc p={ma(-1.9, 3.0, -6.3)} s={[1.3, 0.04, 0.04]} c="#CFE8F0" t={tSol} r={[0, 0, -0.9]} brut />
          <Bloc p={ma(-0.6, 2.1, -6.3)} s={[2.2, 0.04, 0.04]} c="#CFE8F0" t={tSol} r={[0, 0, -0.5]} />
          <Lueur p={ma(3.45, 4.3, MA.Z0 + 1.2)} s={4} c="#7FDCFF" o={0.4} />
          <Lueur p={ma(-3.8, 4.4, MA.Z0 + 1.2)} s={4} c="#7FDCFF" o={0.35} />
          <Tache p={ma(3.4, 0.1, -6.5)} s={[7, 7]} c="#7FDCFF" o={0.15} />
          {/* le bracelet de maman éclaire seul le sol */}
          <Tache p={ma(0.56, 0.12, -5.9)} s={[10 + 8 * lumMaman, 10 + 8 * lumMaman]} c="#FFC24A" o={0.9 * lumMaman} />
          <Tache p={ma(0.56, 1.5, -5.9)} s={[6, 6]} c="#FFE29A" o={0.5 * lumMaman} />
          {maman && <Etincelles T={T} p={poignetG(maman).p} k={lumMaman} rayon={0.3} />}
          <Lueur p={ma(3.0, 6.0, 9.0)} s={9} c="#BFE8F0" o={0.12} />
          <Poussiere T={T} centre={[0, 3, -2]} demi={[5, 3, 6]} n={26} opacite={0.3} taille={0.1} />
        </>
      )}

      {/* ---------- personnages */}
      {acteurs.map(({ id, a }) => (
        <group key={id}>
          <Perso l={{ id, a }} frame={frame} t={tPersoPour(tPerso, id, a, T, data)} T={T} data={data} cam={e.cam} />
          {Math.abs(a.rx) < 0.5 && a.p[1] < 1.2 && <Ombre x={a.p[0]} z={a.p[2]} y={a.p[1] + 0.07} r={0.8 * a.echelle} o={nuit ? 0.55 : 0.4} etire={1.25} />}
          {(a.emotion === "larmes") && <LarmesH T={T} a={a} />}
        </group>
      ))}
      {/* étincelles dorées sur les bracelets allumés */}
      {acteurs.map(({ id, a }) => {
        const k = lueur(data, id, T);
        if (k < 0.15 || id === "maman") return null;
        return <Etincelles key={`e${id}`} T={T} p={poignetG(a).p} k={k} n={id === "nar" ? 46 : 22} rayon={0.3} />;
      })}
      {nar && lumNar > 0.05 && <Lueur p={poignetG(nar).p} s={6 + 4 * lumNar} c="#FFC24A" o={0.3 * lumNar} />}
      {amb === "or" && <Points n={70} T={T} taille={0.26} couleur="#FFD36A" opacite={0.8} fn={(i, t, o) => {
        const u = (((t * (0.12 + alea(i) * 0.1) + alea(i * 5)) % 1) + 1) % 1;
        o[0] = cam[0] + (alea(i * 3) - 0.5) * 22 + Math.sin(t * 0.5 + i) * 0.6;
        o[1] = u * 7;
        o[2] = cam[2] + (alea(i * 7) - 0.5) * 12 - 3;
        return true;
      }} />}
    </>
  );
};

const tPersoPour = (t: Teinte, id: string, a: ActeurH, T: number, data: DonneesHopital): Teinte => {
  // près d'un bracelet allumé, la peau se réchauffe un peu
  const k = lueur(data, id, T);
  void a;
  return k > 0.2 ? mixT(t, [1.2 * t[0], 1.06 * t[1], 0.9 * t[2]], k * 0.6) : t;
};

/** Tube entre les deux lits du souvenir : un point doré le parcourt (le don, de maman à l'enfant). */
const Tube: React.FC<{ T: number; ev: Record<string, number> }> = ({ T, ev }) => {
  const m = LITS_SO.mere;
  const f = LITS_SO.fils;
  const courbe = useMemo(
    () => new THREE.CatmullRomCurve3([
      new THREE.Vector3(...so(m.x + 0.9, 2.5, -1.4)), new THREE.Vector3(...so((m.x + f.x) / 2 - 0.8, 1.9, -1.2)), new THREE.Vector3(...so((m.x + f.x) / 2 + 0.8, 1.7, -1.0)), new THREE.Vector3(...so(f.x - 0.5, 2.0, -0.9)),
    ]),
    [],
  );
  const u = (((T - ev.moitie) * 0.35) % 1 + 1) % 1;
  const pt = courbe.getPoint(u);
  return (
    <group>
      <mesh>
        <tubeGeometry args={[courbe, 24, 0.07, 6]} />
        <meshBasicMaterial color="#9FE6C8" />
      </mesh>
      <Eclat p={[pt.x, pt.y, pt.z]} s={1.4} c="#FFD27A" o={0.9} />
    </group>
  );
};

void [AR, RAMPE, MERE_PIEDS, entre, lisse, evaluer, Calendrier];
export const cielHopital = (e?: EtatConte) => e?.ciel ?? fondDe(e?.ambiance);
