"""
Génère sources.txt de la vidéo longue Muhammad Ali (série sportifs n°5) à partir des pages réellement ouvertes le 2026-12-22.
Chaque extrait est VÉRIFIÉ mot pour mot dans le texte archivé de sa page ; s'il est introuvable, le script s'arrête (aucune source inventée).
L'horodatage est calculé sur le minutage réel de la voix (premiers mots de la phrase concernée).
  python3 scripts/sportifs/sources-ali.py <dossier des textes *.txt> <sortie sources.txt>
"""
import json, re, sys
from pathlib import Path

D, SORTIE, DATE = Path(sys.argv[1]), Path(sys.argv[2]), "2026-12-22"
MOTS = json.loads(Path("histoires/sorties/sportif-ali/minutage.json").read_text(encoding="utf-8"))["mots"]
RECIT = json.loads(Path("histoires/recits/sportif-ali.json").read_text(encoding="utf-8"))
SRC = {
 "bio": ("Muhammad Ali: Biography, Boxer, Civil Rights Activist", "Biography.com", "mise à jour le 17/04/2023", "https://www.biography.com/athletes/muhammad-ali", "ali-bio.txt"),
 "lis": ("Sonny Liston", "Biography.com", "mise à jour le 23/04/2021", "https://www.biography.com/athletes/sonny-liston", "sonny-liston.txt"),
 "fra": ("Joe Frazier", "Biography.com", "mise à jour le 23/04/2021", "https://www.biography.com/athletes/joe-frazier", "joe-frazier.txt"),
 "for": ("George Foreman", "Biography.com", "mise à jour le 24/03/2025", "https://www.biography.com/athletes/george-foreman", "george-foreman.txt"),
 "yah": ("Muhammad Ali conquered fears to win first big title", "National Constitution Center (Constitution Daily), via Yahoo News", "13/09/2012", "https://www.yahoo.com/news/muhammad-ali-conquered-fears-win-first-big-title-090205813.html", "y-fear.txt"),
 "tus": ("Muhammad Ali, U.S. Olympic & Paralympic Hall of Fame", "Team USA (comité olympique américain)", "non datée (fiche du temple de la renommée)", "https://www.teamusa.com/hall-of-fame/hall-of-fame-members/muhammad-ali", "tu-ali.txt"),
}
norm = lambda s: re.sub(r"\s+", " ", s.replace("\u2019", "'").replace("\u2018", "'").replace("\u201c", '"').replace("\u201d", '"').replace("\u00a0", " "))
TXT = {k: norm((D / v[4]).read_text(encoding="utf-8")) for k, v in SRC.items()}
CH = [s["titre"] for s in RECIT["scenes"]]

def instant(sc, debut):
    mots, cible = [w for w in MOTS if w["scene"] == sc], debut.split()
    for i in range(len(mots) - len(cible) + 1):
        if [m["texte"] for m in mots[i:i + len(cible)]] == cible:
            t = mots[i]["debut"]
            return f"{int(t // 60):02d}:{int(t % 60):02d}"
    sys.exit(f"PHRASE INTROUVABLE dans la scène {sc} : {debut}")

ROPE = [("bio", "He baited Foreman into throwing wild punches with his \"rope-a-dope\" technique, before stunning his opponent with an eighth-round knockout to reclaim the heavyweight title."),
        ("for", "Ali leaned back against the ropes to deflect Foreman's thunderous punches then turned aggressor and floored the bigger man in the eighth round.")]
F = [
 (0, "Ce mec se laisse", "Kinshasa, 1974 : Ali se laisse frapper, adossé aux cordes : c'est un piège", ROPE, ""),
 (0, "En face, t'as le", "George Foreman, champion du monde invaincu, plus jeune et plus massif", [("bio", "against undefeated heavyweight champion George Foreman"), ("bio", "For once, Ali was seen as the underdog to the younger, massive Foreman")], ""),
 (1, "Le 17 janvier 1942,", "Naissance le 17 janvier 1942 à Louisville, Kentucky ; nom de naissance Cassius Marcellus Clay Jr.", [("bio", "Muhammad Ali was born on January 17, 1942, in Louisville, Kentucky. His birth name was Cassius Marcellus Clay Jr.")], ""),
 (1, "Il grandit dans le", "Enfance dans le Sud ségrégationniste, racisme subi très tôt", [("bio", "Growing up in the segregated South, he experienced racial prejudice and discrimination firsthand.")], ""),
 (1, "Et puis un jour,", "À 12 ans, on lui vole son vélo ; il dit au policier Joe Martin qu'il veut frapper le voleur", [("bio", "At the age of 12, Clay discovered his talent for boxing through an odd twist of fate. After his bike was stolen, Clay told police officer Joe Martin that he wanted to beat up the thief.")], ""),
 (1, "Sauf que ce policier,", "Joe Martin entraîne aussi de jeunes boxeurs dans une salle locale", [("bio", "In addition to being a police officer, Martin also trained young boxers at a local gym.")], ""),
 (1, "Et d'après ce qu'on", "La réponse du policier, rapportée (« reportedly ») : apprends d'abord à te battre", [("bio", "Martin reportedly told him at the time.")], "Paraphrasée et annoncée comme rapportée (« d'après ce qu'on raconte ») : ce n'est pas présenté comme une citation exacte."),
 (1, "Et la même année,", "1954 : premier combat amateur gagné, décision partagée", [("bio", "In his first amateur bout in 1954, he won the fight by split decision.")], ""),
 (1, "Il rêve en classe,", "Il rêve en classe, boxe dans le vide dans les couloirs ; des professeurs ne veulent pas le laisser finir", [("bio", "Clay often daydreamed in class and shadowboxed in the halls"), ("bio", "his grades were so bad that some of his teachers wanted to hold him back from graduation.")], ""),
 (1, "Et là, c'est le", "Le principal du lycée voit son potentiel et s'y oppose", [("bio", "the school's principal Atwood Wilson could see Clay's potential and opposed this")], ""),
 (2, "Le mec a peur", "Peur de l'avion après un vol agité vers la Californie pour les sélections olympiques", [("yah", "A rough flight to California for the 1960 Olympic Trials convinced Ali that the only flying he wanted to do from that point forward was around the boxing ring.")], ""),
 (2, "Il est prêt à", "Prêt à renoncer aux Jeux plutôt que de prendre l'avion ; son entraîneur Joe Martin le convainc", [("yah", "Ali was ready to skip the Olympics rather than fly to them, but Martin convinced him to change his mind.")], ""),
 (2, "Il va dans un", "Il achète un parachute dans un surplus de l'armée et l'emporte dans l'avion", [("yah", "Prior to the flight, Ali stopped at an Army surplus store and bought a parachute that he took with him on the plane.")], "La page précise que les récits du vol lui-même divergent : la vidéo dit seulement qu'il monte dans l'avion avec."),
 (2, "À Rome, il serre", "Le « maire du village olympique »", [("yah", "shaking hands, introducing himself, swapping lapel pins"), ("yah", "\"the Mayor of the Olympic Village.\"")], ""),
 (2, "Un mètre quatre-vingt-dix, et", "Taille : 6 pieds 3 pouces (190,5 cm)", [("bio", "At 6 feet, 3 inches tall")], ""),
 (2, "Il gagne ses trois", "Trois victoires puis l'or des mi-lourds contre Zbigniew Pietrzykowski (Pologne)", [("bio", "After winning his first three bouts, Clay defeated Zbigniew Pietrzkowski of Poland to win the light heavyweight Olympic gold medal.")], ""),
 (2, "En finale, il tombe", "Le Polonais est plus âgé, plus expérimenté et plus fort", [("yah", "Pietrzykowski was older, more experienced, and stronger than Ali.")], ""),
 (2, "Le premier round, c'est", "Mal parti au 1er round, dominateur au 3e", [("yah", "looked likely to lose after the first round."), ("yah", "The third and final round was all Ali")], ""),
 (2, "Dans les rues de", "Il porte sa médaille à New York, au défilé de Louisville, puis dans un restaurant qui refuse de le servir à cause de sa couleur de peau", [("yah", "He wore it through New York City, he wore it at the victory parade that greeted him upon his return to Louisville, and he wore it into a local restaurant where, despite the medal, he was refuse service because of the color of his skin.")], ""),
 (3, "Avant ses combats, il", "Il se vante avant ses combats et se dit « le plus grand »", [("bio", "Often referring to himself as \"The Greatest,\" Ali was not afraid to sing his own praises. He was known for boasting about his skills before a fight")], ""),
 (3, "Il raconte aux journalistes", "« Flotter comme un papillon, piquer comme une abeille »", [("bio", "Ali told reporters that he could \"float like a butterfly, sting like a bee\" in the boxing ring.")], "Traduit et dit au style indirect."),
 (3, "Avant le combat, les", "Liston jugé presque invincible avant le combat", [("lis", "Liston, who was viewed as nearly invincible before the fight, was unable to answer the bell for the seventh round")], ""),
 (3, "Le 25 février, à", "25 février 1964, Miami : Clay champion du monde des poids lourds", [("bio", "He then knocked out Sonny Liston on February 25, 1964, to become the heavyweight champion of the world."), ("bio", "One Night in Miami")], "La vidéo montre Liston qui ne se relève pas de son tabouret au 7e round (Biography.com, page Liston), pas un K.-O. debout."),
 (3, "Et le lendemain, il", "26 février 1964 : il annonce son appartenance à la Nation of Islam, puis change de nom", [("bio", "The next morning, on February 26, Clay announced his affiliation with the Nation of Islam. At first, he called himself Cassius X before settling on the name Muhammad Ali.")], ""),
 (4, "En avril, Ali est", "Avril 1967 : appelé à l'armée, il refuse pour raisons religieuses ; arrêté, privé de titre et de licence", [("bio", "Drafted into the military in April 1967, he refused to serve on the grounds that he was a practicing Muslim minister with religious beliefs that prevented him from fighting. He was arrested for committing a felony and almost immediately stripped of his world title and boxing license.")], ""),
 (4, "Et en juin, il", "Juin 1967 : condamné à cinq ans de prison, libre pendant l'appel", [("bio", "sentenced to five years in prison in June 1967 but remained free while appealing his conviction")], ""),
 (4, "Pendant plus de trois", "Plus de trois ans sans combat professionnel, ses meilleures années", [("bio", "Ali missed more than three prime years of his athletic career.")], ""),
 (4, "À Chicago, il continue", "Chicago : il s'entraîne et boxe contre qui il peut dans des salles locales", [("bio", "Ali found refuge on Chicago's South Side"), ("bio", "He continued training, formed amateur boxing leagues, and fought whomever he could in local gyms.")], ""),
 (4, "Et le 26 octobre", "26 octobre 1970, Atlanta : retour gagnant contre Jerry Quarry", [("bio", "Ali returned to the ring at Atlanta's City Auditorium on October 26 with a win over Jerry Quarry.")], ""),
 (4, "Quelques mois plus tard,", "8 mars 1971 : « combat du siècle » contre Joe Frazier à New York", [("bio", "On March 8, 1971, Ali took on Joe Frazier in what has been called the \"Fight of the Century.\""), ("fra", "took place at New York's Madison Square")], ""),
 (4, "Et au quinzième, un", "Envoyé au tapis au 15e par un crochet du gauche ; relevé aussitôt ; première défaite pro après 31 victoires", [("bio", "Frazier dropped Ali with a vicious left hook in the 15th. Ali recovered quickly, but the judges awarded the decision to Frazier, handing Ali his first professional loss after 31 wins.")], ""),
 (4, "La Cour suprême des", "Juin 1971 : la Cour suprême annule sa condamnation", [("bio", "Supreme Court overturned his conviction in June 1971")], ""),
 (5, "30 octobre 1974.", "30 octobre 1974, Kinshasa, Zaïre", [("bio", "took place on October 30, 1974, against undefeated heavyweight champion George Foreman"), ("bio", "held in Kinshasa, Zaire.")], ""),
 (5, "Champion du monde, jamais", "Foreman a 25 ans (né le 10 janvier 1949), Ali 32 ans (né le 17 janvier 1942)", [("for", "George Edward Foreman was born on January 10, 1949"), ("bio", "Muhammad Ali was born on January 17, 1942")], "Âges calculés à partir des dates de naissance."),
 (5, "Il s'adosse aux cordes.", "Le « rope-a-dope », puis K.-O. au 8e round et titre reconquis", ROPE, ""),
 (5, "Un an plus tard,", "1er octobre 1975, Philippines : troisième combat contre Frazier, arrêté après 14 rounds", [("bio", "In 1975, Ali and Frazier locked horns again for their grudge match on October 1 in Quezon City, Philippines."), ("bio", "Frazier's trainer threw in the towel after the 14th round, giving the hard-fought victory to Ali.")], ""),
 (5, "Et avant le dernier", "Frazier, gêné par ses yeux, est retenu par son entraîneur", [("fra", "battling eyesight issues, was prevented from coming out for the final round by his trainer, Eddie Futch")], ""),
 (5, "Plus tard, il dira", "Ce qu'Ali a dit du combat, rapporté au style indirect", [("fra", "It was the \"closest thing to dyin' I know of,\" Ali later said of the fight.")], ""),
 (5, "Et en 1978, il", "1978 : titre perdu le 15 février contre Leon Spinks, repris le 15 septembre ; premier triple champion des poids lourds", [("bio", "After losing his title to Leon Spinks on February 15, 1978, Ali defeated him months later in a rematch on September 15. Ali became the first boxer to win the heavyweight championship three times.")], ""),
 (6, "En 1981, il raccroche", "Retraite en 1981 : 56 victoires, 5 défaites", [("bio", "Ali had a career record of 56 wins, five losses, and 37 knockouts before his retirement in 1981 at the age of 39.")], ""),
 (6, "Et puis en 1984,", "1984 : il annonce sa maladie de Parkinson et reste actif", [("bio", "In 1984, Ali announced that he had Parkinson's disease, a degenerative neurological condition."), ("bio", "he remained active in public life.")], ""),
 (6, "Il voyage, il aide,", "Voyages d'aide ; soutien à Special Olympics et à Make-A-Wish", [("bio", "Ali supported the Special Olympics and the Make-A-Wish Foundation, among other organizations."), ("bio", "Ali traveled to numerous countries, including Mexico and Morocco, to help out those in need.")], ""),
 (6, "Et arrive le 19", "19 juillet 1996 : il allume la vasque des Jeux d'Atlanta", [("bio", "ening ceremony of the Centennial Olympic Games in Atlanta on July 19, 1996."), ("tus", "He was chosen to light the cauldron for the Opening Ceremony at the Atlanta Games in 1996.")], ""),
 (6, "Sa vieille médaille, il", "Médaille de 1960 perdue ; une médaille de remplacement remise aux Jeux de 1996", [("yah", "claiming instead that he misplace the medal. Ali was awarded a replacement gold medal at the 1996 Atlanta games")], "L'histoire de la médaille jetée dans le fleuve n'est pas racontée : Ali est revenu dessus (même page)."),
 (6, "En 1998, les Nations", "1998 : messager de la paix des Nations unies", [("bio", "In 1998, he was chosen to be a United Nations Messenger of Peace because of his work in developing nations.")], ""),
 (6, "Et en 2005, dans", "2005 : le Muhammad Ali Center à Louisville, « plus qu'un bâtiment pour ses souvenirs »", [("bio", "in his hometown of Louisville in 2005"), ("bio", "I wanted more than a building to house my memorabilia. I wanted a place that would inspire people to be the best that they could be")], "Dit au style indirect."),
 (6, "Muhammad Ali est mort", "Mort le 3 juin 2016, à 74 ans", [("bio", "Ali died on June 3, 2016"), ("bio", "He was 74 years old.")], ""),
 (6, "Et pour lui dire", "Cortège à Louisville : maison d'enfance, lycée, première salle de boxe ; dizaines de milliers de personnes, fleurs, son nom crié", [("bio", "past Ali's childhood home, his high school, the first boxing gym where he trained, and along Ali Boulevard as tens of thousands of fans tossed flowers on his hearse and cheered his name.")], ""),
]
L = ["SOURCES — MUHAMMAD ALI (vidéo longue, série sportifs n°5)", "=" * 78, "",
     f"Pages ouvertes et archivées le {DATE}. Chaque extrait a été comparé mot pour mot au texte de la page par scripts/sportifs/sources-ali.py.",
     "Aucune citation ni aucun dialogue inventé : les propos connus d'Ali sont dits au style indirect. Images : personnages en blocs, scènes reconstituées.", ""]
sc0 = -1
for sc, deb, fait, ex, rem in F:
    if sc != sc0:
        L += [CH[sc].upper(), "-" * 78]; sc0 = sc
    L.append(f"[{instant(sc, deb)}] {fait}")
    for k, e in ex:
        if norm(e) not in TXT[k]:
            sys.exit(f"EXTRAIT INTROUVABLE dans {k} : {e}")
        t, org, dp, u, _ = SRC[k]
        L += [f"    Source [{k}] : {t} ({org}, {dp})", f"    URL : {u}", f"    Extrait exact : « {e} »"]
    if rem:
        L.append(f"    Remarque : {rem}")
    L.append("")
L += ["CHOIX ÉDITORIAUX", "-" * 78,
 "- La page de Biography.com sur Joe Frazier rapporte des insultes échangées entre les deux hommes : non racontées (aucune polémique).",
 "- Les désaccords sur le décompte des K.-O. ou des juges ne sont pas évoqués ; seul le bilan total (56 victoires, 5 défaites) est donné.",
 "- Les couleurs des shorts, salles et foules sont une interprétation graphique, pas un fait affirmé.", ""]
SORTIE.parent.mkdir(parents=True, exist_ok=True)
SORTIE.write_text("\n".join(L), encoding="utf-8")
print(f"{len(F)} faits, {sum(len(f[3]) for f in F)} extraits vérifiés -> {SORTIE}")
