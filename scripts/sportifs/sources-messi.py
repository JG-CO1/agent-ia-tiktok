"""
Génère sources.txt de la vidéo longue Lionel Messi (série sportifs n°3) à partir des pages réellement consultées le 2026-12-13
(texte récupéré via le proxy de la session, balises HTML retirées). Chaque extrait est VÉRIFIÉ mot pour mot dans le texte de sa page ;
si un extrait est introuvable, le script s'arrête (aucune source inventée). L'horodatage de chaque fait est calculé sur le minutage réel
de la voix (premier mot de la phrase concernée).
  python3 scripts/sportifs/sources-messi.py <dossier des textes *.txt> <sortie sources.txt>
"""
import json, re, sys
from pathlib import Path

D = Path(sys.argv[1])
SORTIE = Path(sys.argv[2])
DATE = "2026-12-13"
MIN = json.loads(Path("histoires/sorties/sportif-messi/minutage.json").read_text(encoding="utf-8"))
MOTS = MIN["mots"]

# clé : (titre, URL, fichier texte)
SRC = {
 "bio": ("Biography.com — Lionel Messi: Biography, Soccer Player, Inter Miami, Argentina, World Cup (mise à jour du 31/08/2026)", "https://www.biography.com/athletes/lionel-messi", "bio_com"),
 "card": ("FC Barcelona — fiche « Leo Messi » (01/02/2018, mise à jour)", "https://www.fcbarcelona.com/en/card/2214377/leo-messi", "fcb_card"),
 "grd": ("FC Barcelona — Leo Messi: 'Winning the cup was a turning point' (extraits d'un entretien à Diario Olé)", "https://www.fcbarcelona.com/en/news/2153395/leo-messi-winning-the-cup-was-a-turning-point", "fcb_grandoli"),
 "nap": ("Inside FIFA — The kid who was signed on a napkin (25/01/2016)", "https://inside.fifa.com/news/the-kid-who-was-signed-on-a-napkin-2756749", "ifa_napkin"),
 "deb": ("FC Barcelona — 16 years today since Leo Messi's debut (16/10/2020)", "https://www.fcbarcelona.com/en/news/1861936/16-years-today-since-leo-messis-debut", "fcb_debut"),
 "but": ("FC Barcelona — 15 years since Lionel Messi's first official goal (01/05/2020)", "https://www.fcbarcelona.com/en/news/1655354/15-years-since-lionel-messis-first-official-goal", "fcb_goal"),
 "rec": ("FC Barcelona — Leo Messi, FC Barcelona's historic record breaker (05/08/2021, chiffres mis à jour)", "https://www.fcbarcelona.com/en/news/2070529/leo-messi-fc-barcelonas-historic-record-breaker", "fcb_record"),
 "dec": ("FC Barcelona — Leo Messi becomes the most decorated player in history (20/08/2023)", "https://www.fcbarcelona.com/en/news/3642383/leo-messi-becomes-the-most-decorated-player-in-history", "fcb_decorated"),
 "leg": ("FC Barcelona — A Barça legend (05/08/2021)", "https://www.fcbarcelona.com/en/news/2181095/a-barca-legend", "fcb_legend"),
 "adi": ("FC Barcelona — Emotional farewell for Leo Messi with Argentina (07/10/2026)", "https://www.fcbarcelona.com/en/news/4587673/emotional-farewell-for-leo-messi-with-argentina", "fcb_farewell_arg"),
 "gb14": ("FC Barcelona — Leo Messi wins the Golden Ball of the 2014 World Cup (12/07/2014)", "https://www.fcbarcelona.com/en/news/1122436/leo-messi-wins-the-golden-ball-of-the-2014-world-cup", "fcb_gb2014"),
 "dia": ("FC Barcelona — FC Barcelona World Cup Diary (Coupe du monde 2022)", "https://www.fcbarcelona.com/en/news/2910012/fc-barcelona-world-cup-diary", "fcb_wcdiary"),
 "gwr": ("Guinness World Records — Most football goals scored in a calendar year", "https://www.guinnessworldrecords.com/world-records/106274-most-football-goals-scored-in-a-calendar-year", "gwr_91"),
 "c15": ("CONMEBOL — Chile gana la Copa América-2015 al vencer 4-1 por penales a Argentina (04/07/2015)", "https://www.conmebol.com/noticias/chile-gana-la-copa-america-2015-al-vencer-4-1-por-penales-argentina/", "conm_2015"),
 "c16": ("CONMEBOL — Chile, campeón de la Copa América Centenario", "https://www.conmebol.com/noticias/chile-campeon-de-la-copa-america-centenario/", "conm_2016"),
 "c21": ("CONMEBOL — ¡Argentina campeón de América! (11/07/2021)", "https://www.conmebol.com/noticias/argentina-campeon-de-america/", "conm_2021"),
 "fin": ("CONMEBOL — ¡La Finalissima es para Argentina! (01/06/2022)", "https://www.conmebol.com/noticias/la-finalissima-es-para-argentina/", "conm_finalissima"),
 "ksa": ("CONMEBOL — Argentina cae en su debut en el Mundial de Catar 2022 (22/11/2022)", "https://www.conmebol.com/noticias/argentina-cae-en-su-debut-en-el-mundial-de-catar-2022/", "conm_saudi"),
 "m22": ("CONMEBOL — La Copa regresa a casa: ARGENTINA CAMPEÓN MUNDIAL", "https://www.conmebol.com/noticias/la-copa-regresa-a-casa-argentina-campeon-mundial/", "conm_wc22"),
 "c24": ("CONMEBOL — ¡Argentina es bicampeón de la CONMEBOL Copa América™! (15/07/2024)", "https://www.conmebol.com/noticias/argentina-es-bicampeon-de-la-conmebol-copa-america/", "conm_2024"),
 "last": ("MLSsoccer.com — Last dance: Lionel Messi's best moments with Argentina (C. Meachem)", "https://www.mlssoccer.com/news/last-dance-lionel-messi-s-best-moments-with-argentina", "mls_lastdance"),
 "rw": ("MLSsoccer.com — Lionel Messi re-writes record books during Argentina's epic World Cup (C. Meachem, juillet 2026)", "https://www.mlssoccer.com/news/lionel-messi-re-writes-record-books-during-argentina-s-epic-world-cup", "mls_wc22"),
 "w26": ("MLSsoccer.com — Lionel Messi's magical World Cup falls just short of repeat (C. Boehm, 19/07/2026)", "https://www.mlssoccer.com/competitions/fifa-world-cup/news/lionel-messi-s-magical-world-cup-falls-just-short-of-repeat", "mls_wc26"),
 "shd": ("MLSsoccer.com — Inter Miami win 2024 MLS Supporters' Shield (J. Sigal)", "https://www.mlssoccer.com/news/inter-miami-win-2024-mls-supporters-shield", "mls_shield"),
 "cup": ("MLSsoccer.com — CHAMPIONS! Inter Miami & Lionel Messi win MLS Cup over Vancouver Whitecaps (J. Sigal)", "https://www.mlssoccer.com/playoffs/2025/news/champions-inter-miami-lionel-messi-win-mls-cup-over-vancouver-whitecaps", "mls_cup"),
}
TXT = {k: re.sub(r"\s+", " ", (D / f"{v[2]}.txt").read_text(encoding="utf-8")) for k, v in SRC.items()}


def instant(scene, debut_phrase):
    """mm:ss du premier mot de la phrase `debut_phrase` dans la scène (minutage réel)."""
    cibles = debut_phrase.split()
    ms = [m for m in MOTS if m["scene"] == scene]
    for i in range(len(ms) - len(cibles) + 1):
        if [m["texte"] for m in ms[i:i + len(cibles)]] == cibles:
            t = ms[i]["debut"]
            return f"{int(t // 60)}:{int(t % 60):02d}"
    sys.exit(f"PHRASE INTROUVABLE dans la scène {scene} : {debut_phrase}")


CH = ["Intro", "Ch. 1", "Ch. 2", "Ch. 3", "Ch. 4", "Ch. 5", "Ch. 6"]
# (scène, début de la phrase dite, fait, [(source, extrait mot pour mot)…], remarque)
F = [
 (0, "Il a remporté huit", "Huit Ballons d'Or, record (plus que n'importe quel autre joueur) ; années 2009, 2010, 2011, 2012, 2015, 2019, 2021 et 2023",
  [("rec", "Player with the most Ballons d'Or. He has won eight. They came in the years 2009, 2010, 2011, 2012, 2015, 2019, 2021 and 2023")],
  "Repris au ch. 3 (premier Ballon d'Or, puis les trois années suivantes) et au ch. 6 (huitième en 2023)."),
 (0, "Il a gagné quatre", "Quatre Ligues des champions (2006, 2009, 2011, 2015)",
  [("dec", "The long list of course includes four Champions League wins (2006, 2009, 2011, 2015).")], ""),
 (0, "Un garçon dont la", "Diagnostic : déficit hormonal qui freine sa croissance ; plus petit que les enfants de son âge",
  [("bio", "Recognizably smaller than most of the kids in his age group, Messi was eventually diagnosed by doctors as suffering from a hormone deficiency that restricted his growth.")],
  "Repris au ch. 1."),
 (1, "Lionel Andrés Messi naît", "Naissance le 24 juin 1987 à Rosario (Argentine)",
  [("bio", "Luis Lionel Andres “Leo” Messi was born on June 24, 1987, in Rosario, Argentina."), ("card", "Messi (Rosario, Argentina, 24 June 1987)")],
  "Le nom complet est donné de façon variable selon les sources ; la vidéo dit « Lionel Andrés Messi »."),
 (1, "Il a deux grands", "Deux grands frères ; il les suit quand ils jouent avec leurs amis, sans avoir peur des plus grands",
  [("bio", "As a young boy, Messi tagged along when his two older brothers played soccer with their friends, unintimidated by the bigger boys.")], ""),
 (1, "Selon son propre récit,", "Selon son propre récit : il commence à quatre ans au club de Grandoli ; sa grand-mère demande à l'entraîneur de le faire jouer ; la semaine suivante, elle l'emmène à l'entraînement",
  [("grd", "At the age of four, I started playing at the club, and on the street all the time."), ("grd", "I remember the first games with Grandoli."),
   ("grd", "They were missing a player on an older boys team and my grandmother told the coach to put me on."), ("grd", "I played well and my grandmother took me to train the following week.")],
  "Propos de Lionel Messi rapportés par FC Barcelona (entretien à Diario Olé) ; la narration les reformule à la 3e personne (« selon son propre récit »), sans les citer."),
 (1, "À huit ans, il", "À 8 ans, il rejoint les équipes de jeunes de Newell's Old Boys, club de Rosario",
  [("bio", "At the age of 8, he was recruited to join the youth system of Newell’s Old Boys, a Rosario-based club."), ("card", "Leo Messi 's footballing career started in 1995 at Newell's Old Boys, where he played until the year 2000.")], ""),
 (1, "Ses parents choisissent un", "Injections d'hormone de croissance chaque soir ; plusieurs centaines de dollars par mois, devenus impossibles à payer",
  [("bio", "Messi’s parents, Jorge and Ceclia, decided on a regimen of nightly growth-hormone injections for their son, though it soon proved impossible to pay several hundred dollars per month for the medication.")],
  "Le brief parlait d'injections « dans les jambes » : ce détail n'a été trouvé dans aucune page consultée ; il n'est ni dit ni montré (l'image reste symbolique)."),
 (2, "Le jeune Lionel fait", "Essai de deux semaines à Barcelone ; certains entraîneurs pas convaincus ; en décembre, la famille demande une réponse",
  [("nap", "when Messi arrived that September he trained for a couple of weeks with Barcelona."), ("nap", "They liked the look of him but some of the coaches weren’t that convinced."),
   ("nap", "Time went by and in December the parents said they had to find out if Barcelona were interested or not, so that they could look for alternatives.")],
  "Propos de l'agent Horacio Gaggioli rapportés par FIFA ; reformulés à la 3e personne, sans citation."),
 (2, "Le directeur du football", "Carles Rexach, directeur du football, regarde un match de jeunes, part au bout de dix minutes, puis rédige l'engagement sur une serviette en papier datée du 14 décembre 2000",
  [("nap", "Carles Rexach, the club’s director of football at the time, watched the youngster in a youth match."),
   ("nap", "His decision to leave after just ten minutes caused concern among Messi’s family and representatives, though the fact was he had already seen enough to make his mind up."),
   ("nap", "Quickly convening a meeting with them, and with nothing else to hand, Rexach took hold of a napkin and wrote the following on it: “In Barcelona, on 14 December 2000")],
  "Le texte de la serviette n'est ni lu ni affiché ; seule la date « 14 DÉCEMBRE 2000 » est affichée."),
 (2, "À treize ans, Lionel", "À 13 ans, départ en Espagne avec sa famille ; frais médicaux pris en charge par Barcelone ; entrée à La Masia ; mal du pays ; progression rapide dans les catégories de jeunes",
  [("bio", "So, at the age of 13, when Messi was offered the chance to train at soccer powerhouse FC Barcelona’s youth academy, La Masia, and have his medical bills covered by the team, Messi’s family picked up and moved across the Atlantic to make a new home in Spain."),
   ("bio", "Although he was often homesick in his new country, Messi moved quickly through the junior system ranks.")], ""),
 (2, "Le 16 octobre 2004,", "Débuts officiels le 16 octobre 2004 dans le derby contre l'Espanyol, à 17 ans, entré à huit minutes de la fin",
  [("deb", "The Argentinian appeared in his first official game for Barça on 16 October 2004 in a derby againstEspanyol"),
   ("deb", "With eight minutes to go, he came on for the scorer of the only goal that day, Deco."), ("deb", "that 17-year-old substitute")],
  "« againstEspanyol » : coquille de la page d'origine, recopiée telle quelle."),
 (3, "Le premier mai 2005,", "Premier but officiel le 1er mai 2005 contre Albacete au Camp Nou, à la 91e minute, sur une passe de Ronaldinho, d'un lob ; il avait 17 ans et était entré à la 87e minute",
  [("but", "May 1, 2005. Barça-Albacete, the 34th league match of the season"), ("but", "decided Messi would replace Samuel Eto'o in the 87th minute."),
   ("but", "In the 91st minute, the Argentinian received another gem of a pass from the Brazilian, and this time his lob over goalkeeper Valbuena earned him his first senior goal."),
   ("but", "a 17 year old Leo Messi"), ("but", "in a league match at the Camp Nou")], ""),
 (3, "L'été suivant, il remporte", "Été 2005 : vainqueur de la Coupe du monde des moins de 20 ans avec l'Argentine",
  [("bio", "In summer 2005, Messi quickly made a name for himself on his native country’s under-20 squad. He led Argentina to the title in the FIFA U-20 World Cup")], ""),
 (3, "En 2006, Barcelone gagne", "Ligue des champions 2006 : la première des quatre de son palmarès",
  [("dec", "four Champions League wins (2006, 2009, 2011, 2015)"), ("card", "in the 2005/06 campaign that the Argentine really came to centre stage as he helped the team to their second Champions League victory")],
  "Formulation prudente : la vidéo ne dit pas qu'il a joué la finale de 2006."),
 (3, "En 2008, à Pékin,", "Médaille d'or olympique en 2008 à Pékin",
  [("last", "Messi added to his personal trophy cabinet in 2008 by winning an Olympic gold medal in Beijing."), ("adi", "an Olympic gold medal")], ""),
 (3, "Puis arrive 2009. Barcelone", "2009 : championnat, Coupe du Roi et Ligue des champions ; six trophées dans l'année",
  [("card", "Leo Messi and the treble trophies from 2009: Copa del Rey, Champions League and Liga"), ("card", "including the six won in 2009"),
   ("dec", "to ensure the record six trophy winning season")], ""),
 (3, "Cette année-là, Messi reçoit", "Premier Ballon d'Or en 2009, premier Argentin à le remporter ; puis les trois années suivantes",
  [("bio", "That same year, after two consecutive runner-up finishes, he took home his first FIFA World Player of the Year honor, as well as his first Ballon d’Or award"),
   ("bio", "Messi became the first Argentinian player to win the Ballon d’Or."), ("rec", "2009, 2010, 2011, 2012")], ""),
 (3, "En mars 2012, il", "Mars 2012 : premier joueur à marquer cinq buts dans un match de Ligue des champions",
  [("bio", "He became the first player to score five goals in a Champions League match in early March")], ""),
 (3, "Et cette année-là, il", "2012 : record de 91 buts en une année civile (club et sélection), battant les 85 buts de Gerd Müller en 1972",
  [("gwr", "The most football goals scored in a calendar year is 91, and was achieved by Lionel Messi (Argentina)"), ("gwr", "Messi surpassed Gerhard Müller's total of 85 goals during 1972."),
   ("bio", "By the end of the year, Messi had accumulated an astounding 91 goals in club and international play, eclipsing the 85 netted in a single calendar year by Gerd Muller in 1972.")],
  "Guinness précise que les 91 buts sont marqués en matchs officiels, sans compter 5 buts en matchs amicaux."),
 (3, "En dix-sept saisons avec", "17 saisons, 778 matchs, 672 buts, 35 trophées dont 10 Liga et 4 Ligues des champions avec Barcelone ; record du club pour les buts, les matchs et les titres",
  [("dec", "Having played for 17 seasons, 778 games and scoring 672 goals, Leo Messi has won 10 Ligas, 7 Copas del Rey, 8 Spanish Super Cups, 4 Champions Leagues, 3 European Super Cups, and 3 World Club Championships."),
   ("leg", "17 seasons in the FC Barcelona first team"), ("rec", "the player with the most goals, the most appearances, the most titles"),
   ("adi", "778 appearances as a blaugrana with some 672 goals and 35 trophies during his FC Barcelona career, more than anyone else in the Club's history.")], ""),
 (4, "En 2014, au Brésil,", "Coupe du monde 2014 au Brésil : capitaine, finale perdue 1-0 après prolongation contre l'Allemagne ; trophée de meilleur joueur du tournoi",
  [("last", "Now 27, Messi made his third World Cup appearance in the 2014 edition in Brazil."),
   ("last", "The legendary No. 10 captained his national team and tallied 4g/1a, leading Argentina to the tournament final, where they lost to Germany 1-0 in extra time."),
   ("last", "Messi won the Golden Ball, awarded to the tournament's best player."), ("gb14", "Leo Messi wins the Golden Ball of the 2014 World Cup")], ""),
 (4, "Un an plus tard,", "Finale de la Copa América 2015 à Santiago contre le Chili : 0-0 après 120 minutes, Chili vainqueur 4-1 aux tirs au but ; Messi marque son tir au but",
  [("c15", "Chile alcanzó por fin su primer título de Copa América en 36 participaciones al imponerse 4-1 en penales (0-0 en 120 minutos) este sábado en Santiago a la Argentina del astro Lionel Messi"),
   ("c15", "en tanto que Messi anotó el único para la albiceleste.")], ""),
 (4, "En 2016, les deux", "Finale de la Copa América Centenario 2016 (MetLife Stadium, New York) : 0-0, Chili vainqueur 4-2 aux tirs au but ; le tir de Messi passe à côté",
  [("c16", "el partido final ante Argentina terminara 0-0 tanto en el los 90 minutos normales como en los 30 de complemento este domingo en el MetLife Stadium, de Nueva York."),
   ("c16", "En la tanda de penales, Chile ganó por 4 a 2, luego que Lionel Messi pateara afuera")],
  "La page CONMEBOL situe le stade « de Nueva York » ; la vidéo dit « à New York »."),
 (4, "C'est la deuxième finale", "Deuxième finale perdue de suite contre le Chili ; annonce de son départ de la sélection, puis retour sur sa décision",
  [("bio", "In 2016, following Argentina’s second consecutive loss to Chile in the final of the Copa America tournament, Messi announced he was ending his run with the national team. The soccer great eventually reversed his decision")], ""),
 (4, "En 2018, l'aventure s'arrête", "Coupe du monde 2018 : élimination en huitième de finale par la France, 4-3",
  [("rw", "Following a Round of 16 exit to eventual champions France at the 2018 FIFA World Cup"), ("bio", "a 4-3 defeat that sent Argentina packing")], ""),
 (4, "Il est souvent critiqué", "Critiques sur son incapacité à offrir un grand titre à l'Argentine",
  [("bio", "Messi repeatedly came under fire for his inability to help Argentina’s national team win a major title.")], ""),
 (5, "La réponse arrive en", "Copa América 2021 : finale gagnée 1-0 contre le Brésil au Maracanã, but de Di María à la 22e minute ; premier titre après 28 ans ; premier grand titre de Messi en sélection",
  [("c21", "La Argentina de Lionel Messi logró su primer título después de 28 años ante Brasil y lo hizo en el Maracaná, el templo del fútbol sudamericano, al vencerlo por 1-0 en la final de la CONMEBOL Copa América."),
   ("c21", "Angel Di María, autor de un golazo al minuto 22"), ("last", "In 2021, Messi finally won his first-ever senior international title.")],
  "La page CONMEBOL écrit « Maracaná » ; la vidéo écrit « Maracanã » (graphie brésilienne du même stade)."),
 (5, "Quelques semaines plus tard,", "Août 2021 : départ de Barcelone à cause des règles d'inscription des joueurs de la Liga, après 17 saisons ; signature au Paris Saint-Germain",
  [("bio", "On August 5, 2021, FC Barcelona announced it couldn’t resign Messi due to the team’s budget constraints and La Liga restrictions."),
   ("leg", "this could happen because of the Spanish LaLiga regulations on player registration"),
   ("bio", "Four days after the shocking news from FC Barcelona, Messi signed with Paris Saint-Germain.")],
  "« this could happen » : formulation de la page d'origine (le sens est « cela n'a pas pu se faire »)."),
 (5, "En juin 2022, à", "Finalissima, 1er juin 2022, à Wembley : Argentine 3-0 Italie",
  [("fin", "La Albiceleste se impuso de manera contundente en la Finalissima contra Italia (3-0), en un duelo entre los campeones de Sudamérica y Europa disputado este miércoles en el estadio londinense de Wembley."),
   ("fin", "junio 1, 2022")], ""),
 (5, "Et tout commence mal", "Premier match de la Coupe du monde 2022 : défaite 2-1 contre l'Arabie saoudite, but de Messi sur penalty",
  [("ksa", "Lionel Messi, de penal, marcó el único tanto argentino en el inicio de la Copa Mundial de la FIFA. Argentina sufrió una derrota 2-1 ante Arabia Saudita, en su debut en el Grupo C de la Copa Mundial – Catar 2022.")], ""),
 (5, "L'équipe se relève, match", "Finale du 18 décembre 2022 contre la France : 3-3 après prolongation, 4-2 aux tirs au but",
  [("m22", "superó 4-2 a Francia por penales tras empatar 3-3 en 120 minutos. Argentina ganó este domingo 18 de diciembre, en el estadio de Lusail"),
   ("bio", "Argentina captured the World Cup trophy on December 18, 2022, after a thrilling game against France that ended in a penalty shootout.")], ""),
 (5, "Messi ouvre le score", "Déroulé de la finale : Messi sur penalty, Di María 2-0, Mbappé deux fois en une minute à dix minutes de la fin, Messi en prolongation, Mbappé sur penalty (triplé)",
  [("dia", "Leo Messi put the South American's ahead from the penalty spot after Di Maria was brought down in the French box. The same player made it 2-0 on the counter"),
   ("dia", "with just 10 minutes to go. Mbappé scored from the spot and then added a second on the volley just a minute later to send the game into extra time."),
   ("dia", "Messi's goal in the second half of extra time appeared to have decided the game in Argentina's favour before another penalty for France and a hat-trick for Mbappé meant a penalty shoot out"),
   ("m22", "por los goles de Lionel Messi y Ángel Di María")],
  "« The same player made it 2-0 » désigne Di María (cité juste avant) ; la page CONMEBOL confirme les buteurs de la première mi-temps (Messi et Di María)."),
 (5, "Tout se joue aux", "Tirs au but : Messi réussit le sien, Emiliano Martínez arrête la tentative de Coman, Montiel marque le dernier",
  [("dec", "the Argentinian scored two goals in the recent 2022 World Cup final, plus his penalty in the shootout"),
   ("dia", "Argentine goalkeeper Emi Martínez was the hero in the shoot out, saving Coman's penalty. Montiel scored the decided for the South American from the spot"),
   ("m22", "Gonzalo Montiel hizo el 4-2 que sentenció la historia.")], ""),
 (5, "Il reçoit aussi, pour", "Deuxième trophée de meilleur joueur de la Coupe du monde (2014 et 2022) : seul joueur à l'avoir gagné deux fois",
  [("last", "He was awarded his second World Cup Golden Ball, becoming the first player ever to win multiple"),
   ("w26", "No one but Messi has won the World Cup’s Golden Ball (MVP) trophy twice (2014 and 2022)")], ""),
 (6, "En 2023, Messi reçoit", "Huitième Ballon d'Or en 2023, record",
  [("last", "later claimed his record eighth Ballon d'Or in 2023."), ("rec", "He has won eight.")], ""),
 (6, "Cette même année, il", "Juillet 2023 : arrivée à l'Inter Miami ; victoire en Leagues Cup (août 2023)",
  [("bio", "In July 2023, he joined the MLS club Inter Miami."),
   ("dec", "Inter Miami and Lionel Messi have just become Leagues Cup winners, with the side from Florida winning on penalties in Nashville after a 1-1 draw in normal time.")], ""),
 (6, "En 2024, Miami termine", "2024 : Supporters' Shield (première place de la saison régulière)",
  [("shd", "Inter Miami CF have won their first-ever Supporters' Shield, with Wednesday's 3-2 victory at the Columbus Crew guaranteeing Lionel Messi & Co. will finish 2024 atop the regular-season standings.")], ""),
 (6, "La même année, l'Argentine", "Copa América 2024 : deuxième titre consécutif (1-0 après prolongation contre la Colombie)",
  [("c24", "Argentina se consagró campeón de la CONMEBOL Copa América 2024 USA™ al vencer 1-0 Colombia, en el tiempo extra del partido decisivo"),
   ("last", "leading Argentina to yet another continental title with a 1-0 extra-time win over Colombia in the final.")], ""),
 (6, "En 2024 puis en", "Meilleur joueur (MVP) de la saison de MLS en 2024 et 2025, seul à l'avoir été deux fois de suite",
  [("bio", "In 2024 and 2025, he won back-to-back Landon Donovan Awards as the Most Valuable Player in MLS, becoming the only repeat winner in history.")], ""),
 (6, "Le 6 décembre 2025,", "6 décembre 2025 : Inter Miami bat Vancouver 3-1 et remporte la Coupe de la MLS ; deux passes décisives de Messi",
  [("bio", "On December 6, 2025, Inter Miami defeated the Vancouver Whitecaps FC, 3-1, to earn the franchise’s first ever MLS Cup title. Messi was named MVP with two assists."),
   ("cup", "Lionel Messi assisted second-half goals from Rodrigo De Paul and Tadeo Allende")], ""),
 (6, "En 2026, à trente-neuf", "Coupe du monde 2026 : sa sixième, à 39 ans ; finale perdue 1-0 contre l'Espagne",
  [("w26", "It’s an agonizing end to his sixth World Cup"), ("w26", "his Argentina narrowly denied 1-0 by a meticulous, relentless, superbly-drilled Spain"),
   ("bio", "Messi—who turned 39 during the tournament")],
  "Fait de 2026 conservé car confirmé par deux sources consultées (MLSsoccer.com et Biography.com)."),
 (6, "Quelques mois plus tard,", "Adieux à la sélection argentine en 2026 après 208 matchs et 126 buts ; il continue avec l'Inter Miami",
  [("adi", "Leo Messi ends his international career after making 208 appearances for Argentina in which he scored 126 goals."),
   ("adi", "his footballing career continues with Inter Miami in the USA"),
   ("bio", "He announced his retirement from Argentina’s national team in August 2026.")],
  "Fait de 2026 conservé car confirmé par deux sources consultées (FC Barcelona, 07/10/2026, et Biography.com)."),
 (6, "Le garçon de Rosario", "« L'un des plus grands joueurs de l'histoire du football »",
  [("bio", "is one of the world’s greatest soccer players")], ""),
]

for sc, deb, fait, ex, rem in F:
    for k, e in ex:
        if re.sub(r"\s+", " ", e) not in TXT[k]:
            sys.exit(f"EXTRAIT INTROUVABLE [{k}] : {e}")

L = [
 "SOURCES — « La vie de Lionel Messi racontée en Roblox » (série sportifs n°3)",
 "=" * 78,
 f"Date de consultation de toutes les pages : {DATE}.",
 "Méthode : chaque fait de la narration est relié à au moins une page réellement consultée ; l'extrait cité (langue d'origine : anglais ou espagnol) a été",
 "VÉRIFIÉ mot pour mot par un script (scripts/sportifs/sources-messi.py) dans le texte récupéré de la page, après suppression des balises HTML.",
 "Les faits incertains ou non confirmés ont été exclus. Les horodatages indiquent le début de la phrase concernée dans la vidéo (minutage réel de la voix).",
 "Aucune citation de Lionel Messi ni d'aucune autre personne n'est prononcée ou affichée ; aucun dialogue ni aucune pensée n'est attribué à une personne réelle.",
 "Les scènes sont des illustrations stylisées en blocs, sans visage réaliste, sans logo, sans maillot officiel, sans images de match.",
 "",
 "PAGES CONSULTÉES ET CITÉES",
 "-" * 78,
]
for k, (t, u, _) in SRC.items():
    L += [f"[{k}] {t}", f"     {u}  (consultée le {DATE})"]
L += ["", "FAITS ET SOURCES", "-" * 78]
for i, (sc, deb, fait, ex, rem) in enumerate(F, 1):
    L.append(f"{i:02d}. FAIT : {fait}")
    L.append(f"    Passage de la vidéo : {CH[sc]} ({instant(sc, deb)}) — « {deb}… »")
    for k, e in ex:
        t, u, _ = SRC[k]
        L += [f"    Source [{k}] : {t}", f"    URL : {u}", f"    Consultée le : {DATE}", f"    Extrait exact : « {e} »"]
    if rem:
        L.append(f"    Remarque : {rem}")
    L.append("")
L += [
 "FAITS DU BRIEF ÉCARTÉS (non confirmés par une page consultée, ou volontairement non dits)",
 "-" * 78,
 "- « 100 buts avec l'Inter Miami » : non trouvé dans les pages consultées.",
 "- « Prolongation de contrat jusqu'en 2028 » : une seule source (Biography.com) ; non confirmée par une deuxième page, donc écartée.",
 "- Injections « dans les jambes » : détail non trouvé ; seule la fréquence (chaque soir) et le coût sont dits.",
 "- Fracture du 5e métatarsien du pied gauche (novembre 2006, contre Saragosse, environ 3 mois) : les pages UEFA.com qui l'attestent n'ont pas pu",
 "  être récupérées depuis la session (connexion interrompue par le site) ; le fait n'est pas dit.",
 "- Rôle de Messi en finale de Ligue des champions 2006 : non dit (la vidéo dit seulement que Barcelone gagne la compétition en 2006, la première de ses quatre).",
 "- Prénoms des parents : Biography.com écrit « Jorge and Ceclia » (coquille probable) ; aucun prénom des parents n'est dit.",
 "- Désignation de meilleur joueur de la Copa América 2021 : les sources divergent (meilleur joueur selon Biography.com, co-meilleur joueur avec Neymar",
 "  selon MLSsoccer.com) ; non dit.",
 "- Défaite en finale de la Copa América 2007 et détails des matchs de 2018 : non utiles au récit, non dits.",
 "",
 "PAGES NON EXPLOITABLES",
 "-" * 78,
 "- www.fifa.com (articles et fiches de match) : pages servies sans texte (contenu chargé par script) ; non citées.",
 "- www.uefa.com et www.olympics.com : connexion interrompue par le site (HTTP/2 INTERNAL_ERROR) ; non citées.",
 "- messi.com, intermiamicf.com, francefootball.fr, ballondor.com : hôtes non autorisés par le réseau de la session ; non consultés.",
 "",
 "PRÉCISIONS",
 "-" * 78,
 "- Biography.com date la victoire en Copa América 2021 d'août 2021 ; la page CONMEBOL est datée du 11 juillet 2021 (finale du 10 juillet). La vidéo dit seulement « en 2021 ».",
 "- Biography.com (mise à jour du 31/08/2026) et MLSsoccer.com relatent la Coupe du monde 2026 ; seuls la sixième participation, l'âge (39 ans) et la finale",
 "  perdue 1-0 contre l'Espagne sont dits (faits présents dans deux sources). Les records individuels de 2026 ne sont pas dits.",
]
SORTIE.write_text("\n".join(L) + "\n", encoding="utf-8")
print(f"{len(F)} faits vérifiés -> {SORTIE}")
