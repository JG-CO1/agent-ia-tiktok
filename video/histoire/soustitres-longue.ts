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

export function construirePhrases(mots: Mot[], cles?: string[]): Phrase[] {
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

export const texteDe = (p: Phrase) => p.lignes.map((l) => joindre(l)).join("\n");
