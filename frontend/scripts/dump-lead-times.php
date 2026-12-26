<?php
$c = require getenv('HOME') . '/doconnect.org/api/config.php';
$p = new PDO('mysql:host=' . $c['db_host'] . ';dbname=' . $c['db_name'] . ';charset=utf8mb4', $c['db_user'], $c['db_pass']);
foreach ($p->query('SELECT created_at, patient_name, mobile, status FROM appointments ORDER BY created_at DESC') as $r) {
    $d = new DateTime($r['created_at'], new DateTimeZone('Asia/Kolkata'));
    echo $r['created_at'] . ' | ' . $d->format('j M Y g:i A') . ' IST | ' . $r['patient_name'] . ' | ' . $r['mobile'] . ' | ' . $r['status'] . "\n";
}