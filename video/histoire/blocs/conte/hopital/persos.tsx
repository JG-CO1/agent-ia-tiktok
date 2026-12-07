/**
 * « Dans cet hôpital… » — personnages dessinés : avatar en blocs + accessoires propres à chacun (pyjama rayé, plâtre de Lila, sarrau et stéthoscope du docteur, queue-de-cheval
 * de maman…), bracelet lisible au poignet gauche (il s'allume avec `lueur`), objets tenus (plateau, stylo, lampe, clé, dossier, note, dessin), fauteuil roulant,
 * maman maigre (corps aminci sans cisaillement).
 */
import React from "react";
import * as THREE from "three";
import { Avatar, Bloc, type Teinte } from "../../avatar";
import { Bracelet, Cle, Dessin, Dossier, Eclat, Fauteuil, Feuille, Lampe, Plateau, Stylo } from "./objets";
import { BR, MOT_BR_NAR, lueur, poignetG, rouleEtiquette, type ActeurH, type DonneesHopital } from "./histoire";

const PI = Math.PI;
const S: Record<string, true> = { nar: true, bb: true };

const Habits: React.FC<{ id: string; t: Teinte; zone: "corps" | "tete" }> = ({ id, t, zone }) => {
  if (zone === "corps") {
    if (S[id]) return (
      <>
        {[0.12, 0.34, 0.56, 0.78].map((y) => (
          <Bloc key={y} p={[0, y, 0]} s={[0.945, 0.07, 0.475]} c="#5F8FC4" t={t} />
        ))}
        <Bloc p={[0, 0.98, 0.0]} s={[0.5, 0.06, 0.5]} c="#7FA8D8" t={t} />
      </>
    );
    if (id === "doc") return (
      <>
        <Bloc p={[0, 0.78, 0.245]} s={[0.46, 0.06, 0.03]} c="#2A2A2A" t={t} />
        <Bloc p={[-0.12, 0.55, 0.25]} s={[0.05, 0.5, 0.03]} c="#2A2A2A" t={t} />
        <Bloc p={[0.12, 0.55, 0.25]} s={[0.05, 0.5, 0.03]} c="#2A2A2A" t={t} />
        <Bloc p={[0, 0.34, 0.255]} s={[0.12, 0.12, 0.03]} c="#9FB8C4" t={t} />
        <Bloc p={[0.28, 0.5, 0.25]} s={[0.2, 0.16, 0.03]} c="#E8E4D8" t={t} />
      </>
    );
    if (id === "chir") return <Bloc p={[0, 0.2, 0.0]} s={[0.96, 0.14, 0.5]} c="#5FA88C" t={t} />;
    if (id === "maman" || id === "mamanS") return <Bloc p={[0, 0.62, 0.25]} s={[0.36, 0.3, 0.03]} c="#BFD9E4" t={t} />;
    if (id === "mamie") return <Bloc p={[0, 0.9, 0.0]} s={[1.0, 0.16, 0.54]} c="#E6C88A" t={t} />;
    if (/^inf/.test(id)) return (
      <>
        <Bloc p={[0.2, 0.6, 0.245]} s={[0.2, 0.2, 0.03]} c="#FFFFFF" t={t} />
        <Bloc p={[0.2, 0.6, 0.26]} s={[0.12, 0.04, 0.02]} c="#E8453A" t={t} />
        <Bloc p={[0.2, 0.6, 0.26]} s={[0.04, 0.12, 0.02]} c="#E8453A" t={t} />
      </>
    );
    return null;
  }
  // tête : l'origine est le pivot de la tête, le visage est à z ≈ 0,4
  if (id === "maman" || id === "mamanS") return (
    <>
      <Bloc p={[0, 0.7, -0.5]} s={[0.3, 0.3, 0.26]} c="#5A3A22" t={t} />
      <Bloc p={[0, 0.4, -0.6]} s={[0.22, 0.4, 0.2]} c="#5A3A22" t={t} />
      <Bloc p={[0, 0.82, 0.42]} s={[0.84, 0.1, 0.06]} c="#5A3A22" t={t} />
      <Bloc p={[0, 0.84, -0.2]} s={[0.84, 0.1, 0.5]} c="#5A3A22" t={t} />
    </>
  );
  if (id === "chir") return <Bloc p={[0, 0.2, 0.43]} s={[0.7, 0.34, 0.05]} c="#CFE8F0" t={t} />;
  if (S[id]) return <Bloc p={[0.1, 0.96, 0.3]} s={[0.2, 0.18, 0.2]} c="#3A2A1C" t={t} r={[0, 0, 0.4]} />;
  if (id === "lila" || id === "lila2") return (
    <>
      <Bloc p={[0.38, 0.85, 0.0]} s={[0.22, 0.2, 0.22]} c="#F2C94C" t={t} />
      <Bloc p={[-0.38, 0.85, 0.0]} s={[0.22, 0.2, 0.22]} c="#F2C94C" t={t} />
    </>
  );
  return null;
};

export type LiteH = { id: string; a: ActeurH };
export const Perso: React.FC<{ l: LiteH; frame: number; t: Teinte; T: number; data: DonneesHopital; cam?: { pos: [number, number, number]; look: [number, number, number] } }> = ({ l, frame, t, T, data, cam }) => {
  const { a, id } = l;
  const info = BR[id];
  const objet = a.objet ?? "";
  const or = info || id === "nar" ? lueur(data, id === "mamanS" ? "xx" : id, T) : 0;
  const ev = data.ev;
  const nar = id === "nar";
  const br = id === "mamanS" || id === "bb" ? null : info;
  const retourne = poignetG(a).hy < -0.05;
  // S9 : le poignet est couché pendant qu'il écrit ; l'étiquette est tournée vers la caméra pour rester lisible
  const roulis = nar && cam && T >= ev.s8 - 0.1 && T < ev.et - 0.1 ? rouleEtiquette(a, cam.pos, cam.look) : undefined;
  const mainG = br
    ? (nar ? <Bracelet texte="PERSONNE" or={or} T={T} t={t} ecrit={MOT_BR_NAR(ev, T)} retourne={retourne} roulis={roulis} /> : <Bracelet texte={br.texte} or={or} T={T} t={t} retourne={retourne} />)
    : undefined;
  const mainD =
    objet === "stylo" ? <Stylo t={t} /> :
    objet === "lampe" ? <Lampe t={t} /> :
    objet === "cle" ? <Cle t={t} /> :
    objet === "dessin" ? <group position={[0, 0.3, 0.1]} rotation={[0.2, 0.3, 0]}><Dessin kind={3} w={0.9} t={t} /></group> :
    id === "lila" || id === "lila2" ? <Bloc p={[0, 0.34, 0]} s={[0.58, 0.42, 0.58]} c="#FFFFFF" t={t} /> :
    undefined;
  const hl = Math.max(0, Math.min(6, Math.floor(((T - ev.donneuse) / (ev.personne5 - ev.donneuse + 0.9)) * 6.4)));
  const hl2 = Math.max(0, Math.min(7, Math.floor(((T - ev.phrase) / (ev.mamanMot - ev.phrase)) * 7)));
  const rx = a.rx;
  const lying = Math.abs(rx) > 0.5;
  const sc: [number, number, number] = a.maigre ? (lying ? [0.82, 0.86, 1] : [0.82, 1, 0.85]) : [1, 1, 1];
  const avatar = (
    <Avatar p={a.maigre ? [0, 0, 0] : a.p} ry={a.maigre ? 0 : a.ry} pose={a.pose} tenue={a.tenue} emotion={a.emotion} frame={frame} graine={a.graine} teinte={t} echelle={a.echelle} sansClin={a.sansClin} clinRapide={a.clinRapide} rx={rx} mainG={mainG} mainD={mainD}>
      {a.fauteuil && <Fauteuil odo={a.odo} t={t} />}
      {objet === "plateau" && <group position={[0, 1.55 + (a.pose.y ?? 0), 0.95]}><Plateau t={t} /></group>}
      {objet === "dossier" && <group position={[0, 1.55 + (a.pose.y ?? 0), 0.85]}><Dossier t={t} /></group>}
      {(objet === "feuille" || objet === "feuille2") && (
        <group position={[0, 2.0 + (a.pose.y ?? 0), 0.82]} rotation={[-0.25, 0, 0]}>
          <Feuille face={objet === "feuille" ? 0 : 1} hl={objet === "feuille" ? hl : hl2} w={1.0} />
        </group>
      )}
      <group position={[0, 0.95 + (a.pose.y ?? 0), 0]}>
        <group rotation={[a.pose.torse ?? 0, 0, 0]}>
          <Habits id={id} t={t} zone="corps" />
          <group position={[0, 1.0, 0]} rotation={[a.pose.tete?.[1] ?? 0, a.pose.tete?.[0] ?? 0, 0, "YXZ"]}>
            <Habits id={id} t={t} zone="tete" />
          </group>
        </group>
      </group>
      {objet === "lampe" && <Eclat p={[0, 1.6, 1.4]} s={3.2} c="#FFF2C8" o={0.5} />}
    </Avatar>
  );
  if (!a.maigre) return avatar;
  return (
    <group position={a.p} rotation={[0, a.ry, 0]}>
      <group scale={sc}>{avatar}</group>
    </group>
  );
};
void [THREE, PI];
