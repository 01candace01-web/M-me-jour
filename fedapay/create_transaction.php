<?php
/* ============================================================
   EBENEZER TRANS — Intégration FedaPay
   Paiement des abonnements vendeurs.

   CONFIGURATION : mettez vos clés API FedaPay dans config.php
   (même dossier). Clés disponibles sur https://fedapay.com
   → Tableau de bord → Paramètres → Clés API.
   ============================================================ */

require __DIR__ . '/config.php';

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

/* ---------- Lecture des données envoyées ---------- */
$entree = json_decode(file_get_contents('php://input'), true);
if (!is_array($entree)) { $entree = $_POST; }

$plan      = isset($entree['plan'])    ? $entree['plan']    : '';
$montant   = isset($entree['montant']) ? intval($entree['montant']) : 0;
$nom       = isset($entree['nom'])     ? trim($entree['nom'])     : '';
$email     = isset($entree['email'])   ? trim($entree['email'])   : '';
$telephone = isset($entree['telephone']) ? trim($entree['telephone']) : '';

$plansValides = [
    'Decouverte'  => 5000,
    'Pro'         => 15000,
    'Entreprise'  => 35000,
];

/* ---------- Vérifications ---------- */
if (FEDA_SECRET_KEY === 'VOTRE_CLE_SECRETE_ICI') {
    repondre(false, 'FedaPay n\'est pas encore configuré. Ajoutez votre clé secrète dans le fichier fedapay/config.php.');
}
if (!isset($plansValides[$plan])) {
    repondre(false, 'Plan d\'abonnement inconnu.');
}
if ($montant !== $plansValides[$plan]) {
    $montant = $plansValides[$plan]; /* sécurité : on force le tarif officiel */
}
if ($nom === '' || $email === '') {
    repondre(false, 'Nom et email du payeur obligatoires.');
}

/* ---------- Création de la transaction FedaPay ---------- */
$description = 'Abonnement ' . $plan . ' — EBENEZER TRANS';

$transaction = [
    'description' => $description,
    'amount'      => $montant,
    'currency'    => ['iso' => 'XOF'],
    'callback_url' => FEDA_URL_RETOUR,
    'customer' => [
        'firstname' => $nom,
        'lastname'  => '',
        'email'     => $email,
    ],
    'custom_metadata' => [
        'plan'      => $plan,
        'boutique'  => 'EBENEZER TRANS',
        'telephone' => $telephone,
    ],
];

$reponse = appelFedaPay('POST', '/v1/transactions', $transaction);

if (!$reponse['succes']) {
    repondre(false, 'Erreur FedaPay : ' . $reponse['erreur']);
}

$idTransaction = isset($reponse['donnees']['transaction']['id'])
    ? $reponse['donnees']['transaction']['id'] : null;

if (!$idTransaction) {
    repondre(false, 'Réponse FedaPay inattendue.');
}

/* ---------- Génération du lien de paiement ---------- */
$lien = appelFedaPay('POST', '/v1/transactions/' . $idTransaction . '/token');

if (!$lien['succes']) {
    repondre(false, 'Erreur lien de paiement : ' . $lien['erreur']);
}

$urlPaiement = isset($lien['donnees']['token']['url']) ? $lien['donnees']['token']['url'] : '';

if ($urlPaiement === '') {
    repondre(false, 'Lien de paiement non reçu de FedaPay.');
}

repondre(true, 'Transaction créée', [
    'url_paiement' => $urlPaiement,
    'id_transaction' => $idTransaction,
]);

/* ---------- Fonctions ---------- */
function appelFedaPay($methode, $chemin, $donnees = null) {
    $url = FEDA_API_URL . $chemin;
    $corps = $donnees !== null ? json_encode($donnees) : null;

    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST  => $methode,
        CURLOPT_HTTPHEADER => [
            'Authorization: Bearer ' . FEDA_SECRET_KEY,
            'Content-Type: application/json',
            'Accept: application/json',
        ],
        CURLOPT_POSTFIELDS => $corps,
        CURLOPT_TIMEOUT => 30,
    ]);
    $brut  = curl_exec($ch);
    $erreur = curl_error($ch);
    $code  = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($brut === false) {
        return ['succes' => false, 'erreur' => $erreur];
    }
    $json = json_decode($brut, true);
    if ($code >= 400) {
        $msg = isset($json['message']) ? $json['message'] : 'Code HTTP ' . $code;
        return ['succes' => false, 'erreur' => $msg];
    }
    return ['succes' => true, 'donnees' => $json];
}

function repondre($succes, $message, $extra = []) {
    echo json_encode(array_merge(['succes' => $succes, 'message' => $message], $extra));
    exit;
}
