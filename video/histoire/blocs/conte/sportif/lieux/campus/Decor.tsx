/**
 * Lieu « campus » — décor dynamique. L'ambiance (e.ambiance) choisit la zone rendue :
 *   « q|aut|jour » « q|aut|soir » « q|hiv|jour » « q|pri|jour »  quad (saison, heure)
 *   « g »  gymnase d'entraînement   « a »  arène de la finale   « e »  extérieur de l'arène (crépuscule)
 * Les zones sont posées dans le monde aux décalages GX / AX / (AX, EZ) ; le décor ne dessine que celle de la caméra.
 */
import React, { useMemo } from "react";
import * as THREE from "three";
import type { Teinte } from "../../../../avatar";
import { Faisceau, Lueur, Ombre, Ciel, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { AX, EZ, GX, Y_PANIER, Z_PANIER_ARENE, construireCampus } from "./monde";
import { CielDeg, Incrust, PI, Persos, PointsFn, alea, k01, texCielDeg, texture } from "./outils";
import { Ballon, Filet, Plaque, Trophee, texLegende, texParquet, texTableau } from "./objets";
import { retoucheCampus } from "./persos";
import { balleArene, ballesGym, ballesQuad } from "./balle";
import { tirDecisif } from "./histoire";
import { halo } from "../../../../textures";

type Ev = Record<string, number>;
const T = (r: number, g: number, b: number): Teinte => [r, g, b];

// ------------------------------------------------------------------ Ciels
const CIEL_AUT_JOUR = texCielDeg("campus-aut-jour", ["#3F82CB", "#78AEDF", "#EFD8A8", "#FBEBC8"]);
const CIEL_AUT_SOIR = texCielDeg("campus-aut-soir", ["#25336E", "#6B5FA0", "#F09658", "#FFD08A"]);
const CIEL_HIV = texCielDeg("campus-hiv", ["#8798B0", "#B0BDCC", "#D6DDE6", "#EEF2F6"]);
const CIEL_PRI = texCielDeg("campus-pri", ["#4A8FD8", "#82BAE8", "#C2E0F2", "#E8F4FA"]);
const CIEL_SALLE = texCielDeg("campus-salle", ["#0B1020", "#10182C", "#18223C", "#202C4A"]);
const CIEL_EXT = texCielDeg("campus-ext", ["#141B3D", "#2D3770", "#B2587A", "#F2A35E"]);
const COULEUR_CIEL: Record<string, string> = { "q|aut|jour": "#BCD6EE", "q|aut|soir": "#E8A267", "q|hiv|jour": "#D3DCE6", "q|pri|jour": "#BFE0F2", g: "#10182C", a: "#0B1020", e: "#C0687A" };

function horloge(): THREE.CanvasTexture {
  return texture("campus-horloge", 128, 128, (c) => {
    c.fillStyle = "#F2F0E8";
    c.beginPath();
    c.arc(64, 64, 62, 0, PI * 2);
    c.fill();
    c.strokeStyle = "#1E2230";
    c.lineWidth = 6;
    c.stroke();
    c.lineCap = "round";
    c.lineWidth = 6;
    c.beginPath();
    c.moveTo(64, 64);
    c.lineTo(64, 24);
    c.stroke();
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(64, 64);
    c.lineTo(94, 76);
    c.stroke();
    c.fillStyle = "#C9431F";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2;
      c.fillRect(64 + Math.sin(a) * 50 - 2, 64 - Math.cos(a) * 50 - 2, 4, 4);
    }
  });
}
function tourHorloge(): THREE.CanvasTexture {
  return horloge();
}

const pad2 = (n: number) => (n < 10 ? `0${n}` : `${n}`);
/** Chrono de la fin de match : lit à `chrono`, descend d'une seconde par seconde ; le ralenti (après la prise du ballon) l'étire. */
function chronoTexte(ev: Ev, t: number): string {
  if (t < ev.campus_chrono) return "–:––";
  const avant = Math.min(t, ev.campus_prise) - ev.campus_chrono;
  const apres = Math.max(0, t - ev.campus_prise);
  const s = Math.max(0, 19 - Math.floor(avant + apres * 0.35));
  return `0:${pad2(s)}`;
}
const scoreTexte = (ev: Ev, t: number) => (t < ev.campus_tableau ? "– – –" : "63 – 62");

// ------------------------------------------------------------------ Quad
const QuadMonde: React.FC<{ z: ReturnType<typeof construireCampus>; saison: string; soir: boolean; cam: [number, number, number]; Tt: number; ev: Ev }> = ({ z, saison, soir, cam, Tt, ev }) => {
  const sol = soir ? T(0.98, 0.9, 0.84) : saison === "hiv" ? T(1.05, 1.06, 1.1) : saison === "pri" ? T(1.04, 1.08, 0.92) : T(1.04, 1.0, 0.88);
  const allee = soir ? T(1.0, 0.88, 0.8) : saison === "hiv" ? T(0.98, 1.02, 1.1) : T(1.04, 1.0, 0.94);
  const bat = soir ? T(0.98, 0.84, 0.82) : saison === "hiv" ? T(0.96, 0.99, 1.08) : T(1.04, 1.0, 0.96);
  const feuilles = soir ? T(1.08, 0.9, 0.8) : T(1.06, 1.02, 0.92);
  const loin = soir ? T(1.05, 0.88, 0.9) : saison === "hiv" ? T(0.98, 1.0, 1.1) : T(0.94, 1.0, 1.1);
  const lit = soir ? T(1.7, 1.4, 0.9) : T(0.95, 0.92, 0.82);
  return (
    <>
      <Zone g={z.qSol} t={sol} />
      <Zone g={z.qAllee} t={allee} />
      <Zone g={z.qBat} t={bat} />
      <Zone g={z.qVitres} t={soir ? T(0.8, 0.82, 1.0) : T(1.0, 1.04, 1.1)} />
      <Zone g={z.qVitresL} t={lit} />
      <Zone g={z.qTroncs} t={bat} />
      {saison === "aut" && <Zone g={z.qAutomne} t={feuilles} />}
      {saison === "hiv" && <Zone g={z.qNus} t={bat} />}
      {saison === "hiv" && <Zone g={z.qNeige} t={T(1.02, 1.05, 1.12)} />}
      {saison === "pri" && <Zone g={z.qPrint} t={T(1.04, 1.04, 1.0)} />}
      <Zone g={z.qDeco} t={bat} />
      <Zone g={z.qLoin} t={loin} />
      {/* trophées du pavillon : apparaissent au récit (1983, 1984) */}
      <PavillonTrophees ev={ev} Tt={Tt} />
      {/* particules saisonnières autour de la caméra */}
      {saison === "aut" && (
        <PointsFn n={170} T={Tt} taille={0.55} couleur={soir ? "#E58A3C" : "#D9742A"} opacite={0.9} additif={false} fn={(i, t, o) => {
          const vit = 0.9 + alea(i * 3) * 1.2;
          const cyc = 26 / vit;
          const ph = ((t + alea(i * 5) * cyc) % cyc) / cyc;
          o[0] = cam[0] + (alea(i * 7) - 0.5) * 70 + Math.sin(t * 0.9 + i) * 1.4;
          o[1] = 20 - ph * 20;
          o[2] = cam[2] + (alea(i * 11) - 0.5) * 70 + Math.cos(t * 0.8 + i * 2) * 1.2;
          return true;
        }} />
      )}
      {saison === "hiv" && (
        <PointsFn n={260} T={Tt} taille={0.32} couleur="#FFFFFF" opacite={0.95} additif={false} fn={(i, t, o) => {
          const vit = 2.0 + alea(i * 3) * 1.2;
          const cyc = 22 / vit;
          const ph = ((t + alea(i * 5) * cyc) % cyc) / cyc;
          o[0] = cam[0] + (alea(i * 7) - 0.5) * 60 + Math.sin(t * 0.7 + i) * 0.9;
          o[1] = 18 - ph * 18;
          o[2] = cam[2] + (alea(i * 11) - 0.5) * 60 + Math.cos(t * 0.6 + i * 2) * 0.8;
          return true;
        }} />
      )}
      {saison === "pri" && (
        <PointsFn n={120} T={Tt} taille={0.4} couleur="#F6B6C8" opacite={0.9} additif={false} fn={(i, t, o) => {
          const vit = 0.8 + alea(i * 3);
          const cyc = 20 / vit;
          const ph = ((t + alea(i * 5) * cyc) % cyc) / cyc;
          o[0] = cam[0] + (alea(i * 7) - 0.5) * 60 + Math.sin(t * 0.8 + i) * 1.6;
          o[1] = 16 - ph * 16;
          o[2] = cam[2] + (alea(i * 11) - 0.5) * 60 + Math.cos(t * 0.7 + i * 2) * 1.4;
          return true;
        }} />
      )}
      {/* le panier extérieur : filet statique cuit ; halo de l'horloge du grand hall */}
      <mesh position={[0, 29.6, -58.86]}>
        <planeGeometry args={[4.4, 4.4]} />
        <meshBasicMaterial map={tourHorloge()} toneMapped={false} />
      </mesh>
    </>
  );
};

const PavillonTrophees: React.FC<{ ev: Ev; Tt: number }> = ({ ev, Tt }) => {
  const k1 = k01(Tt, ev.campus_tr83, ev.campus_tr83 + 0.6);
  const k2 = k01(Tt, ev.campus_tr84, ev.campus_tr84 + 0.6);
  const p1 = k01(Tt, ev.campus_pl83 - 0.2, ev.campus_pl83 + 0.3);
  const p2 = k01(Tt, ev.campus_pl84 - 0.2, ev.campus_pl84 + 0.3);
  return (
    <>
      {k1 > 0.01 && <Trophee p={[-3.2, 3.3 + (1 - k1) * 1.2, -40]} s={1.5 * k1} ry={Tt * 0.5} />}
      {k2 > 0.01 && <Trophee p={[3.2, 3.3 + (1 - k2) * 1.2, -40]} s={1.5 * k2} ry={-Tt * 0.5} />}
      {k1 > 0.3 && <Lueur p={[-3.2, 4.8, -40]} s={5 * k1} c="#FFE29A" o={0.35 * k1} />}
      {k2 > 0.3 && <Lueur p={[3.2, 4.8, -40]} s={5 * k2} c="#FFE29A" o={0.35 * k2} />}
      {p1 > 0.01 && <Plaque p={[-3.2, 1.95, -38.96]} texte="1983" />}
      {p2 > 0.01 && <Plaque p={[3.2, 1.95, -38.96]} texte="1984" />}
    </>
  );
};

// ------------------------------------------------------------------ Gymnase
const GymMonde: React.FC<{ z: ReturnType<typeof construireCampus>; Tt: number; ev: Ev; data: DonneesConte }> = ({ z, Tt, ev, data }) => {
  const balles = ballesGym(ev, Tt, data.acteur);
  return (
    <group>
      <group position={[GX, 0, 0]}>
        <Zone g={z.gSol} t={T(1.0, 0.96, 0.9)} />
        <Zone g={z.gMurs} t={T(1.02, 0.98, 0.92)} />
        <Zone g={z.gBois} t={T(1.04, 0.98, 0.9)} />
        <Zone g={z.gDeco} t={T(1.0, 0.98, 0.94)} />
        <Zone g={z.gLum} t={T(1.2, 1.15, 1.0)} />
        <mesh position={[0, 0.04, 0]} rotation={[-PI / 2, 0, 0]}>
          <planeGeometry args={[28, 36]} />
          <meshBasicMaterial map={texParquet(false)} color={[1.04, 0.98, 0.9] as unknown as THREE.ColorRepresentation} toneMapped={false} />
        </mesh>
        <mesh position={[0, 13.2, -27.52]}>
          <planeGeometry args={[2.2, 2.2]} />
          <meshBasicMaterial map={tourHorloge()} toneMapped={false} />
        </mesh>
        {/* rayons du soleil bas par les hautes fenêtres */}
        {[-12, 0, 12].map((zz) => (
          <Faisceau key={zz} p={[-21.4, 15, zz]} dir={[1, -0.62, 0.12]} long={34} rayon={3.2} c="#FFD79A" o={0.05} />
        ))}
        {[-12, 0, 12].map((zz) => (
          <Tache key={`t${zz}`} p={[-3.4 + zz * 0.06, 0.07, zz]} s={[9, 6]} c="#FFE2A8" o={0.2} />
        ))}
        <PointsFn n={80} T={Tt} taille={0.16} couleur="#FFE9BE" opacite={0.5} fn={(i, t, o) => {
          o[0] = -14 + alea(i * 3) * 24 + Math.sin(t * 0.3 + i) * 0.7;
          o[1] = 2 + (((alea(i * 5) * 14 + t * 0.12) % 14) + 14) % 14;
          o[2] = -20 + alea(i * 7) * 40 + Math.cos(t * 0.25 + i) * 0.7;
          return true;
        }} />
      </group>
      {balles.map((b, i) => (
        <Ballon key={i} p={b.p} rot={b.rot} />
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ Arène
const Foule: React.FC<{ z: ReturnType<typeof construireCampus>; Tt: number; ev: Ev }> = ({ z, Tt, ev }) => {
  const exc = 0.04 + 0.5 * k01(Tt, ev.campus_net, ev.campus_net + 0.4) * (1 - k01(Tt, ev.campus_net + 11, ev.campus_net + 18)) + 0.1 * k01(Tt, ev.campus_tableau, ev.campus_chrono) * (1 - k01(Tt, ev.campus_net, ev.campus_net + 0.2));
  return (
    <>
      {z.aFoule.map((g, i) => (
        <group key={i} position={[0, exc * Math.abs(Math.sin(Tt * (5.5 + i * 0.8) + i * 2.1)) * 1.2, 0]}>
          <Zone g={g} t={T(1.0, 1.0, 1.04)} />
        </group>
      ))}
    </>
  );
};
const Confettis: React.FC<{ Tt: number; ev: Ev }> = ({ Tt, ev }) => {
  const t0 = ev.campus_net + 0.1;
  if (Tt < t0) return null;
  const mk = (graine: number, couleur: string, n: number) => (
    <PointsFn key={couleur} n={n} T={Tt} taille={0.85} couleur={couleur} opacite={1} additif={false} fn={(i, t, o) => {
      const ti = t0 + alea(i * 3 + graine) * 1.2;
      const dt = t - ti;
      if (dt < 0) return false;
      const vit = 2.2 + alea(i * 5 + graine) * 2.0;
      const y = 16 + alea(i * 13 + graine) * 20 - dt * vit;
      if (y < 0.3) return false;
      const a = alea(i * 9 + graine) * PI * 2;
      const r = 4 + alea(i * 11 + graine) * 15;
      o[0] = AX + Math.cos(a) * r * 1.1 + Math.sin(dt * 2.2 + i) * 1.4;
      o[1] = y;
      o[2] = Math.sin(a) * r * 1.8 + Math.cos(dt * 1.9 + i * 2) * 1.4;
      return true;
    }} />
  );
  return (
    <>
      {mk(1, "#7FB2E5", 150)}
      {mk(7, "#FFFFFF", 130)}
      {mk(13, "#F2C94C", 100)}
    </>
  );
};
const AreneMonde: React.FC<{ z: ReturnType<typeof construireCampus>; Tt: number; ev: Ev; data: DonneesConte }> = ({ z, Tt, ev, data }) => {
  const balle = balleArene(ev, Tt, data.acteur);
  const tir = tirDecisif(ev);
  const u = (Tt - (tir.tNet - 0.05)) / 0.6;
  const kFilet = u > 0 && u < 1 ? Math.sin(PI * u) : 0;
  const score = scoreTexte(ev, Tt);
  const horl = chronoTexte(ev, Tt);
  const texTab = texTableau(score, horl);
  const face = (x: number, zz: number, ry: number) => (
    <mesh position={[x, 21.2, zz]} rotation={[0, ry, 0]}>
      <planeGeometry args={[10.8, 6.4]} />
      <meshBasicMaterial map={texTab} color={[1.15, 1.15, 1.15] as unknown as THREE.ColorRepresentation} toneMapped={false} />
    </mesh>
  );
  const flash = Tt > ev.campus_prise - 1 && Tt < ev.campus_net + 4;
  return (
    <group>
      <group position={[AX, 0, 0]}>
        <Zone g={z.aSol} t={T(1.0, 1.0, 1.0)} />
        <Zone g={z.aGradins} t={T(1.0, 1.0, 1.04)} />
        <Foule z={z} Tt={Tt} ev={ev} />
        <Zone g={z.aDeco} t={T(1.0, 1.0, 1.0)} />
        <Zone g={z.aLum} t={T(1.2, 1.2, 1.2)} />
        <Zone g={z.aToit} t={T(1.0, 1.0, 1.0)} />
        <mesh position={[0, 0.04, 0]} rotation={[-PI / 2, 0, 0]}>
          <planeGeometry args={[24.4, 46]} />
          <meshBasicMaterial map={texParquet(true)} color={[1.12, 1.08, 1.0] as unknown as THREE.ColorRepresentation} toneMapped={false} />
        </mesh>
        {face(5.45, 0, PI / 2)}
        {face(-5.45, 0, -PI / 2)}
        {face(0, 5.45, 0)}
        {face(0, -5.45, PI)}
        {[-9, 9].map((x) => [-9, 9].map((zz) => <Faisceau key={`${x}${zz}`} p={[x, 40.4, zz]} dir={[0, -1, 0]} long={39} rayon={5.2} c="#FFF1D0" o={0.035} />))}
        {/* flashs d'appareils dans les gradins pendant le ralenti */}
        {flash && (
          <PointsFn n={70} T={Tt} taille={1.3} couleur="#FFFFFF" opacite={0.85} fn={(i, t, o) => {
            const k = Math.sin(t * (6 + alea(i) * 4) + i * 7.3);
            if (k < 0.92) return false;
            const s = alea(i * 3) < 0.5 ? -1 : 1;
            const kk = Math.floor(alea(i * 5) * 14);
            o[0] = s * (15.5 + kk * 1.55);
            o[1] = 2.6 + kk * 1.12;
            o[2] = (alea(i * 7) - 0.5) * 56;
            return true;
          }} />
        )}
      </group>
      <Filet p={[AX, Y_PANIER - 0.02, Z_PANIER_ARENE]} k={kFilet} />
      {balle && <Ballon p={balle.p} rot={balle.rot} />}
      {balle && Tt > ev.campus_rise && Tt < ev.campus_net + 0.2 && <Lueur p={balle.p} s={2.2} c="#FFD9A0" o={0.35} />}
      <Confettis Tt={Tt} ev={ev} />
      {Tt > ev.campus_net - 0.05 && Tt < ev.campus_net + 0.6 && <Lueur p={[AX, Y_PANIER + 0.5, Z_PANIER_ARENE]} s={7 * (1 - (Tt - ev.campus_net) / 0.6)} c="#FFFFFF" o={0.5} />}
    </group>
  );
};

// ------------------------------------------------------------------ Extérieur de l'arène
const ExtMonde: React.FC<{ z: ReturnType<typeof construireCampus>; Tt: number }> = ({ z, Tt }) => (
  <group position={[AX, 0, EZ]}>
    <Zone g={z.eSol} t={T(1.0, 0.96, 1.04)} />
    <Zone g={z.eBat} t={T(1.0, 0.96, 1.04)} />
    <Zone g={z.eFoule} t={T(1.0, 0.96, 0.98)} />
    <Zone g={z.eLum} t={T(1.3, 1.2, 1.1)} />
    <PointsFn n={50} T={Tt} taille={0.35} couleur="#FFF2C4" opacite={0.6} fn={(i, t, o) => {
      o[0] = -40 + alea(i * 3) * 80 + Math.sin(t * 0.3 + i) * 0.8;
      o[1] = 1.5 + (((alea(i * 5) * 12 + t * 0.2) % 12) + 12) % 12;
      o[2] = -50 + alea(i * 7) * 80 + Math.cos(t * 0.25 + i) * 0.8;
      return true;
    }} />
  </group>
);

// ------------------------------------------------------------------ Incrustations (années, date, points)
const Titres: React.FC<{ e: EtatConte; Tt: number; ev: Ev }> = ({ e, Tt, ev }) => {
  const un = (a: number, b: number) => k01(Tt, a, a + 0.35) * (1 - k01(Tt, b - 0.4, b));
  const L = (texte: string, sous: string | undefined, o: number, x: number, y: number, w: number) => {
    if (o < 0.01) return null;
    const A = 1400 / (sous ? 330 : 240);
    return <Incrust e={e} tex={texLegende(texte, sous)} x={x} y={y} w={w} h={(w * 16) / 9 / A} o={o} />;
  };
  return (
    <>
      {L("1981", undefined, un(ev.campus_s + 0.4, ev.campus_s + 3.6), 0.27, 0.34, 0.26)}
      {L("29 MARS 1982", "FINALE NCAA", un(ev.campus_ext + 0.2, ev.campus_ext + 3.0), 0, 0.31, 0.4)}
      {L("16 POINTS", undefined, un(ev.campus_pts, ev.campus_pts + 2.6), 0.26, 0.33, 0.3)}
    </>
  );
};

// ------------------------------------------------------------------ Monde
export const MondeCampus: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T: Tt, frame, data }) => {
  const z = useMemo(() => construireCampus(), []);
  const ev = data.ev as Ev;
  const cam = e.cam.pos;
  const amb = e.ambiance ?? "q|aut|jour";
  const zone = amb.startsWith("q") ? "q" : amb;
  const [, saison = "aut", heure = "jour"] = amb.split("|");
  const soir = heure === "soir";
  const ciel = zone === "q" ? (saison === "hiv" ? CIEL_HIV : saison === "pri" ? CIEL_PRI : soir ? CIEL_AUT_SOIR : CIEL_AUT_JOUR) : zone === "e" ? CIEL_EXT : CIEL_SALLE;
  const teintePersos: Teinte = zone === "q" ? (soir ? [1.0, 0.88, 0.82] : saison === "hiv" ? [0.96, 0.98, 1.06] : [1.02, 1.0, 0.94]) : zone === "g" ? [1.02, 0.98, 0.92] : [1.04, 1.02, 1.0];
  const bal = zone === "q" ? ballesQuad(ev, Tt) : [];
  return (
    <>
      <CielDeg cam={cam} tex={ciel} />
      {zone === "q" && (
        <sprite position={[cam[0] - 150, cam[1] + (soir ? 40 : 150), cam[2] + 240]} scale={[soir ? 190 : 140, soir ? 190 : 140, 1]} renderOrder={-26}>
          <spriteMaterial map={halo()} color={soir ? "#FFB070" : saison === "hiv" ? "#F2F4FA" : "#FFF0C8"} transparent opacity={soir ? 0.95 : saison === "hiv" ? 0.5 : 0.85} depthWrite={false} fog={false} />
        </sprite>
      )}
      {zone === "q" && <Ciel etoiles={false} />}
      {zone === "q" && <QuadMonde z={z} saison={saison} soir={soir} cam={cam} Tt={Tt} ev={ev} />}
      {zone === "q" && bal.map((b, i) => <Ballon key={i} p={b.p} rot={b.rot} />)}
      {zone === "g" && <GymMonde z={z} Tt={Tt} ev={ev} data={data} />}
      {zone === "a" && <AreneMonde z={z} Tt={Tt} ev={ev} data={data} />}
      {zone === "e" && <ExtMonde z={z} Tt={Tt} />}
      <Persos lieu="campus" data={data} T={Tt} frame={frame} cam={cam} teinte={() => teintePersos} retouche={(id, a, tt) => retoucheCampus(data, id, a, tt)} />
      <Titres e={e} Tt={Tt} ev={ev} />
      {void Ombre}
    </>
  );
};

export const cielCampus = (e?: EtatConte) => e?.ciel ?? COULEUR_CIEL[e?.ambiance ?? "q|aut|jour"] ?? "#BCD6EE";
