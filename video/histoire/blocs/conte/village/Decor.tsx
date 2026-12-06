/**
 * « Dans ce village… » — décor dynamique : ciel (crépuscule → nuit violette, grande lune, étoiles), lanternes à bougie (halos, faisceaux, flaques de lumière), fenêtres
 * au miel, clocher (cadran 21 h 37, cloche qui balance), drapeau, enseigne, fontaine (eau qui se fige), chat, oiseaux, feuilles et lucioles, ondes de gel / de dégel,
 * dioramas des souvenirs (cuisine, chambre, salle du maire, obsèques sous la pluie) et tous les personnages.
 * Le GEL : teinte glacier + particules suspendues (horloge vivante `tv` arrêtée) ; le dégel : vague chaude et retour des couleurs.
 * Ambiance : chaîne « a » ou « a>b@k » (crep, nuit, gris, matin, cuisine, chambre).
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Bloc, type Teinte } from "../../avatar";
import { halo } from "../../textures";
import { Faisceau, Lueur, Tache, Zone, Ciel, type DonneesConte, type EtatConte } from "../lib";
import { entre, lisse, mel } from "../../maths";
import {
  BAT, CLOCHER, FONTAINE, MN, O_CHA, O_CIM, O_CUI, O_MAI, ch, ci, cu, lieuDe, ma, construireChambre, construireCimetiere, construireCuisine, construireSalleMaire, construireVillage,
  type Lieu, type ZonesDiorama, type ZonesVillage,
} from "./monde";
import { BOL, STALL, FEN_M, RY_M } from "./histoire";
import { Foule, acteurAff, acteursDe, fenetresDe } from "./persos";
import { Bol, Chat, Cloche, Drapeau, EauFontaine, FiletLait, Larmes, Onde, Oiseau, PointsFn, Pluie, alea, posChat } from "./objets";
import { CIELS, texCadran, texCiel, texPain, texPortrait, type Ambiance } from "./toile";
import { SRC_BAMBIN, angleCloche, coupsCloche, gelGlobal, tVivant } from "./temps";

const PI = Math.PI;
type Amb = { a: Ambiance; b: Ambiance; k: number };
const AMBS: Ambiance[] = ["crep", "nuit", "gris", "matin", "cuisine", "chambre"];
export function parseAmb(s?: string): Amb {
  const m = /^([a-z]+)(?:>([a-z]+)@([0-9.]+))?$/.exec(s ?? "nuit");
  const a = (AMBS.includes(m?.[1] as Ambiance) ? m![1] : "nuit") as Ambiance;
  if (!m || !m[2]) return { a, b: a, k: 0 };
  return { a, b: (AMBS.includes(m[2] as Ambiance) ? m[2] : a) as Ambiance, k: Math.min(1, Math.max(0, Number(m[3]))) };
}
export const FOND: Record<Ambiance, [string, string]> = {
  // [brume d'horizon, fond au zénith (au-dessus du cylindre de ciel)]
  crep: ["#7A5496", "#262A7A"],
  nuit: ["#242C78", "#0C1346"],
  gris: ["#9A9DA5", "#8A8E98"],
  matin: ["#BFE0F4", "#7FBBEF"],
  cuisine: ["#2A1F18", "#2A1F18"],
  chambre: ["#BFE0F4", "#7FBBEF"],
};
const mixT = (a: Teinte, b: Teinte, k: number): Teinte => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export function hexMix(a: string, b: string, k: number): string {
  const ca = new THREE.Color(a);
  const cb = new THREE.Color(b);
  return `#${ca.lerp(cb, k).getHexString()}`;
}
export const fondDe = (amb?: string): { brouillard: string; ciel: string } => {
  const m = parseAmb(amb);
  return { brouillard: hexMix(FOND[m.a][0], FOND[m.b][0], m.k), ciel: hexMix(FOND[m.a][1], FOND[m.b][1], m.k) };
};
/** Ambiance à l'instant T selon le lieu de la caméra. */
export function ambianceDe(T: number, ev: Record<string, number>, lieu: Lieu): string {
  if (lieu === "cuisine") return "cuisine";
  if (lieu === "chambre") return "chambre";
  if (lieu === "cimetiere") return "gris";
  if (lieu === "maire") return "nuit";
  const k = lisse(entre(T, ev.s3 + 0.1, ev.heures + 0.2));
  return k <= 0.001 ? "crep" : k >= 0.999 ? "nuit" : `crep>nuit@${k.toFixed(3)}`;
}

// ------------------------------------------------------------------ Teintes
const EXT: Record<Ambiance, Teinte> = {
  crep: [1.0, 0.82, 0.94], nuit: [0.46, 0.5, 0.92], gris: [0.8, 0.82, 0.9], matin: [1.1, 1.08, 1.04], cuisine: [1.0, 0.88, 0.78], chambre: [1.12, 1.1, 1.06],
};
const EXTL: Record<Ambiance, Teinte> = {
  crep: [1.7, 1.4, 1.0], nuit: [2.0, 1.7, 1.15], gris: [1.2, 1.2, 1.2], matin: [1.2, 1.2, 1.2], cuisine: [1.6, 1.35, 1.0], chambre: [1.3, 1.3, 1.3],
};
const INT: Record<Ambiance, Teinte> = {
  crep: [1.0, 0.9, 0.86], nuit: [0.9, 0.8, 0.82], gris: [0.9, 0.9, 0.9], matin: [1.1, 1.08, 1.0], cuisine: [1.0, 0.9, 0.8], chambre: [1.1, 1.08, 1.0],
};
const tmix = (T: Record<Ambiance, Teinte>, m: Amb): Teinte => mixT(T[m.a], T[m.b], m.k);
const nuitDe = (m: Amb) => mel(m.a === "nuit" ? 1 : m.a === "crep" ? 0.15 : 0, m.b === "nuit" ? 1 : m.b === "crep" ? 0.15 : 0, m.k);
/** Teinte glacier : le monde figé vire au bleu pâle et se désature. */
const glace = (t: Teinte, g: number, force = 1): Teinte => {
  const lum = (t[0] + t[1] + t[2]) / 3;
  const d = 0.35 * g * force;
  const base: Teinte = [mel(t[0], lum, d), mel(t[1], lum, d), mel(t[2], lum, d)];
  return [base[0] * mel(1, 0.6, g * force), base[1] * mel(1, 0.86, g * force), base[2] * mel(1, 1.14, g * force)];
};

const sm = (x: number) => {
  const k = Math.max(0, Math.min(1, x));
  return k * k * (3 - 2 * k);
};

type Props = { zones: Zones; T: number; frame: number; e: EtatConte; data: DonneesConte };
type Zones = { v: ZonesVillage; cu: ZonesDiorama; ch: ZonesDiorama; ma: ZonesDiorama; ci: ZonesDiorama };

// ------------------------------------------------------------------ Ciel
const Cylindre: React.FC<{ a: Ambiance; o: number; ordre: number }> = ({ a, o, ordre }) => (
  <mesh position={[0, 120, 0]} renderOrder={ordre}>
    <cylinderGeometry args={[400, 400, 520, 24, 1, true]} />
    <meshBasicMaterial map={texCiel(a)} side={THREE.BackSide} fog={false} depthWrite={false} transparent={o < 0.999} opacity={o} toneMapped={false} />
  </mesh>
);
const CielMonde: React.FC<{ m: Amb; cam: V3; gel: number }> = ({ m, cam, gel }) => {
  const nuit = nuitDe(m);
  const lune = m.a !== "gris" && m.a !== "matin" && m.a !== "chambre" && m.a !== "cuisine";
  return (
    <group position={cam}>
      <Cylindre a={m.a} o={1} ordre={-30} />
      {m.k > 0.001 && <Cylindre a={m.b} o={m.k} ordre={-29} />}
      {lune && (
        <>
          <Ciel etoiles lune={[-95, 150, -330]} rayonLune={44} couleurLune={gel > 0.5 ? "#EEF6FF" : "#FFF6D8"} />
          <sprite position={[-95, 150, -329]} scale={[210, 210, 1]} renderOrder={-22}>
            <spriteMaterial map={halo()} color="#C8D4FF" transparent opacity={0.55 * (0.3 + nuit)} depthWrite={false} fog={false} />
          </sprite>
          {Array.from({ length: 7 }, (_, i) => (
            <sprite key={i} position={[Math.sin(i * 1.3 + 0.5) * 300, 70 + alea(i) * 90, -260 - alea(i + 3) * 100]} scale={[150 + alea(i + 5) * 120, 26 + alea(i + 7) * 20, 1]} renderOrder={-26}>
              <spriteMaterial map={halo()} color={nuit > 0.5 ? "#3A3F8E" : "#8A62A8"} transparent opacity={0.4} depthWrite={false} fog={false} />
            </sprite>
          ))}
        </>
      )}
      {m.a === "matin" || m.a === "chambre" ? (
        <>
          {Array.from({ length: 6 }, (_, i) => (
            <sprite key={i} position={[Math.sin(i * 1.7) * 280, 90 + alea(i) * 60, -300]} scale={[160 + alea(i + 5) * 100, 40, 1]} renderOrder={-26}>
              <spriteMaterial map={halo()} color="#FFFFFF" transparent opacity={0.55} depthWrite={false} fog={false} />
            </sprite>
          ))}
        </>
      ) : null}
    </group>
  );
};

// ------------------------------------------------------------------ Incrustation (heure, collée à la caméra)
function useBase(e: EtatConte) {
  return useMemo(() => {
    const pos = new THREE.Vector3(...e.cam.pos);
    const look = new THREE.Vector3(...e.cam.look);
    const f = look.clone().sub(pos).normalize();
    const r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize();
    const u = new THREE.Vector3().crossVectors(r, f).normalize();
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(r, u, f.clone().negate()));
    return { pos, f, r, u, q, H: 2 * Math.tan((e.cam.fov * Math.PI) / 360) };
  }, [e.cam.pos[0], e.cam.pos[1], e.cam.pos[2], e.cam.look[0], e.cam.look[1], e.cam.look[2], e.cam.fov]);
}
const Incrustation: React.FC<{ e: EtatConte; tex: THREE.Texture; x: number; y: number; w: number; ratio: number; o: number }> = ({ e, tex, x, y, w, ratio, o }) => {
  const b = useBase(e);
  if (o < 0.005) return null;
  const d = 1.0;
  const Hs = b.H * d;
  const Ws = Hs * (9 / 16);
  const p = b.pos.clone().add(b.f.clone().multiplyScalar(d)).add(b.r.clone().multiplyScalar(x * Ws)).add(b.u.clone().multiplyScalar(y * Hs));
  return (
    <group position={p} quaternion={b.q}>
      <mesh renderOrder={40}>
        <planeGeometry args={[w * Ws, (w * Ws) / ratio]} />
        <meshBasicMaterial map={tex} transparent opacity={o} depthTest={false} depthWrite={false} toneMapped={false} fog={false} />
      </mesh>
    </group>
  );
};
let texH: THREE.CanvasTexture | null = null;
function texHeure(): THREE.CanvasTexture {
  if (!texH) {
    const cv = document.createElement("canvas");
    cv.width = 512;
    cv.height = 256;
    const c = cv.getContext("2d")!;
    c.fillStyle = "rgba(10,12,40,0.62)";
    c.beginPath();
    c.roundRect(10, 40, 492, 176, 40);
    c.fill();
    c.strokeStyle = "#FFD58A";
    c.lineWidth = 8;
    c.beginPath();
    c.roundRect(10, 40, 492, 176, 40);
    c.stroke();
    c.fillStyle = "#FFE9B0";
    c.font = `900 150px "Inter", Arial, sans-serif`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("21:37", 256, 132);
    texH = new THREE.CanvasTexture(cv);
    texH.colorSpace = THREE.SRGBColorSpace;
  }
  return texH;
}

const relA = (a: { p: V3; ry: number; echelle: number }, v: V3): V3 => [a.p[0] + (v[0] * Math.cos(a.ry) + v[2] * Math.sin(a.ry)) * a.echelle, a.p[1] + v[1] * a.echelle, a.p[2] + (-v[0] * Math.sin(a.ry) + v[2] * Math.cos(a.ry)) * a.echelle];

// ------------------------------------------------------------------ Le monde
export const MondeVillage: React.FC<{ e: EtatConte; frame: number; data: DonneesConte }> = ({ e, frame, data }) => {
  const zones = useMemo<Zones>(() => ({ v: construireVillage(), cu: construireCuisine(), ch: construireChambre(), ma: construireSalleMaire(), ci: construireCimetiere() }), []);
  return <Scene zones={zones} T={frame / 30} frame={frame} e={e} data={data} />;
};

const Scene: React.FC<Props> = ({ zones, T, frame, e, data }) => {
  const ev = data.ev;
  const cam = e.cam.pos;
  const lieu = lieuDe(cam);
  const fen = fenetresDe(data);
  const village = lieu === "village";
  const gelV = gelGlobal(T, fen);
  const gel = lieu === "village" || lieu === "maire" ? gelV : 0;
  const tv = tVivant(T, fen);
  const m = parseAmb(e.ambiance ?? ambianceDe(T, ev, lieu));
  const nuit = nuitDe(m);
  const tExt = glace(tmix(EXT, m), gel);
  const tExtL = glace(tmix(EXTL, m), gel, 0.35);
  const tInt = glace(tmix(INT, m), gel, village ? 0.0 : 1);
  const tChar: Teinte = glace(mixT(tmix(EXT, m), [1, 1, 1], lieu === "village" ? 0.22 : 0.1), gel, 0.9);
  const liste = acteursDe(data, T, cam, 170);
  // pendant le gel, celui qui bouge garde ses vraies couleurs (chaudes) : il est la seule chose vivante
  const tVif: Teinte = mixT(tmix(EXT, m), [1.18, 1.04, 0.88], 0.8);
  const d = zones.v.donnees;
  const lampes = village ? d.lampes.filter((l) => Math.hypot(l[0] - cam[0], l[2] - cam[2]) < 130) : [];
  const fenetres = village ? d.fenetres.filter((w) => Math.hypot(w[0] - cam[0], w[2] - cam[2]) < 110) : [];
  const flick = (i: number) => 0.9 + 0.1 * Math.sin(tv * 9 + i * 2.3) * Math.sin(tv * 5.3 + i);

  // clocher, cloche, coups
  const tour = BAT.tour;
  const mairie = BAT.mairie;
  const boul = BAT.boul;
  const angle = angleCloche(T, ev);
  const coups = coupsCloche(ev).filter((t) => T >= t && T < t + 1.6);
  // vagues de gel / de dégel
  const ondes: Array<{ c: V3; r: number; o: number; col: string }> = [];
  for (const w of fen) {
    const rg = (T - w.a) * w.vit;
    if (T >= w.a && rg < 110) ondes.push({ c: w.src, r: rg, o: 0.75 * (1 - rg / 110) * (w.id === "g3" ? 0.7 : 1), col: "#A8DCFF" });
    const rd = (T - w.b) * w.vitD;
    if (T >= w.b && rd < 70) ondes.push({ c: w.srcD, r: rd, o: 0.9 * (1 - rd / 70), col: "#FFD27A" });
  }
  // narrateur (larmes, lueur de joue)
  const gar = acteurAff(data, "gar", T);
  const mere = acteurAff(data, "mere", T);
  const bam = acteurAff(data, "xbam", T);
  const bou = acteurAff(data, "bou", T);
  const larmesGar = T >= ev.trempee - 0.2 && T < ev.tue + 2.5 ? 1 : 0;
  const debitGar = T >= ev.pleure9 - 0.2 && T < ev.bout + 0.8 ? 2.2 : 1;
  const camChat = posChat(tv, [FONTAINE.r + 0.4, FONTAINE.y + 0.3, 0.2], [FONTAINE.r + 3.2, 0, 3.2], [4.9]);
  const posToit = BAT.h3.L(0, 0, 0);

  // lumières des dioramas
  const lumieres: V3[] = lieu === "cuisine" ? zones.cu.lumieres : lieu === "chambre" ? zones.ch.lumieres : lieu === "maire" ? zones.ma.lumieres : [];

  return (
    <>
      <CielMonde m={m} cam={cam} gel={gel} />
      {village && (
        <>
          <Zone g={zones.v.ext} t={tExt} />
          <Zone g={zones.v.extL} t={tExtL} />
          <Zone g={zones.v.intN} t={tInt} />
          <Zone g={zones.v.intNL} t={mixT(tExtL, [1.8, 1.45, 1.0], 0.6)} />
        </>
      )}
      {lieu === "cuisine" && (
        <>
          <Zone g={zones.cu.sol} t={[1.05, 0.93, 0.8]} />
          <Zone g={zones.cu.lum} t={[1.6, 1.35, 1.0]} />
        </>
      )}
      {lieu === "chambre" && (
        <>
          <Zone g={zones.ch.sol} t={[1.14, 1.1, 1.04]} />
          <Zone g={zones.ch.lum} t={[1.2, 1.2, 1.2]} />
        </>
      )}
      {lieu === "maire" && (
        <>
          <Zone g={zones.ma.sol} t={glace([0.96, 0.86, 0.8], gel)} />
          <Zone g={zones.ma.lum} t={[1.6, 1.3, 0.95]} />
        </>
      )}
      {lieu === "cimetiere" && (
        <>
          <Zone g={zones.ci.sol} t={[0.82, 0.84, 0.92]} />
          <Pluie T={T} centre={[cam[0], 8, cam[2]]} demi={[30, 12, 30]} />
        </>
      )}

      {/* ---------- lanternes : halos, faisceaux, flaques de lumière */}
      {lampes.map((l, i) => {
        const f = flick(i);
        const warm = gel > 0.5 ? "#FFD08A" : "#FFC870";
        return (
          <group key={i}>
            <Lueur p={[l[0], l[1] + 0.2, l[2]]} s={11} c={warm} o={0.8 * f} />
            <Lueur p={[l[0], l[1] + 0.2, l[2]]} s={4} c="#FFF2C8" o={0.9} />
            <Faisceau p={[l[0], l[1], l[2]]} dir={[0, -1, 0]} long={6.0} rayon={3.4} c="#FFC870" o={0.05 * f} />
            <Tache p={[l[0], 0.16, l[2]]} s={[20, 20]} c="#FFBC66" o={0.34 * f} />
          </group>
        );
      })}
      {fenetres.map((w, i) => (
        <Lueur key={i} p={w} s={8} c="#FFC27A" o={0.55} />
      ))}
      {village && T < 1000 && (
        <>
          {/* fenêtre de la cuisine du narrateur : la mère */}
          <Lueur p={BAT.mn.L(MN.fenX, 4.6, -4.2)} s={11} c="#FFC070" o={0.6} />
          <Tache p={BAT.mn.L(MN.fenX, 0.2, 5.0)} s={[18, 12]} c="#FFB866" o={0.3} />
          <Tache p={BAT.mn.L(MN.porteX, 0.2, 2.6)} s={[12, 12]} c="#FFB866" o={0.3} />
        </>
      )}

      {/* ---------- clocher : cadran 21 h 37, cloche, ondes de la cloche */}
      {village && (
        <>
          <group position={tour.L(0, CLOCHER.cadranY, -0.76)} rotation={[0, tour.ry, 0]}>
            <mesh>
              <circleGeometry args={[CLOCHER.cadranR, 40]} />
              <meshBasicMaterial map={texCadran()} color={glace([1.25, 1.18, 1.0], gel, 0.4)} toneMapped={false} fog={false} />
            </mesh>
          </group>
          <Lueur p={tour.L(0, CLOCHER.cadranY, 1.5)} s={16} c="#FFE2A8" o={0.45} />
          <group position={tour.L(0, CLOCHER.belvedereY + 7.2, -6.6)} rotation={[0, tour.ry, 0]}>
            <Cloche angle={angle} t={gel > 0.3 ? [0.9, 0.95, 1.1] : [1.1, 1.0, 0.85]} />
          </group>
          <Lueur p={tour.L(0, CLOCHER.belvedereY + 4, -5.5)} s={12} c="#FFC870" o={0.5} />
          {coups.map((t, i) => (
            <Onde key={i} centre={tour.p} rayon={(T - t) * 44 + 2} couleur="#FFE9B0" o={0.55 * (1 - (T - t) / 1.6)} y={0.4} />
          ))}
        </>
      )}
      {/* drapeau de la mairie */}
      {village && (
        <group position={mairie.L(0.1, 8.4 + 14.0, -5.5)} rotation={[0, mairie.ry, 0]}>
          <Drapeau tv={tv} t={tExt} />
        </group>
      )}
      {/* enseigne du boulanger */}
      {village && (
        <group position={boul.L(7.0, 4.5, 0.55)} rotation={[0, boul.ry + Math.sin(tv * 1.4) * 0.06, 0]}>
          <mesh>
            <planeGeometry args={[2.6, 1.3]} />
            <meshBasicMaterial map={texPain()} color={tExtL} toneMapped={false} />
          </mesh>
          <Bloc p={[-1.0, 0.82, -0.04]} s={[0.06, 0.4, 0.06]} c="#2A2A30" />
          <Bloc p={[1.0, 0.82, -0.04]} s={[0.06, 0.4, 0.06]} c="#2A2A30" />
        </group>
      )}
      {/* bol de lait et filet suspendu */}
      {village && (
        <>
          <group position={BOL} rotation={[0, boul.ry, 0]}>
            <Bol t={tExt} />
          </group>
          {bou && Math.hypot(bou.p[0] - STALL[0], bou.p[2] - STALL[2]) < 3 && (
            <FiletLait de={relA(bou, [-0.62, 2.7, 1.62])} vers={[BOL[0], BOL[1] + 0.5, BOL[2]]} t={tExt} />
          )}
        </>
      )}
      {/* fontaine : eau (figée avec le monde), chat, oiseaux */}
      {village && (
        <>
          <group position={[0, 0, 0]}>
            <EauFontaine tv={tv} gel={gel} haut={FONTAINE.y + 1.85} />
          </group>
          <Lueur p={[0, 4.5, 0]} s={14} c={gel > 0.5 ? "#CFE8FF" : "#BFD6FF"} o={0.22} />
          <Chat p={camChat.p} ry={camChat.ry} saute={camChat.saute} t={tExt} />
          <Chat p={[posToit[0] + 1.5, 7.3, posToit[2]]} ry={1.2} saute={0} t={tExt} c="#C98A3E" />
          <Oiseau centre={tour.L(0, 44, -6.6)} r={8} tv={tv} k={0} t={tExt} />
          <Oiseau centre={tour.L(0, 46, -6.6)} r={10} tv={tv} k={2} t={tExt} />
          <Oiseau centre={[-12, 9, -6]} r={5} tv={tv} k={4} t={tExt} />
        </>
      )}
      {/* ondes de gel / dégel */}
      {village && ondes.map((o, i) => <Onde key={i} centre={o.c} rayon={o.r} couleur={o.col} o={o.o} />)}

      {/* ---------- ambiance : feuilles suspendues, lucioles, poussière de farine */}
      {village && (
        <>
          <PointsFn n={70} T={tv} taille={0.42} couleur={gel > 0.5 ? "#E8F0FF" : "#C98A3E"} opacite={0.95} additif={false} fn={(i, t, o) => {
            const f = (t * (0.45 + alea(i) * 0.35) + alea(i * 5) * 9) % 9;
            o[0] = cam[0] + (alea(i * 3) - 0.5) * 50 + Math.sin(t * 0.8 + i) * 1.6 + f * 0.9;
            o[1] = 10 - f * 1.05 + Math.sin(t * 1.5 + i) * 0.3;
            o[2] = cam[2] + (alea(i * 7) - 0.5) * 50 + Math.cos(t * 0.6 + i) * 1.4;
            return o[1] > 0.3;
          }} />
          <PointsFn n={60} T={tv} taille={0.34} couleur="#FFF0A0" opacite={0.5 + 0.45 * nuit} fn={(i, t, o) => {
            o[0] = cam[0] + (alea(i * 3) - 0.5) * 54 + Math.sin(t * 0.5 + i * 1.7) * 2.2;
            o[1] = 0.8 + alea(i * 5) * 5 + Math.sin(t * 0.9 + i) * 0.6;
            o[2] = cam[2] + (alea(i * 7) - 0.5) * 54 + Math.cos(t * 0.45 + i * 1.3) * 2.2;
            return true;
          }} />
          <PointsFn n={110} T={tv} taille={0.16} couleur={gel > 0.2 ? "#E6F4FF" : "#FFF3DC"} opacite={0.35 + 0.55 * gel} fn={(i, t, o) => {
            const h = 14;
            const y = (((alea(i * 3 + 1) * h - t * (0.08 + alea(i) * 0.1)) % h) + h) % h;
            o[0] = cam[0] + (alea(i * 7 + 2) - 0.5) * 30 + Math.sin(t * 0.25 + i) * 0.3;
            o[1] = y;
            o[2] = cam[2] + (alea(i * 11 + 3) - 0.5) * 30 + Math.cos(t * 0.2 + i * 1.3) * 0.3;
            return true;
          }} />
          {gel > 0.05 && (
            <PointsFn n={50} T={T} taille={0.3} couleur="#BFE6FF" opacite={0.7 * gel} fn={(i, t, o) => {
              o[0] = cam[0] + (alea(i * 3 + 9) - 0.5) * 36;
              o[1] = 0.5 + alea(i * 5 + 4) * 7;
              o[2] = cam[2] + (alea(i * 7 + 6) - 0.5) * 36;
              return Math.sin(t * 6 + i * 3.7) > 0.4;
            }} />
          )}
        </>
      )}

      {/* ---------- dioramas : lueurs et objets */}
      {lumieres.map((l, i) => (
        <Lueur key={i} p={l} s={lieu === "chambre" ? 9 : 11} c={lieu === "chambre" ? "#FFFFFF" : "#FFD08A"} o={lieu === "chambre" ? 0.2 : 0.5} />
      ))}
      {lieu === "cuisine" && (
        <>
          <Tache p={cu(1.5, 0.14, 1.8)} s={[16, 14]} c="#FFC070" o={0.3} />
          <mesh position={cu(-12.58, 7.3, -1.0)} rotation={[0, PI / 2, 0]}>
            <planeGeometry args={[1.9, 2.3]} />
            <meshBasicMaterial map={texPortrait()} color="#FFE6C0" toneMapped={false} />
          </mesh>
          <Lueur p={cu(-11.6, 7.4, -1.0)} s={5} c="#FFD08A" o={0.25} />
        </>
      )}
      {lieu === "chambre" && (
        <>
          <Tache p={ch(0, 0.14, -4)} s={[24, 18]} c="#FFFFFF" o={0.22} />
          <PointsFn n={40} T={T} taille={0.12} couleur="#FFFFFF" opacite={0.5} fn={(i, t, o) => {
            const q = ch(-3 + alea(i) * 6, 1.5 + ((alea(i * 3) * 5 + t * 0.05) % 5), -8 + alea(i * 5) * 6);
            o[0] = q[0];
            o[1] = q[1];
            o[2] = q[2];
            return true;
          }} />
          {/* gouttes qui perlent de l'oreiller trempé */}
          <PointsFn n={6} T={T} taille={0.2} couleur="#BFE0FF" opacite={0.8} additif={false} fn={(i, t, o) => {
            const u = (((t * 0.5 + i / 6) % 1) + 1) % 1;
            const q = ch(-1.4 + (i % 3) * 1.1, 2.9 - u * 0.5, -8.3 + Math.floor(i / 3) * 0.5);
            o[0] = q[0];
            o[1] = q[1];
            o[2] = q[2];
            return u < 0.6;
          }} />
        </>
      )}
      {lieu === "maire" && <Tache p={ma(0, 0.14, 0)} s={[20, 16]} c="#FFC070" o={0.25} />}
      {lieu === "cimetiere" && (
        <>
          <Tache p={ci(0, 0.14, -3)} s={[20, 14]} c="#C8D0E0" o={0.14} />
          <Lueur p={ci(0, 3, -3)} s={14} c="#D0D8E8" o={0.12} />
        </>
      )}

      {/* ---------- tout le monde */}
      <Foule liste={liste} frame={frame} T={T} teinte={(_p, a) => (gel > 0.3 && !a.gel.gele ? tVif : tChar)} />
      {/* larmes : le narrateur (du « trempée » à la fin), le bambin, la mère dans les bras */}
      {gar && larmesGar > 0 && <Larmes T={T} p={gar.p} ry={gar.ry} echelle={gar.echelle} haut={2.39 + (gar.pose.y ?? 0) + (gar.pose.tete ? 0 : 0)} debit={debitGar} />}
      {gar && T >= ev.touche && T < ev.s8 && <Lueur p={[gar.p[0], gar.p[1] + 2.3 * gar.echelle, gar.p[2]]} s={2.2 * gar.echelle} c="#FFD9A0" o={0.35} />}
      {bam && (T < ev.fini + 0.1 || (T >= ev.s2 && T < ev.seul + 0.7)) && <Larmes T={T} p={bam.p} ry={bam.ry} echelle={bam.echelle} debit={1.6} />}
      {mere && T >= ev.bras && <Larmes T={T} p={mere.p} ry={mere.ry} echelle={mere.echelle} debit={0.8} />}

      {/* ---------- incrustation : l'heure */}
      <Incrustation e={e} tex={texHeure()} x={0} y={0.36} w={0.5} ratio={2} o={sm((T - (ev.heures - 0.1)) / 0.3) * (1 - sm((T - (ev.cloche + 0.1)) / 0.3))} />
    </>
  );
};

void [CIELS, O_CHA, O_CIM, O_CUI, O_MAI, SRC_BAMBIN, FEN_M, RY_M];

export const cielVillage = (e?: EtatConte) => e?.ciel ?? "#34388A";
