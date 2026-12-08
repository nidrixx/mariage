/* =========================================================
   ✏️  CONTENU DU SITE — Steven & Dylan
   Raconté par Tim (filleul de Dylan)
   C'est LE SEUL FICHIER À MODIFIER :
   - les prénoms / dates / textes
   - ta liste de photos + la phrase de CHAQUE photo
   ========================================================= */

const CONFIG = {
  // ---- Le couple ----
  prenom1: "Steven",
  prenom2: "Dylan",
  slug: "steven-dylan",

  // ---- Dates ----
  dateMariage: "2028-08-19",          // AAAA-MM-JJ — le 19 août 2028
  dateMariageAffichee: "19 août 2028",
  depuis: "2026-08-26",               // la demande (compteur "jours depuis le oui")
  slogan: "Les noces de Steven & Dylan",

  // ---- Naissances ----
  naissanceTim: "17 mars 2009",       // Tim : le narrateur
  naissanceDylan: "26 août 1998",     // Dylan : le parrain de Tim

  // ---- Messages ----
  noteAccueil: "19 août 2028 · Un jour pour toujours · Merci d'être là",
  messageCta: "Rendez-vous le 19 août 2028 pour célébrer le plus beau chapitre de Steven & Dylan. En attendant, revoyons tout depuis le début.",

  // ---- Musique ----
  // Mode 1 (par défaut) : Lady Gaga sur YouTube, officiel et légal.
  //   "qrO4YZeyl0I" = Bad Romance (Official Music Video) — le plus célèbre.
  //   Nécessite une connexion internet au moment de l'écoute.
  // Mode 2 (hors ligne) : mets musiqueYouTube sur null et dépose
  //   un mp3 dans le dossier photos/ (ex: "bad-romance.mp3")
  //   puis mets son nom dans fichierMusique.
  musique: true,
  musiqueYouTube: "qrO4YZeyl0I",
  fichierMusique: "musique.mp3"
};

/* =========================================================
   📸  TES PHOTOS — le diaporama
   ---------------------------------------------------------
   La liste est dans le fichier "photos.js" (généré automatiquement
   à partir du dossier photos/ — 117 médias classés par date).
   Pour ajouter une photo : dépose-la dans le dossier "photos/"
   puis ajoute une ligne dans photos.js :

      { src: "photos/photo1.jpg", phrase: "Le jour où tout a commencé" },

   • La phrase apparaît LENTEMENT sous chaque photo dans la diapo
   • L'ordre des lignes = l'ordre de projection
   ========================================================= */

/* =========================================================
   📖  NOTRE HISTOIRE — racontée par Tim
   De ma naissance jusqu'au mariage de Steven & Dylan.
   Chaque étape : { emoji, date, titre, texte, photos: [...] }
   • "photos" : chemins optionnels affichés dans le chapitre
                (un clic dessus ouvre le diaporama à cette photo)
   ========================================================= */

const HISTOIRE = [
  {
    emoji: "🌱",
    date: "17 mars 2009 — Valenciennes",
    titre: "Ma naissance",
    texte: "Je suis né le 17 mars 2009 à Valenciennes. Ce jour-là, rien n'annonçait que mon futur parrain, le dernier frère de ma mère, allait devenir l'une des plus grandes histoires de ma vie. Tout a commencé avec toi, dans tes bras.",
    photos: []
  },
  {
    emoji: "🧸",
    date: "Mon enfance",
    titre: "Mon enfance",
    texte: "Mon enfance, c'est les moments passés avec toi chez papi et mamie, tes délires à la con, tes bêtises, nos fous rires, ces trucs qui ne veulent rien dire et qui me faisaient hurler de rire. Tu m'as appris à ne jamais prendre la vie trop au sérieux, et je te dois certaines des PIRES photos de mon enfance…",
    photos: []
  },
  {
    emoji: "✨",
    date: "L'arrivée d'un inconnu",
    titre: "L'arrivée d'un inconnu",
    texte: "Puis un jour, un inconnu s'est invité dans nos vies : Steven. Au début, on ne savait pas trop qui il était — un visage nouveau, une présence étrange autour de mon parrain. Ses débuts avec toi : cette période à tiroir, les premiers rendez-vous, les regards qui disent tout sans rien dire, et cette évidence grandissante qu'il était fait pour toi.",
    photos: []
  },
  {
    emoji: "💍",
    date: "26 août 2026 — Îles Canaries",
    titre: "Steven demande Dylan en mariage",
    texte: "Le 26 août 2026, aux Îles Canaries, c'est Steven qui t'a demandé en mariage. Un instant préparé pendant des semaines, le cœur battant, l'océan en toile de fond… et ton « oui » qui a tout changé. Ce jour-là restera gravé pour toujours : le plus beau chapitre de votre histoire s'écrivait enfin.",
    photos: []
  },
  {
    emoji: "👑",
    date: "19 août 2028",
    titre: "Ton mariage",
    texte: "Le 19 août 2028, Steven & toi écrivez ensemble la page la plus importante : les vœux, les larmes de joie, la fête jusqu'au bout de la nuit, entourés de tous ceux que vous aimez. Et moi, ton filleul, j'aurai le privilège d'être là, en plus d'avoir le privilège d'être ton témoin — le meilleur cadeau que tu pouvais me faire. Après ? Une vie entière de chapitres à écrire à deux.",
    photos: []
  }
];
