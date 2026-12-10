<?php
/* ============================================================
   EBENEZER TRANS — Données du tableau de bord admin
   GET  ?action=donnees     utilisateurs + commandes + produits + clients
   POST ?action=ajouter_livreur   nom, identifiant, email, motDePasse
   ============================================================ */

require __DIR__ . '/helpers.php';

$action = $_GET['action'] ?? '';

if ($action === 'donnees') {
    exiger_role(['admin']);

    $stmt = db()->query(
        'SELECT u.id, u.role, u.nom, u.email, u.telephone, u.identifiant,
                a.plan, a.debut AS aboDebut, a.fin AS aboFin, a.statut AS aboStatut
         FROM utilisateurs u
         LEFT JOIN abonnements a ON a.vendeur_id = u.id AND a.id = (
             SELECT MAX(a2.id) FROM abonnements a2 WHERE a2.vendeur_id = u.id
         )
         WHERE u.role IN ("vendeur", "livreur", "client")
         ORDER BY u.role, u.id'
    );
    $lignes = $stmt->fetchAll();

    $utilisateurs = [];
    foreach ($lignes as $l) {
        $u = [
            'id' => (int) $l['id'], 'role' => $l['role'], 'nom' => $l['nom'],
            'email' => $l['email'], 'telephone' => $l['telephone'], 'identifiant' => $l['identifiant'],
            'abonnement' => null,
        ];
        if ($l['role'] === 'vendeur' && $l['plan'] !== null) {
            $u['abonnement'] = ['plan' => $l['plan'], 'debut' => $l['aboDebut'], 'fin' => $l['aboFin'], 'statut' => $l['aboStatut']];
        }
        $utilisateurs[] = $u;
    }

    $stmt = db()->query(
        'SELECT c.id, c.type, c.client_id AS clientId, c.client_nom AS clientNom,
                c.telephone, c.adresse, c.details, c.montant, c.statut,
                c.livreur_id AS livreurId, c.date_commande AS date,
                l.nom AS livreurNom, l.identifiant AS livreurIdentifiant
         FROM commandes c
         LEFT JOIN utilisateurs l ON l.id = c.livreur_id
         ORDER BY c.date_commande DESC, c.id DESC'
    );
    $commandes = $stmt->fetchAll();

    $stmt = db()->query(
        'SELECT p.id, p.vendeur_id AS vendeurId, p.nom, p.categorie, p.prix, p.stock,
                p.description, p.visuel, p.statut, p.date_ajout AS date, u.nom AS vendeurNom
         FROM produits p
         JOIN utilisateurs u ON u.id = p.vendeur_id
         ORDER BY p.date_ajout DESC, p.id DESC'
    );
    $produits = $stmt->fetchAll();

    $stmt = db()->query(
        'SELECT u.id, u.nom, u.email, u.telephone,
                (SELECT COUNT(*) FROM commandes c WHERE c.client_id = u.id) AS nbCommandes,
                (SELECT COUNT(*) FROM messages m WHERE m.client_id = u.id AND m.de = "client") AS nbMessages
         FROM utilisateurs u
         WHERE u.role = "client"
         ORDER BY u.id'
    );
    $clients = $stmt->fetchAll();

    repondre(true, [
        'utilisateurs' => $utilisateurs,
        'commandes'    => $commandes,
        'produits'     => $produits,
        'clients'      => $clients,
    ]);
}

if ($action === 'ajouter_livreur' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    exiger_role(['admin']);
    $entree = lire_entree();
    $nom = trim($entree['nom'] ?? '');
    $identifiant = trim($entree['identifiant'] ?? '');
    $email = mb_strtolower(trim($entree['email'] ?? ''));
    $motDePasse = $entree['motDePasse'] ?? '';

    if ($nom === '' || $identifiant === '' || $email === '' || $motDePasse === '') {
        repondre(false, null, 'Tous les champs du livreur sont obligatoires.');
    }

    $stmt = db()->prepare('SELECT id FROM utilisateurs WHERE email = ?');
    $stmt->execute([$email]);
    if ($stmt->fetch()) { repondre(false, null, 'Cet email existe déjà.'); }

    $stmt = db()->prepare(
        'INSERT INTO utilisateurs (role, nom, email, mot_de_passe, telephone, identifiant)
         VALUES ("livreur", ?, ?, ?, "", ?)'
    );
    $stmt->execute([$nom, $email, password_hash($motDePasse, PASSWORD_DEFAULT), $identifiant]);

    repondre(true, ['id' => (int) db()->lastInsertId()]);
}

repondre(false, null, 'Action inconnue.');
