/* ============================================================
   EBENEZER TRANS — Couche de données serveur (remplace store.js)
   Les mêmes fonctions existent, mais elles parlent au serveur
   PHP/MySQL (dossier php/) au lieu du localStorage.

   IMPORTANT : les fonctions sont maintenant ASYNCHRONES.
   Dans les pages, utilisez `await` :
     const u = await utilisateurCourant();
     await connecter(email, motDePasse);
     await ajouterProduit({...});

   Remplacez dans les pages :
     <script src="store.js"></script>  →  <script src="store-server.js"></script>
   ============================================================ */

const API = {
  auth:        "php/auth.php",
  produits:    "php/produits.php",
  commandes:   "php/commandes.php",
  messages:    "php/messages.php",
  abonnements: "php/abonnements.php",
};

/* ---------- Appel générique ---------- */
async function apiGet(fichier, params) {
  const url = fichier + (params ? "?" + new URLSearchParams(params) : "");
  const reponse = await fetch(url, { credentials: "same-origin" });
  return reponse.json();
}
async function apiPost(fichier, donnees) {
  const reponse = await fetch(fichier, {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(donnees || {})
  });
  return reponse.json();
}

/* ---------- Formatage ---------- */
function fmtPrix(n) {
  return Number(n).toLocaleString("fr-FR") + " FCFA";
}
function dateDuJour() {
  return new Date().toISOString().slice(0, 10);
}

/* ---------- Session ---------- */
async function utilisateurCourant() {
  const r = await apiGet(API.auth, { action: "moi" });
  return r.ok ? r.donnees.utilisateur : null;
}
async function connecter(email, motDePasse) {
  const r = await apiPost(API.auth, { action: "connexion", email, motDePasse });
  if (!r.ok) throw new Error(r.erreur);
  return r.donnees.utilisateur;
}
async function inscrire(donnees) {
  const r = await apiPost(API.auth, { action: "inscription", ...donnees });
  if (!r.ok) throw new Error(r.erreur);
  return r.donnees.utilisateur;
}
async function deconnecter() {
  await apiPost(API.auth, { action: "deconnexion" });
  window.location.href = "connexion.html";
}

/* ---------- Produits ---------- */
async function listerProduits() {
  const r = await apiGet(API.produits, { action: "lister" });
  return r.ok ? r.donnees.produits : [];
}
async function mesProduits() {
  const r = await apiGet(API.produits, { action: "mes_produits" });
  return r.ok ? r.donnees.produits : [];
}
async function tousProduits() {
  const r = await apiGet(API.produits, { action: "tous" });
  return r.ok ? r.donnees.produits : [];
}
async function ajouterProduit(p) {
  const r = await apiPost(API.produits, { action: "ajouter", ...p });
  if (!r.ok) throw new Error(r.erreur);
  return r.donnees.id;
}
async function changerStatutProduit(id, statut) {
  const r = await apiPost(API.produits, { action: "changer_statut", id, statut });
  if (!r.ok) throw new Error(r.erreur);
}
async function definirStock(id, stock) {
  const r = await apiPost(API.produits, { action: "definir_stock", id, stock });
  if (!r.ok) throw new Error(r.erreur);
}

/* Badge d'état du stock (identique à store.js) */
function etatStock(p) {
  const s = parseInt(p.stock, 10) || 0;
  if (s === 0) return { texte: "Rupture de stock", classe: "refuse" };
  if (s <= 5) return { texte: "Stock faible : " + s, classe: "attente" };
  return { texte: "En stock : " + s, classe: "valide" };
}

/* ---------- Commandes ---------- */
async function listerCommandes() {
  const r = await apiGet(API.commandes, { action: "lister" });
  return r.ok ? r.donnees.commandes : [];
}
async function creerCommande(c) {
  const r = await apiPost(API.commandes, { action: "creer", ...c });
  if (!r.ok) throw new Error(r.erreur);
  return r.donnees.id;
}
async function changerStatutCommande(id, statut) {
  const r = await apiPost(API.commandes, { action: "changer_statut", id, statut });
  if (!r.ok) throw new Error(r.erreur);
}
async function assignerLivreur(id, livreurId) {
  const r = await apiPost(API.commandes, { action: "assigner_livreur", id, livreurId });
  if (!r.ok) throw new Error(r.erreur);
}

/* ---------- Messages (page DISCUSSION) ---------- */
async function listerMessages(clientId) {
  const params = { action: "lister" };
  if (clientId) params.clientId = clientId;
  const r = await apiGet(API.messages, params);
  return r.ok ? r.donnees.messages : [];
}
async function envoyerMessage(clientId, de, texte) {
  const r = await apiPost(API.messages, { action: "envoyer", clientId, texte });
  if (!r.ok) throw new Error(r.erreur);
  return r.donnees.id;
}

/* ---------- Abonnements ---------- */
async function monAbonnement() {
  const r = await apiGet(API.abonnements, { action: "mon_abonnement" });
  return r.ok ? r.donnees.abonnement : null;
}
async function souscrireAbonnement(plan, fedaTxId) {
  const r = await apiPost(API.abonnements, { action: "souscrire", plan, fedaTxId });
  if (!r.ok) throw new Error(r.erreur);
  return r.donnees.abonnement;
}
