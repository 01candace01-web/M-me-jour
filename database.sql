-- ============================================================
-- EBENEZER TRANS — Base de données MySQL
-- Importer via phpMyAdmin ou : mysql -u root -p < database.sql
-- Encodage : utf8mb4 (accents français et émojis supportés)
-- ============================================================

CREATE DATABASE IF NOT EXISTS ebenezetrans
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ebenezetrans;

SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------
-- Utilisateurs (admin, vendeurs, livreurs, clients)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS utilisateurs;
CREATE TABLE utilisateurs (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  role          ENUM('admin','vendeur','livreur','client') NOT NULL,
  nom           VARCHAR(120) NOT NULL,
  email         VARCHAR(190) NOT NULL UNIQUE,
  mot_de_passe  VARCHAR(255) NOT NULL,           -- hachage bcrypt (password_hash)
  telephone     VARCHAR(30)  NOT NULL DEFAULT '',
  identifiant   VARCHAR(20)  NULL,               -- ex : LIV-001 (livreurs)
  cree_le       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Abonnements vendeurs (Gratuit 30 jours, Découverte, Pro, Entreprise)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS abonnements;
CREATE TABLE abonnements (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  vendeur_id     INT UNSIGNED NOT NULL,
  plan           VARCHAR(30)  NOT NULL,
  debut          DATE         NOT NULL,
  fin            DATE         NULL,              -- renseigné pour l'essai gratuit
  statut         ENUM('actif','expire','attente') NOT NULL DEFAULT 'actif',
  transaction_id VARCHAR(100) NULL,              -- référence FedaPay éventuelle
  cree_le        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_abo_vendeur FOREIGN KEY (vendeur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Produits de la boutique publiés par les vendeurs
-- ------------------------------------------------------------
DROP TABLE IF EXISTS produits;
CREATE TABLE produits (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  vendeur_id  INT UNSIGNED NOT NULL,
  nom         VARCHAR(150) NOT NULL,
  categorie   VARCHAR(60)  NOT NULL DEFAULT '',
  prix        INT UNSIGNED NOT NULL DEFAULT 0,   -- en FCFA
  stock       INT          NOT NULL DEFAULT 10,
  description TEXT         NULL,
  visuel      VARCHAR(16)  NOT NULL DEFAULT '📦', -- émoji de présentation
  statut      ENUM('attente','valide','refuse') NOT NULL DEFAULT 'attente',
  date_ajout  DATE         NOT NULL DEFAULT (CURRENT_DATE),
  CONSTRAINT fk_prod_vendeur FOREIGN KEY (vendeur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Catalogue motos / tricycles / GPS (géré par l'admin)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS motos;
CREATE TABLE motos (
  id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nom        VARCHAR(150) NOT NULL,
  prix       INT UNSIGNED NOT NULL,
  cylindree  VARCHAR(20)  NOT NULL DEFAULT '',
  visuel     VARCHAR(16)  NOT NULL DEFAULT '🏍️',
  description TEXT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS tricycles;
CREATE TABLE tricycles (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nom         VARCHAR(150) NOT NULL,
  prix        INT UNSIGNED NOT NULL,
  visuel      VARCHAR(16)  NOT NULL DEFAULT '🛺',
  description TEXT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS gps;
CREATE TABLE gps (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nom         VARCHAR(150) NOT NULL,
  prix        INT UNSIGNED NOT NULL,
  visuel      VARCHAR(16)  NOT NULL DEFAULT '📍',
  description TEXT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Voitures de location (prix par jour) et voitures des parcs (vente)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS voitures_location;
CREATE TABLE voitures_location (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nom         VARCHAR(150) NOT NULL,
  prix_jour   INT UNSIGNED NOT NULL,
  visuel      VARCHAR(16)  NOT NULL DEFAULT '🚗',
  description TEXT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS voitures_parcs;
CREATE TABLE voitures_parcs (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nom         VARCHAR(150) NOT NULL,
  prix        INT UNSIGNED NOT NULL,
  parc        VARCHAR(120) NOT NULL DEFAULT '',
  km          VARCHAR(30)  NOT NULL DEFAULT '',
  visuel      VARCHAR(16)  NOT NULL DEFAULT '🚗',
  description TEXT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Commandes (livraison, produit, location)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS commandes;
CREATE TABLE commandes (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  type           ENUM('livraison','produit','location','achat') NOT NULL,
  client_id      INT UNSIGNED NULL,
  client_nom     VARCHAR(120) NOT NULL,
  telephone      VARCHAR(30)  NOT NULL DEFAULT '',
  adresse        VARCHAR(255) NOT NULL DEFAULT '',
  details        TEXT         NULL,
  montant        INT UNSIGNED NOT NULL DEFAULT 0,
  statut         ENUM('nouveau','en_cours','livree','annulee') NOT NULL DEFAULT 'nouveau',
  livreur_id     INT UNSIGNED NULL,
  date_commande  DATE NOT NULL DEFAULT (CURRENT_DATE),
  CONSTRAINT fk_cmd_client FOREIGN KEY (client_id)  REFERENCES utilisateurs(id) ON DELETE SET NULL,
  CONSTRAINT fk_cmd_livreur FOREIGN KEY (livreur_id) REFERENCES utilisateurs(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Messages de la page Discussion (client ↔ EBENEZER TRANS)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS messages;
CREATE TABLE messages (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  client_id    INT UNSIGNED NULL,
  de           ENUM('client','admin') NOT NULL,
  texte        TEXT NOT NULL,
  date_message DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_msg_client FOREIGN KEY (client_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Actualités (page Nouvelles) et vidéos promo (page À propos)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS actualites;
CREATE TABLE actualites (
  id        INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  titre     VARCHAR(200) NOT NULL,
  date_actu DATE NOT NULL DEFAULT (CURRENT_DATE),
  visuel    VARCHAR(16) NOT NULL DEFAULT '📰',
  texte     TEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DROP TABLE IF EXISTS promos_videos;
CREATE TABLE promos_videos (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  titre       VARCHAR(200) NOT NULL,
  youtube     VARCHAR(255) NULL,   -- ID ou lien YouTube
  fichier     VARCHAR(255) NULL,   -- ex : videos/promo-livraison.mp4
  description TEXT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Transactions FedaPay (suivi des paiements d'abonnement)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS transactions_fedapay;
CREATE TABLE transactions_fedapay (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  vendeur_id    INT UNSIGNED NULL,
  plan          VARCHAR(30)  NOT NULL,
  montant       INT UNSIGNED NOT NULL,
  feda_tx_id    VARCHAR(100) NULL,
  statut        ENUM('en_attente','paye','echoue') NOT NULL DEFAULT 'en_attente',
  cree_le       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_tx_vendeur FOREIGN KEY (vendeur_id) REFERENCES utilisateurs(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Diapositives du diaporama de la page d'accueil
-- Modifier ces lignes dans phpMyAdmin pour changer les photos
-- et les textes de l'accueil (mettre actif = 0 pour masquer une slide)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS diapositives;
CREATE TABLE diapositives (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  image         VARCHAR(255) NOT NULL,
  surtitre      VARCHAR(80)  NOT NULL DEFAULT '',
  titre         VARCHAR(150) NOT NULL,
  texte         TEXT         NULL,
  bouton1_texte VARCHAR(80)  NULL,
  bouton1_lien  VARCHAR(150) NULL,
  bouton2_texte VARCHAR(80)  NULL,
  bouton2_lien  VARCHAR(150) NULL,
  ordre         INT          NOT NULL DEFAULT 0,
  actif         TINYINT(1)   NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO diapositives (image, surtitre, titre, texte, bouton1_texte, bouton1_lien, bouton2_texte, bouton2_lien, ordre) VALUES
('images/moto-1.jpg', 'Livraison express', 'Vos colis livrés rapidement, partout en ville', 'Moins de 2 heures en moyenne grâce à nos livreurs identifiés et équipés de traceurs GPS. Suivi de votre course en temps réel.', '📦 Commander une livraison', 'commande.html', 'En savoir plus', 'a-propos.html', 1),
('images/moto-4.jpg', 'Boutique en ligne', 'Les produits de nos vendeurs partenaires, livrés chez vous', 'Vous êtes vendeur ? Souscrivez un abonnement et publiez vos produits sur la boutique EBENEZER TRANS pour vendre davantage.', '🛍️ Visiter la boutique', 'boutique.html', 'Devenir vendeur', 'boutique.html#abonnements', 2),
('images/moto-3.jpg', 'Motos, Tricycles & Location', 'Motos, tricycles, traceurs GPS et voitures de location', 'Équipez-vous avec nos motos et tricycles EBENEZER, protégez vos véhicules avec nos GPS, ou louez une voiture pour vos déplacements et vos chantiers.', '🏍️ Voir les motos', 'motos.html', 'Louer une voiture', 'location.html', 3),
('images/moto-2.jpg', 'Motos EBENEZER', 'La gamme de motos est disponible au siège', 'City, Cargo et Scooter : robustes, économiques et garanties 6 mois. Passez au siège pour les voir et essayer celle qui vous convient.', '🏍️ Découvrir la gamme', 'motos.html', 'Demander un essai', 'discussion.html', 4);

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- Données de démonstration
-- Comptes :  admin    proprietaire@ebenezetrans.com / admin123
--            vendeur  vendeur@exemple.com           / vendeur123
--            vendeur  mamanawa@exemple.com          / vendeur123
--            livreur  livreur@ebenezetrans.com      / livreur123
--            livreur  paul@ebenezetrans.com         / livreur123
--            client   client@exemple.com            / client123
-- ============================================================

INSERT INTO utilisateurs (id, role, nom, email, mot_de_passe, telephone, identifiant) VALUES
(1, 'admin',   'Propriétaire EBENEZER', 'proprietaire@ebenezetrans.com', '$2b$10$UF9fpyVmjhN4aABSvJzy1u0Od/Yjlu/Dx47WzphrZGFu6Kk.LIkwq', '+229 01 43 51 51 38', NULL),
(2, 'vendeur', 'Boutique Nature & Co',  'vendeur@exemple.com',           '$2b$10$FVLaigY7VFMSLFsAQFV7UOWXU/CYOGuJIFlMOvNkq4V0Q.5bF253G', '+229 06 11 22 33', NULL),
(3, 'vendeur', 'Chez Maman Awa',        'mamanawa@exemple.com',          '$2b$10$FVLaigY7VFMSLFsAQFV7UOWXU/CYOGuJIFlMOvNkq4V0Q.5bF253G', '+229 06 44 55 66', NULL),
(4, 'livreur', 'Jean Moto',             'livreur@ebenezetrans.com',      '$2b$10$qCI7I/mAoemMVFTbiiRAfeFnIYCcIYwAY5dzsILxpU4MQgINCoZAO', '+229 06 77 88 99', 'LIV-001'),
(5, 'livreur', 'Paul Rapide',           'paul@ebenezetrans.com',         '$2b$10$qCI7I/mAoemMVFTbiiRAfeFnIYCcIYwAY5dzsILxpU4MQgINCoZAO', '+229 06 12 34 56', 'LIV-002'),
(6, 'client',  'Client Démo',           'client@exemple.com',            '$2b$10$Dc9KtBpjvTSNtzJdnBc2bO3rxywGcA1vEf4Vw8zwvFfloyOnYdqmS', '+229 05 99 88 77', NULL);

INSERT INTO abonnements (vendeur_id, plan, debut, fin, statut) VALUES
(2, 'Pro',        '2025-01-10', NULL, 'actif'),
(3, 'Découverte', '2025-01-02', NULL, 'expire');

INSERT INTO produits (id, vendeur_id, nom, categorie, prix, stock, description, visuel, statut, date_ajout) VALUES
(1, 2, 'Miel pur du village 1L',      'Alimentation', 8000, 12, 'Miel 100% naturel récolté à la main.',            '🍯', 'valide',  '2025-01-12'),
(2, 2, 'Savon artisanal au karité',   'Beauté',       2500,  4, 'Savon traditionnel, peau douce garantie.',        '🧼', 'valide',  '2025-01-13'),
(3, 3, 'Attiéké frais (kg)',          'Alimentation', 1500, 25, 'Semoule de manioc prête à cuire.',                '🍚', 'attente', '2025-01-15');

INSERT INTO motos (nom, prix, cylindree, visuel, description) VALUES
('Moto EBENEZER City 125',      950000,  '125 cc', '🏍️', 'Parfaite pour la ville et la livraison, très économique.'),
('Moto EBENEZER Cargo 150',     1250000, '150 cc', '🛵',  'Renforcée pour transporter des charges lourdes.'),
('Scooter EBENEZER Urban 110',  780000,  '110 cc', '🛴',  'Compact, automatique, idéal pour les débutants.');

INSERT INTO tricycles (nom, prix, visuel, description) VALUES
('Tricycle EBENEZER Passager 200cc', 1250000, '🛺', 'Transport de personnes : 4 places à l''arrière, bâche et rideaux inclus, très économique.'),
('Tricycle EBENEZER Cargo 200cc',    1450000, '🛺', 'Benne renforcée pour marchandises et colis, suspension adaptée aux routes difficiles.'),
('Tricycle EBENEZER Compact 150cc',  1050000, '🛺', 'Compact et maniable en ville, faible consommation, idéal pour débuter dans le transport.');

INSERT INTO gps (nom, prix, visuel, description) VALUES
('Traceur GPS EBENEZER Mini',        45000, '📍', 'Suivi en temps réel sur téléphone, alerte de déplacement.'),
('Traceur GPS Pro + Batterie',       75000, '🛰️', 'Batterie de secours intégrée, coupe-moteur à distance.'),
('GPS Navigation Auto 7 pouces',     60000, '🗺️', 'Écran tactile 7", cartes hors ligne incluses.');

INSERT INTO voitures_location (nom, prix_jour, visuel, description) VALUES
('Toyota Corolla',     25000, '🚗', 'Berline confortable, climatisation, 5 places.'),
('Hyundai Tucson',     45000, '🚙', 'SUV spacieux, idéal familles et longues distances.'),
('Toyota Hilux',       60000, '🛻', 'Pick-up robuste pour chantiers et transport de matériel.'),
('Mercedes Sprinter',  90000, '🚐', 'Minibus 15 places, parfait pour les groupes et événements.');

INSERT INTO voitures_parcs (nom, prix, parc, km, visuel, description) VALUES
('Toyota Corolla 2015', 4500000, 'Parc Auto Fidjrossè',   '98 000 km',  '🚗', 'Essence, boîte manuelle, climatisation, entretien à jour, documents complets.'),
('Toyota RAV4 2014',    6500000, 'Parc Auto Fidjrossè',   '120 000 km', '🚙', 'SUV 4x2, très propre, pneus neufs, prêt à rouler.'),
('Hyundai Accent 2016', 3900000, 'Parc Sainte Rita',      '85 000 km',  '🚘', 'Faible consommation, idéal taxi ou usage familial.'),
('Mercedes C200 2013',  7500000, 'Parc Auto de Godomey',  '135 000 km', '🚜', 'Finition cuir, siège électrique, moteur impeccable.'),
('Toyota Hilux 2012',   8500000, 'Parc Auto de Godomey',  '150 000 km', '🛻', 'Pick-up 4x4 renforcé, parfait pour chantiers et transport.'),
('Lexus RX 350 2011',   9500000, 'Parc Sainte Rita',      '160 000 km', '🚗', 'SUV de luxe, intérieur cuir, toit ouvrant, très entretenu.');

INSERT INTO commandes (id, type, client_id, client_nom, telephone, adresse, details, montant, statut, livreur_id, date_commande) VALUES
(1, 'livraison', 6,   'Client Démo',      '+229 05 99 88 77', 'Talangaï, Rue 12',       'Livraison de 2 colis depuis le marché Total', 3000,   'nouveau',   NULL, '2025-01-14'),
(2, 'produit',   6,   'Client Démo',      '+229 05 99 88 77', 'Djoué, Av. de la Paix',  'Miel pur du village 1L x2',                    16000,  'en_cours',  4,    '2025-01-15'),
(3, 'location',  NULL, 'Entreprise SOTRA', '+229 06 33 22 11', 'Centre-ville',           'Location Toyota Hilux — 3 jours',              180000, 'livree',    5,    '2025-01-10');

INSERT INTO messages (client_id, de, texte, date_message) VALUES
(6, 'client', 'Bonjour, est-ce que vous livrez à Pointe-Noire ?', '2025-01-14 09:30:00'),
(6, 'admin',  'Bonjour ! Oui, nous livrons partout à Pointe-Noire. Les frais dépendent du quartier.', '2025-01-14 10:05:00');

INSERT INTO actualites (titre, date_actu, visuel, texte) VALUES
('EBENEZER TRANS lance sa boutique en ligne', '2026-01-05', '🛍️', 'Désormais, les vendeurs partenaires publient leurs produits sur notre plateforme et les clients se font livrer à domicile. Rejoignez l''aventure !'),
('Nouvelle gamme de motos EBENEZER disponibles', '2025-12-20', '🏍️', 'Trois modèles robustes et économiques arrivent au siège : City 125, Cargo 150 et Urban 110. Essayez avant d''acheter, garantie 6 mois.'),
('Livraison express désormais à moins de 2 heures', '2025-12-02', '⚡', 'Grâce à notre équipe de livreurs identifiés et équipés de traceurs GPS, vos colis arrivent en moins de 2 heures en ville.'),
('Location de voitures : flotte élargie', '2025-11-15', '🚗', 'Berlines, SUV, pick-up et minibus : notre flotte s''agrandit pour répondre à tous vos besoins, avec ou sans chauffeur.');

INSERT INTO promos_videos (titre, youtube, fichier, description) VALUES
('Notre équipe de livraison en action', 'aqz-KE-bpKQ', NULL, 'Vidéo de démonstration — remplacez-la par une vidéo de vos livraisons.'),
('Présentation de nos motos et traceurs GPS', 'R6MlUcmOul8', NULL, 'Vidéo de démonstration — remplacez-la par la vôtre.'),
('Bienvenue chez ETS EBENEZER TRANS J.C', 'eRsGyueVLvQ', NULL, 'Vidéo de démonstration — remplacez-la par la vôtre.');
