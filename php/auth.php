<?php
/* ============================================================
   EBENEZER TRANS — Authentification
   ?action=inscription  (POST)  nom, email, motDePasse, telephone, role
   ?action=connexion    (POST)  email, motDePasse
   ?action=deconnexion  (POST)
   ?action=moi          (GET)   utilisateur connecté + abonnement
   ============================================================ */

require __DIR__ . '/helpers.php';

$action = $_GET['action'] ?? '';

if ($action === 'inscription' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $entree = lire_entree();
    $nom       = trim($entree['nom'] ?? '');
    $email     = trim($entree['email'] ?? '');
    $motDePasse = $entree['motDePasse'] ?? '';
    $telephone = trim($entree['telephone'] ?? '');
    $role      = $entree['role'] ?? 'client';

    if ($nom === '' || $email === '' || $motDePasse === '') {
        repondre(false, null, 'Nom, email et mot de passe obligatoires.');
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        repondre(false, null, 'Adresse email invalide.');
    }
    if (strlen($motDePasse) < 6) {
        repondre(false, null, 'Le mot de passe doit contenir au moins 6 caractères.');
    }
    if (!in_array($role, ['vendeur', 'client'], true)) {
        repondre(false, null, 'Rôle non autorisé à l’inscription.');
    }

    $stmt = db()->prepare('SELECT id FROM utilisateurs WHERE email = ?');
    $stmt->execute([mb_strtolower($email)]);
    if ($stmt->fetch()) {
        repondre(false, null, 'Cet email est déjà utilisé.');
    }

    $stmt = db()->prepare(
        'INSERT INTO utilisateurs (role, nom, email, mot_de_passe, telephone)
         VALUES (?, ?, ?, ?, ?)'
    );
    $stmt->execute([$role, $nom, mb_strtolower($email), password_hash($motDePasse, PASSWORD_DEFAULT), $telephone]);
    $id = (int) db()->lastInsertId();

    /* Les vendeurs démarrent avec l'essai gratuit de 30 jours */
    if ($role === 'vendeur') {
        $stmt = db()->prepare(
            'INSERT INTO abonnements (vendeur_id, plan, debut, fin, statut)
             VALUES (?, "Gratuit 30 jours", CURRENT_DATE, DATE_ADD(CURRENT_DATE, INTERVAL 30 DAY), "actif")'
        );
        $stmt->execute([$id]);
    }

    demarrer_session();
    $_SESSION['utilisateur_id'] = $id;

    repondre(true, [
        'utilisateur' => ['id' => $id, 'role' => $role, 'nom' => $nom, 'email' => mb_strtolower($email), 'telephone' => $telephone],
    ]);
}

if ($action === 'connexion' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $entree = lire_entree();
    $email = mb_strtolower(trim($entree['email'] ?? ''));
    $motDePasse = $entree['motDePasse'] ?? '';

    $stmt = db()->prepare('SELECT * FROM utilisateurs WHERE email = ?');
    $stmt->execute([$email]);
    $u = $stmt->fetch();

    if (!$u || !password_verify($motDePasse, $u['mot_de_passe'])) {
        repondre(false, null, 'Email ou mot de passe incorrect.');
    }

    demarrer_session();
    $_SESSION['utilisateur_id'] = (int) $u['id'];

    repondre(true, ['utilisateur' => [
        'id' => (int) $u['id'], 'role' => $u['role'], 'nom' => $u['nom'],
        'email' => $u['email'], 'telephone' => $u['telephone'], 'identifiant' => $u['identifiant'],
    ]]);
}

if ($action === 'deconnexion') {
    demarrer_session();
    session_destroy();
    repondre(true);
}

if ($action === 'moi') {
    $u = utilisateur_courant();
    if (!$u) { repondre(true, ['utilisateur' => null]); }
    $u['abonnement'] = $u['role'] === 'vendeur' ? abonnement_vendeur((int) $u['id']) : null;
    repondre(true, ['utilisateur' => $u]);
}

repondre(false, null, 'Action inconnue.');
