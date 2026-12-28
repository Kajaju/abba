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

  // Page À propos : une partie pour la plateforme, une partie pour Pierre.
  // liens: [{ nom: "Facebook", adresse: "https://facebook.com/..." }],
  aPropos: {
    plateforme: {
      nom: "ABBA",
      sousTitre: "My Abundant Source",
      texte: "ABBA, My Abundant Source, réunit sept sources pour accompagner chaque domaine de la vie, avec des photos, des vidéos, des notes et les audios de Sinai.",
      liens: [],
    },
    pierre: {
      nom: "Pierre",
      sousTitre: "",
      photo: "",   // ex. "images/pierre.jpg"
      texte: "La présentation de Pierre arrive bientôt.",
      liens: [],
    },
  },

  // Laisse "" tant que tu n'as pas l'information : la ligne reste cachée.
  contact: {
    whatsapp: "",   // numéro international sans + ni espaces, ex. "33600000000"
    email: "",
    facebook: "",   // adresse complète, ex. "https://facebook.com/..."
    youtube: "",
    instagram: "",
  },
};
