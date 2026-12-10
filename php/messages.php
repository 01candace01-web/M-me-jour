<?php
/* ============================================================
   EBENEZER TRANS — Messages de la page Discussion
   GET  ?action=lister            client : sa conversation ; admin : ?clientId=N ou toutes
   POST ?action=envoyer           texte (+ clientId pour l'admin)
   ============================================================ */

require __DIR__ . '/helpers.php';

$action = $_GET['action'] ?? '';

if ($action === 'lister') {
    $u = utilisateur_courant();
    if (!$u) { repondre(false, null, 'Connectez-vous pour accéder à la discussion.'); }

    if ($u['role'] === 'admin') {
        $clientId = (int) ($_GET['clientId'] ?? 0);
        if ($clientId > 0) {
            $stmt = db()->prepare('SELECT m.id, m.client_id AS clientId, m.de, m.texte, m.date_message AS date,
                                   c.nom AS client_nom FROM messages m
                                   LEFT JOIN utilisateurs c ON c.id = m.client_id
                                   WHERE m.client_id = ? ORDER BY m.date_message, m.id');
            $stmt->execute([$clientId]);
        } else {
            $stmt = db()->query('SELECT m.id, m.client_id AS clientId, m.de, m.texte, m.date_message AS date,
                                   c.nom AS client_nom FROM messages m
                                 LEFT JOIN utilisateurs c ON c.id = m.client_id
                                 ORDER BY m.date_message, m.id');
        }
    } else {
        $stmt = db()->prepare('SELECT m.id, m.client_id AS clientId, m.de, m.texte, m.date_message AS date,
                                   c.nom AS client_nom FROM messages m
                               LEFT JOIN utilisateurs c ON c.id = m.client_id
                               WHERE m.client_id = ? ORDER BY m.date_message, m.id');
        $stmt->execute([$u['id']]);
    }
    repondre(true, ['messages' => $stmt->fetchAll()]);
}

if ($action === 'envoyer' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $u = exiger_role(['admin', 'client', 'vendeur', 'livreur']);
    $entree = lire_entree();
    $texte = trim($entree['texte'] ?? '');
    if ($texte === '') { repondre(false, null, 'Message vide.'); }

    if ($u['role'] === 'admin') {
        $clientId = (int) ($entree['clientId'] ?? 0);
        if ($clientId <= 0) { repondre(false, null, 'Client destinataire manquant.'); }
        $de = 'admin';
    } else {
        $clientId = (int) $u['id'];
        $de = 'client';
    }

    $stmt = db()->prepare('INSERT INTO messages (client_id, de, texte) VALUES (?, ?, ?)');
    $stmt->execute([$clientId, $de, $texte]);

    repondre(true, ['id' => (int) db()->lastInsertId()]);
}

repondre(false, null, 'Action inconnue.');
