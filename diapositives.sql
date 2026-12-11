-- ============================================================
-- EBENEZER TRANS — Table diapositives (diaporama de l'accueil)
-- À importer UNE SEULE FOIS si la base existe déjà :
-- phpMyAdmin → base ebenezetrans → Importer → ce fichier
-- ============================================================

USE ebenezetrans;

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

