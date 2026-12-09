/**
 * Lieu « quartier » — décor dynamique : ciels (aube rose de Brooklyn, matin doré de Wilmington), banderole factuelle « Brooklyn, New York — 17 février 1963 » (apparaît sur la date),
 * panneau « Wilmington, Caroline du Nord » (sur le nom), fenêtre qui s'allume à la naissance, particules, personnages (garçon, Larry, père, coureur, passants), ballons, batte, gant,
 * anneau du jardin. Ambiances : « brooklyn » (défaut) et « wilm ».
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { V3 } from "../../../../geo";
import { Bloc, type Teinte } from "../../../../avatar";
import { halo } from "../../../../textures";
import { Lueur, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { construireQuartier, HOOP_Q, bro } from "./monde";
import { Anneau, Balle, BalleBase, Batte, CielDeg, Gant, Persos, PointsFn, POLICE, rr, texCielDeg, texture, type Retouche } from "../terrain/outils";
import { E_LARRY, etatLarryAff, etatMJ, etatPere, baseball } from "./histoire";
import { alea, k01, poseCourse, poseDebout, PI } from "../terrain/pure";

type Ev = Record<string, number>;
const CIEL_B = () => texCielDeg("quartier-brooklyn", ["#8A8FC8", "#E5A3B4", "#F7C2A0", "#FFE0B8"]);
const CIEL_W = () => texCielDeg("quartier-wilm", ["#6FA3DC", "#A8CBEA", "#F0E2BE", "#FFEBC4"]);

const T_B: Teinte = [1.12, 0.94, 0.92];
const T_BF: Teinte = [1.9, 1.5, 1.0];
const T_W: Teinte = [1.16, 1.02, 0.86];
const T_PERS_B: Teinte = [1.15, 0.95, 0.92];
const T_PERS_W: Teinte = [1.22, 1.06, 0.88];

/** Banderole en toile crème, bordure brune : le texte est un libellé factuel du récit (lieu et date). */
function banderole(cle: string, lignes: string[], w: number, h: number, taille: number): THREE.CanvasTexture {
  return texture(`quartier-${cle}`, w, h, (c) => {
    c.fillStyle = "#F4E7C6";
    rr(c, 0, 0, w, h, 14);
    c.fill();
    c.strokeStyle = "#7A4A2E";
    c.lineWidth = 12;
    rr(c, 8, 8, w - 16, h - 16, 10);
    c.stroke();
    c.strokeStyle = "#B88A5A";
    c.lineWidth = 3;
    rr(c, 24, 24, w - 48, h - 48, 6);
    c.stroke();
    c.fillStyle = "#4A2E1C";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = `900 ${taille}px ${POLICE}`;
    const n = lignes.length;
    lignes.forEach((t, i) => c.fillText(t, w / 2, h / 2 + (i - (n - 1) / 2) * taille * 1.15));
  });
}

const Banderole: React.FC<{ p: V3; ry?: number; w: number; h: number; tex: THREE.Texture; o: number; cordes?: boolean }> = ({ p, ry = 0, w, h, tex, o, cordes }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <mesh renderOrder={5}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} transparent opacity={o} toneMapped={false} color={[1.08, 1.04, 0.98] as unknown as THREE.ColorRepresentation} />
    </mesh>
    <mesh position={[0, 0, -0.05]} renderOrder={4}>
      <planeGeometry args={[w + 0.5, h + 0.5]} />
      <meshBasicMaterial color="#5E3A24" transparent opacity={o} />
    </mesh>
    {cordes && [-1, 1].map((s) => <Bloc key={s} p={[s * (w / 2 - 1.2), h / 2 + 1.6, 0]} s={[0.18, 3.2, 0.18]} c="#6E5A44" />)}
  </group>
);

export const MondeQuartier: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const z = useMemo(() => construireQuartier(), []);
  const ev = data.ev as Ev;
  const cam = e.cam.pos;
  const bk = (e.ambiance ?? "brooklyn") === "brooklyn";

  const mj = etatMJ(T, ev);
  const lar = etatLarryAff(T, ev);
  const pere = etatPere(T, ev);
  const base = baseball(T, ev);
  const fadeB = k01(T, ev.quartier_date - 0.15, ev.quartier_date + 0.5);
  const fadeW = k01(T, ev.quartier_wilmnom - 0.1, ev.quartier_wilmnom + 0.5) * (1 - k01(T, ev.quartier_laney + 0.2, ev.quartier_laney + 0.7));
  const fenetre = k01(T, ev.quartier_naitre - 0.1, ev.quartier_naitre + 0.5);

  const retouche = (id: string, a: { p: V3 } | unknown, t: number): Retouche => {
    switch (id) {
      case "quartier.mj":
        return { cache: mj.cache, p: mj.p, ry: mj.ry, pose: mj.pose, emotion: mj.emotion as Retouche["emotion"], mainD: mj.bat ? <Batte /> : undefined, ombre: true };
      case "quartier.larry":
        return { cache: !lar.visible, p: lar.e.p, ry: lar.e.ry, pose: lar.e.pose, emotion: "resolu" };
      case "quartier.pere":
        return { cache: !pere.visible, pose: pere.pose, emotion: "sourire", mainG: <Gant />, ry: -PI / 2 };
      case "quartier.coureur": {
        const ph = t * 6.2;
        return { pose: { ...poseCourse(ph), y: Math.abs(Math.cos(ph)) * 0.12 - 0.05 }, emotion: "resolu" };
      }
      default:
        return {};
    }
  };
  void poseDebout;

  const ballesMJ = mj.balle;
  const larBalle = lar.visible ? lar.e.balle : null;
  const swish = mj.swish > 0 ? mj.swish : lar.visible ? lar.e.swish : -1;
  const ox = cam[0];

  return (
    <>
      <CielDeg cam={cam} tex={bk ? CIEL_B() : CIEL_W()} />
      {bk ? (
        <sprite position={[cam[0] + 60, cam[1] + 8, cam[2] - 330]} scale={[420, 300, 1]} renderOrder={-26}>
          <spriteMaterial map={halo()} color="#FFC58A" transparent opacity={0.9} depthWrite={false} fog={false} />
        </sprite>
      ) : (
        <>
          <sprite position={[cam[0] + 220, cam[1] + 70, cam[2] - 170]} scale={[140, 140, 1]} renderOrder={-26}>
            <spriteMaterial map={halo()} color="#FFF4C8" transparent opacity={0.95} depthWrite={false} fog={false} />
          </sprite>
          <sprite position={[cam[0] + 220, cam[1] + 70, cam[2] - 170]} scale={[520, 420, 1]} renderOrder={-27}>
            <spriteMaterial map={halo()} color="#FFC070" transparent opacity={0.5} depthWrite={false} fog={false} blending={THREE.AdditiveBlending} />
          </sprite>
        </>
      )}
      <Zone g={z.brooklyn} t={T_B} />
      <Zone g={z.brookFen} t={T_BF} />
      <Zone g={z.loinB} t={[1.0, 0.92, 1.05]} />
      <Zone g={z.wilm} t={T_W} />
      <Zone g={z.wilmFen} t={[1.5, 1.3, 0.95]} />
      <Zone g={z.arbres} t={T_W} />
      <Zone g={z.loinW} t={[1.0, 0.98, 0.9]} />

      {bk && (
        <>
          {/* la banderole : lieu et date de naissance, tendue en travers de la rue */}
          <Banderole p={bro(0, 17.5, -22)} w={27} h={4.4} tex={banderole("bro", ["BROOKLYN, NEW YORK", "17 FÉVRIER 1963"], 1536, 250, 84)} o={fadeB} cordes />
          {[-1, 1].map((s) => (
            <Bloc key={s} p={bro(s * 12.2, 17.2, -22)} s={[0.5, 0.5, 0.5]} c="#6E5A44" />
          ))}
          {/* la fenêtre de la naissance : lumière chaude qui s'allume, halo */}
          <Lueur p={bro(-11.2, 14.5, -3.5)} s={12 * fenetre} c="#FFD58A" o={0.85 * fenetre} />
          <Lueur p={bro(-11.2, 14.5, -3.5)} s={4.5 * fenetre} c="#FFFFFF" o={0.8 * fenetre} />
          <mesh position={bro(-11.3, 14.5, -3.5)} rotation={[0, PI / 2, 0]}>
            <planeGeometry args={[2.6, 3.4]} />
            <meshBasicMaterial color="#FFD890" transparent opacity={fenetre} />
          </mesh>
          {/* poussière d'aube */}
          <PointsFn n={160} T={T} taille={0.3} couleur="#FFE2B0" opacite={0.45} fn={(i, t, o) => {
            o[0] = ox + (alea(i + 5) - 0.5) * 24;
            o[1] = 1 + ((alea(i + 90) * 16 - t * 0.2) % 16 + 16) % 16;
            o[2] = cam[2] - 30 + (alea(i + 41) * 70) + Math.sin(t * 0.3 + i) * 0.5;
            return true;
          }} />
          {/* lampadaires allumés encore (aube) */}
          {Array.from({ length: 12 }, (_, k) => [-1, 1].map((s) => (
            <Lueur key={`${k}${s}`} p={bro(s * 7.2, 8.6, 40 - k * 22 + (s > 0 ? 8 : 0))} s={4.5} c="#FFE0A0" o={0.5} />
          )))}
        </>
      )}
      {!bk && (
        <>
          <Banderole p={[10, 4.4, 8.0]} ry={-PI / 2 - 0.44} w={13} h={3.0} tex={banderole("wil", ["WILMINGTON", "CAROLINE DU NORD"], 1280, 292, 84)} o={fadeW} />
          {[-1, 1].map((s) => <Bloc key={s} p={[10 - s * 2.58, 1.9, 8.0 + s * 5.4]} s={[0.4, 3.8, 0.4]} c="#6E4A33" />)}
          <Tache p={[16, 0.11, -25]} s={[34, 24]} c="#FFE6A8" o={0.14} />
          <Anneau p={HOOP_Q} swish={swish} ry={0} />
          {mj.balle && <Balle p={ballesMJ as V3} T={T} />}
          {larBalle && <Balle p={larBalle} T={T} />}
          {base.balle && !mj.cache && T >= ev.quartier_pere - 0.1 && T < ev.quartier_mais && <BalleBase p={base.balle} T={T} />}
          <PointsFn n={120} T={T} taille={0.22} couleur="#FFF0C0" opacite={0.5} fn={(i, t, o) => {
            o[0] = -6 + alea(i + 6) * 44;
            o[1] = 0.5 + ((alea(i + 70) * 9 - t * 0.15) % 9 + 9) % 9;
            o[2] = -36 + alea(i + 29) * 24;
            return true;
          }} />
        </>
      )}
      <Persos lieu="quartier" data={data} T={T} frame={frame} cam={cam} teinte={() => (bk ? T_PERS_B : T_PERS_W)} retouche={retouche} />
    </>
  );
};
void E_LARRY;
