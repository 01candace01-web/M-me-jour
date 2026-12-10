<?php
/* ============================================================
   EBENEZER TRANS — Catalogues publics (motos, tricycles, GPS,
   voitures de location, voitures des parcs, actualités, vidéos)
   GET ?action=tout
   ============================================================ */

require __DIR__ . '/helpers.php';

if (($_GET['action'] ?? '') !== 'tout') {
    repondre(false, null, 'Action inconnue.');
}

$donnees = [];

$stmt = db()->query('SELECT id, nom, prix, cylindree, visuel, description FROM motos ORDER BY id');
$donnees['motos'] = $stmt->fetchAll();

$stmt = db()->query('SELECT id, nom, prix, visuel, description FROM tricycles ORDER BY id');
$donnees['tricycles'] = $stmt->fetchAll();

$stmt = db()->query('SELECT id, nom, prix, visuel, description FROM gps ORDER BY id');
$donnees['gps'] = $stmt->fetchAll();

$stmt = db()->query('SELECT id, nom, prix_jour AS prixJour, visuel, description FROM voitures_location ORDER BY id');
$donnees['voitures'] = $stmt->fetchAll();

$stmt = db()->query('SELECT id, nom, prix, parc, km, visuel, description FROM voitures_parcs ORDER BY id');
$donnees['voituresParcs'] = $stmt->fetchAll();

$stmt = db()->query('SELECT id, titre, date_actu AS date, visuel, texte FROM actualites ORDER BY date_actu DESC, id DESC');
$donnees['actualites'] = $stmt->fetchAll();

$stmt = db()->query('SELECT id, titre, youtube, fichier, description FROM promos_videos ORDER BY id');
$donnees['promosVideos'] = $stmt->fetchAll();

repondre(true, $donnees);
