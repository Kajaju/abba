/* ============================================================
   TOUT LE CONTENU DU SITE SE MODIFIE ICI.
   1. Copie ton fichier dans le dossier images, videos, audios ou notes.
   2. Ajoute une ligne ci-dessous avec le nom du fichier.
   Garde bien les guillemets et la virgule à la fin des lignes.
   ============================================================ */
window.ABBA = {
  // Photos du carrousel (accueil et page Photos)
  photos: [
    { image: "images/source-1.jpg", titre: "Avant l’aube" },
    { image: "images/source-2.jpg", titre: "Les premières lueurs" },
    { image: "images/source-3.jpg", titre: "Le sommet s’éclaire" },
    { image: "images/source-5.jpg", titre: "La brume se lève" },
    { image: "images/source-7.jpg", titre: "Le plein jour" },
  ],

  // Vidéos de l'accueil : 1 à 2 minutes maximum.
  // Ajoute une ligne par vidéo : elle prend la place d'une case « Bientôt ».
  videos: [
    { fichier: "videos/sinai.mp4", image: "images/sinai.jpg", titre: "Sinai" },
  ],

  // Audios de la page Sinai
  sinai: [
    { fichier: "audios/sinai-extrait.mp3", titre: "Extrait de la vidéo Sinai", info: "Audio d’essai" },
  ],

  // Les sept sources. Dans chacune, on peut ajouter :
  //   photos: [{ image: "images/nom.jpg", titre: "Légende" }],
  //   videos: [{ fichier: "videos/nom.mp4", image: "images/nom.jpg", titre: "Titre" }],
  //   notes:  [{ fichier: "notes/nom.pdf", titre: "Titre de la note" }],
  sources: [
    { id: "knowledge", nom: "My knowledge source", theme: "La connaissance", image: "images/source-1.jpg",
      texte: "Apprendre, comprendre et grandir dans la connaissance.", photos: [], videos: [], notes: [] },
    { id: "health", nom: "My health source", theme: "La santé", image: "images/source-2.jpg",
      texte: "Prendre soin de son corps, jour après jour.", photos: [], videos: [], notes: [] },
    { id: "joy", nom: "My joy source", theme: "La joie", image: "images/source-3.jpg",
      texte: "Retrouver la joie et la partager autour de soi.", photos: [], videos: [], notes: [] },
    { id: "job", nom: "My job source", theme: "Le travail", image: "images/source-4.jpg",
      texte: "Avancer dans son travail et ses projets.", photos: [], videos: [], notes: [] },
    { id: "development", nom: "My development source", theme: "Le développement", image: "images/source-5.jpg",
      texte: "Développer ses capacités et aller plus loin.", photos: [], videos: [], notes: [] },
    { id: "abundant-life", nom: "My abundant life source", theme: "La vie abondante", image: "images/source-6.jpg",
      texte: "Vivre pleinement, dans l’abondance.", photos: [], videos: [], notes: [] },
    { id: "emotional-health", nom: "My emotional health source", theme: "La santé émotionnelle", image: "images/source-7.jpg",
      texte: "Prendre soin de ses émotions et trouver la paix.", photos: [], videos: [], notes: [] },
  ],

  // Page À propos : une partie pour la plateforme, une partie pour le fondateur.
  // Chaque ligne de "texte" est un paragraphe.
  // liens: [{ nom: "Facebook", adresse: "https://facebook.com/..." }],
  aPropos: {
    plateforme: {
      nom: "ABBA",
      sousTitre: "My Abundant Source",
      texte: [
        "ABBA désigne un mot hébreu qui signifie, au sens brut, « père ». Mais dans son entièreté, le mot parle d’une source, d’où l’on tire notre existence, ou d’un ressourcement quelconque.",
        "Ici, ABBA est l’appli qui englobe plusieurs aspects de la vie dans lesquels nous aimerions apporter notre main. Chez nous, nous tendons d’abord le cœur, et la main suit.",
        "Nous venons avec le cœur de « Abba », lui qui est notre source à tous. Et nous aimerions qu’à travers nous, le monde puisse le voir, voir son cœur de Père, de ABBA, lui qui s’occupe de tous les aspects de nos vies.",
      ],
      liens: [],
    },
    fondateur: {
      nom: "Charel Londessoko",
      sousTitre: "Fondateur",
      photo: "",   // ex. "images/charel.jpg"
      texte: ["Congolais et étudiant, Charel est basé en Russie, précisément à Moscou."],
      liens: [],
    },
  },

  // Laisse "" tant que tu n'as pas l'information : la ligne reste cachée.
  contact: {
    whatsapp: "79251445681",   // numéro international sans + ni espaces, ex. "33600000000"
    email: "charellondessoko@gmail.com",
    facebook: "",   // adresse complète, ex. "https://facebook.com/..."
    youtube: "",
    instagram: "",
  },
};
