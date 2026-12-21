"""
Génère sources.txt de la vidéo longue Cristiano Ronaldo (série sportifs n°4) à partir des pages réellement consultées le 2026-12-21.
Deux cas :
 - pages récupérées directement (texte archivé dans le dossier passé en argument, balises HTML retirées) : chaque extrait est VÉRIFIÉ mot pour
   mot dans le texte de sa page ; si un extrait est introuvable, le script s'arrête (aucune source inventée) ;
 - pages UEFA.com : le site coupe les connexions directes depuis la session ; elles ont été lues avec l'outil de lecture web (WebFetch) et les
   extraits sont recopiés tels que cet outil les a rendus (signalé dans le fichier) : ils ne peuvent pas être revérifiés par ce script.
L'horodatage de chaque fait est calculé sur le minutage réel de la voix (premier mot de la phrase concernée).
  python3 scripts/sportifs/sources-ronaldo.py <dossier des textes *.txt> <sortie sources.txt>
"""
import json, re, sys
from pathlib import Path

D = Path(sys.argv[1])
SORTIE = Path(sys.argv[2])
DATE = "2026-12-21"
MIN = json.loads(Path("histoires/sorties/sportif-ronaldo/minutage.json").read_text(encoding="utf-8"))
MOTS = MIN["mots"]
RECIT = json.loads(Path("histoires/recits/sportif-ronaldo.json").read_text(encoding="utf-8"))

# clé : (titre, organisation, date de publication, URL, fichier texte ou None si lu via l'outil de lecture web)
SRC = {
 "bio": ("Cristiano Ronaldo: Biography, Soccer Player, Al-Nassr, 2026 World Cup", "Biography.com", "24/06/2026", "https://www.biography.com/athletes/cristiano-ronaldo", "15.txt"),
 "rmh": ("Cristiano Ronaldo Dos Santos Aveiro - History and honours", "Real Madrid C.F. (site officiel)", "non datée (fiche de légende du club)", "https://www.realmadrid.com/en-US/the-club/history/football-legends/cristiano-ronaldo-dos-santos-aveiro/", "01.txt"),
 "rmb": ("Cristiano Ronaldo, désigné meilleur Ballon d'Or de l'histoire", "Real Madrid C.F. (site officiel)", "28/10/2026", "https://www.realmadrid.com/fr-FR/actualites/club/latest-news/cristiano-ronaldo-elegido-mejor-balon-de-oro-de-la-historia-28-10-2026", "16.txt"),
 "pl21": ("Man Utd confirm Ronaldo signing", "Premier League", "31/08/2021", "https://www.premierleague.com/en/news/2234005", "04.txt"),
 "pl08": ("2007/08 Season Review", "Premier League", "25/05/2018", "https://www.premierleague.com/en/news/693636/1000", "05.txt"),
 "juv": ("Juventus says goodbye to Cristiano Ronaldo", "Juventus FC (site officiel)", "31/08/2021", "https://www.juventus.com/en/news/articles/juventus-says-goodbye-to-cristiano-ronaldo", "07.txt"),
 "fifa": ("Ronaldo signs for Juventus", "FIFA (inside.fifa.com)", "10/07/2018", "https://inside.fifa.com/news/ronaldo-signs-for-juventus", "08.txt"),
 "spl": ("'Can't stop, won't stop': Ronaldo moves within NINE of magical mark as Al Nassr go top", "Saudi Pro League", "17/12/2026", "https://www.spl.com.sa/en/news/can-t-stop-won-t-stop-ronaldo-moves-within-nine-of-magical-mark-as-al-nassr-go-top", "13.txt"),
 "reu": ("Ronaldo suffering from tendinosis, say Portugal", "Reuters (via Yahoo News)", "04/06/2014", "https://www.yahoo.com/news/soccer-ronaldo-suffering-tendinosis-portugal-123700567.html", "14.txt"),
 "u02": ("Memories of Ronaldo's debut: on this day in 2002", "UEFA.com", "14/08/2017", "https://www.uefa.com/uefachampionsleague/news/023c-0e976af10937-6aed2a57b183-1000--memories-of-ronaldo-s-debut-on-this-day-in-2002/", None),
 "u08": ("Fate favours triumphant Sir Alex", "UEFA.com", "03/07/2008", "https://www.uefa.com/uefachampionsleague/news/01cf-0e6f71aacef6-834e3e001fd3-1000--fate-favours-triumphant-sir-alex/", None),
 "u17": ("Cristiano Ronaldo retains Ballon d'Or to match Messi", "UEFA.com", "07/12/2017", "https://www.uefa.com/uefachampionsleague/news/0240-0e981a776a76-ff51876b4b2c-1000--cristiano-ronaldo-retains-ballon-d-or-to-match-messi", None),
 "u16": ("Portugal spoil France's party with extra-time win", "UEFA.com", "10/07/2016", "https://www.uefa.com/uefaeuro/history/news/0253-0d81c3763c88-e741506b5589-1000--portugal-spoil-france-s-party-with-extra-time-win/", None),
 "urec": ("What UEFA records does Cristiano Ronaldo hold?", "UEFA.com", "27/09/2026", "https://www.uefa.com/uefachampionsleague/news/0253-0d820b46805f-b78ccae2c451-1000--what-uefa-records-does-cristiano-ronaldo-ho/", None),
 "unl": ("Europe's most-capped men's international players: Cristiano Ronaldo retires on 234 appearances for Portugal", "UEFA.com", "09/12/2026", "https://www.uefa.com/uefanationsleague/news/023f-0e9797c3479b-bdb6067609d3-1000--europe-s-most-capped-men-international-players-cristia/", None),
 "u25": ("Portugal vs Spain highlights and report: Seleção create Nations League history with shoot-out success", "UEFA.com", "08/06/2025", "https://www.uefa.com/uefanationsleague/news/029a-1df446a2d81d-0bc47d9324a5-1000--portugal-vs-spain-report-selecao-create-nations-league-history-with-shoot-out-success/", None),
}
norm = lambda s: re.sub(r"\s+", " ", s.replace("\u2019", "'").replace("\u2018", "'"))
TXT = {k: norm((D / v[4]).read_text(encoding="utf-8")) for k, v in SRC.items() if v[4]}

CH = ["Introduction", "Chapitre 1 : Enfance à Madère", "Chapitre 2 : Les premiers pas au Sporting", "Chapitre 3 : L'ascension à Manchester",
      "Chapitre 4 : Le sommet au Real Madrid et avec le Portugal", "Chapitre 5 : Les épreuves et les nouveaux défis", "Chapitre 6 : Un héritage historique"]

def instant(sc, debut):
    mots = [w for w in MOTS if w["scene"] == sc]
    cible = debut.split()
    for i in range(len(mots) - len(cible) + 1):
        if [m["texte"] for m in mots[i:i + len(cible)]] == cible:
            t = mots[i]["debut"]
            return f"{int(t // 60):02d}:{int(t % 60):02d}"
    sys.exit(f"PHRASE INTROUVABLE dans la scène {sc} : {debut}")

F = [
 (0, "Il a remporté cinq", "Cinq Ballons d'Or", [("rmb", "Ce fut le premier des cinq Ballons d'Or qu'il a remportés au cours de sa carrière.")], ""),
 (0, "Il a été le", "Premier joueur (homme) à gagner cinq fois la Ligue des champions", [("urec", "The first man to win the UEFA Champions League on five occasions")], ""),
 (0, "Il a mené le", "Capitaine du Portugal lors du premier grand trophée du pays (Euro 2016)",
  [("pl21", "captained his country to glory in the 2016 UEFA European Championship"), ("u16", "to claim a first-ever major tournament trophy")], ""),
 (0, "Et il est devenu", "Premier joueur à marquer dans six Coupes du monde", [("urec", "Only player to score at six World Cups: 2006, 2010, 2014, 2018, 2022, 2026")], ""),
 (1, "Cristiano Ronaldo dos Santos", "Naissance le 5 février 1985 à Funchal, sur l'île de Madère (Portugal)",
  [("bio", "Cristiano Ronaldo dos Santos Aveiro was born on February 5, 1985, in Funchal, Portugal, on the small island of Madeira off the country's southwestern coast."),
   ("rmh", "Place of birth Funchal (Portugal) Date of birth 05/02/1985")], ""),
 (1, "Il est le plus", "Le plus jeune de quatre enfants", [("bio", "He is the youngest of four children born to Maria Dolores dos Santos and José Dinis Aveiro.")], ""),
 (1, "Son prénom lui a", "Prénom donné en hommage à Ronald Reagan, l'un des acteurs préférés de son père",
  [("bio", "He was named after former U.S. President Ronald Reagan , one of his father's favorite actors.")], ""),
 (1, "La famille vit dans", "Quartier populaire, petite maison au toit de tôle face à l'océan",
  [("bio", "Ronaldo grew up in a largely working class neighborhood in a small tin-roofed home that overlooked the ocean.")], ""),
 (1, "Sa mère travaille comme", "Mère cuisinière et femme de ménage pour nourrir les enfants",
  [("bio", "To help keep the children fed and maintain some financial stability, Ronaldo's mother worked as a cook and cleaning person.")], ""),
 (1, "C'est par son père", "Découverte du football par son père, responsable de l'équipement d'un club de jeunes",
  [("bio", "He was introduced to the game of soccer through his dad, who worked as an equipment manager at a boy's club for a time.")], ""),
 (1, "Selon son parrain, il", "Selon son parrain : il sautait des repas, s'échappait par la fenêtre avec un ballon au lieu de faire ses devoirs",
  [("bio", "He loved the game so much he'd miss meals or escape out of his bedroom window with a ball when he was supposed to be doing his homework.")],
  "Propos du parrain rapportés par Biography.com ; la narration les reformule à la 3e personne (« selon son parrain »), sans citation."),
 (1, "Vers dix ans, on", "Vers dix ans, déjà considéré comme un phénomène",
  [("bio", "By the time he was 10 years old, Ronaldo was already recognized as a phenom")], ""),
 (1, "Après un passage au", "Passage au Nacional (Madère), puis signature au Sporting en 2001",
  [("bio", "After a stint with Nacional da liha da Madeira, he signed with Sporting Portugal in 2001.")],
  "Orthographe « liha » telle qu'écrite sur la page (coquille de la source) ; la vidéo dit « le club du Nacional, à Madère »."),
 (2, "Le 14 août 2002,", "Débuts avec le Sporting le 14 août 2002, à 17 ans",
  [("u02", "Cristiano Ronaldo made his debut for Sporting CP on 14 August 2002"), ("u02", "As for Cristiano Ronaldo, only 17 at the time")], ""),
 (2, "Le match se joue", "Ligue des champions, 3e tour de qualification (aller) contre l'Inter : 0-0",
  [("u02", "the UEFA Champions League third qualifying round first leg against Inter finished goalless")], ""),
 (2, "Lors d'un match face", "Sa performance contre Manchester United impressionne les joueurs anglais, qui demandent à leur entraîneur de le recruter",
  [("bio", "wowing even his opponents with his footwork and deft skill. He made such an impression that a number of United players asked their manager to try and sign the young player, which the team soon did.")],
  "Biography.com écrit « with Portugal against Manchester United » ; c'est le Sporting qui affrontait Manchester United (la vidéo dit seulement « un match face à Manchester United »). Le caractère amical du match n'a pas été confirmé et n'est pas dit."),
 (2, "Le 16 août 2003,", "Premier match avec Manchester United le 16 août 2003 : 4-0 contre Bolton ; Sir Alex Ferguson parle de débuts merveilleux",
  [("u02", "Date: 16 August 2003"), ("u02", "Game: Manchester United 4-0 Bolton Wanderers (Premier League)"), ("u02", "\"It was a marvellous debut,\" said Sir Alex Ferguson.")],
  "La phrase de Sir Alex Ferguson n'est ni affichée ni prononcée comme citation : la narration la résume (« parle de débuts merveilleux »)."),
 (3, "En 2005, un drame", "Mort de son père en 2005, alors qu'il a 20 ans ; ils étaient proches",
  [("bio", "In 2005, when Ronaldo was playing for Manchester United, his father died from alcohol-related kidney problems. The loss was especially hard for the then-20-year-old player, because he and his dad had been close.")],
  "La cause du décès n'est pas dite dans la vidéo (respect de la vie privée)."),
 (3, "Avec Manchester United, il", "Six saisons à Manchester United (2003-2009), trois titres de champion d'Angleterre",
  [("pl21", "Ronaldo spent six seasons at Man Utd between 2003 and 2009, winning three Premier League titles")], ""),
 (3, "Lors de la saison", "Saison 2007-2008 : 31 buts en 34 matchs, meilleur buteur du championnat",
  [("pl21", "He won the Golden Boot in 2007/08 with 31 goals in 34 matches"), ("pl08", "Cristiano Ronaldo netted 31 times to claim the Golden Boot")], ""),
 (3, "Puis arrive la finale", "Finale de Ligue des champions 2008 à Moscou (stade Luzhniki) contre Chelsea : tête de Ronaldo, 1-1, victoire 6-5 aux tirs au but",
  [("u08", "defeated Chelsea FC 6-5 on penalties after a 1-1 draw to win the 2007/08 UEFA Champions League"), ("u08", "after Ronaldo had headed United in front"),
   ("u08", "at the Luzhniki Stadium")], ""),
 (3, "La même année, il", "Premier Ballon d'Or en 2008, comme joueur de Manchester United",
  [("rmb", "pour sa saison 2008, lorsqu'il a remporté cette distinction individuelle en tant que joueur de Manchester United")], ""),
 (4, "Le 6 juillet 2009,", "Présenté au Santiago Bernabéu le 6 juillet 2009, aux côtés d'Eusébio et d'Alfredo Di Stéfano",
  [("rmh", "He was unveiled at the Santiago Bernabéu on 6 July 2009, where he was joined by Eusebio and Alfredo Di Stéfano")], ""),
 (4, "Il marque, encore et", "451 buts en 438 matchs officiels avec le Real Madrid (plus d'un but par match) ; meilleur buteur de l'histoire du club",
  [("rmh", "He netted 451 times in 438 competitive appearances with Real Madrid (averaging over a goal a game)."),
   ("rmh", "Nobody throughout the club's history has scored as many goals as the Portuguese attacker"), ("fifa", "451 goals in 438 games")], ""),
 (4, "Il inscrit soixante-et-un buts", "61 buts en une saison (record pour un joueur du Real Madrid) ; 17 buts en une édition de Ligue des champions (record)",
  [("rmh", "the most goals to have been scored by a Real Madrid player in a single season (61)"),
   ("rmh", "he also clinched the record for the most goals scored in a Champions League campaign (17)")], ""),
 (4, "Il remporte le Ballon", "Ballons d'Or 2013, 2014, 2016 et 2017 ; le cinquième égale le record de Lionel Messi",
  [("rmb", "Les quatre autres ont été obtenus en 2013, 2014, 2016 et 2017, tous durant son passage au Real Madrid"),
   ("u17", "Cristiano Ronaldo has won the Ballon d'Or for a fifth time, equalling the all-time record of Lionel Messi.")],
  "Record égalé à la date de 2017 (formulation de la vidéo : « lui permet d'égaler le record de Lionel Messi »)."),
 (4, "Avec le Real Madrid,", "Deux championnats d'Espagne ; quatre Ligues des champions, dont les trois dernières avant son départ",
  [("rmh", "four Champions League crowns, three Club World Cups and UEFA Super Cups apiece, two LaLiga titles"),
   ("fifa", "four UEFA Champions Leagues - including the last three")],
  "La page FIFA (10/07/2018) parle des « trois dernières » éditions au moment de son départ : la vidéo dit « dont trois d'affilée juste avant son départ »."),
 (4, "Il devient ainsi le", "Premier homme à remporter la Ligue des champions cinq fois", [("urec", "The first man to win the UEFA Champions League on five occasions")], ""),
 (4, "En 2014, à l'approche", "2014 : tendinite au genou gauche et blessure à la cuisse gauche avant la Coupe du monde",
  [("reu", "Cristiano Ronaldo is suffering from tendinosis in the region around his left kneecap"),
   ("reu", "missed last Saturday's 0-0 draw at home to Greece with what the FPF described as a left thigh injury")],
  "Le brief parlait de « cuisse droite » : la source dit « left thigh » (cuisse GAUCHE) ; la vidéo dit « cuisse gauche »."),
 (4, "Deux ans plus tard,", "Euro 2016 : finale contre la France au Stade de France (Saint-Denis)",
  [("u16", "beat hosts France after extra time at Saint-Denis to get their hands on their first major trophy")], ""),
 (4, "Mais en première période,", "Le capitaine Ronaldo sort sur blessure en première période",
  [("u16", "They did it without the talismanic Cristiano Ronaldo too, their captain forced off early in the first half through injury.")],
  "La minute exacte de la sortie n'est pas dite (la page donne des indications non concordantes)."),
 (4, "À la cent-neuvième minute,", "Éder marque à la 109e minute ; Portugal 1-0 après prolongation ; premier grand trophée du Portugal",
  [("u16", "Sub Éder scores 109th-minute winner, his first competitive goal for country"), ("u16", "Portugal 1-0 France (aet)"),
   ("u16", "to claim a first-ever major tournament trophy")], ""),
 (4, "Trois ans plus tard,", "Ligue des nations 2018/19 remportée comme capitaine",
  [("pl21", "captained his country to glory in the 2016 UEFA European Championship and 2018/19 UEFA Nations League")], ""),
 (5, "Le 10 juillet 2018,", "Signature à la Juventus le 10 juillet 2018, après neuf saisons au Real Madrid",
  [("juv", "On 10 July 2018, two icons of the European and football world came together - Cristiano Ronaldo became a Juventus player"),
   ("fifa", "Brings to an end a nine-year spell at Real Madrid")], "L'âge (33 ans) est calculé à partir de la date de naissance ; la page FIFA dit aussi « the 33-year-old »."),
 (5, "À Turin, il remporte", "Supercoupe, championnat d'Italie, Coupe d'Italie ; 81 buts en Serie A sur ses trois premières saisons ; meilleur buteur de Serie A ; premier meilleur buteur en Serie A, LaLiga et Premier League",
  [("juv", "the first Super Cup, obviously decided by him, the first Scudetto title, and this year, the first Italian Cup"),
   ("juv", "since his arrival in Serie A, he has scored more goals than any other player: 81"),
   ("juv", "he also finished for the first time in Italy as the league's top scorer"),
   ("juv", "he also become the first to sit on the throne of the top goalscorers in Serie A, LaLiga and the Premier League")], ""),
 (5, "En trois ans, il", "Trois ans, 133 matchs, 101 buts, cinq trophées avec la Juventus",
  [("juv", "after three years together and 133 appearances, 101 goals scored and five trophies won")], ""),
 (5, "Le 31 août 2021,", "Retour à Manchester United (annonce du 31 août 2021)", [("pl21", "Man Utd confirm Ronaldo signing")],
  "Date de la page Premier League annonçant le retour : 31/08/2021."),
 (5, "En novembre 2022, le", "Novembre 2022 : accord avec Manchester United pour mettre fin à son contrat",
  [("bio", "In November 2022, the team announced it had reached a mutual agreement to terminate Ronaldo's contract")], ""),
 (5, "Le 30 décembre 2022,", "30 décembre 2022 : Al-Nassr annonce son arrivée ; premier match fin janvier 2023",
  [("bio", "Finally on December 30, 2022, the Saudi Pro League team Al-Nassr FC announced it had landed Ronaldo"),
   ("bio", "Ronaldo made his debut with Al-Nassr in late January 2023")], ""),
 (6, "Pendant l'été, il marque", "Été 2026 : 144e, 145e et 146e buts internationaux ; premier joueur à marquer dans six phases finales de Coupe du monde",
  [("unl", "struck his 144th, 145th and 146th goals in summer 2026"), ("unl", "as he became the first player to score at six World Cup final tournaments"),
   ("urec", "Only player to score at six World Cups: 2006, 2010, 2014, 2018, 2022, 2026")], ""),
 (6, "Le 5 novembre 2026,", "Retraite internationale annoncée le 5 novembre 2026", [("unl", "The 41-year-old surged clear before announcing his international retirement on 5 November 2026.")], ""),
 (6, "Il quitte la sélection", "234 sélections et 146 buts : records du football international masculin (le plus de matchs, le plus de buts)",
  [("unl", "has now retired on a total of 234 caps"), ("unl", "Cristiano Ronaldo retires from Portugal duty as the most-capped men's player of all time."),
   ("urec", "Most international appearances in world football: 234"), ("urec", "Most international goals in world football: 146")], ""),
 (6, "Il est aussi devenu", "Premier joueur à atteindre 900 buts en carrière", [("bio", "becoming the first player to score 900 career goals")], ""),
 (6, "Avec Al-Nassr, il continue", "Capitaine d'Al-Nassr", [("spl", "Al Nassr captain registers goals No.990 and No.991 as champions defeat Al Fayha 4-2")], ""),
 (6, "Le 16 décembre 2026,", "16 décembre 2026 (mercredi soir ; page publiée le 17/12/2026) : doublé lors de la victoire 4-2 contre Al Fayha ; buts n°990 et 991 de sa carrière",
  [("spl", "Al Nassr captain registers goals No.990 and No.991 as champions defeat Al Fayha 4-2"),
   ("spl", "his double in the 4-2 victory at Al Fayha"), ("spl", "to take his career tally to 991"), ("spl", "climbed another two goals closer to an astonishing 1,000 for his career on Wednesday night")],
  "La page de la Saudi Pro League est publiée le 17/12/2026 (un jeudi) et situe le match « on Wednesday night », soit le mercredi 16 décembre 2026. Extrait : « climbed another two goals closer to an astonishing 1,000 for his career on Wednesday night ». Une première version de la narration disait « 17 décembre » : la scène 6 a été resynthétisée avec la date du 16."),
]

for sc, deb, fait, ex, rem in F:
    for k, e in ex:
        if SRC[k][4] and norm(e) not in TXT[k]:
            sys.exit(f"EXTRAIT INTROUVABLE [{k}] : {e}")

L = [
 "SOURCES — « La vie de Cristiano Ronaldo racontée façon Roblox » (série sportifs n°4)",
 "=" * 78,
 f"Date de consultation de toutes les pages : {DATE}.",
 "Méthode : chaque fait de la narration est relié à au moins une page réellement ouverte. Pour les pages récupérées directement, l'extrait cité",
 "(langue d'origine) a été VÉRIFIÉ mot pour mot par un script (scripts/sportifs/sources-ronaldo.py) dans le texte de la page, balises HTML retirées.",
 "Les pages UEFA.com (marquées « UEFA ») coupent les connexions directes depuis la session : elles ont été lues avec l'outil de lecture web, et leurs",
 "extraits sont recopiés tels que cet outil a rendu le texte de la page (non revérifiables par le script).",
 "Les faits incertains ou non confirmés ont été retirés (voir plus bas). Les horodatages indiquent le début de la phrase concernée dans la vidéo.",
 "Aucune citation de Cristiano Ronaldo ni d'aucune autre personne n'est prononcée ou affichée ; aucun dialogue ni aucune pensée n'est attribué à une",
 "personne réelle. Les scènes sont des illustrations stylisées en blocs, sans visage réaliste, sans logo, sans maillot officiel, sans images de match.",
 "",
 "PAGES CONSULTÉES ET CITÉES",
 "-" * 78,
]
for k, (t, org, dp, u, f) in SRC.items():
    L += [f"[{k}] {t}", f"     {org} — " + (dp if dp.startswith("non") else f"publiée le {dp}") + ("" if f else " — lue via l'outil de lecture web (UEFA)"), f"     {u}  (consultée le {DATE})"]
L += ["", "FAITS ET SOURCES", "-" * 78]
for i, (sc, deb, fait, ex, rem) in enumerate(F, 1):
    L.append(f"{i:02d}. FAIT : {fait}")
    L.append(f"    Passage de la vidéo : {CH[sc]} ({instant(sc, deb)}) — « {deb}… »")
    for k, e in ex:
        t, org, dp, u, f = SRC[k]
        L += [f"    Source [{k}] : {t} ({org}, {dp})", f"    URL : {u}", f"    Consultée le : {DATE}", f"    Extrait exact : « {e} »" + ("" if f else " [UEFA, outil de lecture web]")]
    if rem:
        L.append(f"    Remarque : {rem}")
    L.append("")
L += [
 "STATISTIQUES ARRÊTÉES AU 20 DÉCEMBRE 2026",
 "-" * 78,
 "- Buts en carrière : 991 après le doublé du mercredi 16 décembre 2026 (Saudi Pro League, page du 17/12/2026 : « to take his career tally to 991 ») ;",
 "  aucun match éventuel entre le 17 et le 20 décembre 2026 n'a été vérifié : le total affiché reste celui de cette page.",
 "- Sélections avec le Portugal : 234 ; buts internationaux : 146 (UEFA, 09/12/2026 et page des records du 27/09/2026) ; retraite internationale",
 "  annoncée le 5 novembre 2026 : ces chiffres sont définitifs.",
 "- Ballons d'Or : 5 (2008, 2013, 2014, 2016, 2017 — Real Madrid, 28/10/2026 ; UEFA, 07/12/2017).",
 "- Ligues des champions : 5 (1 avec Manchester United en 2008, 4 avec le Real Madrid) — premier homme à la gagner cinq fois (UEFA, 27/09/2026).",
 "- Coupes du monde avec au moins un but : 6 (2006, 2010, 2014, 2018, 2022, 2026 — UEFA, 27/09/2026).",
 "- Real Madrid : 451 buts en 438 matchs officiels (Real Madrid ; FIFA, 10/07/2018). Juventus : 101 buts en 133 matchs (Juventus, 31/08/2021).",
 "",
 "FAITS DU BRIEF RETIRÉS OU REFORMULÉS (non confirmés par une page ouverte)",
 "-" * 78,
 "- Quartier « Santo António » : non trouvé dans les pages ouvertes ; la vidéo dit « un quartier populaire ».",
 "- Club « Andorinha » et père « intendant » de ce club : non trouvés ; la vidéo dit que son père s'occupait pendant un temps de l'équipement d'un club",
 "  de jeunes (Biography.com), sans nommer le club.",
 "- Départ de Madère « à 11 ans » : non confirmé (Biography.com dit seulement qu'il signe au Sporting en 2001) ; la vidéo dit « l'adolescent » et",
 "  « très jeune », sans âge.",
 "- Match « amical » contre Manchester United en 2003 : le caractère amical n'est pas confirmé ; la vidéo dit « lors d'un match face à Manchester United ».",
 "- « Quatre Ligues des champions entre 2014 et 2018 » : reformulé en « quatre Ligues des champions, dont trois d'affilée juste avant son départ » (FIFA).",
 "- Blessure de 2014 « à la cuisse droite » : la source (Reuters) dit « left thigh » ; la vidéo dit « cuisse gauche ».",
 "- Rivalité avec Lionel Messi : seul le fait daté est dit (en 2017, son cinquième Ballon d'Or égale le record de Messi) ; aucune opinion.",
 "- Ligue des nations 2025 : le Portugal l'a remportée (UEFA, 08/06/2025 : « Portugal won their second Nations League final after beating Iberian",
 "  neighbours Spain 5-3 on penalties following a 2-2 draw. ») ; la page lue ne détaillant pas le rôle de Ronaldo dans cette finale, ce titre n'est pas",
 "  dit dans la vidéo (seule la Ligue des nations 2018/19, où il était capitaine, est citée).",
 "",
 "PAGES NON EXPLOITABLES (non citées)",
 "-" * 78,
 "- https://backoffice.sporting.pt/pt/noticias/clube/2025-04-17/sporting-cp-regressa-ao-ano-2002-e-homenageia-cristiano-ronaldo : délai dépassé",
 "  à chaque tentative (même après autorisation de l'hôte) ; non consultée.",
 "- https://app.francefootball.fr/ballon-d-or/palmares/ : page introuvable (HTTP 404) ; non consultée. Les années des Ballons d'Or viennent du",
 "  Real Madrid (28/10/2026) et de l'UEFA (07/12/2017).",
 "- https://www.fifa.com/en/tournaments/mens/worldcup/articles/cristiano-ronaldo-portugal-retirement : page servie sans texte (contenu chargé par",
 "  script) ; non citée. La retraite internationale est sourcée par l'UEFA (09/12/2026).",
 "- Pages vues seulement dans des résultats de recherche, jamais ouvertes (goal.com, theplayerstribune.com, manutd.com) : non citées.",
]
SORTIE.write_text("\n".join(L) + "\n", encoding="utf-8")
print(f"{len(F)} faits, {sum(len(f[3]) for f in F)} extraits ({sum(1 for f in F for k, _ in f[3] if SRC[k][4])} vérifiés par script) -> {SORTIE}")
