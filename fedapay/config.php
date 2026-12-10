<?php
/* ============================================================
   EBENEZER TRANS — Configuration FedaPay

   1. Créez un compte sur https://fedapay.com
   2. Allez dans Paramètres → Clés API
   3. Copiez votre CLÉ SECRÈTE ci-dessous (commence par sk_...)

   Environnement :
   - 'sandbox' = paiements de test (aucun argent réel)
   - 'live'    = vrais paiements
   ============================================================ */

define('FEDA_SECRET_KEY', 'VOTRE_CLE_SECRETE_ICI');   // ← collez votre clé secrète ici
define('FEDA_ENVIRONNEMENT', 'sandbox');              // 'sandbox' pour tester, 'live' pour production

define('FEDA_API_URL', FEDA_ENVIRONNEMENT === 'live'
    ? 'https://api.fedapay.com'
    : 'https://sandbox-api.fedapay.com');

/* URL vers laquelle le client revient après le paiement */
define('FEDA_URL_RETOUR', 'http://localhost/ebenezetrans/boutique.html?paiement=ok');
