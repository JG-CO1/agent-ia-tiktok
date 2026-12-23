"""Sources de la vidéo longue Pelé.  python3 scripts/sportifs/sources-pele.py <dossier des textes> <sources.txt>
Sans minutage (avant les voix) :  python3 scripts/sportifs/sources-pele.py <dossier des textes> --extraits   vérifie seulement les extraits."""
import sys
from pathlib import Path
from verif_sources import ecrire, norm

SRC = {
 "80": ("Happy 80th birthday to 'The King'", "FIFA", "page consultée le 23/12/2026", "https://inside.fifa.com/tournaments/mens/worldcup/1970mexico/news/happy-80th-birthday-to-the-king", "quatrevingt.txt"),
 "coupe": ("Pele's golden gaze", "FIFA", "page consultée le 23/12/2026", "https://inside.fifa.com/news/pele-s-golden-gaze-2883325", "regard.txt"),
 "record": ("Behind the World Cup record: Pele", "FIFA", "page consultée le 23/12/2026", "https://inside.fifa.com/tournaments/mens/worldcup/1958sweden/news/behind-the-world-cup-record-pele-2852661", "record.txt"),
 "66": ("Brazil and the third world title that never was", "FIFA", "page consultée le 23/12/2026", "https://inside.fifa.com/news/brazil-and-the-third-world-title-that-never-was-2813023", "soixantesix.txt"),
 "maracana": ("Maracana: Seven momentous matches from its 70 years", "FIFA", "page consultée le 23/12/2026", "https://inside.fifa.com/news/maracana-seven-momentous-matches-from-its-70-years", "maracana.txt"),
 "banks": ("Brilliant Banks denies Pele header", "FIFA", "page consultée le 23/12/2026", "https://inside.fifa.com/news/brilliant-banks-denies-pele-header-2842873", "banks.txt"),
 "carlos": ("Brazil legend Carlos Alberto passes away", "FIFA", "25/10/2016", "https://inside.fifa.com/en/news/brazil-legend-carlos-alberto-passes-away-2846355", "carlos.txt"),
 "nyc": ("The King rocks NYC", "FIFA", "page consultée le 23/12/2026", "https://inside.fifa.com/en/news/the-king-rocks-nyc", "nyc.txt"),
 "adieu": ("Football and the world mourns Pelé", "FIFA", "29/12/2022", "https://inside.fifa.com/about-fifa/organisation/news/pele-immortal-forever-with-us", "immortel.txt"),
 "guinness": ("Most career goals (football)", "Guinness World Records", "page consultée le 23/12/2026", "https://www.guinnessworldrecords.com/world-records/most-career-goals-football", "guin1000.txt"),
 "bio": ("Pelé", "Biography.com", "page consultée le 23/12/2026", "https://www.biography.com/athletes/pele", "bio.txt"),
 "dix": ("10 Things You May Not Know About Pelé", "Biography.com", "mise à jour le 29/12/2022", "https://www.biography.com/athletes/pele-facts", "faits.txt"),
}
F = [
 (0, "Son père pleure. Alors", "Il a neuf ans en 1950, il promet la Coupe du monde à son père en larmes ; il en gagne trois", [("coupe", "Pele was just nine years old when Brazil lost the 1950 FIFA World Cup"), ("80", "I promised him, 'One day I will win you the World Cup.'"), ("adieu", "making him the only player ever to have won three World Cups")], "Paroles rapportées au style indirect dans l'ouverture."),
 (0, "Il a pas de", "Pas de chaussures, une chaussette pour ballon", [("dix", "Pelé practiced his dribbling skills with a sock stuffed with rags"), ("dix", "Unable to afford shoes himself, he also frequently played barefoot")], ""),
 (1, "Bon. Brésil, 1940. Un", "Né en 1940 à Três Corações ; l'électricité vient d'arriver ; prénom choisi pour Thomas Edison", [("bio", "Pelé was born Edson Arantes do Nascimento on October 23, 1940 in Três Corações, Brazil"), ("dix", "Electricity had just been introduced to my hometown in Brazil when I was born")], ""),
 (1, "Et lui, il adore", "Il préfère Edson, plus sérieux", [("dix", "I was really proud that I was named after Thomas Edison and wanted to be called Edson"), ("dix", "Edson sounded so much more serious and important.")], ""),
 (1, "Sauf qu'à l'école, il", "Le surnom viendrait de sa façon de mal dire le nom du gardien Bilé", [("80", "due to his mispronunciation of Brazilian goalkeeper, Bile"), ("dix", "the most probable explanation is that the nickname was given to him by classmates because he mispronounced the name")], "Origine la plus probable : Pelé disait ne pas en être sûr à cent pour cent."),
 (1, "Et il déteste ça", "Il a frappé un camarade : deux jours d'exclusion", [("dix", "On one occasion I punched a classmate because of it and earned a two-day suspension")], ""),
 (1, "Chez lui, y'a pas", "Père footballeur mal payé, pauvreté, chaussette bourrée de chiffons", [("bio", "struggled to earn a living as a soccer player, and Pelé grew up in poverty"), ("80", "Dondinho was a lower-league footballer.")], ""),
 (1, "Avec ses copains, ils", "L'équipe des Sans-Chaussures", [("dix", "his friends eventually formed a team called the Shoeless Ones")], ""),
 (1, "Il cire les chaussures", "Cireur de chaussures, cacahuètes devant les cinémas, pour un ballon", [("dix", "he shined shoes and sold roasted peanuts outside movie theaters to earn money for a soccer ball")], ""),
 (1, "Et arrive juillet 1950.", "Match décisif contre l'Uruguay, un nul suffit, le père à la radio, 1-0, l'enfant sort jouer, puis le père pleure", [("80", "transfixed to a radio, were euphoric"), ("80", "A nine-year-old Pele therefore left home for a kickabout with friends."), ("80", "It was the first time I saw my father cry.")], "La finale se jouait en poule : c'était le dernier match, pas une finale officielle."),
 (1, "Il sait pas quoi", "Il dit la première chose qui lui vient", [("coupe", "I just came out with it because I didn't know what else to say"), ("coupe", "'Don't cry, Papa. I'll win the World Cup for you.'")], "Seule parole de la vidéo : c'est la traduction de ce que Pelé a raconté à la FIFA en 2014."),
 (2, "Avant ce jour-là, il", "Il voulait être pilote", [("80", "Pele, who had previously wanted to become a pilot, was now determined to become a footballer.")], ""),
 (2, "Il joue chez les", "Waldemar de Brito, entraîneur de Bauru et ancien international", [("80", "Waldemar de Brito, the former Brazil striker, was coaching Bauru")], ""),
 (2, "Alors il va voir", "Il convainc les parents ; essai à Santos à quinze ans", [("bio", "De Brito eventually convinced Pelé's family to let the budding phenom leave home and try out for the Santos professional soccer club when he was 15.")], ""),
 (2, "Et devant l'entraîneur de", "« Le meilleur joueur du monde » ; l'entraîneur Lula rit, puis l'aligne ; il marque", [("80", "boldly proclaiming his protégé would become"), ("80", "Coach Lula heard this, chuckled, but upon seeing Pele during his first training session immediately handed him his first-team debut, which Pele scored on as a 15-year-old in 1956")], "Rapporté au style indirect."),
 (2, "Son premier salaire ? Dix", "Dix dollars par mois ; une gazinière pour sa mère, sans gaz en ville", [("dix", "earning just $10 a month"), ("dix", "he used his pay to buy his mother a gas stove")], "Rapporté par Biography.com d'après ESPN."),
 (2, "L'année d'après, il a", "Meilleur buteur du championnat à sa première saison complète, puis l'équipe nationale", [("bio", "led the league in goals in his first full season and was recruited to play for the Brazilian national team")], ""),
 (3, "Un : son genou.", "Genou blessé dans un match de préparation", [("record", "That knee, and the injury he had sustained in a pre-tournament practice match")], ""),
 (3, "Deux : le psychologue de", "Le psychologue João Carvalhaes déconseille de l'emmener ; l'entraîneur Feola passe outre", [("record", "He lacks the necessary fighting spirit."), ("record", "If Pele's knee is ready, he plays.")], "Rapporté au style indirect, sans le mot « infantile »."),
 (3, "Et y'a un autre", "Numéros donnés au hasard : le gardien a le 3, Pelé le 10", [("80", "Brazil forgot to submit their squad numbers to FIFA for Sweden 1958, so they got chosen randomly."), ("80", "Pele, who began as a reserve, somehow got the number he duly made the most famous in football")], ""),
 (3, "Les deux premiers matchs,", "Il débute au troisième match, contre l'URSS ; deux jours après, le pays de Galles", [("record", "two days on from his World Cup debut against Soviet Union and still 126 days away from his 18th birthday")], ""),
 (3, "Il court dans le", "Il embrasse le ballon dans le filet ; plus jeune buteur ; son but le plus important", [("record", "he raced into the net, picked up and kissed the ball"), ("record", "I consider it the most important goal I've ever scored.")], ""),
 (3, "En demi-finale, contre la", "Triplé contre la France", [("record", "The 17-year-old went on to hit a brilliant hat-trick against France in the semi-finals")], ""),
 (3, "Et en finale, contre", "Deux buts en finale contre la Suède, 5-2, le roi présent", [("coupe", "bagging a brilliant brace"), ("adieu", "Gustav VI Adolf, king of Sweden")], "Le geste (ballon par-dessus un défenseur puis reprise de volée) est décrit par une page de la FIFA lue dans les extraits d'un moteur de recherche."),
 (3, "Cinq à deux. Après", "Le Suédois Sigge Parling avait envie de l'applaudir", [("coupe", "I wanted to applaud him")], "Rapporté au style indirect."),
 (3, "Le Brésil est champion", "Il ne pense qu'à le dire à son père ; pas de téléphone ; radio internationale quelques jours après ; le père pleure de bonheur", [("coupe", "I wanted to speak to my parents but there were no telephones"), ("coupe", "I only managed to speak to him in the following days, using an international radio."), ("coupe", "this time with happiness")], ""),
 (4, "Maintenant, tout le monde", "Real Madrid, Manchester United, Inter, Juventus ; trésor national en 1961", [("80", "With Inter Milan, Juventus, Manchester United and Real Madrid having all tried to sign Pele"), ("dix", "eventually had Pelé declared a national treasure in 1961")], ""),
 (4, "En une seule année,", "127 buts pour Santos en 1959", [("80", "Pele extraordinarily scored 127 goals for Santos in one calendar year: 1959.")], "Guinness World Records en compte 126 : la vidéo suit la FIFA."),
 (4, "1962, Coupe du monde", "Blessé au deuxième match en 1962 ; le Brésil gagne sans lui", [("bio", "Pelé aggravated a groin injury two games into the 1962 World Cup in Chile, sitting out the final rounds while Brazil went on to claim its second straight title.")], ""),
 (4, "1966, en Angleterre. Les", "1966 : coups contre la Bulgarie, genou droit, retour non guéri contre le Portugal, élimination", [("66", "picked up an injury to his right knee"), ("66", "Still struggling with his injury, the No10 was the target once again for some heavy tackling.")], ""),
 (4, "Et là, il est", "Il décide de ne plus jamais jouer pour le Brésil", [("66", "I went away from that World Cup determined never to play for A Seleção again.")], ""),
 (5, "Y'a même une histoire.", "Trêve de 48 heures au Nigeria : racontée, mais discutée", [("80", "a 48-hour ceasefire was called"), ("dix", "In recent years, however, some have debated the extent of the reported ceasefire.")], "Les sources ne s'accordent ni sur l'année (1967 ou 1969) ni sur le score : la narration dit elle-même que c'est discuté."),
 (5, "Et arrive le 19", "19 novembre 1969, Maracanã, penalty, millième but, 25 minutes d'arrêt, « aidez les enfants »", [("guinness", "came from a penalty for his club Santos at the Maracanã Stadium, Rio de Janeiro, on 19 Nov 1969"), ("maracana", "Amid hysterical scenes, play took 25 minutes to resume."), ("maracana", "help the children, help the helpless")], "Rapporté au style indirect."),
 (5, "Et cette année-là, il", "Il revient en équipe du Brésil car il est en grande forme", [("66", "The only reason I decided to play in 1970 was because I was in great form with Santos.")], ""),
 (5, "Contre l'Angleterre, y'a un", "L'arrêt de Gordon Banks : tête vers le sol, il crie but, le gardien la sort du pouce", [("banks", "he shouted 'Goal' as he directed his powerful point-blank header towards the net"), ("banks", "even though I got a thumb to it"), ("banks", "the thing people always talk to me about is the one I didn't score")], ""),
 (5, "Mais la finale, elle", "Finale 1970 : un but de Pelé, puis la passe à Carlos Alberto, 4-1", [("bio", "including one in the final to give Brazil a 4-1 victory over Italy"), ("carlos", "the Brazil No10 waited for Carlos Alberto to complete his attacking run into the box before playing the ball into his path")], "La 18e minute et la tête viennent d'une page de la FIFA lue dans les extraits d'un moteur de recherche."),
 (5, "Trois Coupes du monde.", "Seul joueur à avoir gagné trois Coupes du monde", [("adieu", "making him the only player ever to have won three World Cups")], ""),
 (6, "En 1974, il arrête.", "Retraite en 1974 ; le Cosmos le poursuit, de la Jamaïque à la Belgique ; signature en 1975", [("bio", "Pelé announced his retirement from soccer in 1974"), ("nyc", "From Kingston, Jamaica to Brussels, Belgium.")], ""),
 (6, "Son premier match, à", "Pieds verts à la mi-temps : la pelouse était peinte pour la télé ; il égalise", [("nyc", "Reassured his ankles were covered in green paint, which had been used to deck out the decaying grass for the TV cameras"), ("nyc", "scored the equaliser")], "La page parle des chevilles ; la vidéo dit « ses pieds »."),
 (6, "Et le 1er octobre", "Dernier match : 77 000 personnes, Muhammad Ali présent, une mi-temps pour chaque club", [("dix", "in front of 77,000 spectators"), ("dix", "including Muhammad Ali"), ("dix", "He played the first half of the game for Santos, scoring one goal, and then switched jerseys and played for the Cosmos in the second half."), ("guinness", "to 1 Oct 1977")], "Les sources divergent sur l'ordre des deux maillots : la vidéo dit seulement « avec l'un, puis avec l'autre »."),
 (6, "Ses buts, on sait", "Plus de 1 200 buts, amicaux compris ; totaux différents selon les sources", [("guinness", "is 1,279 by Edson Arantes do Nascimento"), ("dix", "in “unofficial friendlies and tour games,” rather than in professional competition")], "1 279, 1 281 ou 1 283 selon les pages."),
 (6, "Il est parti le", "Mort le 29 décembre 2022, à 82 ans", [("bio", "Pelé died on December 29, 2022 in São Paulo, Brazil. He was 82 years old.")], ""),
]
CHOIX = [
 "Aucune citation inventée : les paroles sont rapportées au style indirect ; la seule phrase au style direct est la promesse de 1950, telle que Pelé l'a racontée à la FIFA.",
 "La trêve au Nigeria et le total des buts sont discutés : la narration le dit clairement au lieu de les présenter comme certains.",
 "La vie privée, l'argent et les affaires ne sont pas racontés.",
 "« Le monde entier a allumé la télé, le téléphone, la radio » est une image de narration, pas un fait chiffré.",
 "Les pages des sources ont été ouvertes et archivées ; deux détails de jeu (finale 1958 et finale 1970) viennent d'extraits de recherche de pages de la FIFA et sont signalés.",
]

if __name__ == "__main__":
    if sys.argv[2] == "--extraits":
        T = {k: norm((Path(sys.argv[1]) / v[4]).read_text(encoding="utf-8")) for k, v in SRC.items()}
        ko = [(f[1], k, x) for f in F for k, x in f[3] if norm(x) not in T[k]]
        for l in ko: print("INTROUVABLE", l)
        import json
        R = json.loads(Path("histoires/recits/sportif-pele.json").read_text(encoding="utf-8"))["scenes"]
        for f in F:
            if f[1] not in R[f[0]]["texte"]: print("PHRASE INTROUVABLE", f[0], f[1])
        print(len(F), "faits,", sum(len(f[3]) for f in F), "extraits,", len(ko), "introuvables")
    else:
        ecrire("sportif-pele", "PELÉ : SOURCES DE LA VIDÉO LONGUE", "23/12/2026", SRC, F, CHOIX, sys.argv[1], sys.argv[2])
