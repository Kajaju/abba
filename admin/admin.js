(() => {
  const $ = s => document.querySelector(s), CLE = "abba-admin-cle";
  const edition = $("#edition"), etat = $("#etat"), publier = $("#publier");
  const MO = 1048576, MAX = 25; // taille maximale d'un fichier, en Mo
  let depot, C, ajouts = new Map(), change = false, occupe = 0;

  /* ---------- Petits outils ---------- */
  function el(nom, props = {}, ...enfants) { const e = Object.assign(document.createElement(nom), props); e.append(...enfants.filter(Boolean)); return e; }
  const dire = t => { etat.textContent = t; };
  function modifie() { change = true; if (!occupe) { publier.disabled = false; dire("Changements pas encore publiés"); } }
  const voir = chemin => ajouts.get(chemin)?.url || (chemin ? "../" + chemin : "");
  function champ(nom, obj, cle, { long, type = "text", net = v => v } = {}) {
    const i = el(long ? "textarea" : "input", { value: Array.isArray(obj[cle]) ? obj[cle].join("\n\n") : obj[cle] || "" });
    if (!long) i.type = type;
    const liste = Array.isArray(obj[cle]);
    i.oninput = () => { obj[cle] = liste ? i.value.split(/\n\s*\n/).map(t => t.trim()).filter(Boolean) : net(i.value.trim()); modifie(); };
    return el("label", {}, nom, i);
  }
  const lien = v => v && !/^https?:\/\//i.test(v) ? "https://" + v : v.replace(/^http:/i, "https:");
  const bouton = (t, onclick) => el("button", { type: "button", textContent: t, onclick });
  function choisir(nom, accept, multiple, suite) {
    const i = el("input", { type: "file", accept, multiple });
    i.onchange = async () => {
      const l = [...i.files]; i.value = "";
      occupe++; publier.disabled = true; dire("Préparation du fichier");
      let erreur = "", ok = 0;
      for (const f of l) try { await suite(f); ok++; } catch (e) { erreur = e.message; }
      occupe--; publier.disabled = !change;
      if (ok) modifie();
      if (erreur) dire(erreur); else if (!ok) dire("");
    };
    return el("label", { className: "ajout" }, nom, i);
  }

  /* ---------- Fichiers ---------- */
  function garder(dossier, blob, ext) {
    const alea = [...crypto.getRandomValues(new Uint8Array(3))].map(x => x.toString(16).padStart(2, "0")).join("");
    const chemin = `${dossier}/ajout-${Date.now().toString(36)}-${alea}.${ext}`;
    ajouts.set(chemin, { blob, url: URL.createObjectURL(blob) });
    return chemin;
  }
  const taille = f => { if (f.size > MAX * MO) throw new Error(`« ${f.name} » est trop lourd : ${MAX} Mo maximum. Une vidéo enregistrée depuis WhatsApp est plus légère.`); };
  const nomSimple = f => f.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
  function dessiner(source, l, h) {
    const r = Math.min(1, 1600 / Math.max(l, h)), c = el("canvas", { width: Math.round(l * r), height: Math.round(h * r) });
    c.getContext("2d").drawImage(source, 0, 0, c.width, c.height);
    return new Promise((ok, non) => c.toBlob(b => b ? ok(b) : non(new Error("Image illisible.")), "image/jpeg", .85));
  }
  // La photo est réduite et ses informations cachées (lieu, appareil) disparaissent
  async function photo(f) {
    const url = URL.createObjectURL(f), i = new Image();
    try { i.src = url; await i.decode(); return garder("images", await dessiner(i, i.naturalWidth, i.naturalHeight), "jpg"); }
    catch { throw new Error(`« ${f.name} » n’est pas une photo lisible.`); }
    finally { URL.revokeObjectURL(url); }
  }
  async function video(f, maxSecondes) {
    taille(f);
    const ext = (f.name.match(/\.(mp4|mov|m4v|webm)$/i) || [])[1]?.toLowerCase();
    if (!ext) throw new Error(`« ${f.name} » : choisis une vidéo MP4 ou MOV.`);
    const url = URL.createObjectURL(f), v = el("video", { muted: true, playsInline: true, preload: "auto", src: url });
    const attendre = n => new Promise((ok, non) => { v.addEventListener(n, ok, { once: true }); v.addEventListener("error", non, { once: true }); setTimeout(non, 8000); });
    let image = "images/accueil.jpg", duree = 0;
    try {
      const pret = attendre("loadeddata"); v.play().catch(() => {}); await pret; v.pause(); duree = v.duration;
      const place = attendre("seeked"); v.currentTime = Math.min(1, duree / 2); await place;
      if (!(duree > maxSecondes)) image = garder("images", await dessiner(v, v.videoWidth, v.videoHeight), "jpg");
    } catch {} // pas d'aperçu possible : image par défaut
    finally { v.removeAttribute("src"); v.load(); URL.revokeObjectURL(url); }
    if (duree > maxSecondes) throw new Error(`« ${f.name} » dure trop longtemps : 2 minutes maximum.`);
    return { fichier: garder("videos", f, ext === "webm" ? "webm" : "mp4"), image, titre: nomSimple(f) };
  }
  function simple(f, dossier, ext) {
    taille(f);
    const e = (f.name.match(/\.(\w+)$/) || [])[1]?.toLowerCase();
    if (!ext.includes(e)) throw new Error(`« ${f.name} » : formats acceptés ${ext.join(", ").toUpperCase()}.`);
    return garder(dossier, f, e);
  }

  /* ---------- Morceaux de formulaire ---------- */
  function image(nom, obj, cle) {
    const boite = el("div", { className: "image" });
    const maj = () => boite.replaceChildren(...[obj[cle] && el("img", { src: voir(obj[cle]), alt: "" }),
      choisir(obj[cle] ? "Changer la photo" : "Choisir une photo", "image/*", false, async f => { obj[cle] = await photo(f); maj(); }),
      cle === "photo" && obj[cle] && bouton("Retirer", () => { obj[cle] = ""; modifie(); maj(); })].filter(Boolean));
    maj();
    return el("div", {}, nom && el("h3", { textContent: nom }), boite);
  }
  function liste(l, dessin, ajout) {
    const boite = el("div");
    const maj = () => boite.replaceChildren(...l.map((x, i) => el("div", { className: "element" }, ...dessin(x), el("div", { className: "actions" },
      i > 0 && bouton("Monter", () => { [l[i - 1], l[i]] = [l[i], l[i - 1]]; modifie(); maj(); }),
      bouton("Retirer", () => { l.splice(i, 1); modifie(); maj(); })))), ajout(x => { l.push(x); maj(); }));
    maj();
    return boite;
  }
  const photos = l => liste(l, p => [el("img", { src: voir(p.image), alt: "" }), champ("Légende", p, "titre")],
    plus => choisir("Ajouter des photos", "image/*", true, async f => plus({ image: await photo(f), titre: "" })));
  const videos = (l, max = Infinity) => liste(l, v => [image("", v, "image"), champ("Titre", v, "titre")],
    plus => choisir("Ajouter une vidéo", "video/*", false, async f => plus(await video(f, max))));
  const notes = l => liste(l, n => [champ("Titre du livret", n, "titre")],
    plus => choisir("Ajouter un PDF", "application/pdf,.pdf", true, async f => plus({ fichier: simple(f, "notes", ["pdf"]), titre: nomSimple(f) })));
  const audios = l => liste(l, a => [image("", a, "image"), champ("Titre", a, "titre"), champ("Petit texte", a, "info")],
    plus => choisir("Ajouter des audios", "audio/*,.mp3,.m4a", true, async f => plus({ fichier: simple(f, "audios", ["mp3", "m4a", "aac", "wav"]), image: "", titre: nomSimple(f), info: "" })));
  const liens = l => liste(l, x => [champ("Nom du lien", x, "nom"), champ("Adresse", x, "adresse", { type: "url", net: lien })],
    plus => bouton("Ajouter un lien", () => { plus({ nom: "", adresse: "" }); modifie(); }));
  const titre = t => el("h3", { textContent: t });
  const partie = (nom, ...dedans) => el("details", {}, el("summary", { textContent: nom }), el("div", { className: "dedans" }, ...dedans));
  const champs = (...c) => el("div", { className: "champs" }, ...c);
  const fiche = (p, avecPhoto) => [champs(champ("Nom", p, "nom"), champ("Sous-titre", p, "sousTitre"), champ("Texte (une ligne vide sépare les paragraphes)", p, "texte", { long: true })),
    avecPhoto && image("Photo", p, "photo"), titre("Liens"), liens(p.liens)];

  function afficher() {
    const c = C.contact;
    C.livrets ||= [];
    edition.replaceChildren(
      partie("Photos", photos(C.photos)),
      partie("Vidéos de l’accueil", el("p", { textContent: `2 minutes et ${MAX} Mo maximum par vidéo.` }), videos(C.videos, 125)),
      partie("Audios Sinai", audios(C.sinai)),
      partie("Nos livrets (PDF)", notes(C.livrets)),
      partie("Nos organisations", ...C.sources.map(s => partie(s.nom,
        champs(champ("Nom", s, "nom"), champ("Sous-titre", s, "theme"), champ("Texte", s, "texte", { long: true })), image("Image principale", s, "image"),
        titre("Photos"), photos(s.photos), titre("Vidéos"), videos(s.videos)))),
      partie("À propos", partie("La plateforme", ...fiche(C.aPropos.plateforme)), partie("Le fondateur", ...fiche(C.aPropos.fondateur, true))),
      partie("Contact", champs(champ("WhatsApp, avec l’indicatif du pays", c, "whatsapp", { type: "tel", net: v => v.replace(/\D/g, "").replace(/^00/, "") }), champ("E-mail", c, "email", { type: "email" }),
        ...[["facebook", "Facebook"], ["youtube", "YouTube"], ["instagram", "Instagram"]].map(([k, n]) => champ(`Adresse ${n}`, c, k, { type: "url", net: lien })))),
      el("div", { className: "fin" }, bouton("Annuler mes changements", () => { if (!change || confirm("Effacer tous les changements non publiés ?")) recharger(); }), bouton("Se déconnecter", quitter)));
  }

  /* ---------- Connexion et publication ---------- */
  const message = e => ({ 401: "Clé d’accès incorrecte ou expirée.", 403: "Cette clé n’a pas le droit de modifier le site.", 404: "Cette clé n’a pas le droit de modifier le site.",
    lourd: "Un fichier n’est pas passé : trop lourd pour ta connexion. Essaie en Wi-Fi, ou avec la vidéo enregistrée depuis WhatsApp, plus légère.",
    reseau: "Pas de connexion internet. Réessaie.", conflit: "Le site a été modifié ailleurs. Touche « Annuler mes changements » pour charger la nouvelle version, puis recommence." })[e.code] || "Un problème est survenu. Réessaie dans un instant.";
  function vider() { ajouts.forEach(a => URL.revokeObjectURL(a.url)); ajouts = new Map(); change = false; publier.disabled = true; }
  async function recharger() {
    if (occupe) return;
    try { C = await depot.charger(); vider(); afficher(); dire("Tout est à jour"); } catch (e) { dire(message(e)); }
  }
  async function entrer(cle) {
    depot = Depot(cle); await depot.verifier(); C = await depot.charger();
    vider(); afficher(); $("#connexion").hidden = true; edition.hidden = $("#barre").hidden = false; dire("Tout est à jour");
  }
  function quitter() {
    if (occupe || change && !confirm("Quitter sans publier tes changements ?")) return;
    change = false;
    try { localStorage.removeItem(CLE); } catch {}
    location.reload();
  }
  $("#connexion").onsubmit = async e => {
    e.preventDefault();
    const b = e.target.querySelector("button"), cle = $("#cle").value.trim();
    b.disabled = true; $("#erreur").textContent = "";
    try {
      await entrer(cle); $("#cle").value = "";
      if ($("#rester").checked) try { localStorage.setItem(CLE, cle); } catch {}
    } catch (x) { $("#erreur").textContent = message(x); }
    b.disabled = false;
  };
  publier.onclick = async () => {
    occupe++; publier.disabled = true; edition.inert = true;
    try {
      const version = await depot.publier(C, ajouts, dire);
      change = false; dire("Publié. Le site se met à jour, environ 1 minute.");
      suivre(version);
    } catch (e) { dire(message(e)); publier.disabled = false; }
    occupe--; edition.inert = false;
  };
  // Attend que la nouvelle version soit vraiment visible
  async function suivre(version) {
    for (let i = 0; i < 30; i++) {
      await new Promise(r => setTimeout(r, 8000));
      if (change || occupe) return;
      try { if ((await (await fetch(`../contenu.js?v=${version}-${i}`, { cache: "no-store" })).text()).includes(version)) return dire("C’est en ligne."); } catch {}
    }
    dire("Publié, mais la mise en ligne prend plus de temps que d’habitude.");
  }
  addEventListener("beforeunload", e => { if (change || occupe) e.preventDefault(); });

  let gardee; try { gardee = localStorage.getItem(CLE); } catch {}
  if (gardee) entrer(gardee).catch(e => { $("#erreur").textContent = message(e); if (e.code === 401) try { localStorage.removeItem(CLE); } catch {} });
})();
