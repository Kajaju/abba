/* Lecture et publication du contenu dans le dépôt GitHub du site. */
(g => {
  const API = "https://api.github.com/repos/Kajaju/abba";
  const AUTEUR = { name: "Administration ABBA", email: "134560649+Kajaju@users.noreply.github.com" };
  const MEDIAS = /^(images|videos|audios|notes)\/ajout-[\w.-]+$/; // seuls les fichiers ajoutés ici peuvent être effacés

  const lire = js => JSON.parse(js.slice(js.indexOf("{"), js.lastIndexOf("}") + 1));
  const ecrire = (c, version) => `/* Contenu du site ABBA. Il se modifie depuis la page admin/.\n   Version : ${version} */\nwindow.ABBA = ${JSON.stringify(c, null, 2)};\n`;
  const fichiers = c => { const s = new Set(); JSON.stringify(c, (k, v) => { if (typeof v === "string" && MEDIAS.test(v)) s.add(v); return v; }); return s; };
  const b64 = async blob => { const o = new Uint8Array(await blob.arrayBuffer()); let s = ""; for (let i = 0; i < o.length; i += 32768) s += String.fromCharCode(...o.subarray(i, i + 32768)); return btoa(s); };
  const texte = b => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g, "")), c => c.charCodeAt(0)));

  function Depot(cle, branche = "main") {
    async function api(chemin, corps, methode) {
      let r;
      try {
        r = await fetch(API + chemin, { method: methode || (corps ? "POST" : "GET"), cache: "no-store", body: corps && JSON.stringify(corps),
          headers: { Authorization: "Bearer " + cle, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" } });
      } catch { throw Object.assign(new Error("reseau"), { code: "reseau" }); }
      if (!r.ok) throw Object.assign(new Error(`${r.status} ${chemin}`), { code: r.status });
      return r.json();
    }
    let base = null; // version chargée : { sha, contenu }
    return {
      // Vérifie aussi que la clé a le droit d'écrire
      verifier: () => api("/git/blobs", { content: "ok", encoding: "utf-8" }),
      async charger() {
        const f = await api(`/contents/contenu.js?ref=${branche}`);
        base = { sha: f.sha, contenu: lire(texte(f.content)) };
        return structuredClone(base.contenu);
      },
      // ajouts : Map chemin -> { blob, sha? }
      async publier(contenu, ajouts, dire = () => {}) {
        const tete = (await api(`/git/ref/heads/${branche}`)).object.sha;
        const actuel = await api(`/contents/contenu.js?ref=${tete}`);
        if (actuel.sha !== base.sha) throw Object.assign(new Error("conflit"), { code: "conflit" });
        const garde = fichiers(contenu), envoi = [...garde].filter(c => ajouts.has(c)), arbre = [];
        for (const [i, c] of envoi.entries()) {
          const a = ajouts.get(c);
          dire(`Envoi du fichier ${i + 1} sur ${envoi.length}`);
          // GitHub coupe un envoi de plus d'une minute environ, parfois avec une erreur 401 trompeuse
          try { a.sha ||= (await api("/git/blobs", { content: await b64(a.blob), encoding: "base64" })).sha; }
          catch (e) { throw a.blob.size > 2e6 ? Object.assign(e, { code: "lourd" }) : e; }
          arbre.push({ path: c, mode: "100644", type: "blob", sha: a.sha });
        }
        dire("Mise à jour du site");
        const version = Date.now().toString(36);
        const commit = await api(`/git/commits/${tete}`);
        const existe = new Set((await api(`/git/trees/${commit.tree.sha}?recursive=1`)).tree.map(t => t.path));
        for (const c of fichiers(base.contenu)) if (!garde.has(c) && existe.has(c)) arbre.push({ path: c, mode: "100644", type: "blob", sha: null });
        const index = texte((await api(`/contents/index.html?ref=${tete}`)).content).replace(/contenu\.js\?v=\w+/, "contenu.js?v=" + version);
        arbre.push({ path: "contenu.js", mode: "100644", type: "blob", content: ecrire(contenu, version) }, { path: "index.html", mode: "100644", type: "blob", content: index });
        const t = await api("/git/trees", { base_tree: commit.tree.sha, tree: arbre });
        const n = await api("/git/commits", { message: "Mise à jour depuis l’administration", tree: t.sha, parents: [tete], author: AUTEUR, committer: AUTEUR });
        try { await api(`/git/refs/heads/${branche}`, { sha: n.sha, force: false }, "PATCH"); }
        catch (e) { throw e.code === 422 ? Object.assign(e, { code: "conflit" }) : e; }
        base = { sha: t.tree.find(x => x.path === "contenu.js").sha, contenu: structuredClone(contenu) };
        return version;
      },
    };
  }
  g.Depot = Depot; g.ecrireContenu = ecrire;
})(globalThis);
