/**
 * « Dans cette ville, tout le monde s'appelle Bakoutoubo… sauf moi » (humour) — le monde, en mode cinéma. Huit décors (école, club de sport, supermarché,
 * mairie, hôpital, cinéma, aéroport, avion) : seul le décor du plan courant est dessiné (`e.lieu`), avec SA lumière : une lumière principale à ombres portées
 * (soleil par les fenêtres, verrière, plafonnier), une ambiance ciel/sol, des reflets d'environnement et quelques lampes ponctuelles sans ombre.
 * Les surfaces émissives (néons, enseignes, écrans, « STOP ! ») sont les seules à dépasser le seuil du bloom.
 */
import React, { useMemo } from "react";
import { AmbianceCine, EnvCine, SoleilCine } from "../../cinema";
import type { EtatConte } from "../lib";
import { acteurs, type DonneesB } from "./histoire";
import { accessoires, decor } from "./monde";
import { Dessin, liste, repereEcran, type Liste } from "./objets";
import { figure } from "./persos";
import { texAccroche } from "./toile";

/** État d'un plan de ce monde : `lieu` 0..7 ; `texte` = apparition (0..1) du texte d'accroche collé à la caméra. */
export type EtatB = EtatConte & { lieu: number; texte?: number };

const Lumieres: React.FC<{ lieu: number }> = ({ lieu }) => {
  switch (lieu) {
    case 0: // école : soleil du matin par les fenêtres de gauche
      return (
        <>
          <AmbianceCine ciel="#FFF6E6" sol="#B08A5E" i={0.82} />
          <EnvCine i={0.35} />
          <SoleilCine pos={[-19, 12.5, 7.5]} cible={[0, 0.5, 3]} couleur="#FFEFD2" i={3.7} zone={15} portee={60} />
          <pointLight position={[0, 5.6, -4.5]} color="#FFE9C8" intensity={22} distance={22} decay={2} />
          <pointLight position={[0, 5.6, 7]} color="#FFE9C8" intensity={22} distance={22} decay={2} />
        </>
      );
    case 1: // club de sport : néons blancs, jour par les impostes
      return (
        <>
          <AmbianceCine ciel="#EEF0FF" sol="#4A4850" i={0.8} />
          <EnvCine i={0.45} />
          <SoleilCine pos={[-17, 13, 4]} cible={[0, 0, 0.5]} couleur="#FFF6EA" i={2.5} zone={13} portee={60} />
          <pointLight position={[0, 5.6, -4]} color="#F4F7FF" intensity={36} distance={22} decay={2} />
          <pointLight position={[0, 5.6, 4.5]} color="#F4F7FF" intensity={36} distance={22} decay={2} />
        </>
      );
    case 2: // supermarché : lumière zénithale blanche, sol ciré
      return (
        <>
          <AmbianceCine ciel="#FFFFFF" sol="#EFE4CC" i={0.62} />
          <EnvCine i={0.4} />
          <SoleilCine pos={[4, 24, 5]} cible={[0, 0, -4]} couleur="#FFFDF6" i={1.5} zone={15} portee={60} rayon={3.2} />
          <pointLight position={[0, 5.2, -9]} color="#FFFFFF" intensity={12} distance={24} decay={2} />
          <pointLight position={[0, 5.2, 2]} color="#FFFFFF" intensity={14} distance={24} decay={2} />
        </>
      );
    case 3: // mairie : grandes fenêtres, lustre doré
      return (
        <>
          <AmbianceCine ciel="#FFF1DC" sol="#7A5234" i={0.85} />
          <EnvCine i={0.45} />
          <SoleilCine pos={[-21, 16, 4]} cible={[0, 0, 1]} couleur="#FFE6BC" i={3.2} zone={15} portee={70} />
          <pointLight position={[0, 7.4, 1]} color="#FFD9A0" intensity={70} distance={30} decay={2} />
          <pointLight position={[0, 4.6, -2.2]} color="#FFE2B8" intensity={7} distance={14} decay={2} />
        </>
      );
    case 4: // hôpital : clair et net, soleil rayé par les stores
      return (
        <>
          <AmbianceCine ciel="#F6FBFF" sol="#E9E4D8" i={0.72} />
          <EnvCine i={0.4} />
          <SoleilCine pos={[20, 9.5, 3]} cible={[0, 0, 0]} couleur="#FFF6E4" i={2.6} zone={13} portee={60} />
          <pointLight position={[-4.5, 4.9, 1]} color="#F2F7FF" intensity={10} distance={20} decay={2} />
          <pointLight position={[4.5, 4.9, 1]} color="#F2F7FF" intensity={10} distance={20} decay={2} />
          <pointLight position={[-5.2, 4.0, -4.5]} color="#3BFFA0" intensity={4} distance={8} decay={2} />
        </>
      );
    case 5: // cinéma : le soir, ampoules chaudes, affiche rétro-éclairée
      return (
        <>
          <AmbianceCine ciel="#8A5878" sol="#3A1626" i={0.55} />
          <EnvCine i={0.3} />
          <SoleilCine pos={[3, 16, 7]} cible={[0, 0, -3]} couleur="#FFD2A0" i={1.25} zone={11} portee={50} rayon={3} />
          <pointLight position={[0, 5.6, -1.2]} color="#FFC878" intensity={26} distance={18} decay={2} />
          <pointLight position={[0, 4.9, -6.6]} color="#FFC878" intensity={8} distance={10} decay={2} />
          <pointLight position={[5.2, 4.6, -5.6]} color="#FF9A5A" intensity={24} distance={14} decay={2} />
          <pointLight position={[-5.7, 2.6, -4.4]} color="#FFD45A" intensity={10} distance={9} decay={2} />
          <pointLight position={[0, 3.6, 5.5]} color="#9A8AD8" intensity={16} distance={16} decay={2} />
        </>
      );
    case 6: // aéroport : hall inondé de soleil par la façade vitrée
      return (
        <>
          <AmbianceCine ciel="#EEF4FF" sol="#CFC7B9" i={0.85} />
          <EnvCine i={0.55} />
          <SoleilCine pos={[-27, 21, 11]} cible={[0, 0, 0]} couleur="#FFF2DC" i={3.0} zone={23} portee={90} />
        </>
      );
    default: // avion : coucher de soleil rose et or par les hublots de gauche
      return (
        <>
          <AmbianceCine ciel="#FFDCCB" sol="#6A4A52" i={0.8} />
          <EnvCine i={0.4} />
          <SoleilCine pos={[-17, 6.4, -8]} cible={[0, 1.7, -3.5]} couleur="#FFAA70" i={3.6} zone={10} portee={50} />
          <pointLight position={[0, 3.9, -6.5]} color="#FFE2B0" intensity={10} distance={12} decay={2} />
          <pointLight position={[0, 3.9, 2.5]} color="#FFE2B0" intensity={10} distance={12} decay={2} />
        </>
      );
  }
};

export const MondeBakoutoubo: React.FC<{ e: EtatConte; frame: number; data: unknown }> = ({ e, frame, data }) => {
  const d = data as DonneesB;
  const T = frame / 30;
  const lieu = (e as EtatB).lieu ?? 0;
  const fixe = decor(lieu);
  const mobile = useMemo(() => {
    const L: Liste = liste();
    for (const a of acteurs(d, T, lieu)) figure(L, a, T);
    const A = accessoires(d, T, lieu);
    for (const b of A.b) L.b.push(b);
    for (const p of A.p) L.p.push(p);
    return L;
  }, [d, T, lieu]);
  const k = (e as EtatB).texte ?? 0;
  const accroche = useMemo(() => {
    const L: Liste = liste();
    if (k > 0.01) L.p.push({ m: repereEcran(e.cam, 2, 0.5, 0.205 + 0.02 * (1 - k), 0.84 * (0.9 + 0.1 * k), 1024 / 400), tex: texAccroche(), brut: 1.0, alpha: true, opac: Math.round(k * 10) / 10, dessus: true });
    return L;
  }, [e.cam, k]);
  return (
    <>
      <Lumieres lieu={lieu} />
      <Dessin key={`fixe${lieu}`} l={fixe} />
      <Dessin l={mobile} />
      <Dessin l={accroche} />
    </>
  );
};

export const cielBakoutoubo = (e?: EtatConte) => e?.ciel ?? "#8EC9F5";
