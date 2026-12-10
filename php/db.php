<?php
/* ============================================================
   EBENEZER TRANS — Connexion à la base de données MySQL
   Adaptez les 4 constantes ci-dessous à votre hébergement.
   ============================================================ */

define('DB_HOTE', 'localhost');
define('DB_NOM',  'ebenezetrans');
define('DB_USER', 'root');
define('DB_PASS', '');

function db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        try {
            $pdo = new PDO(
                'mysql:host=' . DB_HOTE . ';dbname=' . DB_NOM . ';charset=utf8mb4',
                DB_USER,
                DB_PASS,
                [
                    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                ]
            );
        } catch (PDOException $e) {
            http_response_code(500);
            header('Content-Type: application/json; charset=utf-8');
            die(json_encode(['ok' => false, 'erreur' => 'Base de données inaccessible.']));
        }
    }
    return $pdo;
}
