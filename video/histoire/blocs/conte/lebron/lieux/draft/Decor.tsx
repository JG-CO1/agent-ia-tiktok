/**
 * Lieu « draft » (vidéo LeBron) — décor dynamique : écran géant (« 26 JUIN 2003 », puis « PREMIER CHOIX »), projecteurs mobiles qui balaient la salle puis se
 * verrouillent sur LeBron quand il se lève, flashs des photographes et du public, halos. Aucun logo, aucune marque, aucune parole.
 */
import React, { useMemo } from "react";
import type { V3 } from "../../../../geo";
import { Bloc, type Teinte } from "../../../../avatar";
import { Faisceau, Lueur, Tache, Zone, type DonneesConte, type EtatConte } from "../../../lib";
import { CielDeg, Persos, texCielDeg, texture, POLICE, type Retouche } from "../../outils-b/outils";
import { alea, k01 } from "../../outils-b/pure";
import { ECRAN, H_SCENE, etatFig, etatLbj, type Etat } from "./histoire";
import { construireDraft } from "./monde";

type Ev = Record<string, number>;

const Appareil: React.FC = () => (
  <>
    <Bloc p={[0, -0.05, 0.12]} s={[0.5, 0.38, 0.34]} c="#16161A" />
    <Bloc p={[0, -0.05, 0.38]} s={[0.24, 0.24, 0.3]} c="#2A2A30" />
  </>
);

/** Écran géant : fond bleu nuit à bandes lumineuses ; texte centré (ou aucun). */
const texEcran = (cle: string, texte: string | null, couleur: string) =>
  texture(`lbj-draft-ecran-${cle}`, 1600, 640, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 640);
    g.addColorStop(0, "#0E1A3C");
    g.addColorStop(0.55, "#16285A");
    g.addColorStop(1, "#0A1230");
    c.fillStyle = g;
    c.fillRect(0, 0, 1600, 640);
    // bandes lumineuses abstraites (aucun logo)
    for (let i = 0; i < 9; i++) {
      c.fillStyle = `rgba(150,180,255,${0.05 + 0.04 * (i % 3)})`;
      c.fillRect(0, 40 + i * 66, 1600, 10 + (i % 2) * 6);
    }
    c.strokeStyle = "rgba(220,230,255,0.55)";
    c.lineWidth = 6;
    c.strokeRect(26, 26, 1548, 588);
    if (texte) {
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = `900 190px ${POLICE}`;
      c.lineWidth = 16;
      c.strokeStyle = "rgba(0,0,0,0.5)";
      c.strokeText(texte, 800, 330);
      c.fillStyle = couleur;
      c.fillText(texte, 800, 330);
      c.fillStyle = couleur;
      c.fillRect(560, 470, 480, 8);
    }
  });

/** Direction normalisée de `a` vers `b`. */
const vers = (a: V3, b: V3): V3 => {
  const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const n = Math.hypot(d[0], d[1], d[2]) || 1;
  return [d[0] / n, d[1] / n, d[2] / n];
};

/** Sources des projecteurs mobiles (portique). */
const SOURCES: V3[] = [[-12.5, 14.4, -3], [12.5, 14.4, -3], [-7.5, 14.4, 8], [7.5, 14.4, 8]];

export const MondeDraft: React.FC<{ e: EtatConte; T: number; frame: number; data: DonneesConte }> = ({ e, T, frame, data }) => {
  const z = useMemo(() => construireDraft(), []);
  const ev = data.ev as Ev;
  const cam = e.cam.pos;
  const lb = etatLbj(T, ev);
  const etats = new Map<string, Etat>();
  const etat = (id: string, t: number): Etat => {
    if (t !== T) return id === "draft.lbj" ? etatLbj(t, ev) : etatFig(id, t, ev);
    let s = etats.get(id);
    if (!s) {
      s = id === "draft.lbj" ? lb : etatFig(id, T, ev);
      etats.set(id, s);
    }
    return s;
  };
  // verrouillage des projecteurs sur LeBron (0 → balayage, 1 → sur lui)
  const verrou = k01(T, ev.draft_leve - 0.1, ev.draft_leve + 0.5);
  const cible: V3 = [lb.p[0], lb.p[1] + 0.2, lb.p[2]];
  const phaseEcran = T < ev.draft_date - 0.1 ? 0 : T < ev.draft_premier - 0.08 ? 1 : 2;
  const texE = phaseEcran === 0 ? texEcran("vide", null, "#FFFFFF") : phaseEcran === 1 ? texEcran("date", "26 JUIN 2003", "#FFFFFF") : texEcran("choix", "PREMIER CHOIX", "#FFD45A");
  const changement = Math.max(1 - Math.abs(T - ev.draft_date) / 0.18, 1 - Math.abs(T - ev.draft_premier) / 0.18, 0);
  const teinteSalle: Teinte = [0.95, 0.97, 1.05];
  const retouche = (id: string, _a: unknown, t: number): Retouche => {
    const s = etat(id, t);
    return { p: s.p, ry: s.ry, pose: s.pose, emotion: s.emotion, echelle: s.echelle, mainD: s.objet === "appareil" ? <Appareil /> : undefined, ombre: true };
  };
  const teinte = (_p: V3, id: string): Teinte => (id === "draft.lbj" ? [1.0 + 0.06 * verrou, 1.0 + 0.05 * verrou, 1.0 + 0.03 * verrou] : [0.86, 0.88, 0.96]);
  const apresLeve = T > ev.draft_leve;
  return (
    <>
      <CielDeg cam={cam} tex={texCielDeg("lbj-draft", ["#06070A", "#06070A", "#06070A", "#06070A"])} />
      <Zone g={z.salle} t={teinteSalle} />
      <Zone g={z.lum} t={[1.6, 1.6, 1.7]} />
      <Zone g={z.public} t={[0.72, 0.74, 0.82]} />
      {/* écran géant */}
      <mesh position={ECRAN.c}>
        <planeGeometry args={[ECRAN.l, ECRAN.h]} />
        <meshBasicMaterial map={texE} toneMapped={false} fog={false} />
      </mesh>
      <mesh position={[ECRAN.c[0], ECRAN.c[1], ECRAN.c[2] + 0.02]}>
        <planeGeometry args={[ECRAN.l, ECRAN.h]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.6 * changement} fog={false} depthWrite={false} />
      </mesh>
      <Lueur p={[ECRAN.c[0], ECRAN.c[1], ECRAN.c[2] + 1.5]} s={30} c={phaseEcran === 2 ? "#FFD45A" : "#6F8CFF"} o={0.18 + 0.3 * changement} />
      <Tache p={[0, H_SCENE + 0.02, -9]} s={[26, 9]} c="#8FA4FF" o={0.16} />
      {/* piliers : halos */}
      {[-15.5, 15.5].map((x) => <Lueur key={x} p={[x, 7, -14.6]} s={9} c="#DDE6FF" o={0.28} />)}
      {/* projecteurs mobiles : ils balaient la salle, puis se verrouillent sur lui */}
      {SOURCES.map((src, i) => {
        const a = T * (0.55 + i * 0.13) + i * 1.7;
        const balaye: V3 = [Math.sin(a) * 14, 0, 6 + Math.cos(a * 0.8) * 9];
        const vise: V3 = [balaye[0] + (cible[0] - balaye[0]) * verrou, balaye[1] + (cible[1] - balaye[1]) * verrou, balaye[2] + (cible[2] - balaye[2]) * verrou];
        const d = Math.hypot(vise[0] - src[0], vise[1] - src[1], vise[2] - src[2]);
        return (
          <group key={i}>
            <Faisceau p={src} dir={vers(src, vise)} long={d} rayon={1.5 + 0.3 * (1 - verrou)} c="#E8EEFF" o={0.065 - 0.025 * verrou} />
            <Lueur p={src} s={2.6} c="#FFFFFF" o={0.85} />
            <Tache p={[vise[0], vise[1] + 0.05, vise[2]]} s={[3.4, 3.4]} c="#FFFFFF" o={0.2 - 0.06 * verrou} />
          </group>
        );
      })}
      {verrou > 0 && <Lueur p={[lb.p[0], lb.p[1] + 1.6, lb.p[2] - 0.6]} s={4} c="#FFF4D8" o={0.12 * verrou} />}
      {/* flashs : photographes au pied de la scène, public */}
      {apresLeve && [[-4.4, -3.3], [-1.8, -3.7]].map(([x, zz], j) => {
        const f = (T - ev.draft_leve + j * 0.33) % 0.55;
        if (f < 0 || f > 0.09) return null;
        return <Lueur key={j} p={[x + 0.35, 2.7, zz - 0.35]} s={6 * (1 - f * 8)} c="#FFFFFF" o={0.95} />;
      })}
      {Array.from({ length: 24 }, (_, i) => {
        const taux = apresLeve ? 1 : 0.25;
        const f = (((T * (0.7 + alea(i) * 0.8) + alea(i * 3) * 10) % 1) + 1) % 1;
        if (f > 0.05 || alea(i * 7) > taux) return null;
        const p: V3 = [-22 + alea(i * 5) * 44, 2.4 + alea(i * 11) * 5, 6 + alea(i * 13) * 30];
        return <Lueur key={`f${i}`} p={p} s={2.6 * (1 - f * 14)} c="#FFFFFF" o={0.9} />;
      })}
      <Persos lieu="draft" data={data} T={T} frame={frame} cam={cam} teinte={teinte} retouche={retouche} portee={400} />
    </>
  );
};
