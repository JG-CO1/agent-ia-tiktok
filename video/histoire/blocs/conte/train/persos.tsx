/**
 * « Dans ce train de nuit… » — personnages dessinés : avatar en blocs + accessoires propres à chacun (contrôleur : boutons dorés, galon, épaulettes, sifflet à chaîne ;
 * père : tempes grises ; Noé : moufle qui dépasse de la poche), objets tenus (moufle, ticket, couverture + pain, paquet du bébé).
 */
import React from "react";
import { Avatar, Bloc, type Teinte } from "../../avatar";
import type { ActeurH } from "../hopital/histoire";
import type { DonneesTrain } from "./histoire";
import { MoufleMain, Paquet, Tas, TicketMain } from "./objets";

const Habits: React.FC<{ id: string; t: Teinte; zone: "corps" | "tete" }> = ({ id, t, zone }) => {
  if (zone === "corps") {
    if (id === "ctrl") return (
      <>
        {[0.82, 0.6, 0.38, 0.16].map((y) => (
          <Bloc key={y} p={[0.1, y, 0.245]} s={[0.09, 0.09, 0.03]} c="#E8C050" t={t} brut />
        ))}
        <Bloc p={[0, 0.5, 0.236]} s={[0.05, 0.98, 0.02]} c="#142040" t={t} />
        <Bloc p={[0, 0.06, 0.0]} s={[0.96, 0.1, 0.5]} c="#14161C" t={t} />
        <Bloc p={[0, 0.06, 0.25]} s={[0.14, 0.12, 0.04]} c="#E8C050" t={t} brut />
        {[-1, 1].map((s) => (
          <Bloc key={s} p={[s * 0.44, 0.97, 0]} s={[0.26, 0.07, 0.34]} c="#E8C050" t={t} brut />
        ))}
        {/* chaîne et sifflet : à droite de la poitrine (côté de la main droite) */}
        <Bloc p={[-0.18, 0.78, 0.25]} s={[0.04, 0.34, 0.02]} c="#C9CED8" t={t} r={[0, 0, -0.45]} />
        <Bloc p={[-0.26, 0.56, 0.27]} s={[0.26, 0.11, 0.1]} c="#DDE3EC" t={t} brut />
        <Bloc p={[-0.19, 0.56, 0.31]} s={[0.1, 0.09, 0.1]} c="#B0B8C6" t={t} />
      </>
    );
    if (id === "pere") return (
      <>
        <Bloc p={[0, 0.82, 0.24]} s={[0.4, 0.06, 0.03]} c="#F2F2F2" t={t} />
        <Bloc p={[0.28, 0.5, 0.245]} s={[0.2, 0.2, 0.03]} c="#D8DEE8" t={t} />
        <Bloc p={[0.28, 0.5, 0.26]} s={[0.1, 0.1, 0.02]} c="#B8343A" t={t} />
      </>
    );
    if (id === "noe") return (
      <>
        <Bloc p={[0.4, 0.15, 0.245]} s={[0.22, 0.18, 0.04]} c="#232C42" t={t} />
        <Bloc p={[0.4, 0.27, 0.25]} s={[0.1, 0.14, 0.04]} c="#D6302B" t={t} brut />
        <Bloc p={[0, 0.52, 0.236]} s={[0.04, 0.98, 0.02]} c="#1C2438" t={t} />
        <Bloc p={[0, 0.98, 0.2]} s={[0.56, 0.1, 0.3]} c="#3A4666" t={t} />
      </>
    );
    if (id === "jeune") return (
      <>
        {[0.78, 0.52, 0.26].map((y) => (
          <Bloc key={y} p={[0.1, y, 0.245]} s={[0.09, 0.09, 0.03]} c="#E8C050" t={t} brut />
        ))}
        <Bloc p={[0, 0.98, 0.15]} s={[0.7, 0.1, 0.4]} c="#1C2A48" t={t} />
      </>
    );
    return null;
  }
  // tête (origine au pivot, le visage est à z ≈ 0,4)
  if (id === "ctrl") return (
    <>
      <Bloc p={[0, 0.92, 0.04]} s={[0.96, 0.1, 0.98]} c="#14203E" t={t} />
      <Bloc p={[0, 0.94, 0.5]} s={[0.96, 0.07, 0.3]} c="#0E1530" t={t} />
      <Bloc p={[0, 0.9, 0.5]} s={[0.96, 0.12, 0.06]} c="#B8343A" t={t} />
      <Bloc p={[0, 1.02, 0.5]} s={[0.2, 0.2, 0.04]} c="#E8C050" t={t} brut />
      <Bloc p={[0, 0.22, 0.4]} s={[0.4, 0.07, 0.05]} c="#8A8A92" t={t} />
    </>
  );
  if (id === "pere") return (
    <>
      <Bloc p={[0.485, 0.58, -0.02]} s={[0.06, 0.34, 0.6]} c="#BEBEC8" t={t} />
      <Bloc p={[-0.485, 0.58, -0.02]} s={[0.06, 0.34, 0.6]} c="#BEBEC8" t={t} />
      <Bloc p={[0, 0.2, 0.395]} s={[0.4, 0.08, 0.04]} c="#8A7A6E" t={t} />
    </>
  );
  if (id === "jeune") return (
    <>
      <Bloc p={[0, 0.92, 0.04]} s={[0.96, 0.1, 0.98]} c="#1C2A48" t={t} />
      <Bloc p={[0, 0.94, 0.5]} s={[0.96, 0.07, 0.3]} c="#141E36" t={t} />
    </>
  );
  return null;
};

export type LiteH = { id: string; a: ActeurH };
export const Perso: React.FC<{ l: LiteH; frame: number; t: Teinte; T: number; data: DonneesTrain }> = ({ l, frame, t, T, data }) => {
  const { a, id } = l;
  const ev = data.ev;
  const objet = a.objet ?? "";
  const noe = id === "noe";
  // scène 2 : Noé montre ce qu'il a sur lui (la moufle à gauche, le ticket à droite)
  const montre = noe && T >= ev.moufle - 0.25 && T < ev.s2 + 0.3;
  const mainG = montre || (noe && objet === "moufle") ? <MoufleMain t={t} /> : undefined;
  const mainD = noe && T >= ev.ticket - 0.3 && T < ev.s2 + 0.3 ? <TicketMain /> : undefined;
  const y = a.pose.y ?? 0;
  return (
    <Avatar p={a.p} ry={a.ry} pose={a.pose} tenue={a.tenue} emotion={a.emotion} frame={frame} graine={a.graine} teinte={t} echelle={a.echelle} sansClin={a.sansClin} clinRapide={a.clinRapide} rx={a.rx} mainG={mainG} mainD={mainD}>
      {objet === "tas" && <group position={[0, 1.55 + y, 0.95]}><Tas t={t} /></group>}
      {objet === "pain" && <group position={[0, 1.6 + y, 0.9]}><Tas t={t} pain /></group>}
      {objet === "paquet" && <group position={[0, 1.55 + y, 0.85]}><Paquet t={t} /></group>}
      <group position={[0, 0.95 + y, 0]}>
        <group rotation={[a.pose.torse ?? 0, 0, 0]}>
          <Habits id={id} t={t} zone="corps" />
          <group position={[0, 1.0, 0]} rotation={[a.pose.tete?.[1] ?? 0, a.pose.tete?.[0] ?? 0, 0, "YXZ"]}>
            <Habits id={id} t={t} zone="tete" />
          </group>
        </group>
      </group>
    </Avatar>
  );
};
