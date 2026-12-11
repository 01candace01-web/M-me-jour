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

/* ---------- Catalogues (motos, tricycles, GPS, voitures, actualités, vidéos) ----------
   Contenu par défaut : affiché tel quel si la base n'est pas encore connectée.
   Les mêmes données se trouvent dans database.sql (modifiables via phpMyAdmin). */
const CATALOGUE_PAR_DEFAUT = {
  motos: [
    { id: 1, nom: "Moto EBENEZER City 125", prix: 950000, cylindree: "125 cc", visuel: "🏍️", description: "Parfaite pour la ville et la livraison, très économique." },
    { id: 2, nom: "Moto EBENEZER Cargo 150", prix: 1250000, cylindree: "150 cc", visuel: "🛵", description: "Renforcée pour transporter des charges lourdes." },
    { id: 3, nom: "Scooter EBENEZER Urban 110", prix: 780000, cylindree: "110 cc", visuel: "🛴", description: "Compact, automatique, idéal pour les débutants." }
  ],
  tricycles: [
    { id: 1, nom: "Tricycle EBENEZER Passager 200cc", prix: 1250000, visuel: "🛺", description: "Transport de personnes : 4 places à l'arrière, bâche et rideaux inclus, très économique." },
    { id: 2, nom: "Tricycle EBENEZER Cargo 200cc", prix: 1450000, visuel: "🛺", description: "Benne renforcée pour marchandises et colis, suspension adaptée aux routes difficiles." },
    { id: 3, nom: "Tricycle EBENEZER Compact 150cc", prix: 1050000, visuel: "🛺", description: "Compact et maniable en ville, faible consommation, idéal pour débuter dans le transport." }
  ],
  gps: [
    { id: 1, nom: "Traceur GPS EBENEZER Mini", prix: 45000, visuel: "📍", description: "Suivi en temps réel sur téléphone, alerte de déplacement." },
    { id: 2, nom: "Traceur GPS Pro + Batterie", prix: 75000, visuel: "🛰️", description: "Batterie de secours intégrée, coupe-moteur à distance." },
    { id: 3, nom: "GPS Navigation Auto 7 pouces", prix: 60000, visuel: "🗺️", description: "Écran tactile 7\", cartes hors ligne incluses." }
  ],
  voitures: [
    { id: 1, nom: "Toyota Corolla", prixJour: 25000, visuel: "🚗", description: "Berline confortable, climatisation, 5 places." },
    { id: 2, nom: "Hyundai Tucson", prixJour: 45000, visuel: "🚙", description: "SUV spacieux, idéal familles et longues distances." },
    { id: 3, nom: "Toyota Hilux", prixJour: 60000, visuel: "🛻", description: "Pick-up robuste pour chantiers et transport de matériel." },
    { id: 4, nom: "Mercedes Sprinter", prixJour: 90000, visuel: "🚐", description: "Minibus 15 places, parfait pour les groupes et événements." }
  ],
  voituresParcs: [
    { id: 1, nom: "Toyota Corolla 2015", prix: 4500000, parc: "Parc Auto Fidjrossè", km: "98 000 km", visuel: "🚗", description: "Essence, boîte manuelle, climatisation, entretien à jour, documents complets." },
    { id: 2, nom: "Toyota RAV4 2014", prix: 6500000, parc: "Parc Auto Fidjrossè", km: "120 000 km", visuel: "🚙", description: "SUV 4x2, très propre, pneus neufs, prêt à rouler." },
    { id: 3, nom: "Hyundai Accent 2016", prix: 3900000, parc: "Parc Sainte Rita", km: "85 000 km", visuel: "🚘", description: "Faible consommation, idéal taxi ou usage familial." },
    { id: 4, nom: "Mercedes C200 2013", prix: 7500000, parc: "Parc Auto de Godomey", km: "135 000 km", visuel: "🚜", description: "Finition cuir, siège électrique, moteur impeccable." },
    { id: 5, nom: "Toyota Hilux 2012", prix: 8500000, parc: "Parc Auto de Godomey", km: "150 000 km", visuel: "🛻", description: "Pick-up 4x4 renforcé, parfait pour chantiers et transport." },
    { id: 6, nom: "Lexus RX 350 2011", prix: 9500000, parc: "Parc Sainte Rita", km: "160 000 km", visuel: "🚗", description: "SUV de luxe, intérieur cuir, toit ouvrant, très entretenu." }
  ],
  actualites: [
    { id: 1, titre: "EBENEZER TRANS lance sa boutique en ligne", date: "2026-01-05", visuel: "🛍️", texte: "Désormais, les vendeurs partenaires publient leurs produits sur notre plateforme et les clients se font livrer à domicile. Rejoignez l'aventure !" },
    { id: 2, titre: "Nouvelle gamme de motos EBENEZER disponibles", date: "2025-12-20", visuel: "🏍️", texte: "Trois modèles robustes et économiques arrivent au siège : City 125, Cargo 150 et Urban 110. Essayez avant d'acheter, garantie 6 mois." },
    { id: 3, titre: "Livraison express désormais à moins de 2 heures", date: "2025-12-02", visuel: "⚡", texte: "Grâce à notre équipe de livreurs identifiés et équipés de traceurs GPS, vos colis arrivent en moins de 2 heures en ville." },
    { id: 4, titre: "Location de voitures : flotte élargie", date: "2025-11-15", visuel: "🚗", texte: "Berlines, SUV, pick-up et minibus : notre flotte s'agrandit pour répondre à tous vos besoins, avec ou sans chauffeur." }
  ],
  promosVideos: [
    { id: 1, titre: "Notre équipe de livraison en action", youtube: "aqz-KE-bpKQ", fichier: null, description: "Vidéo de démonstration — remplacez-la par une vidéo de vos livraisons." },
    { id: 2, titre: "Présentation de nos motos et traceurs GPS", youtube: "R6MlUcmOul8", fichier: null, description: "Vidéo de démonstration — remplacez-la par la vôtre." },
    { id: 3, titre: "Bienvenue chez ETS EBENEZER TRANS J.C", youtube: "eRsGyueVLvQ", fichier: null, description: "Vidéo de démonstration — remplacez-la par la vôtre." }
  ]
};

let _catalogue = null;
async function chargerCatalogue() {
  if (_catalogue) return _catalogue;
  try {
    const r = await apiGet(API.catalogue, { action: "tout" });
    if (r.ok) {
      const recus = r.donnees || {};
      _catalogue = {};
      /* Une section vide ou absente dans la base retombe sur le contenu par défaut */
      for (const cle of Object.keys(CATALOGUE_PAR_DEFAUT)) {
        _catalogue[cle] = (recus[cle] && recus[cle].length) ? recus[cle] : CATALOGUE_PAR_DEFAUT[cle];
      }
      return _catalogue;
    }
  } catch (e) { /* base indisponible */ }
  _catalogue = CATALOGUE_PAR_DEFAUT;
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
