"""
Génère sources.txt de la vidéo longue LeBron James (série sportifs n°2) à partir des pages réellement consultées le 2026-12-11
(texte récupéré via le proxy de la session, balises HTML retirées). Chaque extrait est VÉRIFIÉ mot pour mot dans le texte de sa page ;
si un extrait est introuvable, le script s'arrête (aucune source inventée).
  python3 scripts/sportifs/sources-lebron.py <dossier des textes *.txt> <sortie sources.txt>
"""
import re, sys
from pathlib import Path

D = Path(sys.argv[1])
SORTIE = Path(sys.argv[2])
DATE = "2026-12-11"
# clé : (titre, URL, fichier texte)
SRC = {
 "bio": ("NBA.com — fiche joueur LeBron James (biographie)", "https://www.nba.com/player/2544/lebron-james/bio", "nba_bio"),
 "biog": ("Biography.com — LeBron James: Biography, Basketball Player, Olympian, Movies", "https://www.biography.com/athletes/lebron-james", "bio_com"),
 "tusa": ("Team USA — profil LeBron James", "https://www.teamusa.com/profiles/lebron-james", "teamusa"),
 "love": ("NBA.com — LeBron James' love, loyalty for hometown shines through with new school (S. Aschburner, 31/07/2018)", "https://www.nba.com/news/lebron-james-love-loyalty-hometown-shines-through-new-school", "nba_love_school"),
 "ohio": ("NBA.com — LeBron James' Ohio legacy a beacon for All-Star return to Cleveland (M. Medina, 20/02/2022)", "https://www.nba.com/news/lebron-james-ohio-legacy-a-beacon-for-all-star-return-to-cleveland", "nba_ohio"),
 "leg": ("NBA.com / Lakers — How Legends are Made: Examining the Life of LeBron James (12/01/2024)", "https://www.nba.com/lakers/news/how-legends-are-made-examining-the-life-of-lebron-james-1-11-24", "nba_legends"),
 "pub": ("NBA.com — LeBron James to open public school for at-risk kids in hometown (AP, 12/04/2017)", "https://www.nba.com/news/lebron-james-public-school", "nba_public_school"),
 "a75": ("NBA.com — Archive 75: LeBron James (S. Powell, 21/12/2021)", "https://www.nba.com/news/archive-75-lebron-james", "nba_archive75"),
 "p7": ("NBA.com — Looking back at 7 legendary NBA Draft prospects (S. Aschburner)", "https://www.nba.com/news/looking-back-at-7-legendary-nba-draft-prospects", "nba_7prospects"),
 "jun": ("NBA.com — This Date in the NBA: June", "https://www.nba.com/news/history-this-date-in-nba-june", "nba_date_june"),
 "jul": ("NBA.com — This Date in the NBA: July", "https://www.nba.com/news/history-this-date-in-nba-july", "nba_date_july"),
 "oct": ("NBA.com — This Date in the NBA: October", "https://www.nba.com/news/history-this-date-in-nba-oct", "nba_date_oct"),
 "feb": ("NBA.com — This Date in the NBA: February", "https://www.nba.com/news/history-this-date-in-nba-feb", "nba_date_feb"),
 "mar": ("NBA.com — This Date in the NBA: March", "https://www.nba.com/news/history-this-date-in-nba-mar", "nba_date_mar"),
 "roy": ("NBA.com / Cavaliers — LeBron James Wins 2003-04 got milk? Rookie of the Year Award (20/04/2004)", "https://www.nba.com/cavaliers/news/lbj_roy_040420.html", "nba_roy"),
 "hl": ("NBA.com — Looking back: LeBron James' career as he turns 37", "https://www.nba.com/news/lebron-james-career-highlights", "nba_highlights"),
 "pis": ("NBA.com — Top Moments: LeBron James dominates Pistons to reach his 1st NBA Finals", "https://www.nba.com/history/top-moments/2007-lebron-pistons-playoffs", "nba_2007pistons"),
 "fin": ("NBA.com — Looking back: LeBron James' 10 trips to The Finals", "https://www.nba.com/lebron-james-past-finals-trips-history", "nba_finals"),
 "dec": ("NBA.com — Legendary Moments In NBA History: LeBron James decides to join Miami Heat", "https://www.nba.com/news/legendary-moments-lebron-james-decision-miami-heat", "nba_decision"),
 "10t": ("NBA.com — The 10 topics we want covered in a LeBron James documentary", "https://www.nba.com/10-things-want-see-lebron-james-documentary", "nba_10things"),
 "blk": ("NBA.com — Top NBA Finals moments: LeBron James' chasedown block in Game 7 of 2016 NBA Finals", "https://www.nba.com/top-nba-finals-moments-lebron-james-block-andre-iguodala-game-7-2016-finals", "nba_block"),
 "ips": ("NBA.com — Los Angeles-bound LeBron James opens school in Akron as part of legacy (AP, 30/07/2018)", "https://www.nba.com/news/lebron-james-opens-i-promise-school-akron", "nba_school"),
 "lak": ("NBA.com — LeBron James agrees to four-year contract with Los Angeles Lakers (AP)", "https://www.nba.com/news/lebron-james-agrees-four-year-deal-los-angeles-lakers", "nba_lakers_deal"),
 "s6": ("NBA.com — The Finals Stat, Game 6: Lakers dominate at the rim (J. Schuhmann, 12/10/2020)", "https://www.nba.com/news/finals-stat-lakers-heat-6", "nba_stat6"),
 "f3": ("NBA.com — LeBron James makes Finals MVP history in 2020", "https://www.nba.com/lebron-james-history-finals-mvps-3-nba-franchises", "nba_fmvp2020"),
 "sil": ("NBA.com — NBA commissioner Adam Silver praises LeBron James' 'towering achievement' (07/02/2023)", "https://www.nba.com/news/nba-commissioner-adam-silver-praises-lebron-james-towering-achievement", "nba_silver"),
 "trk": ("NBA.com — LeBron James surpasses Kareem Abdul-Jabbar for NBA career scoring record (tableau)", "https://www.nba.com/news/lebron-james-scoring-tracker", "nba_tracker"),
 "40k": ("NBA.com — LeBron James Scoring Tracker: Lakers star reaches 40,000 points", "https://www.nba.com/news/lebron-james-scoring-tracker-to-40000", "nba_40k"),
}
TXT = {k: re.sub(r"\s+", " ", (D / f"{v[2]}.txt").read_text(encoding="utf-8")) for k, v in SRC.items()}

# (passage de la vidéo, fait dit dans la narration, [(source, extrait mot pour mot)…], remarque)
F = [
 ("Intro (0:05) et ch. 6 (7:56)", "Quatre championnats NBA et quatre trophées de meilleur joueur de la saison (MVP de saison régulière)",
  [("bio", "four-time NBA Champion (2012, 2013, 2016, 2020); four-time NBA MVP (2009, 2010, 2012, 2013)")],
  "Attention : un autre article de NBA.com (« Looking back… as he turns 37 ») écrit à tort « five career MVPs » ; il n'a pas été utilisé pour ce point."),
 ("Intro (0:11) et ch. 6 (7:40)", "« Un record que personne n'avait encore atteint » : premier joueur de l'histoire de la NBA à 40 000 points",
  [("mar", "LeBron James becomes the first player in NBA history to reach 40,000 points")], ""),
 ("Ch. 1 (0:40)", "Naissance de LeBron Raymone James le 30 décembre 1984 à Akron (Ohio)",
  [("biog", "LeBron Raymone James was born on December 30, 1984, in Akron, Ohio."), ("bio", "December 30, 1984")], ""),
 ("Ch. 1 (0:46)", "Fils unique de Gloria James, mère célibataire ; pauvreté",
  [("love", "the only child of a single mother"), ("ohio", "sharing her story as a single mother growing up in poverty in Akron"), ("tusa", "LeBron James was raised by his mother, Gloria.")], ""),
 ("Ch. 1 (0:51)", "Pas de voiture, aucune stabilité : l'enfant ne sait pas toujours où il va vivre",
  [("love", "My mom didn’t have a car, and we didn’t have stability day to day, where I didn’t know where I would be living")],
  "Propos de LeBron James rapportés par NBA.com ; la narration les reformule à la 3e personne, sans les citer. Le nombre précis de déménagements n'a été trouvé dans aucune page : il n'est pas donné."),
 ("Ch. 1 (1:00)", "En CM1 (« fourth-grader »), il manque 83 jours d'école",
  [("love", "As a fourth-grader, James — the only child of a single mother — missed 83 days of school.")], "Équivalence : fourth grade (États-Unis) ≈ CM1 (France)."),
 ("Ch. 1 (1:03)", "D'autres familles d'Akron aident sa mère à l'élever",
  [("pub", "who was helped by other families in raising her now-famous son")], "Aucun nom n'est donné : les pages lues ne nomment pas ces familles."),
 ("Ch. 1 (1:06)", "Au milieu de la sixième (« sixth grade »), appartement stable où ils restent presque jusqu'à la fin du lycée",
  [("leg", "I moved there in the middle of sixth grade and stayed there basically through high school.")], "Équivalence : sixth grade ≈ 6e."),
 ("Ch. 1 (1:20)", "Selon sa mère, il tire sur un petit panier à deux ans",
  [("leg", "At two years old.")], "Propos de Gloria James rapportés par la page (panier « four-foot ») ; la narration le dit à la 3e personne (« selon sa mère »), sans citation."),
 ("Ch. 1 (1:27) et ch. 2 (2:07)", "Il joue aussi au football américain ; sélectionné parmi les meilleurs receveurs de l'État (First Team All-State)",
  [("bio", "He also played football in high school through his junior year, and was named First Team All-State as a wide receiver his sophomore year.")], ""),
 ("Ch. 2 (1:49)", "Lycée St. Vincent–St. Mary à Akron",
  [("biog", "James was recruited by St. Vincent-St. Mary High School to join their basketball team in 1999.")], ""),
 ("Ch. 2 (2:12)", "Trois titres de champion de l'État de l'Ohio en quatre saisons",
  [("bio", "LeBron led St. Vincent-St. Mary High School to 3 state championships"), ("tusa", "He led his team to three state championships")],
  "Les années civiles exactes des trois titres ne sont écrites dans aucune page lue : elles ne sont ni dites ni affichées."),
 ("Ch. 2 (2:18)", "Élu trois fois meilleur joueur de lycée de l'Ohio (Mr. Basketball)",
  [("bio", "He won Ohio’s Mr. Basketball Award his final three seasons")], ""),
 ("Ch. 2 (2:21)", "En troisième année de lycée (« junior »), couverture de Sports Illustrated ; surnom « The Chosen One »",
  [("a75", "He was on the cover of Sports Illustrated as a high school junior."), ("p7", "He was dubbed “The Chosen One”")],
  "La date du numéro et l'âge exact n'ont pas pu être vérifiés (vault.si.com bloqué) : ni date ni âge ne sont donnés. La couverture montrée à l'écran est une image FICTIVE en blocs, sans logo ni maquette du magazine."),
 ("Ch. 2 (2:44) et ch. 3 (2:56)", "Pas d'université : directement du lycée à la draft 2003 ; premier choix des Cleveland Cavaliers le 26 juin 2003",
  [("biog", "James was the first player picked in the 2003 NBA Draft straight out of high school."), ("jun", "LeBron James is selected No. 1 overall by the Cleveland Cavaliers in the NBA Draft.")],
  "« À dix-huit ans » : calcul simple à partir de la date de naissance (30/12/1984 → 18 ans le 26/06/2003)."),
 ("Ch. 3 (3:15)", "29 octobre 2003 : premier match, 25 points",
  [("oct", "LeBron James made his NBA debut against the Sacramento Kings on the road, tallying 25 points")], ""),
 ("Ch. 3 (3:22)", "Rookie of the Year 2003-04 ; premier joueur de Cleveland à recevoir ce trophée",
  [("roy", "James is the only player in Cleveland Cavaliers history to be named the got milk? Rookie of the Year")], ""),
 ("Ch. 3 (3:38)", "2007 : Cleveland atteint les finales NBA pour la première fois de son histoire",
  [("hl", "LeBron James carried the Cavs to their first Finals appearance."), ("pis", "to earn the franchise’s first Finals trip")], ""),
 ("Ch. 3 (3:45)", "Face à Detroit : 48 points dans un match, dont les 25 derniers points de son équipe",
  [("a75", "he scored Cleveland’s final 25 points and totaled 48 overall")], ""),
 ("Ch. 3 (3:52)", "Finale 2007 perdue 4-0 contre les San Antonio Spurs",
  [("fin", "Series result: Spurs win 4-0")], ""),
 ("Ch. 3 (4:00)", "Meilleur joueur de la saison régulière en 2009 puis 2010",
  [("biog", "James has also been named NBA MVP in four seasons: 2008-09, 2009-10, 2011-12, and 2012-13.")], ""),
 ("Ch. 4 (4:16)", "8 juillet 2010 : émission spéciale en direct, The Decision ; il quitte Cleveland pour le Miami Heat",
  [("jul", "LeBron James shocked the sports world by announcing via a live ESPN special, The Decision, that he would be leaving the Cleveland Cavaliers")],
  "La chaîne n'est ni nommée ni montrée : le plateau à l'écran est générique, sans logo."),
 ("Ch. 4 (4:31)", "À Cleveland, des supporters brûlent son maillot en public",
  [("jul", "Cleveland fans heavily lambasted James and some even burned his jersey in a public display.")], "Le maillot montré est générique (couleur seule, sans inscription)."),
 ("Ch. 4 (4:34)", "À Miami, il rejoint Dwyane Wade et Chris Bosh",
  [("dec", "James joined fellow All-Stars Dwyane Wade and Chris Bosh in Miami")], "Aucun de ces joueurs n'est représenté de façon identifiable (silhouettes génériques)."),
 ("Ch. 4 (4:45)", "2011 : finale perdue contre les Dallas Mavericks ; nombreuses critiques",
  [("fin", "Series result: Mavericks win 4-2"), ("10t", "an offseason filled with questions smothered James")], ""),
 ("Ch. 4 (4:59)", "2012 : titre face à Oklahoma City ; premier trophée de meilleur joueur des finales",
  [("jun", "It was the first title for LeBron James, who was named Finals MVP")], ""),
 ("Ch. 4 (5:07)", "2013 : deuxième titre consécutif contre San Antonio, série en sept matchs ; quatrième MVP de saison régulière la même année",
  [("jun", "LeBron James and the Miami Heat won their second straight NBA championship, taking an epic series 4-3 with a Game 7 win over the San Antonio Spurs, 95-88."), ("biog", "2011-12, and 2012-13")], ""),
 ("Ch. 5 (5:32)", "11 juillet 2014 : il annonce son retour à Cleveland",
  [("jul", "he’s coming home to Cleveland to lead the Cavaliers")], ""),
 ("Ch. 5 (5:38)", "Objectif : offrir un championnat à sa région (promesse tenue en 2016)",
  [("jun", "LeBron James fulfills his promise to Cleveland and brings the Cavaliers their first championship ever.")], "Formulation éditoriale prudente (« son objectif est clair »), appuyée sur la notion de promesse rapportée par NBA.com ; aucune citation n'est prononcée."),
 ("Ch. 5 (5:43)", "Finale 2015 perdue contre les Golden State Warriors",
  [("fin", "Series result: Warriors win 4-2")], ""),
 ("Ch. 5 (5:49 à 6:24)", "Finale 2016 : Golden State mène 3-1, remontée, septième match chez les Warriors, 93-89 le 19 juin 2016, série 4-3",
  [("jun", "The Cavaliers come back from 3-1 down and take The Finals, 4-3, with a 93-89 Game 7 win."), ("blk", "ignite the Oracle Arena crowd")],
  "« Chez les Warriors » : l'action se déroule devant le public de l'Oracle Arena, salle des Warriors. L'arène montrée à l'écran est générique (couleurs seules, sans inscription)."),
 ("Ch. 5 (6:08)", "À moins de deux minutes de la fin, à égalité (89-89), contre-attaque de Golden State ; LeBron contre le tir d'Andre Iguodala",
  [("blk", "Rebounding a missed floater by Kyrie Irving with less than two minutes left, Golden State’s Andre Iguodala started the Warriors’ fast break"), ("blk", "that would break the 89-89 tie"), ("blk", "chasing down Iguodala")],
  "Animation SYMBOLIQUE en blocs, pas une reconstitution d'images de match ; Iguodala n'est pas représenté de façon identifiable."),
 ("Ch. 5 (6:24)", "Premier titre de l'histoire de la franchise ; fin d'une attente de 52 ans sans titre professionnel à Cleveland ; LeBron MVP des finales",
  [("jun", "LeBron is the Finals MVP"), ("ips", "winning a title in 2016 to end Cleveland’s 52-year drought without a pro sports championship.")], ""),
 ("Ch. 6 (6:44)", "2018 : il rejoint les Los Angeles Lakers",
  [("biog", "On July 1, 2018, James announced that he was moving on to the next chapter of his career by signing a four-year"), ("jul", "signing as a free agent with the Los Angeles Lakers")],
  "Aucun montant de contrat n'est cité (les deux sources divergent). Contexte daté : selon biography.com, il a rejoint en juillet 2026 les Philadelphia 76ers ; la narration ne dit pas qu'il joue toujours aux Lakers."),
 ("Ch. 6 (6:49)", "Octobre 2020 : quatrième titre face à Miami ; quatrième MVP des finales ; premier joueur MVP des finales avec trois équipes différentes",
  [("s6", "LeBron James capped his fourth championship and his fourth Finals MVP performance"), ("fin", "Series result: Lakers win 4-2"), ("f3", "James became the first player in NBA history to be named Finals MVP with three different franchises.")],
  "« Octobre 2020 » : l'article du 12/10/2020 situe le match 6 « on Sunday » ; la narration dit seulement « en octobre 2020 »."),
 ("Ch. 6 (7:05)", "En 2011, sa fondation imagine (« conceptualized ») le programme I PROMISE, pour des enfants d'Akron en difficulté",
  [("ohio", "After James formed his foundation in 2004 and conceptualized the I Promise program in 2011"), ("ohio", "to help at-risk youth with education and financial resources")],
  "Le site de la fondation est bloqué par le réseau de la session : la date exacte de lancement n'a pas été vérifiée, d'où « imagine »."),
 ("Ch. 6 (7:13)", "30 juillet 2018 : ouverture de l'école publique I PROMISE à Akron, avec 240 élèves",
  [("ips", "has opened a public school for challenged children in his hometown"), ("ips", "The I Promise School initially will house 240 third- and fourth-graders."), ("love", "An inaugural class of 240 third- and fourth-graders were on site for the first day of classes Monday")],
  "Date : article AP publié le lundi 30/07/2018 (« first day of classes Monday »)."),
 ("Ch. 6 (7:27)", "7 février 2023 : il dépasse Kareem Abdul-Jabbar (38 387 points), record qui tenait depuis près de quarante ans ; meilleur marqueur de l'histoire de la NBA",
  [("feb", "he surpassed Kareem Abdul-Jabbar for the NBA’s all-time scoring mark, a title Abdul-Jabbar had held for almost four decades."), ("trk", "38,387"), ("sil", "LOS ANGELES, Feb. 7, 2023"), ("bio", "LeBron is the NBA’s all-time leading scorer.")],
  "Kareem Abdul-Jabbar n'est pas représenté : la marque reste un chiffre et une ligne lumineuse."),
 ("Ch. 6 (7:40)", "2 mars 2024 : premier joueur de l'histoire de la ligue à 40 000 points",
  [("mar", "March 2, 2024"), ("40k", "LeBron James became the first NBA player to reach 40,000 points.")],
  "Date corrigée : 2 mars 2024 (le 3 mars n'est que la date de mise à jour de l'article NBA.com)."),
 ("Ch. 6 (7:47)", "Paris 2024 : troisième médaille d'or olympique avec les États-Unis ; meilleur joueur (MVP) du tournoi",
  [("tusa", "4-time Olympic medalist (3 gold, 1 bronze)"), ("tusa", "earning him the FIBA Men's Olympics MVP honor"), ("biog", "James was named MVP of the tournament")],
  "Aucun anneau olympique ni logo à l'écran."),
 ("Ch. 6 (7:53 à 8:30)", "Conclusion (enfance, pression, défaites, critiques, décisions controversées, titres, records, projets éducatifs)",
  [],
  "Synthèse éditoriale des faits ci-dessus, sans fait nouveau, sans chiffre nouveau et sans citation. La phrase « certains champions gagnent des trophées… » est un commentaire du narrateur, attribué à personne."),
]

for passage, fait, ex, rem in F:
    for k, e in ex:
        if re.sub(r"\s+", " ", e) not in TXT[k]:
            sys.exit(f"EXTRAIT INTROUVABLE [{k}] : {e}")

L = [
 "SOURCES — « LeBron James : du petit garçon d'Akron à la légende de la NBA » (série sportifs n°2)",
 "=" * 78,
 f"Date de consultation de toutes les pages : {DATE}.",
 "Méthode : chaque fait de la narration est relié à au moins une page réellement consultée ; l'extrait cité (en anglais, langue d'origine) a été VÉRIFIÉ mot pour mot",
 "par un script (scripts/sportifs/sources-lebron.py) dans le texte récupéré de la page, après suppression des balises HTML. Les faits incertains ou non confirmés ont été exclus.",
 "Les pages ont été récupérées via le proxy de la session (HTTP 200), puis lues. Les horodatages (« ch. 3 (3:15) ») indiquent le passage de la vidéo concerné.",
 "Aucune citation de LeBron James ni d'aucune autre personne n'est prononcée ou affichée ; aucun dialogue n'est attribué à une personne réelle.",
 "Les scènes sont des illustrations stylisées en blocs, sans visage réaliste, sans logo, sans maillot officiel, sans images de match.",
 "",
 "PAGES CONSULTÉES ET CITÉES",
 "-" * 78,
]
for k, (t, u, _) in SRC.items():
    L += [f"[{k}] {t}", f"     {u}  (consultée le {DATE})"]
L += ["", "FAITS ET SOURCES", "-" * 78]
for i, (passage, fait, ex, rem) in enumerate(F, 1):
    L.append(f"{i:02d}. FAIT : {fait}")
    L.append(f"    Passage de la vidéo : {passage}")
    for k, e in ex:
        t, u, _ = SRC[k]
        L += [f"    Source [{k}] : {t}", f"    URL : {u}", f"    Consultée le : {DATE}", f"    Extrait exact : « {e} »"]
    if rem:
        L.append(f"    Remarque : {rem}")
    L.append("")
L += [
 "FAITS ÉCARTÉS (non confirmés par une page consultée, donc absents de la vidéo)",
 "-" * 78,
 "- L'âge de Gloria James à la naissance de son fils.",
 "- Le nombre précis de déménagements pendant l'enfance.",
 "- Le nom des familles qui ont aidé Gloria James (notamment Frank Walker).",
 "- La date exacte et l'âge sur la couverture de Sports Illustrated.",
 "- Les années civiles exactes des trois titres d'État au lycée.",
 "- Le montant du contrat signé avec les Lakers en 2018 (sources divergentes).",
 "- La date exacte de lancement du programme I PROMISE (seule la conception en 2011 est sourcée).",
 "- Toute affirmation du type « aucune équipe n'est jamais revenue d'un tel écart en finale » (non trouvée dans les pages lues).",
 "",
 "PAGES NON EXPLOITABLES",
 "-" * 78,
 "- https://www.lebronjamesfamilyfoundation.org/i-promise-program/ : hôte bloqué par le réseau de la session.",
 "- https://www.latimes.com/… (deux articles de 2018) : hôte bloqué par le réseau de la session.",
 "- https://www.olympics.com/ioc/news/lebron-james-career-stats-records-awards-medals : hôte bloqué par le réseau de la session.",
 "- https://www.britannica.com/biography/LeBron-James, https://www.basketball-reference.com/…, https://vault.si.com/…, https://en.wikipedia.org/wiki/LeBron_James : hôtes bloqués.",
 "- https://www.nba.com/news/history-draft-2003 : page inexistante (404).",
 "- https://www.usab.com/players/lebron-james : consultée (200), biographie vide ; non citée.",
 "",
 "PRÉCISIONS",
 "-" * 78,
 "- Biography.com écrit qu'il avait 20 ans lors du titre de meilleur débutant : c'est inexact (19 ans) ; aucun âge n'est donné dans la vidéo pour ce trophée.",
 "- Une page NBA.com parle de « five career MVPs » : c'est inexact ; la fiche officielle NBA.com et Biography.com donnent quatre MVP de saison (2009, 2010, 2012, 2013).",
 "- Contexte daté : biography.com (mise à jour du 24/07/2026) indique qu'il a rejoint les Philadelphia 76ers en juillet 2026. La vidéo s'arrête à 2024 et ne présente pas la carrière comme terminée.",
]
SORTIE.write_text("\n".join(L) + "\n", encoding="utf-8")
print(f"OK : {len(F)} faits, {sum(len(x[2]) for x in F)} extraits vérifiés -> {SORTIE}")
