/* ============================================================
   EBENEZER TRANS — Couche de données serveur (remplace store.js)
   Les mêmes fonctions existent, mais elles parlent au serveur
   PHP/MySQL (dossier php/) au lieu du localStorage.

   IMPORTANT : les fonctions de données sont ASYNCHRONES.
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
  catalogue:   "php/catalogue.php",
  admin:       "php/admin.php",
};

/* ---------- Chiffres clés (statiques, affichés avec compteurs animés) ---------- */
const CHIFFRES_CLES = [
  { nombre: "1200+", legende: "Colis livrés chaque mois" },
  { nombre: "25+",   legende: "Vendeurs partenaires" },
  { nombre: "10+",   legende: "Livreurs identifiés" },
  { nombre: "2h",    legende: "Délai moyen de livraison" },
];

/* ---------- Plans d'abonnement (tarifs officiels, identiques au serveur) ---------- */
const PLANS_ABONNEMENT = [
  { nom: "Gratuit 30 jours", prix: 0, periode: "essai gratuit de 30 jours", gratuit: true,
    avantages: ["Publication de 3 produits", "Fiche vendeur simple", "Sans carte bancaire", "Support par messagerie"] },
  { nom: "Découverte", prix: 2000, periode: "par mois",
    avantages: ["Publication de 10 produits", "Fiche vendeur simple", "Support par messagerie"] },
  { nom: "Pro", prix: 8000, periode: "par mois", star: true,
    avantages: ["Publication illimitée", "Mise en avant dans la boutique", "Statistiques de vues", "Support prioritaire"] },
  { nom: "Entreprise", prix: 20000, periode: "par mois",
    avantages: ["Publication illimitée", "Boutique personnalisée", "Livraison négociée", "Compte multi-utilisateurs", "Support dédié 7j/7"] },
];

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
  try {
    const r = await apiGet(API.auth, { action: "moi" });
    return r.ok ? r.donnees.utilisateur : null;
  } catch (e) { return null; }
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

/* ---------- Catalogues (motos, tricycles, GPS, voitures, actualités, vidéos) ---------- */
let _catalogue = null;
async function chargerCatalogue() {
  if (_catalogue) return _catalogue;
  const r = await apiGet(API.catalogue, { action: "tout" });
  if (!r.ok) throw new Error(r.erreur);
  _catalogue = r.donnees;
  return _catalogue;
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
async function ajusterStock(id, delta) {
  const r = await apiPost(API.produits, { action: "ajuster_stock", id, delta });
  if (!r.ok) throw new Error(r.erreur);
}
async function decrementerStock(id) {
  const r = await apiPost(API.produits, { action: "vendre", id });
  if (!r.ok) throw new Error(r.erreur);
}

/* Badge d'état du stock (seuil : 5) */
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
async function envoyerMessage(texte, clientId) {
  const r = await apiPost(API.messages, { action: "envoyer", texte, clientId });
  if (!r.ok) throw new Error(r.erreur);
  return r.donnees.id;
}

/* ---------- Abonnements ---------- */
async function monAbonnement() {
  const r = await apiGet(API.abonnements, { action: "mon_abonnement" });
  return r.ok ? r.donnees.abonnement : null;
}
async function souscrireAbonnement(plan) {
  const r = await apiPost(API.abonnements, { action: "souscrire", plan });
  if (!r.ok) throw new Error(r.erreur);
  return r.donnees.abonnement;
}

/* ---------- Tableau de bord admin ---------- */
async function chargerTableauAdmin() {
  const r = await apiGet(API.admin, { action: "donnees" });
  if (!r.ok) throw new Error(r.erreur);
  return r.donnees;
}
async function ajouterLivreurCompte(donnees) {
  const r = await apiPost(API.admin, { action: "ajouter_livreur", ...donnees });
  if (!r.ok) throw new Error(r.erreur);
  return r.donnees.id;
}
