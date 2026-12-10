<?php
/* ============================================================
   EBENEZER TRANS — Abonnements vendeurs
   GET  ?action=mon_abonnement    (vendeur)
   POST ?action=souscrire         (vendeur) plan   — appelé après paiement FedaPay
   POST ?action=enregistrer_transaction        plan, montant, fedaTxId — appelé par create_transaction.php
   ============================================================ */

require __DIR__ . '/helpers.php';

/* Tarifs officiels : identiques à create_transaction.php */
$plansValides = [
    'Gratuit 30 jours' => 0,
    'Découverte'       => 2000,
    'Pro'              => 8000,
    'Entreprise'       => 20000,
];

$action = $_GET['action'] ?? '';

if ($action === 'mon_abonnement') {
    $u = exiger_role(['vendeur']);
    repondre(true, ['abonnement' => abonnement_vendeur((int) $u['id'])]);
}

if ($action === 'souscrire' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $u = exiger_role(['vendeur']);
    $entree = lire_entree();
    $plan = $entree['plan'] ?? '';
    if (!isset($GLOBALS['plansValides'][$plan])) {
        repondre(false, null, 'Plan d’abonnement inconnu.');
    }

    $fin = $plan === 'Gratuit 30 jours' ? 'DATE_ADD(CURRENT_DATE, INTERVAL 30 DAY)' : 'NULL';
    $stmt = db()->prepare("UPDATE abonnements SET statut = 'expire' WHERE vendeur_id = ? AND statut = 'actif'");
    $stmt->execute([$u['id']]);
    $stmt = db()->prepare(
        "INSERT INTO abonnements (vendeur_id, plan, debut, fin, statut, transaction_id)
         VALUES (?, ?, CURRENT_DATE, $fin, 'actif', ?)"
    );
    $stmt->execute([$u['id'], $plan, $entree['fedaTxId'] ?? null]);

    repondre(true, ['abonnement' => abonnement_vendeur((int) $u['id'])]);
}

if ($action === 'enregistrer_transaction' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $u = exiger_role(['vendeur']);
    $entree = lire_entree();
    $plan = $entree['plan'] ?? '';
    if (!isset($GLOBALS['plansValides'][$plan])) {
        repondre(false, null, 'Plan d’abonnement inconnu.');
    }
    $stmt = db()->prepare(
        'INSERT INTO transactions_fedapay (vendeur_id, plan, montant, feda_tx_id)
         VALUES (?, ?, ?, ?)'
    );
    $stmt->execute([
        $u['id'],
        $plan,
        max(0, (int) ($entree['montant'] ?? $GLOBALS['plansValides'][$plan])),
        $entree['fedaTxId'] ?? null,
    ]);
    repondre(true, ['id' => (int) db()->lastInsertId()]);
}

repondre(false, null, 'Action inconnue.');
