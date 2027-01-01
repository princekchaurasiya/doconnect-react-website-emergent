<?php
declare(strict_types=1);

require __DIR__ . '/lib.php';

admin_handle_auth();
if (!admin_logged_in()) {
    admin_login_page();
    exit;
}

$db = admin_pdo();
$view = $_GET['view'] ?? 'leads';

// ---- POST actions ---------------------------------------------------------------------------
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (isset($_POST['update_id'], $_POST['status'])) {
        $id = trim((string) $_POST['update_id']);
        $status = trim((string) $_POST['status']);
        if (in_array($status, ADMIN_STATUSES, true) && preg_match('/^[a-f0-9-]{36}$/i', $id)) {
            $earn = trim((string) ($_POST['earned_amount'] ?? ''));
            $earnVal = $earn === '' ? null : max(0, (int) $earn);
            $st = $db->prepare('UPDATE appointments SET status = :s, earned_amount = :e, updated_at = :u WHERE id = :id AND deleted_at IS NULL');
            $st->execute([':s' => $status, ':e' => $earnVal, ':u' => gmdate('Y-m-d H:i:s'), ':id' => $id]);
        }
        header('Location: index.php?' . admin_query_string());
        exit;
    }
    if (isset($_POST['soft_delete_id'])) {
        $id = trim((string) $_POST['soft_delete_id']);
        if (preg_match('/^[a-f0-9-]{36}$/i', $id)) {
            $db->prepare('UPDATE appointments SET deleted_at = :d WHERE id = :id')->execute([':d' => gmdate('Y-m-d H:i:s'), ':id' => $id]);
        }
        header('Location: index.php?' . admin_query_string(['filter' => 'deleted']));
        exit;
    }
    if (isset($_POST['restore_id'])) {
        $id = trim((string) $_POST['restore_id']);
        if (preg_match('/^[a-f0-9-]{36}$/i', $id)) {
            $db->prepare('UPDATE appointments SET deleted_at = NULL WHERE id = :id')->execute([':id' => $id]);
        }
        header('Location: index.php?' . admin_query_string(['filter' => 'all']));
        exit;
    }
    if ($view === 'add' && isset($_POST['add_lead'])) {
        $name = trim((string) ($_POST['patient_name'] ?? ''));
        $mobile = preg_replace('/\D+/', '', (string) ($_POST['mobile'] ?? '')) ?? '';
        if (strlen($name) >= 2 && strlen($mobile) >= 10) {
            $id = admin_uuid();
            $db->prepare(
                'INSERT INTO appointments (id, patient_name, mobile, email, keyword, location, area, service, preferred_date, preferred_slot, message, source_channel, earned_amount, status, location_source, created_at)
                 VALUES (:id,:n,:m,:e,:k,:loc,:a,:svc,:pd,:ps,:msg,:src,:earn,:st,:lsrc,:c)'
            )->execute([
                ':id' => $id,
                ':n' => $name,
                ':m' => $mobile,
                ':e' => trim((string) ($_POST['email'] ?? '')) ?: null,
                ':k' => trim((string) ($_POST['keyword'] ?? '')) ?: null,
                ':loc' => trim((string) ($_POST['location'] ?? '')) ?: null,
                ':a' => trim((string) ($_POST['area'] ?? '')) ?: null,
                ':svc' => trim((string) ($_POST['service'] ?? '')) ?: 'Doctor home visit',
                ':pd' => trim((string) ($_POST['preferred_date'] ?? '')) ?: null,
                ':ps' => trim((string) ($_POST['preferred_slot'] ?? '')) ?: null,
                ':msg' => trim((string) ($_POST['message'] ?? '')) ?: null,
                ':src' => 'admin',
                ':earn' => ($_POST['earned_amount'] ?? '') !== '' ? (int) $_POST['earned_amount'] : null,
                ':st' => in_array($_POST['status'] ?? '', ADMIN_STATUSES, true) ? $_POST['status'] : 'new',
                ':lsrc' => 'admin',
                ':c' => (new DateTime('now', new DateTimeZone('Asia/Kolkata')))->format('Y-m-d H:i:s'),
            ]);
            header('Location: index.php?' . admin_query_string());
            exit;
        }
        $addError = 'Name (2+ chars) and valid mobile required.';
    }
}

// ---- Clicks view ----------------------------------------------------------------------------
if ($view === 'clicks') {
    admin_head('Clicks');
    admin_nav('clicks');
    $rows = $db->query('SELECT * FROM ad_clicks WHERE deleted_at IS NULL ORDER BY created_at DESC LIMIT 200')->fetchAll(PDO::FETCH_ASSOC);
    echo '<div class="card"><h1>Clicks</h1><p class="muted">Orphan ad / call events logged from the site.</p>';
    if (!$rows) {
        echo '<p class="muted">No clicks yet.</p>';
    } else {
        echo '<div class="table-scroll"><table class="desk"><thead><tr><th>When</th><th>Type</th><th>Patient</th><th>Mobile</th><th>Keyword</th><th>Details</th></tr></thead><tbody>';
        foreach ($rows as $r) {
            echo '<tr><td>' . h(admin_format_ist((string) $r['created_at'])) . '</td><td>' . h((string) $r['event_type']) . '</td>';
            echo '<td>' . h((string) ($r['patient_name'] ?? '')) . '</td><td>' . h((string) ($r['mobile'] ?? '')) . '</td>';
            echo '<td>' . h((string) ($r['keyword'] ?? '')) . '</td><td>' . h((string) ($r['details'] ?? '')) . '</td></tr>';
        }
        echo '</tbody></table></div>';
        foreach ($rows as $r) {
            $mobile = (string) ($r['mobile'] ?? '');
            echo '<div class="mob lead">';
            echo '<strong>' . h((string) ($r['event_type'] ?? 'Click')) . '</strong>';
            echo '<div class="lead-line muted">' . h(admin_format_ist((string) $r['created_at'])) . '</div>';
            if (!empty($r['patient_name'])) {
                echo '<div class="lead-line"><strong>' . h((string) $r['patient_name']) . '</strong></div>';
            }
            if ($mobile !== '') {
                echo '<div class="lead-line">' . h($mobile) . '</div>';
                echo '<div class="lead-actions"><a class="call" href="tel:' . h($mobile) . '">Call</a><a class="wa" href="' . h(admin_whatsapp_url($mobile)) . '">WhatsApp</a></div>';
            }
            if (!empty($r['keyword'])) {
                echo '<div class="lead-line"><span class="kw">' . h((string) $r['keyword']) . '</span></div>';
            }
            if (!empty($r['details'])) {
                echo '<div class="lead-line muted">' . h((string) $r['details']) . '</div>';
            }
            echo '</div>';
        }
    }
    echo '</div>';
    admin_foot();
    exit;
}

// ---- Add client -----------------------------------------------------------------------------
if ($view === 'add') {
    admin_head('Add client');
    admin_nav('add');
    echo '<div class="card" style="max-width:560px"><h1>Add client</h1>';
    if (!empty($addError)) {
        echo '<p class="err">' . h($addError) . '</p>';
    }
    echo '<form method="post"><input type="hidden" name="add_lead" value="1">';
    $fields = ['patient_name' => 'Patient name', 'mobile' => 'Mobile', 'email' => 'Email', 'keyword' => 'Keyword', 'location' => 'Location', 'area' => 'Area', 'service' => 'Service', 'preferred_date' => 'Preferred date', 'preferred_slot' => 'Slot', 'message' => 'Message', 'earned_amount' => 'Amount ₹ (optional)'];
    foreach ($fields as $n => $label) {
        echo '<p class="muted">' . h($label) . '</p><input type="text" name="' . h($n) . '"' . ($n === 'patient_name' || $n === 'mobile' ? ' required' : '') . '>';
    }
    echo '<p class="muted">Status</p><select name="status">';
    foreach (ADMIN_STATUSES as $s) {
        echo '<option value="' . h($s) . '">' . h(admin_status_label($s)) . '</option>';
    }
    echo '</select><p style="margin-top:14px"><button type="submit">Save lead</button></p></form></div>';
    admin_foot();
    exit;
}

// ---- Leads list -----------------------------------------------------------------------------
// Default: all dates (import is multi-month for expenses; leads file was Dec-only but users expect full history).
$range = $_GET['range'] ?? 'all';
[$fromDt, $toDt] = admin_date_bounds($range, trim((string) ($_GET['from'] ?? '')), trim((string) ($_GET['to'] ?? '')));
$filter = $_GET['filter'] ?? 'all';
$q = trim((string) ($_GET['q'] ?? ''));
$perRaw = (int) ($_GET['per'] ?? 25);
$per = in_array($perRaw, [10, 25, 50, 100], true) ? $perRaw : 25;
$page = max(1, (int) ($_GET['page'] ?? 1));
if ($per < 1) {
    $per = 25;
}

$where = [];
$params = [];
if ($filter === 'deleted') {
    $where[] = 'deleted_at IS NOT NULL';
} else {
    $where[] = 'deleted_at IS NULL';
    if ($filter !== 'all' && in_array($filter, ADMIN_STATUSES, true)) {
        $where[] = 'status = ?';
        $params[] = $filter;
    }
}
if ($fromDt !== null) {
    $where[] = 'created_at >= ?';
    $params[] = $fromDt;
}
if ($toDt !== null) {
    $where[] = 'created_at <= ?';
    $params[] = $toDt;
}
if ($q !== '') {
    $where[] = '(patient_name LIKE ? OR mobile LIKE ? OR keyword LIKE ? OR message LIKE ? OR location LIKE ? OR area LIKE ?)';
    $like = '%' . $q . '%';
    array_push($params, $like, $like, $like, $like, $like, $like);
}
$whereSql = $where ? ('WHERE ' . implode(' AND ', $where)) : '';

$countStmt = $db->prepare("SELECT COUNT(*) FROM appointments $whereSql");
$countStmt->execute($params);
$total = (int) $countStmt->fetchColumn();
$pages = max(1, (int) ceil($total / $per));
$page = min($page, $pages);
$offset = ($page - 1) * $per;

$listStmt = $db->prepare("SELECT * FROM appointments $whereSql ORDER BY created_at DESC LIMIT $per OFFSET $offset");
$listStmt->execute($params);
$rows = $listStmt->fetchAll(PDO::FETCH_ASSOC);

// Status counts (same date bounds, not deleted)
$countBase = 'FROM appointments WHERE deleted_at IS NULL';
$dateClause = '';
$dateParams = [];
if ($fromDt !== null) {
    $dateClause .= ' AND created_at >= ?';
    $dateParams[] = $fromDt;
}
if ($toDt !== null) {
    $dateClause .= ' AND created_at <= ?';
    $dateParams[] = $toDt;
}
$cs = $db->prepare("SELECT status, COUNT(*) c FROM appointments WHERE deleted_at IS NULL $dateClause GROUP BY status");
$cs->execute($dateParams);
$byStatus = [];
foreach ($cs->fetchAll(PDO::FETCH_ASSOC) as $r) {
    $byStatus[$r['status']] = (int) $r['c'];
}
$delStmt = $db->prepare("SELECT COUNT(*) FROM appointments WHERE deleted_at IS NOT NULL $dateClause");
$delStmt->execute($dateParams);
$deletedN = (int) $delStmt->fetchColumn();
$allN = array_sum($byStatus);

admin_head('Leads');
admin_nav('leads');

$rangeLabel = $fromDt && $toDt ? (substr($fromDt, 0, 10) . ' – ' . substr($toDt, 0, 10)) : 'All dates';
echo '<div class="card"><h1 style="margin:0">Leads</h1>';
echo '<p class="muted">Keyword column shows which search term brought the user. ₹ amount is on won deals. Showing <strong>' . h($rangeLabel) . '</strong>.</p>';

echo '<div class="filters"><a class="pill' . ($range === 'all' ? '' : ' dim') . '" href="index.php?' . h(admin_query_string(['range' => 'all', 'page' => 1, 'from' => '', 'to' => ''])) . '">All dates</a>';
echo '<a class="pill' . ($range === 'month' ? '' : ' dim') . '" href="index.php?' . h(admin_query_string(['range' => 'month', 'page' => 1, 'from' => '', 'to' => ''])) . '">This month</a>';
foreach (['lastmonth' => 'Last month', 'today' => 'Today', 'week' => 'Last 7 days'] as $rk => $rl) {
    echo '<a class="pill' . ($range === $rk ? '' : ' dim') . '" href="index.php?' . h(admin_query_string(['range' => $rk, 'page' => 1, 'from' => '', 'to' => ''])) . '">' . h($rl) . '</a>';
}
echo '<form method="get" class="date-row">';
foreach ($_GET as $k => $v) {
    if (!in_array($k, ['from', 'to', 'range'], true) && is_string($v)) {
        echo '<input type="hidden" name="' . h($k) . '" value="' . h($v) . '">';
    }
}
echo '<input type="date" name="from" aria-label="From date"><input type="date" name="to" aria-label="To date"><button type="submit" class="btn2">Apply</button></form></div>';

echo '<span class="pills">';
echo '<a class="pill' . ($filter === 'all' ? '' : ' dim') . '" href="index.php?' . h(admin_query_string(['filter' => 'all', 'page' => 1])) . '">All ' . $allN . '</a>';
foreach (ADMIN_STATUSES as $st) {
    $n = $byStatus[$st] ?? 0;
    $lab = $st === 'spam' ? 'Junk' : ucfirst($st);
    echo '<a class="pill' . ($filter === $st ? '' : ' dim') . '" href="index.php?' . h(admin_query_string(['filter' => $st, 'page' => 1])) . '">' . h($lab) . ' ' . $n . '</a>';
}
echo '<a class="pill' . ($filter === 'deleted' ? '' : ' dim') . '" href="index.php?' . h(admin_query_string(['filter' => 'deleted', 'page' => 1])) . '">Deleted ' . $deletedN . '</a>';
echo '</span>';

echo '<form method="get" class="filters"><input type="search" name="q" placeholder="Search name, mobile, keyword…" value="' . h($q) . '" style="max-width:280px">';
foreach ($_GET as $k => $v) {
    if ($k !== 'q' && $k !== 'page' && is_string($v)) {
        echo '<input type="hidden" name="' . h($k) . '" value="' . h($v) . '">';
    }
}
echo '<select name="per" style="width:auto" onchange="this.form.submit()">';
foreach ([10, 25, 50, 100] as $n) {
    echo '<option value="' . $n . '"' . ($per === $n ? ' selected' : '') . '>Show ' . $n . '</option>';
}
echo '</select><button type="submit">Search</button></form>';

echo '<p class="muted">Page ' . $page . ' of ' . $pages . ' · ' . $total . ' rows</p>';

if (!$rows) {
    echo '<p class="muted">No leads in this view.</p>';
} else {
    echo '<div class="table-scroll"><table class="desk"><thead><tr><th>Date</th><th>Patient</th><th>Keyword</th><th>Request</th><th>Message</th><th>Location</th><th>Status</th><th>Actions</th></tr></thead><tbody>';
    foreach ($rows as $r) {
        $mob = h((string) $r['mobile']);
        $wa = admin_whatsapp_url((string) $r['mobile']);
        echo '<tr><td>' . admin_format_ist_html((string) $r['created_at']) . '</td>';
        echo '<td><strong>' . h((string) $r['patient_name']) . '</strong><br>' . $mob;
        if ((int) ($r['earned_amount'] ?? 0) > 0) {
            echo '<br><span class="amt">₹' . number_format((int) $r['earned_amount']) . '</span>';
        }
        if (!empty($r['email'])) {
            echo '<br><span class="muted">' . h((string) $r['email']) . '</span>';
        }
        echo '<br><a href="tel:' . $mob . '">Call</a> · <a href="' . h($wa) . '">WhatsApp</a></td>';
        echo '<td>';
        if (!empty($r['keyword'])) {
            echo '<span class="kw">' . h((string) $r['keyword']) . '</span>';
            if (!empty($r['keyword_match'])) {
                echo '<br><span class="muted">' . h((string) $r['keyword_match']) . '</span>';
            }
        } else {
            echo '<span class="muted">No keyword</span>';
        }
        echo '</td><td>' . h((string) ($r['service'] ?? ''));
        if (!empty($r['preferred_date'])) {
            echo '<br><span class="muted">' . h((string) $r['preferred_date'] . ' ' . ($r['preferred_slot'] ?? '')) . '</span>';
        }
        echo '</td><td class="muted">' . h(substr((string) ($r['message'] ?? ''), 0, 120)) . '</td>';
        echo '<td>' . h((string) ($r['location'] ?? '')) . '<br><span class="muted">' . h((string) ($r['area'] ?? '')) . ' ' . h((string) ($r['pincode'] ?? '')) . '</span></td>';
        echo '<td>' . h(admin_status_label((string) $r['status'])) . '</td><td>';
        if ($filter !== 'deleted') {
            admin_lead_update_form($r);
            echo '<form method="post" onsubmit="return confirm(\'Delete?\')" style="margin-top:6px"><input type="hidden" name="soft_delete_id" value="' . h((string) $r['id']) . '"><button type="submit" class="btn2" style="padding:4px 8px;font-size:11px">Delete</button></form>';
        } else {
            echo '<form method="post"><input type="hidden" name="restore_id" value="' . h((string) $r['id']) . '"><button type="submit" class="btn2">Restore</button></form>';
        }
        echo '</td></tr>';
    }
    echo '</tbody></table></div>';
    foreach ($rows as $r) {
        $mobileRaw = (string) $r['mobile'];
        $mob = h($mobileRaw);
        echo '<article class="mob lead">';
        echo '<strong>' . h((string) $r['patient_name']) . '</strong>';
        echo '<div class="lead-line muted">' . admin_format_ist_html((string) $r['created_at']) . '</div>';
        echo '<div class="lead-line"><a href="tel:' . $mob . '">' . $mob . '</a> · ' . h(admin_status_label((string) $r['status'])) . '</div>';
        if (!empty($r['email'])) {
            echo '<div class="lead-line"><a href="mailto:' . h((string) $r['email']) . '">' . h((string) $r['email']) . '</a></div>';
        }
        echo '<div class="lead-actions"><a class="call" href="tel:' . $mob . '">Call</a><a class="wa" href="' . h(admin_whatsapp_url($mobileRaw)) . '">WhatsApp</a></div>';
        if (!empty($r['keyword'])) {
            echo '<div class="lead-line"><span class="kw">' . h((string) $r['keyword']) . '</span>';
            if (!empty($r['keyword_match'])) {
                echo ' <span class="muted">' . h((string) $r['keyword_match']) . '</span>';
            }
            echo '</div>';
        }
        $request = trim((string) ($r['service'] ?? ''));
        if (!empty($r['preferred_date']) || !empty($r['preferred_slot'])) {
            $request = trim($request . ' · ' . trim((string) ($r['preferred_date'] ?? '') . ' ' . (string) ($r['preferred_slot'] ?? '')));
        }
        if ($request !== '') {
            echo '<div class="lead-line">' . h($request) . '</div>';
        }
        $place = trim((string) ($r['location'] ?? '') . ' ' . (string) ($r['area'] ?? '') . ' ' . (string) ($r['pincode'] ?? ''));
        if ($place !== '') {
            echo '<div class="lead-line">' . h($place) . '</div>';
        }
        if (!empty($r['message'])) {
            echo '<div class="lead-line">' . h((string) $r['message']) . '</div>';
        }
        if ((int) ($r['earned_amount'] ?? 0) > 0) {
            echo '<div class="lead-line"><span class="amt">₹' . number_format((int) $r['earned_amount']) . '</span></div>';
        }
        if ($filter !== 'deleted') {
            admin_lead_update_form($r);
            echo '<form method="post" onsubmit="return confirm(\'Delete?\')" style="margin-top:8px"><input type="hidden" name="soft_delete_id" value="' . h((string) $r['id']) . '"><button type="submit" class="btn2">Delete</button></form>';
        } else {
            echo '<form method="post" style="margin-top:8px"><input type="hidden" name="restore_id" value="' . h((string) $r['id']) . '"><button type="submit" class="btn2">Restore</button></form>';
        }
        echo '</article>';
    }
}

if ($pages > 1) {
    echo '<p class="pills">';
    if ($page > 1) {
        echo '<a class="pill dim" href="index.php?' . h(admin_query_string(['page' => $page - 1])) . '">← Prev</a>';
    }
    if ($page < $pages) {
        echo '<a class="pill dim" href="index.php?' . h(admin_query_string(['page' => $page + 1])) . '">Next →</a>';
    }
    echo '</p>';
}

echo '</div>';
admin_foot();