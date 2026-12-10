<?php
/* ============================================================
   EBENEZER TRANS — Fonctions communes aux API PHP
   ============================================================ */

require __DIR__ . '/db.php';

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit; }

function repondre(bool $ok, $donnees = null, string $erreur = ''): void
{
    echo json_encode(
        $ok ? ['ok' => true, 'donnees' => $donnees] : ['ok' => false, 'erreur' => $erreur],
        JSON_UNESCAPED_UNICODE
    );
    exit;
}

/* Lecture du corps JSON envoyé par le JavaScript */
function lire_entree(): array
{
    $entree = json_decode(file_get_contents('php://input'), true);
    if (!is_array($entree)) { $entree = $_POST; }
    return is_array($entree) ? $entree : [];
}

function demarrer_session(): void
{
    if (session_status() === PHP_SESSION_NONE) {
        session_start();
    }
}

/* Utilisateur actuellement connecté (via session PHP), sans le mot de passe */
function utilisateur_courant(): ?array
{
    demarrer_session();
    if (empty($_SESSION['utilisateur_id'])) { return null; }
    $stmt = db()->prepare(
        'SELECT id, role, nom, email, telephone, identifiant FROM utilisateurs WHERE id = ?'
    );
    $stmt->execute([$_SESSION['utilisateur_id']]);
    $u = $stmt->fetch();
    return $u ?: null;
}

/* Bloque l'accès si l'utilisateur n'a pas un des rôles autorisés */
function exiger_role(array $roles): array
{
    $u = utilisateur_courant();
    if (!$u || !in_array($u['role'], $roles, true)) {
        repondre(false, null, 'Accès refusé : connectez-vous avec un compte autorisé.');
    }
    return $u;
}

/* Abonnement actif d'un vendeur */
function abonnement_vendeur(int $vendeurId): ?array
{
    $stmt = db()->prepare(
        'SELECT id, plan, debut, fin, statut FROM abonnements
         WHERE vendeur_id = ? ORDER BY id DESC LIMIT 1'
    );
    $stmt->execute([$vendeurId]);
    $abo = $stmt->fetch();
    if ($abo && $abo['statut'] === 'actif' && $abo['fin'] !== null && $abo['fin'] < date('Y-m-d')) {
        $maj = db()->prepare('UPDATE abonnements SET statut = "expire" WHERE vendeur_id = ? AND id = ?');
        $maj->execute([$vendeurId, $abo['id']]);
        $abo['statut'] = 'expire';
    }
    return $abo ?: null;
}
