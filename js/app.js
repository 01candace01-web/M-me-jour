/* ============================================================
   EBENEZER TRANS — Logique commune et initialisation des pages
   ============================================================ */

/* ---------- Liens Facebook / TikTok ----------
   Remplacez les liens ci-dessous par les vrais comptes :
   - Lien du compte Facebook du propriétaire (à envoyer)
   - Lien du compte TikTok
------------------------------------------------- */
const LIEN_FACEBOOK = "https://www.facebook.com/ebenezetrans"; // ← à remplacer par le lien du propriétaire
const LIEN_TIKTOK   = "https://www.tiktok.com/@ebenezetrans";  // ← à remplacer

/* ---------- Localisation de l'entreprise (Google Maps) ----------
   LIEN_MAPS : lien direct de l'établissement (bouton "Ouvrir dans Google Maps").
   CARTE_GOOGLE_MAPS : carte intégrée (iframe). Un lien maps.app.goo.gl ne peut
   pas s'afficher dans une iframe : ouvrez Google Maps → recherchez l'entreprise
   → "Partager" → "Intégrer une carte" → copiez l'adresse du src="" de l'iframe
   et collez-la ci-dessous.
------------------------------------------------------------------- */
const LIEN_MAPS = "https://maps.app.goo.gl/Skqvo8pKE1TRCcFp7";
const CARTE_GOOGLE_MAPS = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d26268.222708059162!2d2.2728889!3d6.3920981!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x103ca975bf321551%3A0x3547768dc342ef9b!2sEBENEZER%20TRANS!5e1!3m2!1sfr!2sbj!4v1796916168060!5m2!1sfr!2sbj";

const PAGES_MENU = [
  { fichier: "index.html",      libelle: "Accueil" },
  { fichier: "a-propos.html",   libelle: "À propos" },
  { fichier: "boutique.html",   libelle: "Boutique" },
  { fichier: "motos.html",      libelle: "Motos, Tri & GPS" },
  { fichier: "location.html",   libelle: "Location" },
  { fichier: "voitures.html",   libelle: "Achat voitures" },
  { fichier: "commande.html",   libelle: "Commander" },
  { fichier: "nouvelles.html",  libelle: "Nouvelles" },
  { fichier: "discussion.html", libelle: "Discussion" },
  { fichier: "contacts.html",   libelle: "Contacts" }
];

const HORAIRES = "Lundi - Samedi : 7h30 - 18h00";
const TELEPHONE = "+229 01 43 51 51 38";
const EMAIL_CONTACT = "biosinatico@mail.com";

function barreHautHTML() {
  return `<div class="barre-haut"><div class="contenu">
    <span class="info">🕘 ${HORAIRES}</span>
    <span class="info telephone-sup">📞 <b>${TELEPHONE}</b></span>
    <span class="info telephone-sup">✉️ ${EMAIL_CONTACT}</span>
    <span class="reseaux-mini">
      <a href="${LIEN_FACEBOOK}" target="_blank" rel="noopener" title="Facebook"><img src="images/facebook.svg" alt="Facebook"></a>
      <a href="${LIEN_TIKTOK}" target="_blank" rel="noopener" title="TikTok"><img src="images/tiktok.svg" alt="TikTok"></a>
    </span>
  </div></div>`;
}

function enteteHTML(pageActive) {
  const u = utilisateurCourant();
  let zoneCompte;
  if (u) {
    const cible = u.role === "admin" ? "dashboard.html" : u.role === "livreur" ? "dashboard.html#livreur" : "dashboard.html#compte";
    zoneCompte = `<a href="${cible}">👤 ${u.nom.split(" ")[0]}</a>
                  <a href="#" onclick="deconnecter();return false;" style="color:#fca5a5;">Déconnexion</a>`;
  } else {
    zoneCompte = `<a href="connexion.html">Connexion</a>
                  <a href="connexion.html#inscription" class="actif">S'inscrire</a>`;
  }
  const liens = PAGES_MENU.map(p =>
    `<a href="${p.fichier}" class="${p.fichier === pageActive ? "actif" : ""}">${p.libelle}</a>`
  ).join("");
  return barreHautHTML() + `<div class="nav">
    <a class="logo" href="index.html">
      <img src="logo.jpg" alt="Logo ETS EBENEZER TRANS J.C" style="width:46px;height:46px;object-fit:cover;border-radius:12px;">
      <span>EBENEZER <b>TRANS</b></span>
    </a>
    <nav class="liens">${liens}${zoneCompte}</nav>
  </div>`;
}

function piedHTML() {
  return `<div class="footer-grille">
    <div>
      <div class="logo" style="color:#fff;margin-bottom:.6rem;">
        <img src="logo.jpg" alt="Logo ETS EBENEZER TRANS J.C" style="width:46px;height:46px;object-fit:cover;border-radius:12px;"><span>EBENEZER <b style="color:var(--jaune);">TRANS</b></span>
      </div>
      <p style="font-size:.9rem;">Votre partenaire de confiance pour la livraison, la boutique en ligne, la vente de motos, tricycles & GPS et la location de voitures.</p>
      <div class="reseaux">
        <a href="${LIEN_FACEBOOK}" target="_blank" rel="noopener" title="Facebook"><img src="images/facebook.svg" alt="Facebook"></a>
        <a href="${LIEN_TIKTOK}" target="_blank" rel="noopener" title="TikTok"><img src="images/tiktok.svg" alt="TikTok"></a>
      </div>
    </div>
    <div>
      <h4>Navigation</h4>
      <a href="index.html">Accueil</a>
      <a href="a-propos.html">À propos</a>
      <a href="boutique.html">Boutique en ligne</a>
      <a href="motos.html">Motos & GPS</a>
      <a href="location.html">Location de voitures</a>
      <a href="voitures.html">Achat de voitures sur les parcs</a>
    </div>
    <div>
      <h4>Services</h4>
      <a href="commande.html">Passer une commande</a>
      <a href="boutique.html#abonnements">Devenir vendeur</a>
      <a href="connexion.html">Connexion</a>
      <a href="dashboard.html">Tableau de bord</a>
      <a href="discussion.html">Discussion</a>
    </div>
    <div>
      <h4>Contact</h4>
      <p style="font-size:.9rem;">📞 ${TELEPHONE}<br>✉️ ${EMAIL_CONTACT}<br>🕘 ${HORAIRES}</p>
      <a href="contacts.html#carte" style="color:var(--jaune);font-weight:700;margin-top:.5rem;">📍 Nous situer sur Google Maps →</a>
    </div>
  </div>
  <div class="copyright">© ${new Date().getFullYear()} ETS EBENEZER TRANS J.C — Tous droits réservés.</div>`;
}

function initialiserPage(pageActive) {
  const h = document.getElementById("entete");
  const f = document.getElementById("pied");
  if (h) h.innerHTML = enteteHTML(pageActive);
  if (f) f.innerHTML = piedHTML();
  const init = window["init_" + pageActive.replace(".html", "").replace(/-/g, "_")];
  if (typeof init === "function") init();
}

function protegerPage(rolesAutorises) {
  const u = utilisateurCourant();
  if (!u || !rolesAutorises.includes(u.role)) {
    window.location.href = "connexion.html?redirige=1";
    return null;
  }
  return u;
}

function echapper(txt) {
  const d = document.createElement("div");
  d.textContent = txt == null ? "" : String(txt);
  return d.innerHTML;
}

function libelleStatut(s) {
  return { nouveau: "Nouvelle", en_cours: "En cours", livree: "Livrée",
           attente: "En attente", valide: "Validée", refuse: "Refusée",
           actif: "Actif", expire: "Expiré" }[s] || s;
}
function classeStatut(s) {
  return { nouveau: "nouveau", en_cours: "encours", livree: "livree", attente: "attente",
           valide: "valide", refuse: "refuse", actif: "actif", expire: "expire" }[s] || "nouveau";
}

/* ---------- Compteurs animés (chiffres clés) ----------
   Affiche les nombres en partant de 0 et en comptant jusqu'à la valeur
   exacte dès que la section devient visible à l'écran.
   Gère les suffixes : "500+" → 0+…500+, "2h" → 0h…2h.
------------------------------------------------------- */
function afficherChiffresAnimes(idConteneur, chiffres) {
  const conteneur = document.getElementById(idConteneur);
  if (!conteneur) return;
  conteneur.innerHTML = chiffres.map(c => `
    <div class="chiffre">
      <div class="nombre" data-cible="${c.nombre}">${c.nombre}</div>
      <div class="legende">${c.legende}</div>
    </div>`).join("");
  const nombres = conteneur.querySelectorAll(".nombre");

  /* Lance le comptage de 0 jusqu'à la valeur exacte */
  function animer(el) {
    const correspondance = el.getAttribute("data-cible").match(/^(\d+)\s*(.*)$/);
    if (!correspondance) return; /* texte non numérique : laissé tel quel */
    const cible = parseInt(correspondance[1], 10);
    const suffixe = correspondance[2] || "";
    const duree = 1800;
    const debut = performance.now();
    el.textContent = "0" + suffixe;
    function tic(temps) {
      const progression = Math.min(1, (temps - debut) / duree);
      const eased = 1 - Math.pow(1 - progression, 3); /* démarrage doux, fin douce */
      el.textContent = Math.round(cible * eased) + suffixe;
      if (progression < 1) requestAnimationFrame(tic);
    }
    requestAnimationFrame(tic);
  }

  if (typeof IntersectionObserver === "undefined") {
    /* Très vieux navigateur : animation au chargement de la page */
    nombres.forEach(animer);
    return;
  }

  /* Déclenchement dès que les chiffres entrent dans l'écran */
  const observateur = new IntersectionObserver(entrees => {
    entrees.forEach(entree => {
      if (!entree.isIntersecting) return;
      observateur.unobserve(entree.target);
      animer(entree.target);
    });
  }, { threshold: 0.3, rootMargin: "0px 0px -30px 0px" });
  nombres.forEach(n => observateur.observe(n));
}
