<?php
$c = require getenv('HOME') . '/doconnect.org/api/config.php';
$p = new PDO(
    'mysql:host=' . $c['db_host'] . ';dbname=' . $c['db_name'] . ';charset=utf8mb4',
    $c['db_user'],
    $c['db_pass'],
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
);
echo "=== appointments by month (active) ===\n";
foreach ($p->query("SELECT DATE_FORMAT(created_at,'%Y-%m') AS m, COUNT(*) AS c, MIN(created_at) AS mn, MAX(created_at) AS mx FROM appointments WHERE deleted_at IS NULL GROUP BY m ORDER BY m") as $r) {
    echo "{$r['m']} count={$r['c']} {$r['mn']} .. {$r['mx']}\n";
}
echo "\n=== monthly_expenses ===\n";
foreach ($p->query('SELECT expense_month, category, amount_inr FROM monthly_expenses ORDER BY expense_month, category') as $r) {
    echo substr($r['expense_month'], 0, 7) . " {$r['category']} {$r['amount_inr']}\n";
}