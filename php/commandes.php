<?php
/* ============================================================
   EBENEZER TRANS — Commandes (livraison, produit, location)
   GET  ?action=lister            admin : toutes ; livreur : les siennes ; client : les siennes
   POST ?action=creer             (client ou invité) type, clientNom, telephone, adresse, details, montant
   POST ?action=changer_statut    (admin/livreur) id, statut
   POST ?action=assigner_livreur  (admin) id, livreurId
   ============================================================ */

require __DIR__ . '/helpers.php';

$action = $_GET['action'] ?? '';

if ($action === 'lister') {
    $u = utilisateur_courant();
    if (!$u) { repondre(false, null, 'Connectez-vous pour voir les commandes.'); }

    if ($u['role'] === 'admin') {
        $stmt = db()->query('SELECT c.*, l.nom AS livreur_nom, l.identifiant AS livreur_identifiant
                             FROM commandes c
                             LEFT JOIN utilisateurs l ON l.id = c.livreur_id
                             ORDER BY c.date_commande DESC, c.id DESC');
    } elseif ($u['role'] === 'livreur') {
        $stmt = db()->prepare('SELECT c.*, l.nom AS livreur_nom, l.identifiant AS livreur_identifiant
                               FROM commandes c
                               LEFT JOIN utilisateurs l ON l.id = c.livreur_id
                               WHERE c.livreur_id = ?
                               ORDER BY c.date_commande DESC, c.id DESC');
        $stmt->execute([$u['id']]);
    } else {
        $stmt = db()->prepare('SELECT c.*, l.nom AS livreur_nom, l.identifiant AS livreur_identifiant
                               FROM commandes c
                               LEFT JOIN utilisateurs l ON l.id = c.livreur_id
                               WHERE c.client_id = ?
                               ORDER BY c.date_commande DESC, c.id DESC');
        $stmt->execute([$u['id']]);
    }
    repondre(true, ['commandes' => $stmt->fetchAll()]);
}

if ($action === 'creer' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $entree = lire_entree();
    $type = $entree['type'] ?? '';
    $clientNom = trim($entree['clientNom'] ?? '');
    if (!in_array($type, ['livraison', 'produit', 'location'], true)) {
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
    $id = (int) db()->lastInsertId();

    /* Décrémenter le stock des produits commandés : "Nom x2 ; Nom2 x1" */
    if ($type === 'produit') {
        decrementer_stocks_details($entree['details'] ?? '');
    }

    repondre(true, ['id' => $id]);
}

/* Décrémente le stock de chaque produit cité dans les détails de la commande */
function decrementer_stocks_details(string $details): void
{
    foreach (explode(';', $details) as $ligne) {
        if (preg_match('/^(.*?)\s*x\s*(\d+)$/u', trim($ligne), $m)) {
            $stmt = db()->prepare('UPDATE produits SET stock = GREATEST(0, stock - ?) WHERE nom = ? AND statut = "valide"');
            $stmt->execute([(int) $m[2], trim($m[1])]);
        }
    }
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
    exiger_role(['admin']);
    $entree = lire_entree();
    $id = (int) ($entree['id'] ?? 0);
    $livreurId = (int) ($entree['livreurId'] ?? 0);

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
