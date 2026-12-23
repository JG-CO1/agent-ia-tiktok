"""Sources de la vidéo longue Serena Williams.  python3 scripts/sportifs/sources-serena.py <dossier des textes> <sources.txt>
Sans minutage (avant les voix) :  python3 scripts/sportifs/sources-serena.py <dossier des textes> --extraits   vérifie seulement les extraits."""
import sys
from pathlib import Path
from verif_sources import ecrire, norm

SRC = {
 "bio": ("Serena Williams: Biography, Tennis Player, Olympian", "Biography.com", "mise à jour le 04/03/2026", "https://www.biography.com/athletes/serena-williams", "bio.txt"),
 "pere": ("How Serena and Venus Williams' Father Pushed Them", "Biography.com", "page consultée le 23/12/2026", "https://www.biography.com/athletes/a65336638/serena-and-venus-williams-father-richard", "pere.txt"),
 "lien": ("Serena and Venus Williams: Inside Their Close Bond", "Biography.com", "page consultée le 23/12/2026", "https://www.biography.com/athletes/a68080903/serena-venus-williams-bond", "lien.txt"),
 "venus": ("Venus Williams: Biography, Tennis Player, Olympian", "Biography.com", "page consultée le 23/12/2026", "https://www.biography.com/athletes/venus-williams", "venus.txt"),
}
F = [
 (0, "Elle gagne le plus", "Open d'Australie 2017 : elle bat Venus en finale, enceinte de deux mois, ce qu'elle révèle plus tard dans l'année", [("bio", "Serena went on to clinch the 2017 Australian Open to win her 23rd Grand Slam title"), ("bio", "Later that year, she revealed she was two months pregnant during the game."), ("bio", "winning her 23rd Grand Slam title after defeating her sister Venus, 6-4 6-4")], ""),
 (1, "Bon, cette histoire, elle", "Le père ne s'intéresse pas au tennis avant de voir la prime de Roland-Garros à la télé : 40 000 dollars", [("pere", "Richard never had any interest in tennis until one day, sitting at home in Long Beach, California, he caught a broadcast of the prestigious French Open."), ("pere", "it was the prize money — $40,000 to the tournament winner — that piqued his interest")], ""),
 (1, "Attends, y'a un petit", "Il apprend le tennis dans des livres et des vidéos", [("bio", "used what he'd gleaned from tennis books and videos to instruct Serena and Venus on how to play the game")], ""),
 (1, "Serena, elle naît le", "Naissance le 26 septembre 1981 à Saginaw, Michigan ; la plus jeune des cinq filles", [("bio", "was born on September 26, 1981, in Saginaw, Michigan, to Richard and Oracene Williams. The youngest of Richard's five daughters")], ""),
 (1, "Et Venus, pour Serena,", "Elle copie tout : même couleur, même animal, même rêve", [("lien", "her favorite color was my favorite color, her favorite animal was my favorite animal, she wanted to win Wimbledon, I wanted to win Wimbledon")], "Rapporté au style indirect."),
 (1, "Le père, il commence", "Venus commence ; Serena suit et supplie de jouer aussi", [("pere", "Serena tagged along and was soon begging to play, too.")], ""),
 (1, "Alors à trois ans,", "Tennis dès trois ans", [("bio", "At the age of three, practicing on a court not far from the family's new Compton, California, home")], ""),
 (2, "Les terrains de tennis,", "Terrains troués, parfois sans filet ; le père se bat pour les avoir : côtes cassées, dix dents perdues, deux ans", [("bio", "on courts that were riddled with potholes and sometimes missing nets"), ("pere", "leaving him with broken ribs and 10 teeth knocked out of his skull"), ("pere", "It had taken two years and almost destroyed my body and my spirit")], ""),
 (2, "Ça dure deux ans.", "Des membres des bandes surveillent les séances", [("pere", "some gang members even began to serve as unofficial security guards during the long, grueling father-daughter practice sessions")], ""),
 (2, "Les deux sœurs, elles", "Séances dès six heures du matin, cinq cents balles", [("pere", "practice sessions that started as early as 6 a.m. and stretched into the dark of night after school was out. They sometimes had to return 500 volleys just to earn a rest for the evening.")], ""),
 (2, "Un jour, Serena entend", "Elle prend des coups de feu pour des pétards", [("pere", "At first, I just thought someone was setting off firecrackers or popping some balloons, but once I learned what the sound meant it would shake me up pretty good")], "La vidéo ne montre rien et ne dit pas le mot."),
 (2, "Et même avec tout", "46 victoires, 3 défaites, première des dix ans et moins", [("bio", "By 1991, Serena was 46-3 on the junior United States Tennis Association tour and ranked first in the 10-and-under division.")], "Une autre page du même site dit que les sœurs n'ont pas joué de tournoi avant de passer pro ; deux pages sur trois décrivent leurs matchs de jeunes : fait retenu."),
 (3, "1991. La famille part", "Floride, 1991, Rick Macci, qui remarque leur envie", [("pere", "In 1991, the Williams family moved to Florida so that Venus and Serena could train full-time."), ("pere", "I got to get every ball, I’m not letting anything get past me")], ""),
 (3, "Et le père, il", "Des balles usées exprès", [("pere", "he would use bad balls so the girls would have to run faster and bend lower")], ""),
 (3, "Venus passe pro à", "Pro à quatorze ans toutes les deux, 1994 et 1995", [("lien", "Both girls turned professional at age 14"), ("bio", "In 1995 Serena turned pro.")], ""),
 (3, "En 1998, en Australie,", "Premier match l'une contre l'autre, Open d'Australie 1998 : 17 ans contre 16, Venus gagne", [("pere", "Venus Williams was just 17 years old when she played in the first tennis match against the woman who would soon become her greatest on-the-court rival: her sister, Serena Williams, who was only 16 when the two met at the 1998 Australian Open."), ("pere", "Venus won that match in straight sets")], ""),
 (3, "Et arrive 1999. Au", "Roland-Garros 1999 en double", [("lien", "they teamed up to win the first of 14 Grand Slam doubles titles later that spring at the French Open")], ""),
 (3, "C'est la petite.", "US Open 1999 : premier grand titre de la famille en simple ; Venus la regarde, triste", [("bio", "In 1999, Serena beat out her sister Venus in their race to the family's first Grand Slam win when she captured the U.S. Open title."), ("lien", "The cameras caught a somber Venus watching the final from the stands, unable to enjoy her little sister's triumph.")], "Dix-sept ans : née le 26 septembre 1981, la finale est avant son anniversaire."),
 (3, "Et Venus, elle aurait", "Venus gagne Wimbledon et l'US Open en 2000", [("lien", "claiming her own Grand Slam singles titles at Wimbledon and the U.S. Open in 2000")], ""),
 (4, "2002. Écoute bien. Serena", "2002 : trois grands titres, trois finales contre Venus", [("bio", "In 2002, Serena won the French Open, the U.S. Open, and Wimbledon, defeating sister Venus in the finals of each tournament.")], ""),
 (4, "Et début 2003, elle", "Le « Serena Slam »", [("bio", "The win also fulfilled her desire to hold all four major titles simultaneously to comprise what she'd dubbed “The Serena Slam.”")], ""),
 (4, "D'abord, son genou. On", "Août 2003 : opération du genou ; septembre : mort de Yetunde Price", [("bio", "In August 2003, Serena underwent knee surgery, and in September her half-sister Yetunde Price was murdered in Los Angeles, California.")], "Dit en une phrase, sans détail."),
 (4, "Elle joue encore. Mais", "2006 : 139e mondiale", [("bio", "Plagued by injuries, and just a general lack of motivation to stay fit or compete at the same level she once had, Serena saw her tennis ranking slump to 139.")], ""),
 (4, "Alors elle part loin.", "Voyage en Afrique de l'Ouest", [("bio", "a life-changing journey she made to West Africa, for renewing her pride and competitive fire")], "La page cite aussi sa foi ; la vidéo ne parle que du voyage."),
 (4, "En 2008, elle gagne", "US Open 2008, numéro un en 2009", [("bio", "In 2008, she won the U.S. Open. By 2009, Williams reclaimed her place atop the world's rankings")], ""),
 (4, "Et avec Venus, à", "14 grands titres et 3 médailles d'or en double", [("pere", "14 of which have been in Grand Slam competitions"), ("venus", "Venus and Serena Williams won three Olympic gold medals in women’s doubles tennis between 2000 and 2012.")], ""),
 (5, "2011. Elle arrive plus", "2011 : caillot dans un poumon, plusieurs mois sans tennis, rumeurs d'arrêt", [("bio", "In 2011, Serena suffered a series of health scares after doctors found a blood clot in one of her lungs, which kept her away from tennis for several months."), ("bio", "speculation rose as to whether Williams would retire from the sport")], ""),
 (5, "Et en 2012, à", "Roland-Garros 2012 : première défaite au premier tour d'un grand tournoi", [("bio", "Williams stumbled badly at the 2012 French Open, enduring a first-round loss for the first time at a major tournament.")], ""),
 (5, "Sauf que Serena, quand", "2012 : Wimbledon, or olympique en simple et en double, US Open", [("bio", "claim her fifth Wimbledon singles title"), ("bio", "At the 2012 Summer Olympic Games, Serena beat Maria Sharapova to take her first gold medal in women's singles."), ("bio", "At the 2012 Summer Olympics, Serena claimed her fourth overall Olympic gold medal by teaming with sister Venus"), ("bio", "In September 2012, she beat out rival Victoria Azarenka to take the singles title at the U.S. Open.")], ""),
 (5, "En 2015, elle gagne", "Roland-Garros 2015, malade, vingtième titre, discours en français", [("bio", "At the French Open in June, Serena managed to overcome illness to win the tournament for the third time and claim her 20th Grand Slam singles title"), ("bio", "she told the crowd in French after her victory")], ""),
 (5, "Cette année-là, elle est", "US Open 2015 : à deux matchs du Grand Chelem sur l'année, battue par la 43e mondiale", [("bio", "The outcome left her two wins shy of the calendar year Grand Slam, a feat accomplished by just three women in the sport's history."), ("bio", "unseeded Roberta Vinci, ranked No. 43 in the world")], ""),
 (5, "Le record, à l'époque", "2016 : deux finales perdues, des nuits sans dormir, puis 22 titres comme Steffi Graf", [("bio", "Serena opened 2016 by advancing to the Australian Open final, where she lost in three sets"), ("bio", "she advanced to a French Open final rematch with Muguruza, but this time succumbed"), ("bio", "I have definitely had some sleepless nights"), ("bio", "Serena tied Steffi Graf for the most major championships in the Open era of professional tennis")], ""),
 (5, "Et la petite sœur", "Son hommage à Venus après la 23e", [("bio", "There is no way I would be at 23 without her. There is no way I would be at one without her.")], "Rapporté au style indirect."),
 (6, "Le 1er septembre 2017,", "Naissance d'Olympia, césarienne en urgence, caillots, opérations, six semaines au lit", [("bio", "she gave birth to daughter Alexis Olympia Ohanian Jr. on September 1, 2017"), ("bio", "After undergoing an emergency cesarean section, the athlete experienced sudden shortness of breath, leading to the discovery of blood clots in her lungs."), ("bio", "she was then unable to get out of bed for another six weeks")], "Elle l'a raconté elle-même en couverture de Vogue."),
 (6, "Et devine ce qu'elle", "2018 : finales de Wimbledon et de l'US Open ; 2019 : les deux mêmes finales, perdues", [("bio", "her run ending with a loss to Kerber in the final"), ("bio", "Osaka won the match, 6-2, 6-4"), ("bio", "advanced to the Wimbledon final, before suffering a straight-set loss to Romania's Simona Halep"), ("bio", "was unable to overcome 19-year-old Canadian Bianca Andreescu in the final")], ""),
 (6, "En 2022, à l'US", "2022 : dernier tournoi ; août 2023 : Adira ; écoles en Afrique et en Jamaïque", [("bio", "Williams played her final professional tournament at the U.S. Open in August 2022"), ("bio", "a daughter named Adira, that August"), ("bio", "which notably builds schools in Africa and Jamaica")], ""),
 (6, "Parce qu'à Compton, les", "Novembre 2016 : terrains refaits à leurs noms ; centre Yetunde Price", [("pere", "to have their old courts, now entirely rebuilt, named in their honor"), ("lien", "she and Serena returned to Compton to launch the Yetunde Price Resource Center in honor of their slain sister")], ""),
]
CHOIX = [
 "Aucune citation inventée : ce qui est rapporté l'est au style indirect.",
 "Les disputes avec les arbitres, les amendes et la vie privée ne sont pas racontées : elles n'apportent rien au fil du récit.",
 'La mort de Yetunde Price est dite en une phrase, sans image et sans détail.',
 "Le retour de 2026 est recoupé par plusieurs médias, lus dans les extraits d'un moteur de recherche le 23/12/2026 (leurs pages entières ne s'ouvrent pas depuis l'atelier) : première victoire en double au Queen's le 9 juin 2026 avec Victoria Mboko (Olympics.com, « Serena Williams roars to life in tennis comeback, earning doubles victory ») ; US Open, 4 septembre 2026, avec Venus : défaite au premier tour contre Chan Hao-ching et Maya Joint au jeu décisif du troisième set, 10 points à 7, après plus de trois heures (CBS News, Yahoo Sports, ESPN, Just Women's Sports).",
]

if __name__ == "__main__":
    if sys.argv[2] == "--extraits":
        T = {k: norm((Path(sys.argv[1]) / v[4]).read_text(encoding="utf-8")) for k, v in SRC.items()}
        ko = [(f[1], k, x) for f in F for k, x in f[3] if norm(x) not in T[k]]
        for l in ko: print("INTROUVABLE", l)
        import json
        R = json.loads(Path("histoires/recits/sportif-serena.json").read_text(encoding="utf-8"))["scenes"]
        for f in F:
            if f[1] not in R[f[0]]["texte"]: print("PHRASE INTROUVABLE", f[0], f[1])
        print(len(F), "faits,", sum(len(f[3]) for f in F), "extraits,", len(ko), "introuvables")
    else:
        ecrire("sportif-serena", "SERENA WILLIAMS : SOURCES DE LA VIDÉO LONGUE", "23/12/2026", SRC, F, CHOIX, sys.argv[1], sys.argv[2])
