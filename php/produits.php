<?php
/* ============================================================
   EBENEZER TRANS — Produits de la boutique
   GET  ?action=lister            produits validés (public, avec nom du vendeur)
   GET  ?action=mes_produits      produits du vendeur connecté
   GET  ?action=tous              tous les produits (admin)
   POST ?action=ajouter           (vendeur)    nom, categorie, prix, stock, description, visuel
   POST ?action=changer_statut    (admin)      id, statut
   POST ?action=definir_stock     (vendeur ou admin)   id, stock
   POST ?action=ajuster_stock     (vendeur ou admin)   id, delta (+1 / -1)
   POST ?action=vendre            (vendeur)    id — décrémente de 1 si stock > 0
   ============================================================ */

require __DIR__ . '/helpers.php';

$action = $_GET['action'] ?? '';

if ($action === 'lister') {
    $stmt = db()->query(
        'SELECT p.id, p.vendeur_id AS vendeurId, p.nom, p.categorie, p.prix, p.stock,
                p.description, p.visuel, p.statut, p.date_ajout AS date, u.nom AS vendeurNom
         FROM produits p
         JOIN utilisateurs u ON u.id = p.vendeur_id
         WHERE p.statut = "valide"
         ORDER BY p.date_ajout DESC, p.id DESC'
    );
    repondre(true, ['produits' => $stmt->fetchAll()]);
}

if ($action === 'mes_produits') {
    $u = exiger_role(['vendeur', 'admin']);
    $stmt = db()->prepare(
        'SELECT p.id, p.vendeur_id AS vendeurId, p.nom, p.categorie, p.prix, p.stock,
                p.description, p.visuel, p.statut, p.date_ajout AS date, u.nom AS vendeurNom
         FROM produits p
         JOIN utilisateurs u ON u.id = p.vendeur_id
         WHERE p.vendeur_id = ?
         ORDER BY p.id DESC'
    );
    $stmt->execute([$u['id']]);
    repondre(true, ['produits' => $stmt->fetchAll()]);
}

if ($action === 'tous') {
    exiger_role(['admin']);
    $stmt = db()->query(
        'SELECT p.id, p.vendeur_id AS vendeurId, p.nom, p.categorie, p.prix, p.stock,
                p.description, p.visuel, p.statut, p.date_ajout AS date, u.nom AS vendeurNom
         FROM produits p
         JOIN utilisateurs u ON u.id = p.vendeur_id
         ORDER BY p.date_ajout DESC, p.id DESC'
    );
    repondre(true, ['produits' => $stmt->fetchAll()]);
}

if ($action === 'ajouter' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $u = exiger_role(['vendeur']);

    /* Un vendeur en essai gratuit ne peut publier que 3 produits */
    $abo = abonnement_vendeur((int) $u['id']);
    if ($abo && $abo['plan'] === 'Gratuit 30 jours' && $abo['statut'] === 'actif') {
        $stmt = db()->prepare('SELECT COUNT(*) FROM produits WHERE vendeur_id = ?');
        $stmt->execute([$u['id']]);
        if ((int) $stmt->fetchColumn() >= 3) {
            repondre(false, null, 'Limite de 3 produits atteinte avec l’essai gratuit. Passez à un abonnement payant.');
        }
    }

    $entree = lire_entree();
    $nom = trim($entree['nom'] ?? '');
    if ($nom === '') { repondre(false, null, 'Le nom du produit est obligatoire.'); }

    $stmt = db()->prepare(
        'INSERT INTO produits (vendeur_id, nom, categorie, prix, stock, description, visuel)
         VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([
        $u['id'],
        $nom,
        trim($entree['categorie'] ?? ''),
        max(0, (int) ($entree['prix'] ?? 0)),
        max(0, (int) ($entree['stock'] ?? 10)),
        trim($entree['description'] ?? ''),
        mb_substr(trim($entree['visuel'] ?? '📦'), 0, 16),
    ]);

    repondre(true, ['id' => (int) db()->lastInsertId()]);
}

if ($action === 'changer_statut' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    exiger_role(['admin']);
    $entree = lire_entree();
    $id = (int) ($entree['id'] ?? 0);
    $statut = $entree['statut'] ?? '';
    if (!in_array($statut, ['attente', 'valide', 'refuse'], true)) {
        repondre(false, null, 'Statut invalide.');
    }
    $stmt = db()->prepare('UPDATE produits SET statut = ? WHERE id = ?');
    $stmt->execute([$statut, $id]);
    repondre(true);
}

if ($action === 'definir_stock' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $u = exiger_role(['vendeur', 'admin']);
    $entree = lire_entree();
    $id = (int) ($entree['id'] ?? 0);
    $stock = max(0, (int) ($entree['stock'] ?? 0));

    /* Le vendeur ne gère que ses produits ; l'admin les gère tous */
    if ($u['role'] === 'vendeur') {
        $stmt = db()->prepare('UPDATE produits SET stock = ? WHERE id = ? AND vendeur_id = ?');
        $stmt->execute([$stock, $id, $u['id']]);
    } else {
        $stmt = db()->prepare('UPDATE produits SET stock = ? WHERE id = ?');
        $stmt->execute([$stock, $id]);
    }
    repondre(true);
}

if ($action === 'ajuster_stock' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $u = exiger_role(['vendeur', 'admin']);
    $entree = lire_entree();
    $id = (int) ($entree['id'] ?? 0);
    $delta = (int) ($entree['delta'] ?? 0);

    if ($u['role'] === 'vendeur') {
        $stmt = db()->prepare('UPDATE produits SET stock = GREATEST(0, stock + ?) WHERE id = ? AND vendeur_id = ?');
        $stmt->execute([$delta, $id, $u['id']]);
    } else {
        $stmt = db()->prepare('UPDATE produits SET stock = GREATEST(0, stock + ?) WHERE id = ?');
        $stmt->execute([$delta, $id]);
    }
    repondre(true);
}

if ($action === 'vendre' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $entree = lire_entree();
    $id = (int) ($entree['id'] ?? 0);
    $stmt = db()->prepare('UPDATE produits SET stock = stock - 1 WHERE id = ? AND statut = "valide" AND stock > 0');
    $stmt->execute([$id]);
    repondre(true);
}

repondre(false, null, 'Action inconnue.');
