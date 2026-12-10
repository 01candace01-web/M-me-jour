<?php
/* ============================================================
   EBENEZER TRANS — Commandes (livraison, produit, location, achat)
   GET  ?action=lister   admin : toutes ; livreur : les siennes + nouvelles disponibles ; client : les siennes
   POST ?action=creer             type, clientNom, telephone, adresse, details, montant
   POST ?action=changer_statut    (admin/livreur) id, statut
   POST ?action=assigner_livreur  (admin, ou livreur qui prend une course) id, livreurId
   ============================================================ */

require __DIR__ . '/helpers.php';

$SELECT_COMMANDES =
    'SELECT c.id, c.type, c.client_id AS clientId, c.client_nom AS clientNom,
            c.telephone, c.adresse, c.details, c.montant, c.statut,
            c.livreur_id AS livreurId, c.date_commande AS date,
            l.nom AS livreurNom, l.identifiant AS livreurIdentifiant
     FROM commandes c
     LEFT JOIN utilisateurs l ON l.id = c.livreur_id';

$action = $_GET['action'] ?? '';

if ($action === 'lister') {
    $u = utilisateur_courant();
    if (!$u) { repondre(false, null, 'Connectez-vous pour voir les commandes.'); }

    if ($u['role'] === 'admin') {
        $stmt = db()->query("$SELECT_COMMANDES ORDER BY c.date_commande DESC, c.id DESC");
        repondre(true, ['commandes' => $stmt->fetchAll()]);
    }

    if ($u['role'] === 'livreur') {
        $stmt = db()->prepare(
            "$SELECT_COMMANDES WHERE c.livreur_id = ? OR (c.statut = 'nouveau' AND c.livreur_id IS NULL)
             ORDER BY (c.livreur_id = ?) DESC, c.date_commande DESC, c.id DESC"
        );
        $stmt->execute([$u['id'], $u['id']]);
        repondre(true, ['commandes' => $stmt->fetchAll()]);
    }

    $stmt = db()->prepare("$SELECT_COMMANDES WHERE c.client_id = ? ORDER BY c.date_commande DESC, c.id DESC");
    $stmt->execute([$u['id']]);
    repondre(true, ['commandes' => $stmt->fetchAll()]);
}

if ($action === 'creer' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $entree = lire_entree();
    $type = $entree['type'] ?? '';
    $clientNom = trim($entree['clientNom'] ?? '');
    if (!in_array($type, ['livraison', 'produit', 'location', 'achat'], true)) {
        repondre(false, null, 'Type de commande invalide.');
    }
    if ($clientNom === '') { repondre(false, null, 'Le nom du client est obligatoire.'); }

    $u = utilisateur_courant();
    $clientId = $u ? (int) $u['id'] : null;

    $stmt = db()->prepare(
        'INSERT INTO commandes (type, client_id, client_nom, telephone, adresse, details, montant)
         VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    $stmt->execute([
        $type,
        $clientId,
        $clientNom,
        trim($entree['telephone'] ?? ''),
        trim($entree['adresse'] ?? ''),
        trim($entree['details'] ?? ''),
        max(0, (int) ($entree['montant'] ?? 0)),
    ]);
    repondre(true, ['id' => (int) db()->lastInsertId()]);
}

if ($action === 'changer_statut' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $u = exiger_role(['admin', 'livreur']);
    $entree = lire_entree();
    $id = (int) ($entree['id'] ?? 0);
    $statut = $entree['statut'] ?? '';
    if (!in_array($statut, ['nouveau', 'en_cours', 'livree', 'annulee'], true)) {
        repondre(false, null, 'Statut invalide.');
    }

    if ($u['role'] === 'livreur') {
        $stmt = db()->prepare('UPDATE commandes SET statut = ? WHERE id = ? AND livreur_id = ?');
        $stmt->execute([$statut, $id, $u['id']]);
    } else {
        $stmt = db()->prepare('UPDATE commandes SET statut = ? WHERE id = ?');
        $stmt->execute([$statut, $id]);
    }
    repondre(true);
}

if ($action === 'assigner_livreur' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $u = exiger_role(['admin', 'livreur']);
    $entree = lire_entree();
    $id = (int) ($entree['id'] ?? 0);
    $livreurId = (int) ($entree['livreurId'] ?? 0);

    /* Un livreur ne peut prendre une course que pour lui-même */
    if ($u['role'] === 'livreur' && $livreurId !== (int) $u['id']) {
        repondre(false, null, 'Un livreur ne peut s’assigner que ses propres courses.');
    }

    $stmt = db()->prepare('SELECT id, nom, telephone, identifiant FROM utilisateurs WHERE id = ? AND role = "livreur"');
    $stmt->execute([$livreurId]);
    $livreur = $stmt->fetch();
    if (!$livreur) { repondre(false, null, 'Livreur introuvable.'); }

    $stmt = db()->prepare('UPDATE commandes SET livreur_id = ?, statut = IF(statut = "nouveau", "en_cours", statut) WHERE id = ?');
    $stmt->execute([$livreurId, $id]);

    /* Message automatique au client avec l'identifiant du livreur */
    $stmt = db()->prepare('SELECT client_id, client_nom FROM commandes WHERE id = ?');
    $stmt->execute([$id]);
    $cmd = $stmt->fetch();
    if ($cmd && $cmd['client_id']) {
        $texte = '📦 Bonjour ' . $cmd['client_nom'] . ' ! Votre commande n° ' . $id .
                 ' est confiée au livreur ID ' . ($livreur['identifiant'] ?: '—') . ' (' . $livreur['nom'] . ')' .
                 ($livreur['telephone'] ? ' — téléphone du livreur : ' . $livreur['telephone'] : '') .
                 '. Vous pouvez suivre votre commande dans votre espace client.';
        $stmt = db()->prepare('INSERT INTO messages (client_id, de, texte) VALUES (?, "admin", ?)');
        $stmt->execute([$cmd['client_id'], $texte]);
    }

    repondre(true);
}

repondre(false, null, 'Action inconnue.');
