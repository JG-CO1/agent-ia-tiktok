/**
 * « Le contrôle technique des excuses » (humour) — le décor dynamique : la rue en plein jour, la citadine jaune du héros arrêtée à la barrière, la file qui s'allonge derrière,
 * le poste de contrôle (tampon, formulaires, pile qui grandit, imprimante, écran cathodique, banderole « ARTICLE 12 », classeur vide, certificat doré / facture), le feu « témoin »,
 * les oiseaux, les deux personnages, et les calques d'écran (titre, compteur « INFRACTIONS : n », bulle de pensée, lettres du cri, « 4 800 € »). Aucun logo, aucune marque.
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Bloc, type Teinte } from "../../avatar";
import { Ombre, Zone, type EtatConte } from "../lib";
import { BANDEROLE, ECRAN, GYRO, PERCHOIRS, construireMonde, type Panneau } from "./monde";
import {
  E, ENCRE, FEUILLE, FORM, IMPR, ORDI, PILE, PI, type DonneesE,
  classeur, dernierCoup, dernierTampon, enParole, fen, feuille, file, formulaire, gags, impression, infractions, k01, parle, pile, portiere, tampon, tamponAuRepos, vols, zVoiture,
} from "./histoire";
import { OmbreActeur, PersoDessin, affAgent, affHeros, busteMonde, tetePos } from "./persos";
import { mainPos } from "./poses";
import { Barre, Citadine, Classeur, Colle, Feu, Gouttes, Gyro, Oiseaux, Onoma, Papier, Pouf, Rafale, Soleil, Sp, Tampon, Telephone, Vapeur, VoitureFile, type CamP } from "./objets";
import {
  texArticle, texBulleChien, texCertificat, texCiel, texCompteur, texEnseigne, texEnseigne2, texFacture, texFormulaire, texImpact, texLueur, texOnoma, texOrdi, texTexteEcran, texZone30,
  type LigneTexte, type ModeEcran,
} from "./toile";
import { alea } from "../../maths";

const TEINTE_J: Teinte = [1.05, 1.0, 0.95];
const TEINTE_L: Teinte = [1.25, 1.18, 1.0];
const TEINTE_P: Teinte = [1.06, 1.02, 0.97];
const PLAT: V3 = [-PI / 2, 0, 0];

// ------------------------------------------------------------------ Panneaux fixes
function texPanneau(p: Panneau): THREE.Texture {
  switch (p.tex) {
    case "enseigne": return texEnseigne2("CONTRÔLE TECHNIQUE", "DES EXCUSES", "#2F4F8F", "#FFFFFF", "#F4C20D");
    case "zone30": return texZone30();
    default: return texEnseigne("CONTRÔLE DES EXCUSES", "#2F4F8F", "#FFFFFF", { w: 1024, h: Math.round((1024 * p.h) / p.w), bord: "#F4C20D" });
  }
}
const Panneaux: React.FC<{ liste: Panneau[] }> = ({ liste }) => (
  <>
    {liste.map((p, i) => (
      <mesh key={i} position={p.p} rotation={[0, p.ry ?? 0, 0]} renderOrder={2}>
        <planeGeometry args={[p.w, p.h]} />
        <meshBasicMaterial map={texPanneau(p)} transparent={!!p.alpha} toneMapped={false} polygonOffset polygonOffsetFactor={-2} />
      </mesh>
    ))}
  </>
);

// ------------------------------------------------------------------ Ciel et nuages cubiques
const Ciel: React.FC<{ cam: V3; T: number }> = ({ cam, T }) => (
  <group position={[cam[0], 0, cam[2]]}>
    <mesh position={[0, 500, 0]} renderOrder={-30}>
      <cylinderGeometry args={[420, 420, 1200, 32, 1, true]} />
      <meshBasicMaterial map={texCiel()} side={THREE.BackSide} fog={false} depthWrite={false} toneMapped={false} />
    </mesh>
    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
      const a = (i / 10) * PI * 2 + 0.4;
      const r = 260 + (i % 3) * 30;
      return (
        <group key={i} position={[Math.sin(a) * r + Math.sin(T * 0.05 + i) * 5, 80 + (i % 4) * 14, Math.cos(a) * r]} rotation={[0, a, 0]}>
          <mesh>
            <boxGeometry args={[46, 8, 14]} />
            <meshBasicMaterial color="#FFFFFF" fog={false} toneMapped={false} />
          </mesh>
          <mesh position={[-9, 6, 0]}>
            <boxGeometry args={[24, 8, 12]} />
            <meshBasicMaterial color="#FFFFFF" fog={false} toneMapped={false} />
          </mesh>
          <mesh position={[11, 5, 1]}>
            <boxGeometry args={[18, 7, 11]} />
            <meshBasicMaterial color="#F4FAFF" fog={false} toneMapped={false} />
          </mesh>
        </group>
      );
    })}
  </group>
);

// ------------------------------------------------------------------ Le bureau : formulaire, pile, feuilles qui volent, tampon, imprimante, écran, banderole, classeur, certificat
const Bureau: React.FC<{ d: DonneesE; T: number }> = ({ d, T }) => {
  const ev = d.ev;
  const nCoups = (k: number) => gags(ev).find((g) => g.k === k)?.coups.length ?? 1;
  const fm = formulaire(ev, T);
  const pl = pile(ev, T);
  const tp = tampon(ev, T);
  const dc = dernierCoup(ev, T);
  const im = impression(ev, T);
  const f = feuille(ev, T);
  const cl = classeur(ev, T);
  // pile des formulaires tamponnés : des liasses légèrement décalées, qui tanguent quand elle est haute
  const seg = 0.26;
  const nSeg = Math.ceil(pl.h / seg - 1e-6);
  const haut = pl.h > 1.2 ? 1 : 0;
  const decal = (y: number) => Math.sin(T * 2.3) * 0.02 * haut * y * y + 0.03 * y * haut;
  // l'écran
  const uT = T - dernierTampon(ev, T);
  const mode: ModeEcran = T >= ev.vert ? "innocent" : enParole(d, "ordinateur", T) ? "parle" : uT >= 0 && uT < 0.7 ? "alerte" : "veille";
  const texE = texOrdi(mode, mode === "parle" ? parle(d, "ordinateur", T) : 0, mode === "veille" ? Math.floor(T * 1.5) % 4 : mode === "parle" ? Math.floor(T * 5) % 4 : mode === "alerte" ? Math.floor(T * 8) % 2 : 0, T < ev.resultat - 0.06 ? "ANALYSE TERMINÉE" : "RÉSULTAT :");
  // la banderole tombe d'un coup et rebondit
  const uB = T - ev.article + 0.12;
  const yB = BANDEROLE.y + 3.4 * (1 - k01(uB, 0, 0.26)) + (uB > 0.26 ? 0.18 * Math.exp(-(uB - 0.26) * 7) * Math.abs(Math.sin((uB - 0.26) * 17)) : 0);
  // le souffle du cri : les formulaires s'envolent
  const uS = T - ev.souffle;
  return (
    <>
      <Papier p={[FORM.x, FORM.y + 0.004, FORM.z]} r={PLAT} w={FORM.w} h={FORM.h} map={texFormulaire(fm.empreinte, fm.n, fm.dossier)} />
      {Array.from({ length: nSeg }, (_, i) => {
        const y0 = i * seg;
        const hh = Math.min(seg, pl.h - y0);
        return <Bloc key={i} p={[PILE.x + decal(y0 + hh / 2) + (alea(i * 3.3) - 0.5) * 0.05, PILE.y + y0 + hh / 2, PILE.z + (alea(i * 5.1) - 0.5) * 0.05]} s={[1.1, hh - 0.012, 1.45]} c={i % 2 ? "#F4F4F8" : "#E4E8F0"} r={[0, (alea(i * 7.7) - 0.5) * 0.14, 0]} />;
      })}
      {pl.h > 0.01 && <Papier p={[PILE.x + decal(pl.h), PILE.y + pl.h + 0.004, PILE.z]} r={PLAT} w={1.08} h={1.42} map={texFormulaire(pl.k, nCoups(pl.k), false)} />}
      {vols(ev).map((v, i) => {
        const u = (T - v.t0) / v.dur;
        if (u <= 0 || u >= 1) return null;
        const p: V3 = [FORM.x + (PILE.x - FORM.x) * u, FORM.y + (PILE.y + v.h - FORM.y) * u + (0.5 + v.h * 0.25) * Math.sin(u * PI), FORM.z + (PILE.z - FORM.z) * u];
        return <Papier key={i} p={p} r={[-PI / 2, 0, -u * PI * 2]} w={FORM.w} h={FORM.h} map={texFormulaire(v.k, nCoups(v.k), false)} />;
      })}
      {uS > 0 && uS < 2.8 && Array.from({ length: 18 }, (_, i) => {
        const a = alea(i * 2.3 + 1);
        const b = alea(i * 4.1 + 2);
        const c = alea(i * 6.7 + 3);
        const u = Math.max(0, uS - i * 0.012);
        const p: V3 = [PILE.x + (2.6 + 4.5 * a) * u, PILE.y + 0.15 + 2.7 * (i / 17) + (1.6 + 2.6 * b) * u - 1.5 * u * u + 0.25 * Math.sin(u * 9 + i), PILE.z + (c - 0.6) * 3.2 * u];
        return <Papier key={`s${i}`} p={p} r={[-PI / 2 + u * (3 + 5 * a), u * (2 + 4 * b), u * (4 * c - 2)]} w={FORM.w} h={FORM.h} map={texFormulaire(i % 3 === 0 ? 1 + (i % 6) : 0, 1, false)} />;
      })}
      {/* tampon, éclat d'impact */}
      {tp.visible && <Tampon p={tp.p} ech={tp.ech} />}
      {tamponAuRepos(ev, T) && <Tampon p={ENCRE} />}
      {dc && T - dc.t < 0.16 && !dc.g.doux && (
        <Sp p={[tp.p[0], tp.p[1] + 0.25, tp.p[2] + 0.1]} s={(1.7 + 6 * (T - dc.t)) * (dc.g.geant ? 1.9 : 1)} map={texImpact()} o={1 - (T - dc.t) / 0.16} ordre={47} test={false} />
      )}
      {dc && dc.g.geant && <Pouf p={[FORM.x, FORM.y + 0.3, FORM.z]} u={T - dc.t} dur={0.6} s={2.6} />}
      {/* imprimante : la copie qui sort, la dernière copie dans le bac */}
      {im.bac > 0 && T < ev.s6 - 0.3 && <Papier p={[IMPR.x + 0.02, IMPR.y + 0.4 + 0.004 * im.bac, IMPR.z + 0.66]} r={[-PI / 2, 0, 0.06]} w={0.8} h={1.05} map={texFormulaire(Math.min(7, im.bac + 1), 1, false)} />}
      {im.u >= 0 && <Papier p={[IMPR.x + Math.sin(T * 60) * 0.008, IMPR.y + 0.425, IMPR.z + 0.66 - 0.8 * (1 - im.u)]} r={PLAT} w={0.8} h={1.05} map={texFormulaire(im.k, nCoups(im.k), false)} />}
      {/* écran cathodique */}
      <group position={[ORDI.x, ORDI.y, ORDI.z]} rotation={[0, ORDI.ry, 0]}>
        <mesh position={[0, ECRAN.y, ECRAN.z]} renderOrder={3}>
          <planeGeometry args={[ECRAN.w, ECRAN.h]} />
          <meshBasicMaterial map={texE} toneMapped={false} polygonOffset polygonOffsetFactor={-2} />
        </mesh>
        {mode === "innocent" && <Sp p={[0, ECRAN.y, ECRAN.z + 0.3]} s={3.6 + 0.3 * Math.sin(T * 6)} map={texLueur()} c="#5CFF8A" o={0.45} ordre={33} add test={false} />}
      </group>
      <Rafale p={[ORDI.x - 0.4, ORDI.y + 2.3, ORDI.z + 0.5]} u={T - ev.vert} dur={2.4} n={110} seed={7} vit={5.5} grav={8} taille={0.17} ouverture={1.1} />
      {/* banderole « ARTICLE 12 » */}
      {uB > 0 && (
        <>
          <Papier p={[BANDEROLE.x, yB, BANDEROLE.z]} w={BANDEROLE.w} h={BANDEROLE.h} map={texArticle()} />
          <Bloc p={[BANDEROLE.x, yB + BANDEROLE.h / 2 + 0.06, BANDEROLE.z]} s={[BANDEROLE.w + 0.2, 0.14, 0.14]} c="#3F4B5B" />
        </>
      )}
      <Classeur leve={cl.leve} ouvert={cl.ouvert} />
      {f.visible && <Papier p={f.p} r={f.r} w={FEUILLE.w} h={FEUILLE.h} map={texCertificat(T >= ev.tCert)} verso={texFacture()} ordre={4} decal={3} />}
    </>
  );
};

// ------------------------------------------------------------------ Calques d'écran
const TITRE: LigneTexte[] = [[["CONTRÔLE TECHNIQUE", "#FFFFFF"]], [["DES EXCUSES", "#FFD23F"]]];
const CRI: LigneTexte[] = [[["MAIS JE SUIS", "#FFFFFF"]], [["JUSTE EN", "#FFFFFF"]], [["RETARD !", "#FF3B30"]]];
const EUROS: LigneTexte[] = [[["4 800 €", "#FF3B30"]]];
type Drapeaux = { bulle?: boolean; lettres?: boolean; euros?: boolean; sansHud?: boolean };
const Calques: React.FC<{ d: DonneesE; T: number; cam: CamP; x: Drapeaux }> = ({ d, T, cam, x }) => {
  const ev = d.ev;
  const pop = (u: number, a = 0.45) => (u < 0 ? 0 : u < 0.1 ? 0.5 + (u / 0.1) * (0.5 + a) : 1 + a * Math.exp(-(u - 0.1) * 9));
  const out: React.ReactNode[] = [];
  if (T >= ev.compteur && !x.sansHud) {
    const c = texCompteur(infractions(ev, T));
    const u = Math.min(T - ev.compteur, T - dernierTampon(ev, T));
    out.push(<Colle key="hud" cam={cam} map={c.tex} hw={c.hw} sy={0.105} w={0.6 * pop(u, 0.3)} ordre={91} />);
  }
  if (x.bulle && T >= ev.bulle && T < ev.bullePop) {
    const b = texBulleChien(Math.floor(T * 5) % 2);
    out.push(<Colle key="bulle" cam={cam} map={b.tex} hw={b.hw} sx={0.62} sy={0.215 + 0.004 * Math.sin(T * 4)} w={0.6 * pop(T - ev.bulle, 0.15)} />);
  }
  if (x.bulle && T >= ev.bullePop && T < ev.bullePop + 0.2) {
    const u = (T - ev.bullePop) / 0.2;
    const b = texBulleChien(0);
    out.push(<Colle key="bulle" cam={cam} map={b.tex} hw={b.hw} sx={0.62} sy={0.215} w={0.6 * (1 + 0.45 * u)} o={1 - u} />);
    const pp = texOnoma("POP !", "#FFFFFF");
    out.push(<Colle key="pop" cam={cam} map={pp.tex} hw={1 / pp.ratio} sx={0.62} sy={0.215} w={0.42 * pop(u * 0.2, 0.3)} rot={-0.1} ordre={92} />);
  }
  if (x.lettres) {
    const n = [ev.s5, d.mot(5, 3), d.mot(5, 5)].filter((t) => T >= t - 0.03).length;
    if (n > 0) {
      const t = texTexteEcran(`x-cri|${n}`, CRI, n);
      out.push(<Colle key="cri" cam={cam} map={t.tex} hw={t.hw} sx={0.5 + Math.sin(T * 71) * 0.012} sy={0.105 + 0.045 * n + Math.sin(T * 53) * 0.006} w={0.9} rot={Math.sin(T * 37) * 0.025} />);
    }
  }
  if (x.euros) {
    const t = texTexteEcran("x-euros", EUROS, 1);
    out.push(<Colle key="euros" cam={cam} map={t.tex} hw={t.hw} sy={0.15} w={1.5 * pop(T - ev.pour + 0.06, 0.3)} rot={-0.04 + Math.sin(T * 31) * 0.01} />);
  }
  return <>{out}</>;
};

// ------------------------------------------------------------------ Le monde
export const MondeExcuses: React.FC<{ e: EtatConte; frame: number; data: DonneesE | unknown }> = ({ e, frame, data }) => {
  const d = E({ data });
  const ev = d.ev;
  const T = frame / 30;
  const fr = Math.round(frame);
  const M = construireMonde();
  const cam: CamP = { pos: e.cam.pos, look: e.cam.look, fov: e.cam.fov };
  const x = e as EtatConte & Drapeaux;
  const agent = affAgent(d, T);
  const heros = affHeros(d, T);
  const hh = tetePos(heros);
  const zV = zVoiture(ev, T);
  const angB = 1.3 * (1 - k01(T, 0.02, 0.2)) + (T > 0.2 ? 0.14 * Math.exp(-(T - 0.2) * 8) * Math.abs(Math.sin((T - 0.2) * 20)) : 0);
  const kFeu = k01(T, ev.penche, ev.penche + 0.4) * (1 - k01(T, ev.souffle, ev.souffle + 0.15));
  const rouge = 1 + 0.6 * fen(T, ev.tres - 0.1, ev.tres + 0.15, ev.retard3 - 0.2, ev.retard3);
  const uG = T - dernierTampon(ev, T);
  const main = heros.telephone ? busteMonde(heros, heros.pose, mainPos(heros.pose.brasG, 1)) : null;
  return (
    <>
      <Ciel cam={cam.pos} T={T} />
      <Soleil cam={[cam.pos[0] + (0.18 - 0.34) * 330, cam.pos[1] + (0.93 - 0.5) * 330, cam.pos[2] + (-0.32 + 0.8) * 330]} T={T} o={1} />
      <Zone g={M.scene.ext} t={TEINTE_J} />
      <Zone g={M.scene.lum} t={TEINTE_L} />
      <Panneaux liste={M.panneaux} />
      {/* la citadine du héros, la file qui s'allonge */}
      <group position={[0, 0, zV]}>
        <Citadine porte={portiere(ev, T)} T={T} moteur={T < ev.moteur} />
      </group>
      <Bloc p={[0, 0.045, zV - 0.3]} s={[4.3, 0.02, 6.4]} c="#000000" opacite={0.2} />
      {file(ev, T).map((v) => (
        <React.Fragment key={v.i}>
          <group position={[v.i % 2 ? 0.14 : -0.16, 0, v.z]}>
            <VoitureFile couleur={v.couleur} T={T} roule={v.z < -9.5 - 6.7 * v.i} klaxon={v.klaxon} />
          </group>
          <Bloc p={[0, 0.045, v.z]} s={[4.1, 0.02, 6.5]} c="#000000" opacite={0.2} />
        </React.Fragment>
      ))}
      <Onoma p={[1.9, 4.3, -8.6]} texte="TUUUT !" u={T - ev.klaxon1} dur={0.5} s={2.0} fond="#7FD0FF" rot={0.08} />
      <Barre ang={angB} />
      <Feu k={kFeu} rouge={rouge} T={T} />
      <Gyro p={GYRO} on={uG >= 0 && uG < 0.9 ? 1 : 0} T={T} />
      <Oiseaux bases={PERCHOIRS} u={T - ev.souffle} T={T} />
      <Bureau d={d} T={T} />
      {/* les deux personnages */}
      <PersoDessin a={agent} frame={fr} t={TEINTE_P} />
      <OmbreActeur a={agent} />
      <PersoDessin a={heros} frame={fr} t={TEINTE_P} />
      {!heros.assis && <Ombre x={heros.p[0]} z={heros.p[2]} y={0.06} r={0.85} o={0.3} etire={1.3} angle={-0.5} />}
      {heros.vapeur > 0.05 && <Vapeur p={[hh[0], hh[1] + 0.15, hh[2]]} T={T} k={Math.min(1, heros.vapeur)} s={0.62} />}
      {heros.sueur > 0.05 && <Gouttes p={[hh[0], hh[1] + 0.3, hh[2]]} T={T} k={heros.sueur} s={0.42} g={1} />}
      {main && <Telephone p={[main[0], main[1] + 0.22, main[2] + 0.12]} r={[0, 0.45, 0]} />}
      <Pouf p={[hh[0] + 0.9, hh[1] + 1.25, hh[2] + 0.5]} u={T - ev.bullePop} dur={0.45} s={2.0} />
      <Onoma p={[agent.p[0] + 0.3, 4.55, agent.p[2] + 0.6]} texte="TRIIIT !" u={T - 0.08} dur={0.85} s={1.5} fond="#7FD0FF" rot={-0.06} />
      <Calques d={d} T={T} cam={cam} x={x} />
    </>
  );
};

export const cielExcuses = (e?: EtatConte) => e?.ciel ?? "#8EC9F5";
