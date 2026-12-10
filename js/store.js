/* ============================================================
   EBENEZER TRANS — Couche de données (localStorage)
   Toutes les données de la démo sont stockées dans le navigateur.
   ============================================================ */

const DB_CLE = "ebenez_db_v3";

/* ---------- Comptes de démonstration ----------
   Propriétaire (admin) : proprietaire@ebenezetrans.com / admin123
   Vendeur  : vendeur@exemple.com / vendeur123
   Livreur  : livreur@ebenezetrans.com / livreur123
   Client   : client@exemple.com / client123
------------------------------------------------- */

function dbParDefaut() {
  return {
    utilisateurs: [
      { id: "u1", role: "admin", nom: "Propriétaire EBENEZER", email: "proprietaire@ebenezetrans.com", motDePasse: "admin123", telephone: "+229 01 43 51 51 38", abonnement: null },
      { id: "u2", role: "vendeur", nom: "Boutique Nature & Co", email: "vendeur@exemple.com", motDePasse: "vendeur123", telephone: "+229 06 11 22 33", abonnement: { plan: "Pro", debut: "2025-01-10", statut: "actif" } },
      { id: "u3", role: "vendeur", nom: "Chez Maman Awa", email: "mamanawa@exemple.com", motDePasse: "vendeur123", telephone: "+229 06 44 55 66", abonnement: { plan: "Découverte", debut: "2025-01-02", statut: "expire" } },
      { id: "u4", role: "livreur", nom: "Jean Moto", email: "livreur@ebenezetrans.com", motDePasse: "livreur123", telephone: "+229 06 77 88 99", identifiant: "LIV-001", abonnement: null },
      { id: "u5", role: "livreur", nom: "Paul Rapide", email: "paul@ebenezetrans.com", motDePasse: "livreur123", telephone: "+229 06 12 34 56", identifiant: "LIV-002", abonnement: null },
      { id: "u6", role: "client", nom: "Client Démo", email: "client@exemple.com", motDePasse: "client123", telephone: "+229 05 99 88 77", abonnement: null }
    ],
    produits: [
      { id: "p1", vendeurId: "u2", nom: "Miel pur du village 1L", categorie: "Alimentation", prix: 8000, stock: 12, description: "Miel 100% naturel récolté à la main.", visuel: "🍯", statut: "valide", date: "2025-01-12" },
      { id: "p2", vendeurId: "u2", nom: "Savon artisanal au karité", categorie: "Beauté", prix: 2500, stock: 4, description: "Savon traditionnel, peau douce garantie.", visuel: "🧼", statut: "valide", date: "2025-01-13" },
      { id: "p3", vendeurId: "u3", nom: "Attiéké frais (kg)", categorie: "Alimentation", prix: 1500, stock: 25, description: "Semoule de manioc prête à cuire.", visuel: "🍚", statut: "attente", date: "2025-01-15" }
    ],
    motos: [
      { id: "m1", nom: "Moto EBENEZER City 125", prix: 950000, cylindree: "125 cc", visuel: "🏍️", description: "Parfaite pour la ville et la livraison, très économique." },
      { id: "m2", nom: "Moto EBENEZER Cargo 150", prix: 1250000, cylindree: "150 cc", visuel: "🛵", description: "Renforcée pour transporter des charges lourdes." },
      { id: "m3", nom: "Scooter EBENEZER Urban 110", prix: 780000, cylindree: "110 cc", visuel: "🛴", description: "Compact, automatique, idéal pour les débutants." }
    ],
    tricycles: [
      { id: "t1", nom: "Tricycle EBENEZER Passager 200cc", prix: 1250000, visuel: "🛺", description: "Transport de personnes : 4 places à l'arrière, bâche et rideaux inclus, très économique." },
      { id: "t2", nom: "Tricycle EBENEZER Cargo 200cc", prix: 1450000, visuel: "🛺", description: "Benne renforcée pour marchandises et colis, suspension adaptée aux routes difficiles." },
      { id: "t3", nom: "Tricycle EBENEZER Compact 150cc", prix: 1050000, visuel: "🛺", description: "Compact et maniable en ville, faible consommation, idéal pour débuter dans le transport." }
    ],
    gps: [
      { id: "g1", nom: "Traceur GPS EBENEZER Mini", prix: 45000, visuel: "📍", description: "Suivi en temps réel sur téléphone, alerte de déplacement." },
      { id: "g2", nom: "Traceur GPS Pro + Batterie", prix: 75000, visuel: "🛰️", description: "Batterie de secours intégrée, coupe-moteur à distance." },
      { id: "g3", nom: "GPS Navigation Auto 7 pouces", prix: 60000, visuel: "🗺️", description: "Écran tactile 7\", cartes hors ligne incluses." }
    ],
    voitures: [
      { id: "v1", nom: "Toyota Corolla", prixJour: 25000, visuel: "🚗", description: "Berline confortable, climatisation, 5 places." },
      { id: "v2", nom: "Hyundai Tucson", prixJour: 45000, visuel: "🚙", description: "SUV spacieux, idéal familles et longues distances." },
      { id: "v3", nom: "Toyota Hilux", prixJour: 60000, visuel: "🛻", description: "Pick-up robuste pour chantiers et transport de matériel." },
      { id: "v4", nom: "Mercedes Sprinter", prixJour: 90000, visuel: "🚐", description: "Minibus 15 places, parfait pour les groupes et événements." }
    ],
    voituresParcs: [
      { id: "cv1", nom: "Toyota Corolla 2015", prix: 4500000, parc: "Parc Auto Fidjrossè", km: "98 000 km", visuel: "🚗", description: "Essence, boîte manuelle, climatisation, entretien à jour, documents complets." },
      { id: "cv2", nom: "Toyota RAV4 2014", prix: 6500000, parc: "Parc Auto Fidjrossè", km: "120 000 km", visuel: "🚙", description: "SUV 4x2, très propre, pneus neufs, prêt à rouler." },
      { id: "cv3", nom: "Hyundai Accent 2016", prix: 3900000, parc: "Parc Sainte Rita", km: "85 000 km", visuel: "🚘", description: "Faible consommation, idéal taxi ou usage familial." },
      { id: "cv4", nom: "Mercedes C200 2013", prix: 7500000, parc: "Parc Auto de Godomey", km: "135 000 km", visuel: "🚜", description: "Finition cuir, siège électrique, moteur impeccable." },
      { id: "cv5", nom: "Toyota Hilux 2012", prix: 8500000, parc: "Parc Auto de Godomey", km: "150 000 km", visuel: "🛻", description: "Pick-up 4x4 renforcé, parfait pour chantiers et transport." },
      { id: "cv6", nom: "Lexus RX 350 2011", prix: 9500000, parc: "Parc Sainte Rita", km: "160 000 km", visuel: "🚗", description: "SUV de luxe, intérieur cuir, toit ouvrant, très entretenu." }
    ],
    commandes: [
      { id: "c1", type: "livraison", clientId: "u6", clientNom: "Client Démo", telephone: "+229 05 99 88 77", adresse: "Talangaï, Rue 12", details: "Livraison de 2 colis depuis le marché Total", montant: 3000, statut: "nouveau", livreurId: null, date: "2025-01-14" },
      { id: "c2", type: "produit", clientId: "u6", clientNom: "Client Démo", telephone: "+229 05 99 88 77", adresse: "Djoué, Av. de la Paix", details: "Miel pur du village 1L x2", montant: 16000, statut: "en_cours", livreurId: "u4", date: "2025-01-15" },
      { id: "c3", type: "location", clientId: null, clientNom: "Entreprise SOTRA", telephone: "+229 06 33 22 11", adresse: "Centre-ville", details: "Location Toyota Hilux — 3 jours", montant: 180000, statut: "livree", livreurId: "u5", date: "2025-01-10" }
    ],
    messages: [
      { id: "msg1", clientId: "u6", de: "client", texte: "Bonjour, est-ce que vous livrez à Pointe-Noire ?", date: "2025-01-14 09:30" },
      { id: "msg2", clientId: "u6", de: "admin", texte: "Bonjour ! Oui, nous livrons partout à Pointe-Noire. Les frais dépendent du quartier.", date: "2025-01-14 10:05" }
    ],
    planAbonnement: [
      { nom: "Gratuit 30 jours", prix: 0, periode: "essai gratuit de 30 jours", gratuit: true, avantages: ["Publication de 3 produits", "Fiche vendeur simple", "Sans carte bancaire", "Support par messagerie"] },
      { nom: "Découverte", prix: 2000, periode: "par mois", avantages: ["Publication de 10 produits", "Fiche vendeur simple", "Support par messagerie"] },
      { nom: "Pro", prix: 8000, periode: "par mois", avantages: ["Publication illimitée", "Mise en avant dans la boutique", "Statistiques de vues", "Support prioritaire"], star: true },
      { nom: "Entreprise", prix: 20000, periode: "par mois", avantages: ["Publication illimitée", "Boutique personnalisée", "Livraison négociée", "Compte multi-utilisateurs", "Support dédié 7j/7"] }
    ],
    actualites: [
      { id: "n1", titre: "EBENEZER TRANS lance sa boutique en ligne", date: "2026-01-05", visuel: "🛍️", texte: "Désormais, les vendeurs partenaires publient leurs produits sur notre plateforme et les clients se font livrer à domicile. Rejoignez l'aventure !" },
      { id: "n2", titre: "Nouvelle gamme de motos EBENEZER disponibles", date: "2025-12-20", visuel: "🏍️", texte: "Trois modèles robustes et économiques arrivent au siège : City 125, Cargo 150 et Urban 110. Essayez avant d'acheter, garantie 6 mois." },
      { id: "n3", titre: "Livraison express désormais à moins de 2 heures", date: "2025-12-02", visuel: "⚡", texte: "Grâce à notre équipe de livreurs identifiés et équipés de traceurs GPS, vos colis arrivent en moins de 2 heures en ville." },
      { id: "n4", titre: "Location de voitures : flotte élargie", date: "2025-11-15", visuel: "🚗", texte: "Berlines, SUV, pick-up et minibus : notre flotte s'agrandit pour répondre à tous vos besoins, avec ou sans chauffeur." }
    ],
    chiffres: [
      { nombre: "1200+", legende: "Colis livrés chaque mois" },
      { nombre: "25+", legende: "Vendeurs partenaires" },
      { nombre: "10+", legende: "Livreurs identifiés" },
      { nombre: "2h", legende: "Délai moyen de livraison" }
    ],
    /* ---------- Vidéos de promotion (page À propos) ----------
       Pour chaque vidéo, utilisez SOIT :
       - youtube : l'ID (ex : "aqz-KE-bpKQ") ou le lien complet d'une vidéo YouTube
       - fichier : le chemin d'un fichier vidéo déposé dans le dossier "videos/"
                   (ex : "videos/promo-livraison.mp4")
       - miniature (facultatif) : image de présentation, sinon YouTube la récupère tout seul
    ------------------------------------------------------------ */
    promosVideos: [
      { id: "vid1", titre: "Notre équipe de livraison en action", youtube: "aqz-KE-bpKQ", description: "Vidéo de démonstration — remplacez-la par une vidéo de vos livraisons." },
      { id: "vid2", titre: "Présentation de nos motos et traceurs GPS", youtube: "R6MlUcmOul8", description: "Vidéo de démonstration — remplacez-la par la vôtre." },
      { id: "vid3", titre: "Bienvenue chez ETS EBENEZER TRANS J.C", youtube: "eRsGyueVLvQ", description: "Vidéo de démonstration — remplacez-la par la vôtre." }
    ],
    session: null
  };
}

function chargerDB() {
  const brut = localStorage.getItem(DB_CLE);
  let db;
  if (!brut) { db = dbParDefaut(); localStorage.setItem(DB_CLE, JSON.stringify(db)); return db; }
  try { db = JSON.parse(brut); } catch (e) { localStorage.removeItem(DB_CLE); return dbParDefaut(); }
  /* Migration : complète les clés manquantes des anciennes versions */
  const defaut = dbParDefaut();
  for (const cle of Object.keys(defaut)) {
    if (db[cle] === undefined) db[cle] = defaut[cle];
  }
  /* Migration stocks : tout produit existant sans quantité reçoit un stock par défaut */
  (db.produits || []).forEach(p => { if (p.stock === undefined) p.stock = 10; });
  return db;
}
function enregistrerDB(db) { localStorage.setItem(DB_CLE, JSON.stringify(db)); }

function nouvelId(prefixe) {
  return prefixe + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}
function dateDuJour() {
  return new Date().toISOString().slice(0, 10);
}
function dateDans30Jours() {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return d.toISOString().slice(0, 10);
}
function maintenant() {
  const d = new Date();
  const p = n => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
}
function fmtPrix(n) {
  return Number(n).toLocaleString("fr-FR") + " FCFA";
}

/* ---------- Session ---------- */
function utilisateurCourant() {
  const db = chargerDB();
  if (!db.session) return null;
  return db.utilisateurs.find(u => u.id === db.session) || null;
}
function connecter(email, motDePasse) {
  const db = chargerDB();
  const u = db.utilisateurs.find(x => x.email.toLowerCase() === email.trim().toLowerCase() && x.motDePasse === motDePasse);
  if (!u) return null;
  db.session = u.id; enregistrerDB(db); return u;
}
function deconnecter() {
  const db = chargerDB(); db.session = null; enregistrerDB(db);
  window.location.href = "connexion.html";
}
function inscrire(donnees) {
  const db = chargerDB();
  if (db.utilisateurs.some(u => u.email.toLowerCase() === donnees.email.toLowerCase())) return { erreur: "Cet email est déjà utilisé." };
  const u = {
    id: nouvelId("u"), role: donnees.role, nom: donnees.nom, email: donnees.email,
    motDePasse: donnees.motDePasse, telephone: donnees.telephone || "",
    abonnement: donnees.role === "vendeur" ? { plan: "Gratuit 30 jours", debut: dateDuJour(), fin: dateDans30Jours(), statut: "actif" } : null
  };
  db.utilisateurs.push(u); enregistrerDB(db);
  return { utilisateur: u };
}

/* ---------- Stocks ----------
   SEUIL_STOCK_FAIBLE : en dessous de cette quantité, le produit est
   signalé "Stock faible". À 0, il est "En rupture" et non commandable.
----------------------------------- */
const SEUIL_STOCK_FAIBLE = 5;

function definirStock(id, stock) {
  const db = chargerDB();
  const p = db.produits.find(x => x.id === id);
  if (!p) return null;
  p.stock = Math.max(0, parseInt(stock, 10) || 0);
  enregistrerDB(db);
  return p.stock;
}
function ajusterStock(id, delta) {
  const db = chargerDB();
  const p = db.produits.find(x => x.id === id);
  if (!p) return null;
  p.stock = Math.max(0, (parseInt(p.stock, 10) || 0) + delta);
  enregistrerDB(db);
  return p.stock;
}
/* Décrémente le stock quand un produit est commandé */
function decrementerStock(id, quantite) {
  const db = chargerDB();
  const p = db.produits.find(x => x.id === id);
  if (!p) return;
  p.stock = Math.max(0, (parseInt(p.stock, 10) || 0) - (parseInt(quantite, 10) || 1));
  enregistrerDB(db);
}
/* Badge d'état du stock : { texte, classe } */
function etatStock(p) {
  const s = parseInt(p.stock, 10) || 0;
  if (s === 0) return { texte: "Rupture de stock", classe: "refuse" };
  if (s <= SEUIL_STOCK_FAIBLE) return { texte: "Stock faible : " + s, classe: "attente" };
  return { texte: "En stock : " + s, classe: "valide" };
}

/* ---------- Produits vendeurs ---------- */
function ajouterProduit(p) {
  const db = chargerDB();
  const prod = { id: nouvelId("p"), statut: "attente", date: dateDuJour(), ...p };
  db.produits.push(prod); enregistrerDB(db); return prod;
}
function changerStatutProduit(id, statut) {
  const db = chargerDB();
  const p = db.produits.find(x => x.id === id);
  if (p) { p.statut = statut; enregistrerDB(db); }
}
function souscrireAbonnement(vendeurId, plan) {
  const db = chargerDB();
  const u = db.utilisateurs.find(x => x.id === vendeurId);
  if (u) {
    u.abonnement = { plan, debut: dateDuJour(), statut: "actif" };
    if (plan === "Gratuit 30 jours") u.abonnement.fin = dateDans30Jours();
    enregistrerDB(db);
  }
}

/* ---------- Commandes ---------- */
function creerCommande(c) {
  const db = chargerDB();
  const cmd = { id: nouvelId("c"), statut: "nouveau", livreurId: null, date: dateDuJour(), ...c };
  db.commandes.push(cmd); enregistrerDB(db); return cmd;
}
function changerStatutCommande(id, statut) {
  const db = chargerDB();
  const c = db.commandes.find(x => x.id === id);
  if (c) { c.statut = statut; enregistrerDB(db); }
}
function assignerLivreur(id, livreurId) {
  const db = chargerDB();
  const c = db.commandes.find(x => x.id === id);
  if (!c) return;
  c.livreurId = livreurId;
  if (c.statut === "nouveau") c.statut = "en_cours";
  /* Envoi automatique de l'ID du livreur au client */
  if (livreurId && c.clientId) {
    const liv = db.utilisateurs.find(u => u.id === livreurId);
    if (liv) {
      db.messages.push({
        id: nouvelId("msg"),
        clientId: c.clientId,
        de: "admin",
        texte: "📦 Bonjour " + c.clientNom + " ! Votre commande n° " + c.id.slice(0, 8) +
               " est confiée au livreur ID " + (liv.identifiant || "—") + " (" + liv.nom + ")" +
               (liv.telephone ? " — téléphone du livreur : " + liv.telephone : "") +
               ". Vous pouvez suivre votre commande dans votre espace client.",
        date: maintenant()
      });
    }
  }
  enregistrerDB(db);
}

/* ---------- Messages (page DISCUSSION) ---------- */
function envoyerMessage(clientId, de, texte) {
  const db = chargerDB();
  db.messages.push({ id: nouvelId("msg"), clientId, de, texte, date: maintenant() });
  enregistrerDB(db);
}
/* Réponse automatique du propriétaire pour la démo */
function reponseAutoProprietaire(clientId, texteClient) {
  const db = chargerDB();
  const deja = db.messages.some(m => m.clientId === clientId && m.de === "admin" &&
    m.date === maintenant());
  if (deja) return;
  let reponse = "Merci pour votre message ! L'équipe EBENEZER TRANS vous répond très vite. Pour une commande urgente, appelez le +229 01 43 51 51 38.";
  const t = texteClient.toLowerCase();
  if (t.includes("prix") || t.includes("tarif") || t.includes("combien")) reponse = "Nos tarifs de livraison démarrent à 1 000 FCFA selon la distance. Envoyez-nous l'adresse de départ et d'arrivée pour un devis précis.";
  else if (t.includes("livraison") || t.includes("livrer")) reponse = "Oui, nous livrons chaque jour de 7h à 20h ! Donnez-nous votre adresse et nous organisons la course immédiatement.";
  else if (t.includes("moto")) reponse = "Nos motos EBENEZER sont garanties 6 mois. Souhaitez-vous un essai ? Passez à notre siège !";
  else if (t.includes("gps")) reponse = "Nos traceurs GPS incluent l'installation gratuite et l'application de suivi. Livraison possible sous 24h.";
  else if (t.includes("location") || t.includes("voiture")) reponse = "Pour la location de voiture, précisez le modèle et la durée, nous vous envoyons la disponibilité et le tarif tout de suite.";
  db.messages.push({ id: nouvelId("msg"), clientId, de: "admin", texte: reponse, date: maintenant() });
  enregistrerDB(db);
}
