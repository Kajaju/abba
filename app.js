(() => {
  const C = window.ABBA, $ = s => document.querySelector(s);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const ico = n => `<svg class="ico" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const page = $("#page"), menu = $("#menu"), vis = $("#visionneuse"), audio = $("#audio");
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ONGLETS = [["", "accueil", "Accueil"], ["photos", "photos", "Photos"], ["sinai", "sinai", "Sinai"], ["notes", "notes", "Notes"], ["a-propos", "apropos", "À propos"]];

  let favoris = [];
  try { favoris = JSON.parse(localStorage.getItem("abba-favoris")) || []; } catch {}

  // Titres personnalisés : gardés sur l'appareil de la personne, clé -> titre
  let titres = {};
  try { titres = JSON.parse(localStorage.getItem("abba-titres")) || {}; } catch {}
  const titre = (cle, origine) => titres[cle] || origine;
  const crayon = (cle, origine) => `<button class="rond crayon" data-cle="${esc(cle)}" data-origine="${esc(origine)}" aria-label="Modifier le titre : ${esc(titre(cle, origine))}">${ico("crayon")}</button>`;

  /* ---------- Morceaux de page ---------- */
  const carrousel = l => l.length ? `<div class="carrousel" role="group" aria-label="Photos à faire défiler">${l.map(p =>
    `<button class="diapo" data-photo="${esc(p.image)}" data-titre="${esc(p.titre)}"><img src="${esc(p.image)}" alt=""><span>${esc(p.titre)}</span></button>`).join("")}</div>` : "";
  const grille = l => `<div class="grille">${l.map(p =>
    `<button data-photo="${esc(p.image)}" data-titre="${esc(p.titre)}"><img src="${esc(p.image)}" alt="${esc(p.titre)}" loading="lazy"></button>`).join("")}</div>`;
  // vides : nombre de cases « Bientôt » qui gardent la place des prochaines vidéos
  const videos = (l, vides = 0) => `<div class="carrousel" data-debut="0" role="group" aria-label="Vidéos à faire défiler">${l.map(v =>
    `<div class="diapo video"><video src="${esc(v.fichier)}" poster="${esc(v.image)}" playsinline preload="none" aria-label="${esc(v.titre)}"></video><button data-video aria-label="Lire la vidéo : ${esc(v.titre)}"><i>${ico("lecture")}</i><span>${esc(v.titre)}</span></button></div>`).join("")
    + `<div class="diapo vide">${ico("lecture")}<p>Prochaine vidéo<small>Bientôt</small></p></div>`.repeat(vides)}</div>`;
  const listeSources = () => `<ul class="sources">${C.sources.map(s =>
    `<li><a href="#source-${s.id}"><img src="${esc(s.image)}" alt=""><span class="nom">${esc(s.nom)}<small>${esc(s.theme)}</small></span>${ico("chevron")}</a></li>`).join("")}</ul>`;
  const notes = l => `<ul class="fichiers">${l.map(n =>
    `<li><a href="${esc(n.fichier)}" target="_blank" rel="noopener">${ico("notes")}<span>${esc(titre("note:" + n.fichier, n.titre))}</span></a>${crayon("note:" + n.fichier, n.titre)}</li>`).join("")}</ul>`;

  const profil = (p, rond) => `<article class="profil"><div class="portrait">${p.photo ? `<img src="${esc(p.photo)}" alt="Photo de ${esc(p.nom)}">` : rond}</div>
    <h2>${esc(p.nom)}</h2>${p.sousTitre ? `<small>${esc(p.sousTitre)}</small>` : ""}${p.texte.map(t => `<p>${esc(t)}</p>`).join("")}
    ${listeLiens(p.liens.filter(l => /^https:\/\//.test(l.adresse)).map(l => [l.nom, l.adresse]))}</article>`;
  const listeLiens = l => l.length ? `<ul class="liens">${l.map(([n, u, detail]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener"><span>${esc(n)}${detail ? `<small>${esc(detail)}</small>` : ""}</span>${ico("chevron")}</a></li>`).join("")}</ul>` : "";

  function contact() {
    const c = C.contact, liens = [];
    if (c.whatsapp) liens.push(["WhatsApp", "https://wa.me/" + c.whatsapp.replace(/\D/g, ""), "+" + c.whatsapp.replace(/\D/g, "")]);
    if (c.email) liens.push(["E-mail", "mailto:" + c.email, c.email]);
    for (const [k, n] of [["facebook", "Facebook"], ["youtube", "YouTube"], ["instagram", "Instagram"]]) if (/^https:\/\//.test(c[k])) liens.push([n, c[k]]);
    return `<section class="bloc contact"><h2>Nous contacter</h2>${listeLiens(liens) || `<p>Nos coordonnées seront bientôt affichées ici.</p>`}</section>`;
  }

  /* ---------- Pages ---------- */
  const PAGES = {
    "": () => ["", `
      <section class="hero"><video src="videos/accueil.mp4" poster="images/accueil.jpg" muted loop playsinline ${calme ? "" : "autoplay"} aria-hidden="true" tabindex="-1"></video>
        <h1><svg aria-hidden="true"><use href="#logo"/></svg><span>Abba My Abundant Source</span></h1>
        <div class="touches"><a class="touche pleine" href="#sinai">${ico("lecture")}Écouter Sinai</a><a class="touche" href="#sources">${ico("sources")}Les sources</a><a class="touche" href="#contact">${ico("message")}Contact</a></div></section>
      <section class="bloc large"><h2>Photos</h2>${carrousel(C.photos)}</section>
      <section class="bloc large"><h2>Vidéos</h2>${videos(C.videos, Math.max(1, 4 - C.videos.length))}</section>
      <section class="bloc"><h2>Les sept sources</h2>${listeSources()}</section>${contact()}`],
    photos: () => ["Photos", `<div class="tete"><h1>Photos</h1></div><section class="bloc large">${carrousel(C.photos)}</section>
      <section class="bloc"><h2>Toutes les photos</h2>${grille(C.photos)}</section>`],
    sinai: () => ["Sinai", `<div class="affiche"><img src="images/source-7.jpg" alt=""><h1 class="sinai">Sinai</h1></div>
      <section class="bloc">${C.sinai.length ? `<button class="bouton" data-piste="0">${ico("lecture")}Tout écouter</button><ul class="pistes">${C.sinai.map((a, i) =>
        `<li><button class="piste" data-piste="${i}"><span class="carre">${ico("lecture")}</span><span><strong>${esc(a.titre)}</strong><small>${esc(a.info)}</small></span></button>
         <button class="rond coeur" data-favori="${esc(a.fichier)}" aria-pressed="${favoris.includes(a.fichier)}" aria-label="Favori : ${esc(a.titre)}">${ico("coeur")}</button></li>`).join("")}</ul>`
        : `<p>Les premiers audios arrivent bientôt.</p>`}</section>`],
    notes: () => ["Notes", `<div class="tete"><h1>Notes</h1><p>Les notes PDF de chaque source, à lire ou à garder. Touche le crayon pour changer un titre.</p></div>
      <section class="bloc notes">${C.sources.map(s => `<div class="note"><details data-note="${s.id}"><summary><img src="${esc(s.image)}" alt=""><span class="nom">${esc(titre("source:" + s.id, s.nom))}<small>${s.notes.length ? `${s.notes.length} note${s.notes.length > 1 ? "s" : ""} PDF` : "Bientôt"}</small></span>${ico("chevron")}</summary>
        ${s.notes.length ? notes(s.notes) : `<p>Les notes de cette source arrivent bientôt.</p>`}</details>${crayon("source:" + s.id, s.nom)}</div>`).join("")}</section>`],
    "a-propos": () => ["À propos", `<div class="tete"><h1>À propos</h1></div><section class="bloc profils">
      ${profil(C.aPropos.plateforme, `<svg aria-hidden="true"><use href="#logo"/></svg>`)}
      ${profil(C.aPropos.fondateur, esc(C.aPropos.fondateur.nom[0]))}</section>${contact()}`],
    sources: () => ["Les sept sources", `<div class="tete"><h1>Les sept sources</h1></div><section class="bloc">${listeSources()}</section>`],
    contact: () => ["Nous contacter", `<div class="espace"></div>${contact()}`],
  };
  function pageSource(id) {
    const i = C.sources.findIndex(s => s.id === id), s = C.sources[i];
    if (!s) return null;
    const suite = C.sources[(i + 1) % C.sources.length], vide = !s.photos.length && !s.videos.length && !s.notes.length;
    return [s.nom, `<div class="affiche"><img src="${esc(s.image)}" alt=""><a class="retour" href="#accueil">${ico("retour")}Accueil</a><h1>${esc(s.nom)}</h1></div>
      <section class="bloc"><p class="intro">${esc(s.texte)}</p>${vide ? `<p>Les photos, les vidéos et les informations de cette source arrivent bientôt.</p>` : ""}</section>
      ${s.photos.length ? `<section class="bloc"><h2>Photos</h2>${grille(s.photos)}</section>` : ""}
      ${s.videos.length ? `<section class="bloc large"><h2>Vidéos</h2>${videos(s.videos)}</section>` : ""}
      ${s.notes.length ? `<section class="bloc"><h2>Notes</h2>${notes(s.notes)}</section>` : ""}
      <section class="bloc"><a class="suite" href="#source-${suite.id}"><img src="${esc(suite.image)}" alt=""><span class="nom"><small>Source suivante</small>${esc(suite.nom)}</span>${ico("chevron")}</a></section>`];
  }

  let premier = true;
  function afficher() {
    const h = location.hash.slice(1);
    if (h === "page") return; // lien « Aller au contenu »
    const route = h === "accueil" ? "" : h;
    const r = (route.startsWith("source-") ? pageSource(route.slice(7)) : PAGES[route]?.()) || PAGES[""]();
    document.title = r[0] ? `${r[0]} | ABBA` : "ABBA";
    page.innerHTML = r[1];
    document.body.classList.toggle("est-accueil", !r[0]);
    $("#onglets").innerHTML = ONGLETS.map(([u, i, n]) => `<a href="#${u || "accueil"}" class="o-${i}" ${u === (route || "") ? 'aria-current="page"' : ""}>${ico(i)}<span>${n}</span></a>`).join("");
    if (menu.open) menu.close();
    if (vis.open) vis.close();
    if (boite.open) boite.close();
    scrollTo(0, 0);
    if (!premier) page.focus({ preventScroll: true });
    premier = false;
    page.querySelectorAll(".carrousel").forEach(animerCarrousel);
    const v = $(".hero video"); if (v) { v.muted = true; if (!calme) v.play().catch(() => {}); }
    majLecteur();
  }

  function animerCarrousel(el) {
    const d = [...el.children];
    const maj = () => {
      const m = el.scrollLeft + el.clientWidth / 2;
      d.forEach(x => {
        const e = Math.max(-1, Math.min(1, (x.offsetLeft + x.offsetWidth / 2 - m) / x.offsetWidth));
        x.style.setProperty("--e", e.toFixed(3)); x.style.setProperty("--a", Math.abs(e).toFixed(3));
        if (Math.abs(e) > .6) x.querySelector("video")?.pause(); // vidéo sortie du centre
      });
    };
    el.addEventListener("scroll", () => requestAnimationFrame(maj), { passive: true });
    const c = d[Math.min(+(el.dataset.debut ?? 1), d.length - 1)];
    el.scrollLeft = c.offsetLeft + c.offsetWidth / 2 - el.clientWidth / 2;
    maj();
  }

  /* ---------- Lecteur Sinai (continue d'une page à l'autre) ---------- */
  let piste = -1, erreur = false;
  const mmss = t => isFinite(t) ? `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}` : "0:00";
  function jouer(i) {
    if (i === piste && !erreur) return audio.paused ? audio.play().catch(() => {}) : audio.pause();
    piste = i; erreur = false; audio.src = C.sinai[i].fichier; $("#lecteur").hidden = false;
    document.querySelectorAll("main video[controls]").forEach(v => v.pause());
    audio.play().catch(() => {}); majLecteur();
  }
  function majLecteur() {
    const joue = piste >= 0 && !audio.paused, b = $("#lecteur-bouton");
    document.body.classList.toggle("avec-lecteur", piste >= 0);
    b.innerHTML = ico(joue ? "pause" : "lecture"); b.setAttribute("aria-label", joue ? "Mettre en pause" : "Écouter");
    if (piste >= 0) $("#lecteur-titre").textContent = erreur ? "Audio introuvable. Vérifie le nom du fichier." : C.sinai[piste].titre;
    document.querySelectorAll(".piste").forEach(p => {
      const on = +p.dataset.piste === piste; p.classList.toggle("active", on);
      p.querySelector(".carre").innerHTML = ico(on && joue ? "pause" : "lecture");
    });
  }
  audio.addEventListener("play", majLecteur); audio.addEventListener("pause", majLecteur);
  audio.addEventListener("error", () => { if (piste >= 0) { erreur = true; majLecteur(); } });
  audio.addEventListener("ended", () => piste + 1 < C.sinai.length ? jouer(piste + 1) : majLecteur());
  audio.addEventListener("timeupdate", () => { $("#lecteur-barre").value = audio.duration ? audio.currentTime / audio.duration * 100 : 0; $("#lecteur-temps").textContent = mmss(audio.currentTime); });
  $("#lecteur-barre").addEventListener("input", e => { if (audio.duration) audio.currentTime = e.target.value / 100 * audio.duration; });
  $("#lecteur-bouton").onclick = () => jouer(piste);
  $("#lecteur-fermer").onclick = () => { piste = -1; audio.pause(); $("#lecteur").hidden = true; majLecteur(); };
  document.addEventListener("play", e => { if (e.target.matches?.("video[controls]")) { audio.pause(); document.querySelectorAll("video[controls]").forEach(v => v !== e.target && v.pause()); } }, true);

  /* ---------- Menu, photos, favoris ---------- */
  menu.innerHTML = `<div class="menu-haut"><svg aria-hidden="true"><use href="#logo"/></svg><button class="rond" aria-label="Fermer le menu">${ico("fermer")}</button></div>
    <h2>Les sept sources</h2>${listeSources()}<ul class="menu-liens">${ONGLETS.map(([u, , n]) => `<li><a href="#${u || "accueil"}">${n}</a></li>`).join("")}<li><a href="#contact">Nous contacter</a></li></ul>`;
  $("#ouvrir-menu").onclick = () => menu.showModal();
  menu.addEventListener("click", e => { if (e.target === menu || e.target.closest("button, a")) menu.close(); });
  vis.addEventListener("click", () => vis.close());
  page.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const c = b.closest(".carrousel");
    const x = b.closest(".diapo");
    if (c && +x.style.getPropertyValue("--a") > .5) c.scrollTo({ left: x.offsetLeft + x.offsetWidth / 2 - c.clientWidth / 2, behavior: calme ? "auto" : "smooth" });
    else if ("video" in b.dataset) { const v = x.querySelector("video"); v.controls = true; b.hidden = true; v.play().catch(() => {}); v.focus(); }
    else if (b.dataset.photo) { const i = vis.querySelector("img"); i.src = b.dataset.photo; i.alt = b.dataset.titre; vis.querySelector("p").textContent = b.dataset.titre; vis.showModal(); }
    else if (b.dataset.cle) ouvrirTitre(b);
    else if (b.dataset.piste) jouer(+b.dataset.piste);
    else if (b.dataset.favori) {
      const f = b.dataset.favori; favoris = favoris.includes(f) ? favoris.filter(x => x !== f) : [...favoris, f];
      b.setAttribute("aria-pressed", favoris.includes(f));
      try { localStorage.setItem("abba-favoris", JSON.stringify(favoris)); } catch {}
    }
  });
  /* ---------- Modifier un titre ---------- */
  const boite = $("#boite-titre"), champ = $("#champ-titre");
  let enCours = null;
  function ouvrirTitre(b) {
    enCours = { cle: b.dataset.cle, origine: b.dataset.origine };
    champ.value = titre(enCours.cle, enCours.origine);
    $("#titre-origine").hidden = !titres[enCours.cle];
    boite.showModal(); champ.select();
  }
  function garderTitre(texte) {
    const { cle, origine } = enCours, t = texte.trim();
    if (!t || t === origine) delete titres[cle]; else titres[cle] = t;
    let garde = true;
    try { localStorage.setItem("abba-titres", JSON.stringify(titres)); } catch { garde = false; }
    boite.close();
    const ouverts = [...page.querySelectorAll("details[open]")].map(d => d.dataset.note), y = scrollY;
    afficher();
    ouverts.forEach(id => { const d = page.querySelector(`details[data-note="${id}"]`); if (d) d.open = true; });
    scrollTo(0, y);
    page.querySelector(`[data-cle="${CSS.escape(cle)}"]`)?.focus({ preventScroll: true });
    dire(garde ? "Titre enregistré" : "Titre changé, mais ce navigateur ne peut pas le garder");
  }
  $("#form-titre").onsubmit = e => { e.preventDefault(); garderTitre(champ.value); };
  $("#titre-origine").onclick = () => garderTitre("");
  $("#titre-annuler").onclick = () => boite.close();

  let minuterie;
  const dire = t => { const m = $("#message"); m.textContent = t; m.hidden = false; clearTimeout(minuterie); minuterie = setTimeout(() => m.hidden = true, 2600); };
  $("#partager").onclick = async () => {
    const url = location.href.split("#")[0];
    try {
      if (navigator.share) await navigator.share({ title: "ABBA", url });
      else { await navigator.clipboard.writeText(url); dire("Lien copié"); }
    } catch (e) { if (e.name !== "AbortError") dire("Copie l’adresse en haut du navigateur"); }
  };
  addEventListener("hashchange", afficher);
  afficher();
})();
