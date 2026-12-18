/**
 * Score viral /100 et cycle de vie des tendances : calculs déterministes, reproductibles, testés.
 * Le JUGEMENT (notes 0–10 et leur justification) vient de l'agent ; le CALCUL et les garde-fous sont du code.
 * C'est une estimation éditoriale pour trier, pas une prédiction scientifique de viralité.
 */
import { CRITERES, type Critere, type Element, type Notes, type Releve } from "./schema";

const JOUR = 86_400_000;

export interface Score {
  total: number;
  detail: Record<Critere, number>; // points obtenus par critère
  alertes: string[];
}

/** Note « dynamique » suggérée par les chiffres relevés (null = rien de mesuré). */
export function dynamiqueMesuree(e: Pick<Element, "type" | "releves" | "date_publication">, maintenant = new Date()): number | null {
  const r = dernier(e.releves);
  if (!r) return null;
  if (r.utilisations_jour !== undefined) {
    if (r.utilisations_jour <= 0) return 1;
    return borne(Math.round(2 * Math.log10(r.utilisations_jour) - 1)); // 100/j → 3 · 1 k → 5 · 10 k → 7 · 100 k → 9
  }
  const v = vuesParJour(e, maintenant);
  if (v !== null) {
    const base = borne(Math.round(2 * Math.log10(Math.max(v, 1)) - 3)); // 1 k/j → 3 · 10 k → 5 · 100 k → 7 · 1 M → 9
    const acc = acceleration(e.releves);
    return borne(base + (acc !== null && acc > 0.3 ? 1 : 0));
  }
  if (r.createurs_7j !== undefined) return borne(Math.round(2 * Math.log10(Math.max(r.createurs_7j, 1)) + 2)); // 10 → 4 · 100 → 6
  return null;
}

/** Calcule le score /100. Sans chiffre relevé, la dynamique est plafonnée à 4/10 : on ne note pas une vitesse qu'on n'a pas vue. */
export function scorer(notes: Notes, e?: Pick<Element, "type" | "releves" | "date_publication">, maintenant = new Date()): Score {
  const alertes: string[] = [];
  const detail = {} as Record<Critere, number>;
  let total = 0;
  for (const k of Object.keys(CRITERES) as Critere[]) {
    let note = Math.max(0, Math.min(10, notes[k].note));
    if (k === "dynamique" && e) {
      const mesure = dynamiqueMesuree(e, maintenant);
      if (mesure === null && note > 4) {
        alertes.push(`dynamique ${note}/10 sans aucun chiffre relevé : plafonnée à 4`);
        note = 4;
      } else if (mesure !== null && Math.abs(mesure - note) >= 3) {
        alertes.push(`dynamique notée ${note}/10 alors que les chiffres relevés suggèrent ${mesure}/10 : à justifier`);
      }
    }
    if (notes[k].pourquoi.trim().length < 15) alertes.push(`${k} : justification trop courte`);
    const pts = (note / 10) * CRITERES[k];
    detail[k] = Math.round(pts * 10) / 10;
    total += pts;
  }
  return { total: Math.round(total), detail, alertes };
}

/** Vues par jour depuis la publication (dernier relevé), ou entre les deux derniers relevés si on en a deux. */
export function vuesParJour(e: Pick<Element, "releves" | "date_publication">, maintenant = new Date()): number | null {
  const avec = e.releves.filter((r) => r.vues !== undefined).sort((a, b) => a.date.localeCompare(b.date));
  if (!avec.length) return null;
  const n = avec.length;
  if (n >= 2) {
    const a = avec[n - 2];
    const b = avec[n - 1];
    const jours = (Date.parse(b.date) - Date.parse(a.date)) / JOUR;
    if (jours >= 0.5) return Math.max(0, (b.vues! - a.vues!) / jours);
  }
  if (!e.date_publication) return null;
  const fin = Date.parse(avec[n - 1].date) || maintenant.getTime();
  const jours = Math.max(0.25, (fin - Date.parse(e.date_publication)) / JOUR);
  return avec[n - 1].vues! / jours;
}

/**
 * Accélération : (vitesse récente − vitesse moyenne depuis la publication) / vitesse moyenne.
 * > 0 = la vidéo prend de la vitesse, < 0 = elle ralentit. null si un seul relevé.
 */
export function acceleration(releves: Releve[]): number | null {
  const avec = releves.filter((r) => r.vues !== undefined).sort((a, b) => a.date.localeCompare(b.date));
  if (avec.length < 3) return null;
  const n = avec.length;
  const v = (a: Releve, b: Releve) => (b.vues! - a.vues!) / Math.max(0.25, (Date.parse(b.date) - Date.parse(a.date)) / JOUR);
  const recente = v(avec[n - 2], avec[n - 1]);
  const avant = v(avec[0], avec[n - 2]);
  if (avant <= 0) return recente > 0 ? 1 : 0;
  return (recente - avant) / avant;
}

/**
 * Cycle de vie (heuristique documentée, jamais présentée comme une mesure de plateforme) :
 * - son : part des utilisations du jour dans le total (≥ 8 % émergent si < 50 k utilisations, sinon croissance ; 1,5–8 % croissance ;
 *   0–1,5 % populaire ; baisse = saturé) ;
 * - vidéo : âge et vitesse (≤ 4 j et ≥ 5 k vues/j = émergent ; vitesse qui accélère = croissance ; ≥ 1 M de vues et ralentit = saturé…) ;
 * - pas revu depuis 21 jours = obsolète.
 */
export function statutCalcule(e: Pick<Element, "type" | "releves" | "date_publication" | "vu_le">, maintenant = new Date()): Element["statut"] {
  if (e.vu_le && (maintenant.getTime() - Date.parse(e.vu_le)) / JOUR > 21) return "obsolete";
  const r = dernier(e.releves);
  if (!r) return "emergent";
  if (r.utilisations !== undefined && r.utilisations_jour !== undefined) {
    if (r.utilisations_jour < 0) return "sature";
    const part = r.utilisations > 0 ? r.utilisations_jour / r.utilisations : 1;
    if (part >= 0.08) return r.utilisations < 50_000 ? "emergent" : "croissance";
    if (part >= 0.015) return "croissance";
    return "populaire";
  }
  const vues = r.vues ?? 0;
  const age = e.date_publication ? (maintenant.getTime() - Date.parse(e.date_publication)) / JOUR : null;
  const vit = vuesParJour(e, maintenant) ?? 0;
  const acc = acceleration(e.releves);
  if (acc !== null && acc < -0.6 && vues >= 1_000_000) return "sature";
  if (age !== null && age <= 4 && vit >= 5_000) return "emergent";
  if (acc !== null && acc > 0.2) return "croissance";
  if (vues >= 1_000_000 && age !== null && age > 10) return acc !== null && acc < -0.3 ? "sature" : "populaire";
  if (age !== null && age > 14 && vit < 1_000) return "sature";
  return vit >= 20_000 ? "croissance" : "populaire";
}

function dernier(rs: Releve[]): Releve | undefined {
  return [...rs].sort((a, b) => a.date.localeCompare(b.date)).at(-1);
}
const borne = (n: number) => Math.max(0, Math.min(10, n));
