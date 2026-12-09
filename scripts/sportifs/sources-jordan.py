"""
Génère videos/lot17/VIDEO_LONGUE_JORDAN/sources.txt à partir des pages réellement consultées (texte récupéré par curl via le proxy de la session,
car l'outil WebFetch échoue en ENOTFOUND dans cet environnement). Chaque extrait est VÉRIFIÉ mot pour mot dans le texte récupéré ; si un extrait
est introuvable, le script s'arrête (aucune source inventée).
  python3 scripts/sportifs/sources-jordan.py <dossier des textes s1.txt … s8.txt>
"""
import re, sys
from pathlib import Path

D = Path(sys.argv[1])
DATE = "2026-12-09"
SRC = {
 "s1": ("Naismith Memorial Basketball Hall of Fame — fiche Michael Jordan", "https://www.hoophall.com/hall-of-famers/michael-jordan"),
 "s2": ("NBA.com — Legends profile: Michael Jordan", "https://www.nba.com/news/history-nba-legend-michael-jordan"),
 "s3": ("NBA.com — Top NBA Finals moments: Michael Jordan's jumper seals 1998 title", "https://www.nba.com/news/history-finals-moments-michael-jordan-last-shot-1998"),
 "s4": ("USA Basketball — fiche Michael Jordan", "https://www.usab.com/players/michael-jordan"),
 "s5": ("FIBA Hall of Fame — Michael Jordan (classe 2015)", "https://about.fiba.basketball/en/fiba-hall-of-fame/hall-of-famers/michael-jordan"),
 "s6": ("Team USA — 1992 U.S. Olympic Men's Basketball Team (Hall of Fame)", "https://www.teamusa.com/hall-of-fame/hall-of-fame-members/1992-us-olympic-mens-basketball-team"),
 "s7": ("University of North Carolina Athletics (goheels.com) — Michael Jordan Chronology (Associated Press, 16/04/2003)", "https://goheels.com/news/2003/4/17/205473895"),
 "s8": ("Biography.com — Michael Jordan: Biography, Basketball Player, Businessman", "https://www.biography.com/athletes/michael-jordan"),
}
TXT = {k: re.sub(r"\s+", " ", (D / f"{k}.txt").read_text(encoding="utf-8")) for k in SRC}

# (fait utilisé dans le récit, [(source, extrait mot pour mot)…], remarque éventuelle)
F = [
 ("Naissance le 17 février 1963 à Brooklyn (État de New York)", [("s1", "Date of Birth February 17, 1963 Birthplace Brooklyn, NY"), ("s7", "Feb. 17, 1963 - Born in Brooklyn, N.Y.")], ""),
 ("Il grandit principalement à Wilmington, en Caroline du Nord ; Laney High School", [("s2", "He attended Laney High School in Wilmington, North Carolina"), ("s4", "Hometown Wilmington, NC")], "« principalement » : la source indique Wilmington comme ville de jeunesse et d'origine sportive ; elle ne détaille pas les premières années à Brooklyn."),
 ("Son père lui fait aimer le baseball ; terrain de basketball dans le jardin familial ; frère aîné Larry, parties de un contre un", [("s8", "It was James who introduced his son Michael to baseball and built a basketball court in their backyard. Michael idolized his brother Larry, and the two would often play one-on-one into the night."), ("s2", "following his older brother, Larry, whom he idolized")], ""),
 ("Deuxième année de lycée : n'intègre pas l'équipe principale (varsity)", [("s2", "as a 5-foot-11 skinny sophomore, he was cut from the varsity basketball team"), ("s8", "He was notably assigned to the school’s junior varsity basketball team as a sophomore")], "Nuance : Biography.com précise qu'il a été affecté à l'équipe junior (JV) ; la narration dit seulement qu'il « n'est pas retenu » dans l'équipe principale, ce que les deux sources confirment. Aucun dialogue ni confrontation n'est représenté."),
 ("Été précédant la troisième année : il grandit d'une dizaine de centimètres et intègre l'équipe", [("s2", "The summer before his junior year, he grew to 6-foot-3")], "5 pieds 11 pouces → 6 pieds 3 pouces = 4 pouces ≈ 10 cm (calcul simple ; la narration dit « une dizaine de centimètres »)."),
 ("Il devient l'un des meilleurs lycéens du pays", [("s8", "before developing into one of the country’s top recruits")], ""),
 ("1981 : arrive à l'université de Caroline du Nord ; joue dans l'ombre de James Worthy et Sam Perkins", [("s8", "Jordan enrolled at North Carolina in 1981"), ("s2", "As a freshman, he played somewhat in the shadows of upperclassmen James Worthy and Sam Perkins")], ""),
 ("29 mars 1982 : finale NCAA contre Georgetown, victoire 63–62 de North Carolina", [("s7", "March 29, 1982 - As a freshman at North Carolina, hits game-winning basket for Tar Heels 63-62 win in the NCAA championship game against Georgetown.")], ""),
 ("Face à un autre grand joueur de première année, Patrick Ewing", [("s2", "another great freshman, Patrick Ewing")], ""),
 ("16 points ; panier décisif à moins de vingt secondes de la fin", [("s2", "Jordan scored 16 points, grabbed nine rebounds and made the winning basket on a 16-foot jumper with 18 seconds in the game for the 63-62 victory.")], ""),
 ("Meilleur joueur universitaire de l'année en 1983 puis 1984", [("s8", "He was also singled out as the NCAA College Player of the Year in 1983 and in 1984.")], ""),
 ("Il quitte l'université après trois saisons (passage au basketball professionnel en 1984)", [("s8", "Jordan left college after his junior year to join the NBA in 1984.")], ""),
 ("Draft 1984 : 3e choix des Bulls, derrière Hakeem Olajuwon et Sam Bowie", [("s7", "Bulls No. 1 draft choice, chosen third overall, behind Hakeem Olajuwon and Sam Bowie."), ("s8", "He was the third overall pick, behind Hakeem Olajuwon, who was selected first by the Houston Rockets, and Sam Bowie")], ""),
 ("Première saison : 28,2 points de moyenne, Rookie of the Year", [("s7", "1984-85 - NBA Rookie of the Year after averaging 28.2 points.")], ""),
 ("Fracture d'un os du pied gauche trois matchs après le début de la deuxième saison ; 64 matchs manqués", [("s2", "Three games into his second season, he broke a bone in his left foot. He was voted to the All-Star team but could not play as he was sidelined for 64 games."), ("s7", "Missed 64 games with broken foot.")], ""),
 ("Playoffs 1986 contre Boston : 63 points, record de points en un match de playoffs, défaite après deux prolongations", [("s2", "to score a NBA playoff-record 63 points in a first-round game against the Celtics. The Bulls lost that game 132-131 in double-overtime"), ("s7", "April 20, 1986 - Scores playoff-record 63 points in a first-round game against Boston.")], "« reste le record » : formulation du récit reprise de la source NBA.com (record de playoffs au moment de la rédaction de la page, relu le 2026-12-09 : la page le présente toujours comme record)."),
 ("1986-87 : 37,1 points de moyenne, premier de ses titres de meilleur marqueur", [("s7", "Averages 37.1 points to win first of seven straight NBA scoring titles.")], ""),
 ("1987-88 (« 1988 ») : MVP de la saison régulière et meilleur défenseur de l'année", [("s7", "1987-88 - Slam Dunk Champion. Averages 35 points. Regular-season MVP. Defensive Player of the Year.")], ""),
 ("Les Pistons de Detroit éliminent Chicago en 1988, 1989 et 1990", [("s2", "falling to the Pistons in five games in the conference semifinals"), ("s2", "would defeat Jordan and the Bulls in the Eastern Conference finals in the next two seasons as well"), ("s2", "That third consecutive playoff defeat to the Pistons")], ""),
 ("1991 : premier titre contre les Lakers ; défaite au premier match puis quatre victoires d'affilée", [("s2", "after losing the first game at home to the Los Angeles Lakers in the NBA Finals, the Bulls stormed back to win four straight"), ("s8", "won their first NBA championship the following year by defeating the Los Angeles Lakers")], ""),
 ("Trois titres consécutifs 1991-1993 ; MVP des Finales à chaque fois", [("s1", "winning three straight world championships"), ("s5", "Six-time NBA Finals MVP (1991–1993, 1996–1998)")], ""),
 ("1993 : premier joueur élu MVP des Finales trois années de suite", [("s7", "Becomes first player named Finals MVP three years in a row.")], ""),
 ("Jeux olympiques de Barcelone 1992 : équipe américaine dirigée par Chuck Daly, « Dream Team », première équipe olympique américaine avec des joueurs NBA", [("s6", "It was also the first U.S. Olympic team to include NBA players"), ("s6", "Led by coach Chuck Daly")], ""),
 ("Jordan aux côtés de Magic Johnson et Larry Bird", [("s6", "its three all-time Basketball greats: Michael Jordan, Magic Johnson and Larry Bird")], ""),
 ("Médaille d'or, huit victoires en huit matchs, victoires par 44 points de moyenne", [("s6", "logging a perfect 8-0 record at the Olympic Games Barcelona 1992"), ("s6", "beat their competition at the Games by an average of 44 points")], ""),
 ("Médaille d'or olympique déjà remportée en 1984", [("s2", "coming off a gold medal performance at the 1984 Olympics"), ("s5", "Olympic medalist (1984 and 1992)")], ""),
 ("Mort de son père James (1993) ; retraite annoncée le 6 octobre 1993 pour se consacrer au baseball", [("s8", "He first stepped away on October 6, 1993, at age 30 to pursue a career in baseball following the death of his father.")], "La page Biography.com situe le décès de James Jordan en juillet 1993 (« In July of that year, James was murdered… ») : « quelques mois » avant le 6 octobre 1993. La narration ne donne aucun détail sur les circonstances ; la scène le suggère uniquement par une ombre respectueuse."),
 ("1994 : Birmingham Barons, club de ligues mineures affilié aux Chicago White Sox", [("s2", "He spent the 1994 baseball season playing for the Birmingham Barons, an affiliate of the Chicago White Sox in the Class AA Southern League."), ("s7", "March 31, 1994 - White Sox assign Jordan to the Class AA Birmingham Barons of the Southern League.")], ""),
 ("« Il y fait honnêtement son travail, sans éclat spectaculaire »", [("s2", "He was a competent if unspectacular performer.")], ""),
 ("Conflit du baseball professionnel ; il tourne son regard vers la NBA", [("s2", "with Major League Baseball embroiled in a labor dispute as the 1995 season neared, he focused his competitive fire back on the NBA")], ""),
 ("Mars 1995 : retour, « I'm back »", [("s8", "he returned to the NBA in March 1995 with a two-word press release: “I’m back.”"), ("s7", "March 18, 1995 - Jordan and the Bulls announce he will rejoin the team")], ""),
 ("1996 : titre contre Seattle avec 72 victoires en saison régulière (record à l'époque)", [("s8", "to lead the Bulls to a then-record 72 regular-season wins before they defeated the Seattle SuperSonics for the NBA championship")], ""),
 ("Titres 1997 et 1998 ; MVP des Finales à chaque fois", [("s1", "the Bulls promptly won three consecutive titles, with Jordan being named Finals MVP each time"), ("s5", "Six-time NBA Finals MVP (1991–1993, 1996–1998)")], ""),
 ("Six championnats NBA et six trophées de MVP des Finales", [("s1", "6x NBA Champion 6x NBA Finals MVP 5x NBA MVP"), ("s2", "Six-time NBA champion; Six-time NBA Finals MVP")], "Distinction respectée : 6 trophées de MVP des Finales ≠ 5 trophées de MVP de la saison régulière (5x NBA MVP)."),
 ("Finale 1998, match n°6 : Utah mène 86–85 à moins de vingt secondes (18,9 s)", [("s3", "With the Jazz leading 86-85 with 18.9 seconds to play")], ""),
 ("Jordan intercepte le ballon face à Karl Malone puis inscrit le tir décisif", [("s3", "Michael Jordan steals the ball from Karl Malone in the post.")], ""),
 ("Tir à vingt pieds (environ six mètres) ; Chicago gagne 87–86", [("s3", "to nail a 20-foot jumper for an 87-86 lead with 5.2 seconds to play")], "20 pieds = 6,10 m (conversion exacte : 20 × 0,3048)."),
 ("Sixième titre : trois avant la première retraite, trois après le retour", [("s7", "Chicago wins its third straight NBA title and sixth in eight years."), ("s1", "He returned to the NBA full-time in 1995, and the Bulls promptly won three consecutive titles")], ""),
 ("Janvier 1999 : annonce sa retraite de la NBA", [("s7", "Jan. 13, 1999 - Officially announces his retirement from the NBA")], ""),
 ("2000 : rejoint les Wizards comme copropriétaire et président des opérations basket", [("s7", "Jan. 19, 2000 - Joins the Washington Wizards as part-owner and president of basketball operations."), ("s8", "joined the Washington Wizards in 2000 as a part owner and as president of basketball operations")], ""),
 ("Automne 2001 : abandonne ces rôles et revient jouer ; deux dernières saisons NBA avec les Wizards", [("s8", "In the fall of 2001, Jordan relinquished these roles to return to the court once more. He played for the Wizards for his final two NBA seasons."), ("s7", "Sept. 25, 2001 - Jordan makes return official, agreeing to a two-year deal to play for the Wizards.")], ""),
 ("Dernier match / fin de carrière le 16 avril 2003", [("s8", "He finally hung up his jersey for good at age 40 on April 16, 2003.")], ""),
 ("Palmarès : 6 titres, 6 MVP des Finales, 5 MVP de saison, 10 titres de meilleur marqueur, 30,1 points de moyenne en carrière", [("s2", "Considered one of the greatest players ever, Michael Jordan made 11 All-NBA teams, won 5 MVPs, 6 Finals MVPs"), ("s2", "Ten scoring titles — an NBA record"), ("s2", "Retired with the NBA’s highest scoring average of 30.1ppg")], ""),
 ("Intronisé au Hall of Fame (Naismith) en 2009", [("s1", "Enshrined 2009"), ("s5", "Naismith Memorial Basketball Hall of Fame Class of (2009)")], ""),
]

lignes = []
lignes += [
 "SOURCES — « La vie de Michael Jordan racontée façon Roblox » (série sportifs n°1)",
 "=" * 78,
 f"Date de consultation de toutes les pages : {DATE}.",
 "Méthode : chaque fait de la narration est relié à au moins une page réellement consultée ; l'extrait cité (en anglais, langue d'origine) a été VÉRIFIÉ mot pour mot",
 "par un script (scripts/sportifs/sources-jordan.py) dans le texte récupéré de la page, après suppression des balises HTML. Les faits incertains ou non confirmés ont été exclus.",
 "Limite honnête : l'outil WebFetch de la session échoue en ENOTFOUND sur ces sites ; les pages ont donc été récupérées avec curl via le proxy de la session (HTTP 200), puis lues.",
 "La page USA Basketball (usab.com) n'apporte que la fiche d'identité (ville d'origine, lycée, université) ; elle n'a pas servi pour les statistiques.",
 "Aucune citation de Michael Jordan n'est prononcée ou affichée, hormis « I'm back » : message de retour de mars 1995, rapporté par NBA.com et Biography.com.",
 "Aucun dialogue ni parole n'est attribué à une personne réelle ; les scènes sont des illustrations stylisées en blocs, sans visage réaliste, sans logo, sans maillot officiel.",
 "Phrase éditoriale : la dernière scène (héritage, influence sur les joueurs et le public) est un commentaire éditorial de synthèse, sans chiffre ni attribution de propos.",
 "",
 "PAGES CONSULTÉES",
 "-" * 78,
]
for k, (nom, url) in SRC.items():
    lignes.append(f"[{k}] {nom}\n     {url}  (consultée le {DATE})")
lignes += ["", "FAITS ET SOURCES", "-" * 78]
manque = 0
for i, (fait, exs, note) in enumerate(F, 1):
    lignes.append(f"{i:02d}. FAIT : {fait}")
    for k, ex in exs:
        t = re.sub(r"\s+", " ", ex)
        if t not in TXT[k]:
            print("EXTRAIT INTROUVABLE :", k, "|", ex); manque += 1
        nom, url = SRC[k]
        lignes.append(f"    Source [{k}] : {nom}\n    URL : {url}\n    Consultée le : {DATE}\n    Information confirmante (extrait exact) : « {ex} »")
    if note:
        lignes.append(f"    Remarque : {note}")
    lignes.append("")
if manque:
    sys.exit(f"{manque} extrait(s) introuvable(s) : sources.txt NON écrit.")
sortie = Path("videos/lot17/VIDEO_LONGUE_JORDAN/sources.txt")
sortie.parent.mkdir(parents=True, exist_ok=True)
sortie.write_text("\n".join(lignes) + "\n", encoding="utf-8")
print(f"sources.txt écrit : {len(F)} faits, {sum(len(e) for _, e, _ in F)} extraits vérifiés mot pour mot.")
