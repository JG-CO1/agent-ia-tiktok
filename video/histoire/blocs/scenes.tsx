/**
 * Registre des mises en scène « blocs ». Pour en ajouter une : un dossier (décor, plans, sons), une ligne ici,
 * une ligne dans plans-registre.ts, puis `"mise_en_scene": "<nom>"` dans le récit.
 */
import React from "react";
import type { Minutage, PlanMinute, RecitBlocs } from "./decoupage";
import type { PlanGen } from "./types";
import type { Son } from "./minuit/sons";
import { MondeMinuit, cielMinuit } from "./minuit";
import { sonsMinuit } from "./minuit/sons";
import { MondeVille, cielVille } from "./ville/Decor";
import { sonsVille } from "./ville/sons";
import { preparerVille } from "./ville/donnees";
import { episodeDe } from "./ville/episodes/registre";
import { MondeSomnambules, cielSomnambules } from "./conte/somnambules/Decor";
import { sonsSomnambules } from "./conte/somnambules/sons";
import { preparer as preparerSomnambules } from "./conte/somnambules/mise";
import { MondeAnge, cielAnge } from "./conte/ange/Decor";
import { sonsAnge } from "./conte/ange/sons";
import { preparer as preparerAnge } from "./conte/ange/mise";
import { MondeBrouillard, cielBrouillard } from "./conte/brouillard/Decor";
import { sonsBrouillard } from "./conte/brouillard/sons";
import { preparer as preparerBrouillard } from "./conte/brouillard/mise";
import { MondeMotsecret, cielMotsecret } from "./conte/motsecret/Decor";
import { sonsMotsecret } from "./conte/motsecret/sons";
import { preparer as preparerMotsecret } from "./conte/motsecret/mise";
import { MondeTelephone, cielTelephone } from "./conte/telephone/Decor";
import { sonsTelephone } from "./conte/telephone/sons";
import { preparer as preparerTelephone } from "./conte/telephone/mise";
import { MondeMessages, cielMessages } from "./conte/messages/Decor";
import { sonsMessages } from "./conte/messages/sons";
import { preparer as preparerMessages } from "./conte/messages/mise";
import { MondePrenomunique, cielPrenomunique } from "./conte/prenomunique/Decor";
import { sonsPrenomunique } from "./conte/prenomunique/sons";
import { preparer as preparerPrenomunique } from "./conte/prenomunique/mise";
import { MondeInterditsortir, cielInterditsortir } from "./conte/interditsortir/Decor";
import { sonsInterditsortir } from "./conte/interditsortir/sons";
import { preparer as preparerInterditsortir } from "./conte/interditsortir/mise";
import { MondeHamburgerinterdit, cielHamburgerinterdit } from "./conte/hamburgerinterdit/Decor";
import { sonsHamburgerinterdit } from "./conte/hamburgerinterdit/sons";
import { preparer as preparerHamburgerinterdit } from "./conte/hamburgerinterdit/mise";
import { MondeVilleinterdite, cielVilleinterdite } from "./conte/villeinterdite/Decor";
import { sonsVilleinterdite } from "./conte/villeinterdite/sons";
import { preparer as preparerVilleinterdite } from "./conte/villeinterdite/mise";
import { MondeMursilence, cielMursilence } from "./conte/mursilence/Decor";
import { sonsMursilence } from "./conte/mursilence/sons";
import { preparer as preparerMursilence } from "./conte/mursilence/mise";
import { MondePrenomargent, cielPrenomargent } from "./conte/prenomargent/Decor";
import { sonsPrenomargent } from "./conte/prenomargent/sons";
import { preparer as preparerPrenomargent } from "./conte/prenomargent/mise";
import { MondeMonstreporte, cielMonstreporte } from "./conte/monstreporte/Decor";
import { sonsMonstreporte } from "./conte/monstreporte/sons";
import { preparer as preparerMonstreporte } from "./conte/monstreporte/mise";
import { MondeObjetstrouves, cielObjetstrouves } from "./conte/objetstrouves/Decor";
import { sonsObjetstrouves } from "./conte/objetstrouves/sons";
import { preparer as preparerObjetstrouves } from "./conte/objetstrouves/mise";
import { MondeMasques, cielMasques } from "./conte/masques/Decor";
import { sonsMasques } from "./conte/masques/sons";
import { preparer as preparerMasques } from "./conte/masques/mise";
import { MondePrenomvivant, cielPrenomvivant } from "./conte/prenomvivant/Decor";
import { sonsPrenomvivant } from "./conte/prenomvivant/sons";
import { preparer as preparerPrenomvivant } from "./conte/prenomvivant/mise";
import { MondeBruitsphonk, cielBruitsphonk } from "./conte/bruitsphonk/Decor";
import { sonsBruitsphonk } from "./conte/bruitsphonk/sons";
import { preparer as preparerBruitsphonk } from "./conte/bruitsphonk/mise";
import { MondeStatuecraque, cielStatuecraque } from "./conte/statuecraque/Decor";
import { sonsStatuecraque } from "./conte/statuecraque/sons";
import { preparer as preparerStatuecraque } from "./conte/statuecraque/mise";

import { MondeEcole, cielEcole } from "./conte/ecole/Decor";
import { sonsEcole } from "./conte/ecole/sons";
import { preparer as preparerEcole } from "./conte/ecole/mise";
import { MondeToise, cielToise } from "./conte/toise/Decor";
import { sonsToise } from "./conte/toise/sons";
import { preparer as preparerToise } from "./conte/toise/mise";
import { MondeReggae, cielReggae } from "./conte/reggae/Decor";
import { sonsReggae } from "./conte/reggae/sons";
import { preparer as preparerReggae } from "./conte/reggae/mise";
import { MondeDansemiroir, cielDansemiroir } from "./conte/dansemiroir/Decor";
import { sonsDansemiroir } from "./conte/dansemiroir/sons";
import { preparer as preparerDansemiroir } from "./conte/dansemiroir/mise";
import { MondeBebeshorloge, cielBebeshorloge } from "./conte/bebeshorloge/Decor";
import { sonsBebeshorloge } from "./conte/bebeshorloge/sons";
import { preparer as preparerBebeshorloge } from "./conte/bebeshorloge/mise";
import { MondeFaimmemoire, cielFaimmemoire } from "./conte/faimmemoire/Decor";
import { sonsFaimmemoire } from "./conte/faimmemoire/sons";
import { preparer as preparerFaimmemoire } from "./conte/faimmemoire/mise";
import { MondeHotel, cielHotel } from "./conte/hotel/Decor";
import { sonsHotel } from "./conte/hotel/sons";
import { preparer as preparerHotel } from "./conte/hotel/mise";
import { MondePhoto, cielPhoto } from "./conte/photo/Decor";
import { sonsPhoto } from "./conte/photo/sons";
import { preparer as preparerPhoto } from "./conte/photo/mise";
import { MondeStatue, cielStatue } from "./conte/statue/Decor";
import { sonsStatue } from "./conte/statue/sons";
import { preparer as preparerStatue } from "./conte/statue/mise";
import { MondeTrain, cielTrain } from "./conte/train/Decor";
import { sonsTrain } from "./conte/train/sons";
import { preparer as preparerTrain } from "./conte/train/mise";
import { MondeVillage, cielVillage } from "./conte/village/Decor";
import { sonsVillage } from "./conte/village/sons";
import { preparer as preparerVillage } from "./conte/village/mise";
import { MondeHopital, cielHopital } from "./conte/hopital/Decor";
import { sonsHopital } from "./conte/hopital/sons";
import { preparer as preparerHopital } from "./conte/hopital/mise";
import { MondeRives, cielRives } from "./conte/rives/Decor";
import { sonsRives } from "./conte/rives/sons";
import { preparer as preparerRives } from "./conte/rives/mise";
import { MondeDoudou, cielDoudou } from "./conte/doudou/Decor";
import { sonsDoudou } from "./conte/doudou/sons";
import { preparer as preparerDoudou } from "./conte/doudou/mise";
import { MondeEnchante, cielEnchante } from "./conte/enchante/Decor";
import { sonsEnchante } from "./conte/enchante/sons";
import { preparer as preparerEnchante } from "./conte/enchante/mise";
import { MondeFrontiere, cielFrontiere } from "./conte/frontiere/Decor";
import { sonsFrontiere } from "./conte/frontiere/sons";
import { preparer as preparerFrontiere } from "./conte/frontiere/mise";
import { MondeImmeuble, cielImmeuble } from "./conte/immeuble/Decor";
import { sonsImmeuble } from "./conte/immeuble/sons";
import { preparer as preparerImmeuble } from "./conte/immeuble/mise";
import { MondeJereviens, cielJereviens } from "./conte/jereviens/Decor";
import { sonsJereviens } from "./conte/jereviens/sons";
import { preparer as preparerJereviens } from "./conte/jereviens/mise";
import { MondeInventeur, cielInventeur } from "./conte/inventeur/Decor";
import { sonsInventeur } from "./conte/inventeur/sons";
import { preparer as preparerInventeur } from "./conte/inventeur/mise";
import { MondeRococo, cielRococo } from "./conte/rococo/Decor";
import { sonsRococo } from "./conte/rococo/sons";
import { preparer as preparerRococo } from "./conte/rococo/mise";
import { MondeBibliotheque, cielBibliotheque } from "./conte/bibliotheque/Decor";
import { sonsBibliotheque } from "./conte/bibliotheque/sons";
import { preparer as preparerBibliotheque } from "./conte/bibliotheque/mise";
import { MondeRoutes, cielRoutes } from "./conte/routes/Decor";
import { sonsRoutes } from "./conte/routes/sons";
import { preparer as preparerRoutes } from "./conte/routes/mise";
import { MondeExcuses, cielExcuses } from "./conte/excuses/Decor";
import { sonsExcuses } from "./conte/excuses/sons";
import { preparer as preparerExcuses } from "./conte/excuses/mise";
import { MondeBakoutoubo, cielBakoutoubo } from "./conte/bakoutoubo/Decor";
import { sonsBakoutoubo } from "./conte/bakoutoubo/sons";
import { preparer as preparerBakoutoubo } from "./conte/bakoutoubo/mise";
import { MondeNuages, cielNuages } from "./conte/nuages/Decor";
import { sonsNuages } from "./conte/nuages/sons";
import { preparer as preparerNuages } from "./conte/nuages/mise";
import { MondeFleurs, cielFleurs } from "./conte/fleurs/Decor";
import { sonsFleurs } from "./conte/fleurs/sons";
import { preparer as preparerFleurs } from "./conte/fleurs/mise";
import { MondeRadar, cielRadar } from "./conte/radar/Decor";
import { sonsRadar } from "./conte/radar/sons";
import { preparer as preparerRadar } from "./conte/radar/mise";
import { MondeProjection, cielProjection } from "./conte/projection/Decor";
import { sonsProjection } from "./conte/projection/sons";
import { preparer as preparerProjection } from "./conte/projection/mise";
import { MondePlage, cielPlage } from "./conte/plage/Decor";
import { sonsPlage } from "./conte/plage/sons";
import { preparer as preparerPlage } from "./conte/plage/mise";
import { MondeCommissariat, cielCommissariat } from "./conte/commissariat/Decor";
import { sonsCommissariat } from "./conte/commissariat/sons";
import { preparer as preparerCommissariat } from "./conte/commissariat/mise";
import { MondeBourgoui, cielBourgoui } from "./conte/bourgoui/Decor";
import { sonsBourgoui } from "./conte/bourgoui/sons";
import { preparer as preparerBourgoui } from "./conte/bourgoui/mise";
import { MondePoirville, cielPoirville } from "./conte/poirville/Decor";
import { sonsPoirville } from "./conte/poirville/sons";
import { preparer as preparerPoirville } from "./conte/poirville/mise";
import { MondePrenommere, cielPrenommere } from "./conte/prenommere/Decor";
import { sonsPrenommere } from "./conte/prenommere/sons";
import { preparer as preparerPrenommere } from "./conte/prenommere/mise";
import { MondeAutoecole, cielAutoecole } from "./conte/autoecole/Decor";
import { sonsAutoecole } from "./conte/autoecole/sons";
import { preparer as preparerAutoecole } from "./conte/autoecole/mise";
import { MondeAeroport, cielAeroport } from "./conte/aeroport/Decor";
import { sonsAeroport } from "./conte/aeroport/sons";
import { preparer as preparerAeroport } from "./conte/aeroport/mise";
import { MondeCimetiere, cielCimetiere } from "./conte/cimetiere/Decor";
import { sonsCimetiere } from "./conte/cimetiere/sons";
import { preparer as preparerCimetiere } from "./conte/cimetiere/mise";
import { MondePermisparler, cielPermisparler } from "./conte/permisparler/Decor";
import { sonsPermisparler } from "./conte/permisparler/sons";
import { preparer as preparerPermisparler } from "./conte/permisparler/mise";
import { MondePlomb, cielPlomb } from "./conte/plomb/Decor";
import { sonsPlomb } from "./conte/plomb/sons";
import { preparer as preparerPlomb } from "./conte/plomb/mise";
import { MondeLutin, cielLutin } from "./conte/lutin/Decor";
import { sonsLutin } from "./conte/lutin/sons";
import { preparer as preparerLutin } from "./conte/lutin/mise";
import { MondeOmbres, cielOmbres } from "./conte/ombres/Decor";
import { sonsOmbres } from "./conte/ombres/sons";
import { preparer as preparerOmbres } from "./conte/ombres/mise";
import { MondeSupermarche, cielSupermarche } from "./conte/supermarche/Decor";
import { sonsSupermarche } from "./conte/supermarche/sons";
import { preparer as preparerSupermarche } from "./conte/supermarche/mise";
import { MondeMusee, cielMusee } from "./conte/musee/Decor";
import { sonsMusee } from "./conte/musee/sons";
import { preparer as preparerMusee } from "./conte/musee/mise";
import { MondeBougies, cielBougies } from "./conte/bougies/Decor";
import { sonsBougies } from "./conte/bougies/sons";
import { preparer as preparerBougies } from "./conte/bougies/mise";
import { MondeEntree, cielEntree } from "./conte/entree/Decor";
import { sonsEntree } from "./conte/entree/sons";
import { preparer as preparerEntree } from "./conte/entree/mise";
import { MondePiscine, cielPiscine } from "./conte/piscine/Decor";
import { sonsPiscine } from "./conte/piscine/sons";
import { preparer as preparerPiscine } from "./conte/piscine/mise";
import { MondeArbres, cielArbres } from "./conte/arbres/Decor";
import { sonsArbres } from "./conte/arbres/sons";
import { preparer as preparerArbres } from "./conte/arbres/mise";
import { MondePoignees, cielPoignees } from "./conte/poignees/Decor";
import { sonsPoignees } from "./conte/poignees/sons";
import { preparer as preparerPoignees } from "./conte/poignees/mise";
import { MondeFerry, cielFerry } from "./conte/ferry/Decor";
import { sonsFerry } from "./conte/ferry/sons";
import { preparer as preparerFerry } from "./conte/ferry/mise";
import { MondeMeches, cielMeches } from "./conte/meches/Decor";
import { sonsMeches } from "./conte/meches/sons";
import { preparer as preparerMeches } from "./conte/meches/mise";
import { MondeFile, cielFile } from "./conte/file/Decor";
import { sonsFile } from "./conte/file/sons";
import { preparer as preparerFile } from "./conte/file/mise";
import { MondeForet, cielForet } from "./conte/foret/Decor";
import { sonsForet } from "./conte/foret/sons";
import { preparer as preparerForet } from "./conte/foret/mise";
import { MondeMaisons, cielMaisons } from "./conte/maisons/Decor";
import { sonsMaisons } from "./conte/maisons/sons";
import { preparer as preparerMaisons } from "./conte/maisons/mise";
import { MondeAssise, cielAssise } from "./conte/assise/Decor";
import { sonsAssise } from "./conte/assise/sons";
import { preparer as preparerAssise } from "./conte/assise/mise";
import { MondeTelesiege, cielTelesiege } from "./conte/telesiege/Decor";
import { sonsTelesiege } from "./conte/telesiege/sons";
import { preparer as preparerTelesiege } from "./conte/telesiege/mise";
import { MondeParapluie, cielParapluie } from "./conte/parapluie/Decor";
import { sonsParapluie } from "./conte/parapluie/sons";
import { preparer as preparerParapluie } from "./conte/parapluie/mise";
import { MondeBruitages, cielBruitages } from "./conte/bruitages/Decor";
import { sonsBruitages } from "./conte/bruitages/sons";
import { preparer as preparerBruitages } from "./conte/bruitages/mise";
import { MondePatinoire, cielPatinoire } from "./conte/patinoire/Decor";
import { sonsPatinoire } from "./conte/patinoire/sons";
import { preparer as preparerPatinoire } from "./conte/patinoire/mise";
import { MondeChaise, cielChaise } from "./conte/chaise/Decor";
import { sonsChaise } from "./conte/chaise/sons";
import { preparer as preparerChaise } from "./conte/chaise/mise";
import { MondeCommentateurs, cielCommentateurs } from "./conte/commentateurs/Decor";
import { sonsCommentateurs } from "./conte/commentateurs/sons";
import { preparer as preparerCommentateurs } from "./conte/commentateurs/mise";
import { MondePhare, cielPhare } from "./conte/phare/Decor";
import { sonsPhare } from "./conte/phare/sons";
import { preparer as preparerPhare } from "./conte/phare/mise";
import { DEMO } from "./conte/atelierdemo/Decor";
import { LAVERIE } from "./conte/laverie/Decor";
import { sonsLaverie } from "./conte/laverie/sons";
import { PINCES } from "./conte/pinces/Decor";
import { sonsPinces } from "./conte/pinces/sons";
import { CABINE } from "./conte/cabine/Decor";
import { sonsCabine } from "./conte/cabine/sons";
import { CRAVATE } from "./conte/cravate/Decor";
import { sonsCravate } from "./conte/cravate/sons";
import { OBJETS } from "./conte/objets/Decor";
import { sonsObjets } from "./conte/objets/sons";
import { COIFFEUR } from "./conte/coiffeur/Decor";
import { sonsCoiffeur } from "./conte/coiffeur/sons";
import { ARCADE } from "./conte/arcade/Decor";
import { sonsArcade } from "./conte/arcade/sons";
import { TASMANGE } from "./conte/tasmange/Decor";
import { sonsTasMange } from "./conte/tasmange/sons";
import { LIONCEAU } from "./conte/lionceau/Decor";
import { sonsLionceau } from "./conte/lionceau/sons";
import { VETO } from "./conte/veto/Decor";
import { sonsVeto } from "./conte/veto/sons";
import { ONYVA } from "./conte/onyva/Decor";
import { sonsOnyva } from "./conte/onyva/sons";
import { WIFI } from "./conte/wifi/Decor";
import { sonsWifi } from "./conte/wifi/sons";
import { NIVEAU99 } from "./conte/niveau99/Decor";
import { preparer as preparerNiveau99 } from "./conte/niveau99/mise";
import { sonsNiveau99 } from "./conte/niveau99/sons";
import { AVIS } from "./conte/avis/Decor";
import { sonsAvis } from "./conte/avis/sons";
import { DEMAIN } from "./conte/demain/Decor";
import { sonsDemain } from "./conte/demain/sons";
import { ARMOIRE } from "./conte/armoire/Decor";
import { sonsArmoire } from "./conte/armoire/sons";
import { CORDONNERIE } from "./conte/cordonnerie/Decor";
import { sonsCordonnerie } from "./conte/cordonnerie/sons";
import { VU } from "./conte/vu/Decor";
import { sonsVu } from "./conte/vu/sons";
import { NUMERO } from "./conte/numero/Decor";
import { sonsNumero } from "./conte/numero/sons";
import { ATTENDRE } from "./conte/attendre/Decor";
import { sonsAttendre } from "./conte/attendre/sons";
import { CAMPING } from "./conte/camping/Decor";
import { sonsCamping } from "./conte/camping/sons";
import { FOURNIL } from "./conte/fournil/Decor";
import { sonsFournil } from "./conte/fournil/sons";
import { DEFAUTS } from "./conte/defauts/Decor";
import { sonsDefauts } from "./conte/defauts/sons";
import { PAS_MONDE } from "./conte/pas/Decor";
import { sonsPas } from "./conte/pas/sons";
import { POUCE } from "./conte/pouce/Decor";
import { sonsPouce } from "./conte/pouce/sons";
import { GANT } from "./conte/gant/Decor";
import { sonsGant } from "./conte/gant/sons";
import { LAISSE } from "./conte/laisse/Decor";
import { sonsLaisse } from "./conte/laisse/sons";
import { HORLOGERIE } from "./conte/horlogerie/Decor";
import { sonsHorlogerie } from "./conte/horlogerie/sons";
import { MAREE } from "./conte/maree/Decor";
import { sonsMaree } from "./conte/maree/sons";
import { CARTON } from "./conte/carton/Decor";
import { sonsCarton } from "./conte/carton/sons";
import { RETOURNE } from "./conte/retourne/Decor";
import { sonsRetourne } from "./conte/retourne/sons";
import { MASQUE31 } from "./conte/masque31/Decor";
import { sonsMasque31 } from "./conte/masque31/sons";
import { DESSIN } from "./conte/dessin/Decor";
import { sonsDessin } from "./conte/dessin/sons";
import { MUR } from "./conte/mur/Decor";
import { sonsMur } from "./conte/mur/sons";
import { PROMIS } from "./conte/promis/Decor";
import { sonsPromis } from "./conte/promis/sons";
import { LITS } from "./conte/lits/Decor";
import { sonsLits } from "./conte/lits/sons";
import { COMBINE } from "./conte/combine/Decor";
import { sonsCombine } from "./conte/combine/sons";
import { FENETRE } from "./conte/fenetre/Decor";
import { sonsFenetre } from "./conte/fenetre/sons";
import { METRO } from "./conte/metro/Decor";
import { sonsMetro } from "./conte/metro/sons";
import { SAPIN } from "./conte/sapin/Decor";
import { sonsSapin } from "./conte/sapin/sons";
import { COMPLIMENTS } from "./conte/compliments/Decor";
import { sonsCompliments } from "./conte/compliments/sons";
import { NUAGELOUE } from "./conte/nuageloue/Decor";
import { sonsNuageloue } from "./conte/nuageloue/sons";
import { GARANTIE } from "./conte/garantie/Decor";
import { sonsGarantie } from "./conte/garantie/sons";
import { HOQUET } from "./conte/hoquet/Decor";
import { sonsHoquet } from "./conte/hoquet/sons";
import { SOUSTITRES } from "./conte/soustitres/Decor";
import { sonsSoustitres } from "./conte/soustitres/sons";
import { MARCHE } from "./conte/marche/Decor";
import { sonsMarche } from "./conte/marche/sons";
import { PASSER } from "./conte/passer/Decor";
import { sonsPasser } from "./conte/passer/sons";
import { FLOUE } from "./conte/floue/Decor";
import { sonsFloue } from "./conte/floue/sons";
import { CAVA } from "./conte/cava/Decor";
import { sonsCava } from "./conte/cava/sons";
import { PIGEON } from "./conte/pigeon/Decor";
import { sonsPigeon } from "./conte/pigeon/sons";
import { PULL } from "./conte/pull/Decor";
import { sonsPull } from "./conte/pull/sons";
import { PLANETARIUM } from "./conte/planetarium/Decor";
import { sonsPlanetarium } from "./conte/planetarium/sons";
import { BUS } from "./conte/bus/Decor";
import { sonsBus } from "./conte/bus/sons";
import { ASCENSEUR } from "./conte/ascenseur/Decor";
import { sonsAscenseur } from "./conte/ascenseur/sons";
import { RADIO } from "./conte/radio/Decor";
import { sonsRadio } from "./conte/radio/sons";
import { preparerAtelier } from "./conte/atelier/temps";
import { MondeRires, cielRires } from "./conte/rires/Decor";
import { sonsRires } from "./conte/rires/sons";
import { preparer as preparerRires } from "./conte/rires/mise";
import { MondePhrases, cielPhrases } from "./conte/phrases/Decor";
import { sonsPhrases } from "./conte/phrases/sons";
import { preparer as preparerPhrases } from "./conte/phrases/mise";
import { BATTERIE } from "./conte/batterie/Decor";
import { sonsBatterie } from "./conte/batterie/sons";
import { GPS } from "./conte/gps/Decor";
import { sonsGps } from "./conte/gps/sons";
import { CACHETTE } from "./conte/cachette/Decor";
import { sonsCachette } from "./conte/cachette/sons";

export type MiseEnScene = {
  Monde: React.FC<{ e: any; frame: number; data: any }>;
  ciel: (e: any) => string;
  sons: (recit: RecitBlocs, m: Minutage, plans: PlanMinute<PlanGen>[], data: any) => Son[];
  /** calculs faits une fois par rendu à partir du minutage (instants des rebonds, trajets de la foule…) */
  preparer?: (recit: RecitBlocs, m: Minutage) => any;
};

export const SCENES: Record<string, MiseEnScene> = {
  minuit: { Monde: ({ e, frame }) => <MondeMinuit e={e} frame={frame} />, ciel: cielMinuit, sons: (r, m, p) => sonsMinuit(r, m, p as any) },
  somnambules: { Monde: MondeSomnambules, ciel: cielSomnambules, sons: sonsSomnambules, preparer: preparerSomnambules },
  ange: { Monde: MondeAnge, ciel: cielAnge, sons: sonsAnge, preparer: preparerAnge },
  brouillard: { Monde: MondeBrouillard, ciel: cielBrouillard, sons: sonsBrouillard, preparer: preparerBrouillard },
  motsecret: { Monde: MondeMotsecret, ciel: cielMotsecret, sons: sonsMotsecret, preparer: preparerMotsecret },
  telephone: { Monde: MondeTelephone, ciel: cielTelephone, sons: sonsTelephone, preparer: preparerTelephone },
  messages: { Monde: MondeMessages, ciel: cielMessages, sons: sonsMessages, preparer: preparerMessages },
  prenomunique: { Monde: MondePrenomunique, ciel: cielPrenomunique, sons: sonsPrenomunique, preparer: preparerPrenomunique },
  interditsortir: { Monde: MondeInterditsortir, ciel: cielInterditsortir, sons: sonsInterditsortir, preparer: preparerInterditsortir },
  hamburgerinterdit: { Monde: MondeHamburgerinterdit, ciel: cielHamburgerinterdit, sons: sonsHamburgerinterdit, preparer: preparerHamburgerinterdit },
  villeinterdite: { Monde: MondeVilleinterdite, ciel: cielVilleinterdite, sons: sonsVilleinterdite, preparer: preparerVilleinterdite },
  mursilence: { Monde: MondeMursilence, ciel: cielMursilence, sons: sonsMursilence, preparer: preparerMursilence },
  prenomargent: { Monde: MondePrenomargent, ciel: cielPrenomargent, sons: sonsPrenomargent, preparer: preparerPrenomargent },
  monstreporte: { Monde: MondeMonstreporte, ciel: cielMonstreporte, sons: sonsMonstreporte, preparer: preparerMonstreporte },
  objetstrouves: { Monde: MondeObjetstrouves, ciel: cielObjetstrouves, sons: sonsObjetstrouves, preparer: preparerObjetstrouves },
  masques: { Monde: MondeMasques, ciel: cielMasques, sons: sonsMasques, preparer: preparerMasques },
  prenomvivant: { Monde: MondePrenomvivant, ciel: cielPrenomvivant, sons: sonsPrenomvivant, preparer: preparerPrenomvivant },
  bruitsphonk: { Monde: MondeBruitsphonk, ciel: cielBruitsphonk, sons: sonsBruitsphonk, preparer: preparerBruitsphonk },
  statuecraque: { Monde: MondeStatuecraque, ciel: cielStatuecraque, sons: sonsStatuecraque, preparer: preparerStatuecraque },
  ecole: { Monde: MondeEcole, ciel: cielEcole, sons: sonsEcole, preparer: preparerEcole },
  toise: { Monde: MondeToise, ciel: cielToise, sons: sonsToise, preparer: preparerToise },
  reggae: { Monde: MondeReggae, ciel: cielReggae, sons: sonsReggae, preparer: preparerReggae },
  dansemiroir: { Monde: MondeDansemiroir, ciel: cielDansemiroir, sons: sonsDansemiroir, preparer: preparerDansemiroir },
  bebeshorloge: { Monde: MondeBebeshorloge, ciel: cielBebeshorloge, sons: sonsBebeshorloge, preparer: preparerBebeshorloge },
  faimmemoire: { Monde: MondeFaimmemoire, ciel: cielFaimmemoire, sons: sonsFaimmemoire, preparer: preparerFaimmemoire },
  hotel: { Monde: MondeHotel, ciel: cielHotel, sons: sonsHotel, preparer: preparerHotel },
  photo: { Monde: MondePhoto, ciel: cielPhoto, sons: sonsPhoto, preparer: preparerPhoto },
  statue: { Monde: MondeStatue, ciel: cielStatue, sons: sonsStatue, preparer: preparerStatue },
  village: { Monde: MondeVillage, ciel: cielVillage, sons: sonsVillage, preparer: preparerVillage },
  hopital: { Monde: MondeHopital, ciel: cielHopital, sons: sonsHopital, preparer: preparerHopital },
  rives: { Monde: MondeRives, ciel: cielRives, sons: sonsRives, preparer: preparerRives },
  doudou: { Monde: MondeDoudou, ciel: cielDoudou, sons: sonsDoudou, preparer: preparerDoudou },
  train: { Monde: MondeTrain, ciel: cielTrain, sons: sonsTrain, preparer: preparerTrain },
  enchante: { Monde: MondeEnchante, ciel: cielEnchante, sons: sonsEnchante, preparer: preparerEnchante },
  frontiere: { Monde: MondeFrontiere, ciel: cielFrontiere, sons: sonsFrontiere, preparer: preparerFrontiere },
  immeuble: { Monde: MondeImmeuble, ciel: cielImmeuble, sons: sonsImmeuble, preparer: preparerImmeuble },
  jereviens: { Monde: MondeJereviens, ciel: cielJereviens, sons: sonsJereviens, preparer: preparerJereviens },
  inventeur: { Monde: MondeInventeur, ciel: cielInventeur, sons: sonsInventeur, preparer: preparerInventeur },
  rococo: { Monde: MondeRococo, ciel: cielRococo, sons: sonsRococo, preparer: preparerRococo },
  bibliotheque: { Monde: MondeBibliotheque, ciel: cielBibliotheque, sons: sonsBibliotheque, preparer: preparerBibliotheque },
  routes: { Monde: MondeRoutes, ciel: cielRoutes, sons: sonsRoutes, preparer: preparerRoutes },
  excuses: { Monde: MondeExcuses, ciel: cielExcuses, sons: sonsExcuses, preparer: preparerExcuses },
  bakoutoubo: { Monde: MondeBakoutoubo, ciel: cielBakoutoubo, sons: sonsBakoutoubo, preparer: preparerBakoutoubo },
  nuages: { Monde: MondeNuages, ciel: cielNuages, sons: sonsNuages, preparer: preparerNuages },
  fleurs: { Monde: MondeFleurs, ciel: cielFleurs, sons: sonsFleurs, preparer: preparerFleurs },
  radar: { Monde: MondeRadar, ciel: cielRadar, sons: sonsRadar, preparer: preparerRadar },
  projection: { Monde: MondeProjection, ciel: cielProjection, sons: sonsProjection, preparer: preparerProjection },
  plage: { Monde: MondePlage, ciel: cielPlage, sons: sonsPlage, preparer: preparerPlage },
  commissariat: { Monde: MondeCommissariat, ciel: cielCommissariat, sons: sonsCommissariat, preparer: preparerCommissariat },
  bourgoui: { Monde: MondeBourgoui, ciel: cielBourgoui, sons: sonsBourgoui, preparer: preparerBourgoui },
  poirville: { Monde: MondePoirville, ciel: cielPoirville, sons: sonsPoirville, preparer: preparerPoirville },
  prenommere: { Monde: MondePrenommere, ciel: cielPrenommere, sons: sonsPrenommere, preparer: preparerPrenommere },
  autoecole: { Monde: MondeAutoecole, ciel: cielAutoecole, sons: sonsAutoecole, preparer: preparerAutoecole },
  aeroport: { Monde: MondeAeroport, ciel: cielAeroport, sons: sonsAeroport, preparer: preparerAeroport },
  cimetiere: { Monde: MondeCimetiere, ciel: cielCimetiere, sons: sonsCimetiere, preparer: preparerCimetiere },
  permisparler: { Monde: MondePermisparler, ciel: cielPermisparler, sons: sonsPermisparler, preparer: preparerPermisparler },
  plomb: { Monde: MondePlomb, ciel: cielPlomb, sons: sonsPlomb, preparer: preparerPlomb },
  lutin: { Monde: MondeLutin, ciel: cielLutin, sons: sonsLutin, preparer: preparerLutin },
  ombres: { Monde: MondeOmbres, ciel: cielOmbres, sons: sonsOmbres, preparer: preparerOmbres },
  supermarche: { Monde: MondeSupermarche, ciel: cielSupermarche, sons: sonsSupermarche, preparer: preparerSupermarche },
  musee: { Monde: MondeMusee, ciel: cielMusee, sons: sonsMusee, preparer: preparerMusee },
  bougies: { Monde: MondeBougies, ciel: cielBougies, sons: sonsBougies, preparer: preparerBougies },
  entree: { Monde: MondeEntree, ciel: cielEntree, sons: sonsEntree, preparer: preparerEntree },
  piscine: { Monde: MondePiscine, ciel: cielPiscine, sons: sonsPiscine, preparer: preparerPiscine },
  arbres: { Monde: MondeArbres, ciel: cielArbres, sons: sonsArbres, preparer: preparerArbres },
  poignees: { Monde: MondePoignees, ciel: cielPoignees, sons: sonsPoignees, preparer: preparerPoignees },
  ferry: { Monde: MondeFerry, ciel: cielFerry, sons: sonsFerry, preparer: preparerFerry },
  meches: { Monde: MondeMeches, ciel: cielMeches, sons: sonsMeches, preparer: preparerMeches },
  file: { Monde: MondeFile, ciel: cielFile, sons: sonsFile, preparer: preparerFile },
  foret: { Monde: MondeForet, ciel: cielForet, sons: sonsForet, preparer: preparerForet },
  maisons: { Monde: MondeMaisons, ciel: cielMaisons, sons: sonsMaisons, preparer: preparerMaisons },
  assise: { Monde: MondeAssise, ciel: cielAssise, sons: sonsAssise, preparer: preparerAssise },
  telesiege: { Monde: MondeTelesiege, ciel: cielTelesiege, sons: sonsTelesiege, preparer: preparerTelesiege },
  parapluie: { Monde: MondeParapluie, ciel: cielParapluie, sons: sonsParapluie, preparer: preparerParapluie },
  bruitages: { Monde: MondeBruitages, ciel: cielBruitages, sons: sonsBruitages, preparer: preparerBruitages },
  patinoire: { Monde: MondePatinoire, ciel: cielPatinoire, sons: sonsPatinoire, preparer: preparerPatinoire },
  chaise: { Monde: MondeChaise, ciel: cielChaise, sons: sonsChaise, preparer: preparerChaise },
  commentateurs: { Monde: MondeCommentateurs, ciel: cielCommentateurs, sons: sonsCommentateurs, preparer: preparerCommentateurs },
  phare: { Monde: MondePhare, ciel: cielPhare, sons: sonsPhare, preparer: preparerPhare },
  atelierdemo: { ...DEMO, sons: () => [], preparer: preparerAtelier },
  laverie: { ...LAVERIE, sons: sonsLaverie, preparer: preparerAtelier },
  pinces: { ...PINCES, sons: sonsPinces, preparer: preparerAtelier },
  cabine: { ...CABINE, sons: sonsCabine, preparer: preparerAtelier },
  cravate: { ...CRAVATE, sons: sonsCravate, preparer: preparerAtelier },
  objets: { ...OBJETS, sons: sonsObjets, preparer: preparerAtelier },
  coiffeur: { ...COIFFEUR, sons: sonsCoiffeur, preparer: preparerAtelier },
  arcade: { ...ARCADE, sons: sonsArcade, preparer: preparerAtelier },
  tasmange: { ...TASMANGE, sons: sonsTasMange, preparer: preparerAtelier },
  lionceau: { ...LIONCEAU, sons: sonsLionceau, preparer: preparerAtelier },
  veto: { ...VETO, sons: sonsVeto, preparer: preparerAtelier },
  onyva: { ...ONYVA, sons: sonsOnyva, preparer: preparerAtelier },
  wifi: { ...WIFI, sons: sonsWifi, preparer: preparerAtelier },
  niveau99: { ...NIVEAU99, sons: sonsNiveau99, preparer: preparerNiveau99 },
  niveau99v2: { ...NIVEAU99, sons: sonsNiveau99, preparer: preparerNiveau99 },
  avis: { ...AVIS, sons: sonsAvis, preparer: preparerAtelier },
  demain: { ...DEMAIN, sons: sonsDemain, preparer: preparerAtelier },
  armoire: { ...ARMOIRE, sons: sonsArmoire, preparer: preparerAtelier },
  cordonnerie: { ...CORDONNERIE, sons: sonsCordonnerie, preparer: preparerAtelier },
  vu: { ...VU, sons: sonsVu, preparer: preparerAtelier },
  numero: { ...NUMERO, sons: sonsNumero, preparer: preparerAtelier },
  attendre: { ...ATTENDRE, sons: sonsAttendre, preparer: preparerAtelier },
  camping: { ...CAMPING, sons: sonsCamping, preparer: preparerAtelier },
  fournil: { ...FOURNIL, sons: sonsFournil, preparer: preparerAtelier },
  defauts: { ...DEFAUTS, sons: sonsDefauts, preparer: preparerAtelier },
  pas: { ...PAS_MONDE, sons: sonsPas, preparer: preparerAtelier },
  pouce: { ...POUCE, sons: sonsPouce, preparer: preparerAtelier },
  gant: { ...GANT, sons: sonsGant, preparer: preparerAtelier },
  laisse: { ...LAISSE, sons: sonsLaisse, preparer: preparerAtelier },
  horlogerie: { ...HORLOGERIE, sons: sonsHorlogerie, preparer: preparerAtelier },
  maree: { ...MAREE, sons: sonsMaree, preparer: preparerAtelier },
  carton: { ...CARTON, sons: sonsCarton, preparer: preparerAtelier },
  retourne: { ...RETOURNE, sons: sonsRetourne, preparer: preparerAtelier },
  masque31: { ...MASQUE31, sons: sonsMasque31, preparer: preparerAtelier },
  dessin: { ...DESSIN, sons: sonsDessin, preparer: preparerAtelier },
  mur: { ...MUR, sons: sonsMur, preparer: preparerAtelier },
  promis: { ...PROMIS, sons: sonsPromis, preparer: preparerAtelier },
  lits: { ...LITS, sons: sonsLits, preparer: preparerAtelier },
  combine: { ...COMBINE, sons: sonsCombine, preparer: preparerAtelier },
  fenetre: { ...FENETRE, sons: sonsFenetre, preparer: preparerAtelier },
  metro: { ...METRO, sons: sonsMetro, preparer: preparerAtelier },
  sapin: { ...SAPIN, sons: sonsSapin, preparer: preparerAtelier },
  compliments: { ...COMPLIMENTS, sons: sonsCompliments, preparer: preparerAtelier },
  nuageloue: { ...NUAGELOUE, sons: sonsNuageloue, preparer: preparerAtelier },
  garantie: { ...GARANTIE, sons: sonsGarantie, preparer: preparerAtelier },
  hoquet: { ...HOQUET, sons: sonsHoquet, preparer: preparerAtelier },
  soustitres: { ...SOUSTITRES, sons: sonsSoustitres, preparer: preparerAtelier },
  marche: { ...MARCHE, sons: sonsMarche, preparer: preparerAtelier },
  passer: { ...PASSER, sons: sonsPasser, preparer: preparerAtelier },
  floue: { ...FLOUE, sons: sonsFloue, preparer: preparerAtelier },
  cava: { ...CAVA, sons: sonsCava, preparer: preparerAtelier },
  pigeon: { ...PIGEON, sons: sonsPigeon, preparer: preparerAtelier },
  pull: { ...PULL, sons: sonsPull, preparer: preparerAtelier },
  planetarium: { ...PLANETARIUM, sons: sonsPlanetarium, preparer: preparerAtelier },
  bus: { ...BUS, sons: sonsBus, preparer: preparerAtelier },
  ascenseur: { ...ASCENSEUR, sons: sonsAscenseur, preparer: preparerAtelier },
  radio: { ...RADIO, sons: sonsRadio, preparer: preparerAtelier },
  batterie: { ...BATTERIE, sons: sonsBatterie, preparer: preparerAtelier },
  gps: { ...GPS, sons: sonsGps, preparer: preparerAtelier },
  cachette: { ...CACHETTE, sons: sonsCachette, preparer: preparerAtelier },
  rires: { Monde: MondeRires, ciel: cielRires, sons: sonsRires, preparer: preparerRires },
  phrases: { Monde: MondePhrases, ciel: cielPhrases, sons: sonsPhrases, preparer: preparerPhrases },
  ville: { Monde: MondeVille, ciel: cielVille, sons: sonsVille, preparer: (r, m) => preparerVille(r, m, episodeDe(r.episode ?? r.id)) },
};

export function sceneDe(nom?: string): MiseEnScene {
  const s = SCENES[nom ?? "minuit"];
  if (!s) throw new Error(`Mise en scène inconnue : « ${nom} »`);
  return s;
}
