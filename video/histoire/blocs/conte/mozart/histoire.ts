/** Mozart (longue n°10) : quel lieu est à l'image, mot par mot. [passage, lieu, scène, mot]. Indices LOCAUX à la scène (docs/vie-mozart-regie.md). PUR. */
import type { Temps } from "../atelier/longue";

export const TEMPS: Temps = [
  // 0. Ouverture à froid, puis carton-titre
  ["ouverture", "rome", 0, 0], ["dernier", "rome", 0, 26], ["mozart", "rome", 0, 36], ["soeur", "rome", 0, 39],
  // 1. Nannerl
  ["naissance", "salzbourg", 1, 0], ["maison", "salzbourg", 1, 13], ["nannerl", "salzbourg", 1, 37], ["clavier", "salzbourg", 1, 60], ["regarde", "salzbourg", 1, 69], ["prof", "salzbourg", 1, 91], ["cinqans", "salzbourg", 1, 114], ["tournee", "salzbourg", 1, 144], ["palais", "salzbourg", 1, 172], ["bach", "salzbourg", 1, 181], ["route", "salzbourg", 1, 200], ["deux", "salzbourg", 1, 245],
  // 2. Une seule fois
  ["depart", "rome", 2, 0], ["reste", "rome", 2, 21], ["interdit", "rome", 2, 32], ["fini", "rome", 2, 57], ["sixtine", "rome", 2, 73], ["miserere", "rome", 2, 92], ["ecrit", "rome", 2, 111], ["erreurs", "rome", 2, 126], ["frigo", "rome", 2, 138], ["opera", "rome", 2, 146], ["retour", "rome", 2, 183],
  // 3. Viré
  ["patron", "colloredo", 3, 0], ["etouffe", "colloredo", 3, 20], ["concertos", "colloredo", 3, 30], ["petite", "colloredo", 3, 49], ["part", "colloredo", 3, 64], ["villes", "colloredo", 3, 91], ["gage", "colloredo", 3, 107], ["mere", "colloredo", 3, 124], ["orgue", "colloredo", 3, 147], ["domestiques", "colloredo", 3, 170], ["empereur", "colloredo", 3, 191], ["dispute", "colloredo", 3, 216], ["dehors", "colloredo", 3, 234], ["rien", "colloredo", 3, 249],
  // 4. La folie de Vienne
  ["vienne", "vienne", 4, 0], ["compte", "vienne", 4, 7], ["serail", "vienne", 4, 35], ["constance", "vienne", 4, 51], ["mariage", "vienne", 4, 93], ["haydn", "vienne", 4, 108], ["enfants", "vienne", 4, 135], ["folie", "vienne", 4, 155], ["salles", "vienne", 4, 167], ["cahier", "vienne", 4, 205], ["argent", "vienne", 4, 223], ["riches", "vienne", 4, 250],
  // 5. Plus un rond
  ["coince", "prague", 5, 0], ["daponte", "prague", 5, 12], ["figaro", "prague", 5, 30], ["giovanni", "prague", 5, 44], ["nobles", "prague", 5, 59], ["poste", "prague", 5, 72], ["bals", "prague", 5, 93], ["guerre", "prague", 5, 122], ["demenage", "prague", 5, 137], ["dettes", "prague", 5, 144], ["voyages", "prague", 5, 161], ["noires", "prague", 5, 180], ["symphonies", "prague", 5, 187],
  // 6. Le morceau pas fini
  ["revient", "requiem", 6, 0], ["requiem", "requiem", 6, 37], ["derniere", "requiem", 6, 52], ["lit", "requiem", 6, 66], ["finir", "requiem", 6, 89], ["mort", "requiem", 6, 98], ["salieri", "requiem", 6, 116], ["enterre", "requiem", 6, 160], ["concerts", "requiem", 6, 187], ["aujourdhui", "requiem", 6, 214], ["nannerl", "requiem", 6, 231], ["porte", "requiem", 6, 269], ["question", "requiem", 6, 296],
];
