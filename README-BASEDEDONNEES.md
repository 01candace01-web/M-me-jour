# EBENEZER TRANS — Base de données MySQL + Backend PHP

Remplace le stockage `localStorage` (store.js) par une vraie base de données MySQL
et une API PHP, avec mots de passe hachés (bcrypt) et sessions PHP.

## 1. Contenu

| Fichier | Rôle |
|---|---|
| `database.sql` | Schéma complet + données de démonstration (à importer) |
| `php/db.php` | Connexion PDO MySQL (à adapter à votre hébergement) |
| `php/helpers.php` | Fonctions communes (session, rôles, réponses JSON) |
| `php/auth.php` | Inscription, connexion, déconnexion, session courante |
| `php/produits.php` | Boutique : lister, ajouter, valider, gérer le stock |
| `php/commandes.php` | Commandes : créer, statuts, assigner un livreur |
| `php/messages.php` | Page Discussion : conversations client ↔ admin |
| `php/abonnements.php` | Abonnements vendeurs + suivi des transactions FedaPay |
| `php/catalogue.php` | Catalogues publics (motos, tricycles, GPS, voitures, actualités, vidéos) |
| `php/admin.php` | Données du tableau de bord + création de comptes livreurs |
| `js/store-server.js` | Couche cliente JS (utilisée par toutes les pages) |
| `js/app.js` | En-tête, pied de page, session (asynchrone) |

## 2. Installation (XAMPP / WAMP / hébergement cPanel)

1. **Importer la base** : nécessite MySQL 8.0.13+ (ou MariaDB 10.10+).
   Ouvrez phpMyAdmin → Importer → choisissez `database.sql`.
   Ou en ligne de commande : `mysql -u root -p < database.sql`
2. **Configurer l'accès** : ouvrez `php/db.php` et renseignez `DB_HOTE`, `DB_NOM`, `DB_USER`, `DB_PASS`.
3. **Déposer les fichiers** : placez `php/` et `js/` dans le dossier du site (à côté des pages HTML).
   Le fichier `config.php` FedaPay existant reste tel quel dans son dossier.
4. **C'est tout.** Toutes les pages utilisent déjà `<script src="js/store-server.js"></script>`
   et parlent à la base via les API PHP. L'ancien `js/store.js` (localStorage) a été retiré.

## 3. Comptes de démonstration

| Rôle | Email | Mot de passe |
|---|---|---|
| Admin (propriétaire) | proprietaire@ebenezetrans.com | admin123 |
| Vendeur | vendeur@exemple.com | vendeur123 |
| Vendeur | mamanawa@exemple.com | vendeur123 |
| Livreur | livreur@ebenezetrans.com | livreur123 |
| Livreur | paul@ebenezetrans.com | livreur123 |
| Client | client@exemple.com | client123 |

## 4. Différences importantes avec store.js

- **Mots de passe hachés** : les mots de passe ne sont plus stockés en clair.
  Nouvelle inscription → `password_hash()` ; connexion → `password_verify()`.
- **Fonctions asynchrones** : `utilisateurCourant()`, `connecter()`, `ajouterProduit()`,
  `creerCommande()`, etc. renvoient des promesses ; toutes les pages utilisent `await`.
- **Catalogues servis par la base** : motos, tricycles, GPS, voitures, actualités,
  vidéos et diaporama de l'accueil proviennent des tables MySQL (modifiez-les dans
  phpMyAdmin, sans toucher au code).
- **Sessions côté serveur** : la session est un cookie PHP (`$_SESSION`), plus de
  champ `session` dans le localStorage.
- **Sécurité** : requêtes préparées (injection SQL impossible), contrôle des rôles
  côté serveur (un vendeur ne peut pas valider ses propres produits, etc.),
  tarifs d'abonnement forcés côté serveur.
- **Règles métier conservées** : essai gratuit 30 jours limité à 3 produits,
  seuil de stock faible à 5, message automatique au client à l'assignation d'un livreur.

## 5. Changer les photos de l'accueil vous-même

Le diaporama de la page d'accueil est piloté par la table **`diapositives`**.
Dans phpMyAdmin → table `diapositives` :

- **image** : chemin de la photo (ex : `images/moto-1.jpg`) — déposez vos nouvelles
  photos dans le dossier `images/` du site (via le gestionnaire de fichiers de
  votre hébergeur) puis indiquez leur nom ici.
- **surtitre / titre / texte** : les textes affichés sur la slide.
- **bouton1_texte / bouton1_lien** et **bouton2…** : les boutons d'action.
- **ordre** : ordre d'affichage (1, 2, 3…).
- **actif** : mettez 0 pour masquer une slide sans la supprimer.

Les bandeaux des pages internes (`.hero` et `.bandeau-page`) utilisent les photos
`images/moto-1.jpg` et `images/moto-3.jpg` : remplacez simplement ces fichiers
(en gardant le même nom) pour changer leur arrière-plan.

## 6. Tester rapidement

- `php/produits.php?action=lister` → liste JSON des produits validés.
- Connexion : `POST php/auth.php?action=connexion` avec `{"email":"...","motDePasse":"..."}`.
- Après un paiement FedaPay réussi, appelez `php/abonnements.php?action=souscrire`
  avec `{"plan":"Pro"}` pour activer l'abonnement du vendeur connecté.
