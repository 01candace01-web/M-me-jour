<?php
/* ============================================================
   EBENEZER TRANS — Produits de la boutique
   GET  ?action=lister            produits validés (public)
   GET  ?action=mes_produits      produits du vendeur connecté
   GET  ?action=tous              tous les produits (admin)
   POST ?action=ajouter           (vendeur)    nom, categorie, prix, stock, description, visuel
   POST ?action=changer_statut    (admin)      id, statut
   POST ?action=definir_stock     (vendeur)    id, stock
   ============================================================ */

require __DIR__ . '/helpers.php';

$action = $_GET['action'] ?? '';

if ($action === 'lister') {
    $stmt = db()->query('SELECT p.*, u.nom AS vendeur_nom FROM produits p
                         JOIN utilisateurs u ON u.id = p.vendeur_id
                         WHERE p.statut = "valide" ORDER BY p.date_ajout DESC, p.id DESC');
    repondre(true, ['produits' => $stmt->fetchAll()]);
}

if ($action === 'mes_produits') {
    $u = exiger_role(['vendeur', 'admin']);
    $stmt = db()->prepare('SELECT * FROM produits WHERE vendeur_id = ? ORDER BY id DESC');
    $stmt->execute([$u['id']]);
    repondre(true, ['produits' => $stmt->fetchAll()]);
}

if ($action === 'tous') {
    exiger_role(['admin']);
    $stmt = db()->query('SELECT p.*, u.nom AS vendeur_nom FROM produits p
                         JOIN utilisateurs u ON u.id = p.vendeur_id
                         ORDER BY p.date_ajout DESC, p.id DESC');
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
    $u = exiger_role(['admin']);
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
    $u = exiger_role(['vendeur']);
    $entree = lire_entree();
    $id = (int) ($entree['id'] ?? 0);
    $stock = max(0, (int) ($entree['stock'] ?? 0));

    $stmt = db()->prepare('UPDATE produits SET stock = ? WHERE id = ? AND vendeur_id = ?');
    $stmt->execute([$stock, $id, $u['id']]);
    repondre(true);
}

repondre(false, null, 'Action inconnue.');
