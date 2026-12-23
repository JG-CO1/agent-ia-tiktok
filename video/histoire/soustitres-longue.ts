/**
 * Sous-titres de la vidéo longue : phrases de 1 ou 2 lignes calées sur les MOTS du minutage (texte exact du récit, jamais un résumé).
 * Module sans React (utilisé par la composition, par l'export SRT et par les contrôles de synchronisation).
 */
import type { Mot } from "./blocs/decoupage";

export type MotSt = { texte: string; debut: number; fin: number; cle: boolean };
export type Phrase = { debut: number; fin: number; scene: number; lignes: MotSt[][] };

/** Mots mis en valeur (jaune) : repères émotionnels et indices de l'enquête. */
const CLES = new Set(
  ["regle", "regles", "mere", "maman", "frere", "disparu", "disparue", "disparut", "photo", "photographie", "photographiee", "lumiere", "souvenir", "souvenirs", "verite", "prenom", "nom", "ombre", "train", "verre", "chanson", "berceuse", "mur", "porte", "cle", "chaise", "oublier", "oublie", "oubliait", "anniversaire", "lettre", "lettres", "voix", "mort", "brise", "dernier", "derniere", "dix", "seule", "seul", "vide", "carnet", "dessin", "billet", "boite", "mensonge", "mentir", "mon petit", "terrible", "jamais", "personne", "effacer", "reviens", "revenu", "pleurer", "pleurer"].map((x) => x),
);
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
export const estCle = (mot: string) => CLES.has(norm(mot));

const LIGNE_MAX = 36; // caractères par ligne (police ~62 px sur 1920 px)

/** Texte affiché : espaces insécables avant ? ! : ; » et après «. */
export function joindre(mots: Array<{ texte: string }>): string {
  let out = "";
  mots.forEach((m, i) => {
    const t = m.texte;
    if (i === 0) out = t;
    else if (/^[?!:;»]$/.test(t)) out += " " + t;
    else if (/^«$/.test(mots[i - 1].texte)) out += " " + t;
    else out += " " + t;
  });
  return out;
}
const longueur = (mots: MotSt[]) => joindre(mots).length;

/** Coupe une phrase en 1 ou 2 lignes équilibrées. */
function enLignes(mots: MotSt[]): MotSt[][] {
  if (longueur(mots) <= LIGNE_MAX) return [mots];
  let meilleur = 1;
  let score = Infinity;
  for (let k = 1; k < mots.length; k++) {
    const a = longueur(mots.slice(0, k));
    const b = longueur(mots.slice(k));
    const s = Math.max(a, b) + (/^[?!:;»]$/.test(mots[k].texte) || mots[k - 1].texte === "«" ? 50 : 0);
    if (s < score) { score = s; meilleur = k; }
  }
  return [mots.slice(0, meilleur), mots.slice(meilleur)];
}

/**
 * Retire les mots coupés de la voix après coup (`muet`, scripts/lots/muet.py) et recoud la ponctuation :
 * « Quarante mètres, [gros] ! » → « Quarante mètres ! » ; « Un opéra, [frère.] » → « Un opéra. » ; « une blague. [J'te jure] ! » → « une blague. »
 */
export function sansMuets(mots: Mot[]): Mot[] {
  const out: Mot[] = [];
  for (let i = 0; i < mots.length; i++) {
    if (!mots[i].muet) { out.push(mots[i]); continue; }
    while (mots[i + 1]?.muet) i++;
    let signe = /[.!?]$/.exec(mots[i].texte)?.[0] ?? "";
    const suivant = mots[i + 1];
    if (!signe && suivant && /^[!?.]+$/.test(suivant.texte)) { signe = suivant.texte; i++; }
    const prec = out[out.length - 1];
    if (!signe || !prec || /[.!?…]$/.test(prec.texte)) continue;
    out[out.length - 1] = { ...prec, texte: prec.texte.replace(/[,;:]$/, "") + (signe === "." ? "." : `\u00a0${signe}`) };
  }
  return out;
}

export function construirePhrases(mots: Mot[], cles?: string[]): Phrase[] {
  mots = sansMuets(mots);
  const estClePerso = cles ? new Set(cles.map(norm)) : null;
  const out: Phrase[] = [];
  let cur: MotSt[] = [];
  let sc = 0;
  const vider = () => {
    if (!cur.length) return;
    out.push({ debut: cur[0].debut - 0.04, fin: cur[cur.length - 1].fin + 0.4, scene: sc, lignes: enLignes(cur) });
    cur = [];
  };
  mots.forEach((w, i) => {
    if (cur.length && w.scene !== sc) vider();
    sc = w.scene;
    // « » ne sont pas des mots : on les rattache sans les séparer d'un voisin
    cur.push({ texte: w.texte, debut: w.debut, fin: w.fin, cle: estClePerso ? estClePerso.has(norm(w.texte)) : estCle(w.texte) });
    const fort = /[.!?…]$/.test(w.texte) || w.texte === "»" && /[.!?…]$/.test(mots[i - 1]?.texte ?? "");
    const virgule = /[,;:]$/.test(w.texte);
    const suivant = mots[i + 1];
    const pasDeCoupure = suivant && /^[?!:;»]$/.test(suivant.texte);
    const long = longueur(cur) >= 2 * LIGNE_MAX - 8;
    const mi = virgule && longueur(cur) >= 30;
    if (!pasDeCoupure && (fort || long || mi || (suivant && suivant.debut - w.fin > 0.9))) vider();
  });
  vider();
  // une phrase ne déborde jamais sur la suivante
  out.forEach((p, i) => { if (i + 1 < out.length) p.fin = Math.min(p.fin, out[i + 1].debut - 0.02); });
  return out;
}

/**
 * Sous-titres « mots » (depuis la longue Marie Curie) : un ou deux mots à la fois, très gros. Un groupe se ferme à chaque ponctuation,
 * à chaque changement de scène, à chaque silence, et ne dépasse jamais `carMax` caractères. Un mot clé reste seul pour prendre toute la place.
 */
export function construireGroupes(mots: Mot[], cles?: string[], carMax = 15): Phrase[] {
  mots = sansMuets(mots);
  const estClePerso = cles ? new Set(cles.map(norm)) : null;
  // 1) ponctuation isolée et guillemets rattachés à leur mot
  type M = MotSt & { scene: number };
  const ms: M[] = [];
  let ouvrant = "";
  for (const w of mots) {
    if (/^«$/.test(w.texte)) { ouvrant = "« "; continue; }
    if (/^[?!:;»….,]+$/.test(w.texte) && ms.length) { const m = ms[ms.length - 1]; m.texte += (/^[….,]/.test(w.texte) ? "" : "\u00a0") + w.texte; m.fin = Math.max(m.fin, w.fin); continue; }
    ms.push({ texte: ouvrant + w.texte, debut: w.debut, fin: w.fin, scene: w.scene, cle: estClePerso ? estClePerso.has(norm(w.texte)) : estCle(w.texte) });
    ouvrant = "";
  }
  // 2) groupes de un ou deux mots
  const out: Phrase[] = [];
  for (let i = 0; i < ms.length; i++) {
    const a = ms[i], b = ms[i + 1];
    const deux = b && b.scene === a.scene && !/[.!?…,;:»]$/.test(a.texte) && (a.cle === b.cle || (b.cle && a.texte.length <= 3)) && b.debut - a.fin < 0.25 && longueur([a, b]) <= carMax;
    const g = deux ? [a, b] : [a];
    if (deux) i++;
    out.push({ debut: g[0].debut - 0.02, fin: g[g.length - 1].fin + 0.35, scene: a.scene, lignes: [g.map(({ texte, debut, fin, cle }) => ({ texte, debut, fin, cle }))] });
  }
  out.forEach((p, i) => { if (i + 1 < out.length) p.fin = Math.min(p.fin, out[i + 1].debut); });
  return out;
}

export const texteDe = (p: Phrase) => p.lignes.map((l) => joindre(l)).join("\n");
