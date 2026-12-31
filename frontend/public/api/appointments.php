<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['detail' => 'Method not allowed']);
    exit;
}

$configPath = __DIR__ . '/config.php';
if (!is_readable($configPath)) {
    http_response_code(503);
    echo json_encode(['detail' => 'Booking API is not configured on the server.']);
    exit;
}

/** @var array<string, mixed> $cfg */
$cfg = require $configPath;

function client_ip(): string
{
    if (!empty($_SERVER['HTTP_CF_CONNECTING_IP'])) {
        return (string) $_SERVER['HTTP_CF_CONNECTING_IP'];
    }
    return (string) ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0');
}

function rate_limit_ok(string $ip): bool
{
    $dir = sys_get_temp_dir() . '/doconnect_rate';
    if (!is_dir($dir)) {
        @mkdir($dir, 0700, true);
    }
    $file = $dir . '/' . preg_replace('/[^a-f0-9]/i', '', md5($ip)) . '.json';
    $now = time();
    $window = 3600;
    $max = 15;
    $data = ['t' => $now, 'c' => 0];
    if (is_readable($file)) {
        $raw = file_get_contents($file);
        $decoded = json_decode($raw ?: '', true);
        if (is_array($decoded) && isset($decoded['t'], $decoded['c'])) {
            $data = $decoded;
        }
    }
    if ($now - (int) $data['t'] > $window) {
        $data = ['t' => $now, 'c' => 0];
    }
    if ((int) $data['c'] >= $max) {
        return false;
    }
    $data['c'] = (int) $data['c'] + 1;
    file_put_contents($file, json_encode($data));
    return true;
}

if (!rate_limit_ok(client_ip())) {
    http_response_code(429);
    echo json_encode(['detail' => 'Too many requests. Please call us instead.']);
    exit;
}

$raw = file_get_contents('php://input');
$body = json_decode($raw ?: '', true);
if (!is_array($body)) {
    http_response_code(400);
    echo json_encode(['detail' => 'Invalid JSON']);
    exit;
}

$patientName = trim((string) ($body['patient_name'] ?? ''));
$mobileRaw = trim((string) ($body['mobile'] ?? ''));
$mobileDigits = preg_replace('/\D+/', '', $mobileRaw) ?? '';
if (strlen($mobileDigits) === 12 && substr($mobileDigits, 0, 2) === '91') {
    $mobileDigits = substr($mobileDigits, 2);
}

if (strlen($patientName) < 2) {
    http_response_code(422);
    echo json_encode(['detail' => 'Please enter the patient name (at least 2 characters).', 'field' => 'patient_name']);
    exit;
}
if (strlen($mobileDigits) < 10) {
    http_response_code(422);
    echo json_encode(['detail' => 'Please enter a valid 10-digit mobile number.', 'field' => 'mobile']);
    exit;
}
$mobile = $mobileDigits;

$email = trim((string) ($body['email'] ?? ''));
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(422);
    echo json_encode(['detail' => 'Invalid email.']);
    exit;
}

$fields = [
    'email' => $email !== '' ? $email : null,
    'location' => trim((string) ($body['location'] ?? '')) ?: null,
    'service' => trim((string) ($body['service'] ?? '')) ?: null,
    'preferred_date' => trim((string) ($body['preferred_date'] ?? '')) ?: null,
    'preferred_slot' => trim((string) ($body['preferred_slot'] ?? '')) ?: null,
    'message' => trim((string) ($body['message'] ?? '')) ?: null,
];

try {
    $dsn = sprintf(
        'mysql:host=%s;dbname=%s;charset=utf8mb4',
        $cfg['db_host'] ?? 'localhost',
        $cfg['db_name'] ?? ''
    );
    $pdo = new PDO($dsn, (string) ($cfg['db_user'] ?? ''), (string) ($cfg['db_pass'] ?? ''), [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    ]);
} catch (Throwable $e) {
    http_response_code(503);
    echo json_encode(['detail' => 'Database connection failed.']);
    exit;
}

$bytes = random_bytes(16);
$bytes[6] = chr(ord($bytes[6]) & 0x0f | 0x40);
$bytes[8] = chr(ord($bytes[8]) & 0x3f | 0x80);
$hex = bin2hex($bytes);
$id = substr($hex, 0, 8) . '-' . substr($hex, 8, 4) . '-' . substr($hex, 12, 4) . '-' . substr($hex, 16, 4) . '-' . substr($hex, 20, 12);
$createdAt = gmdate('Y-m-d\TH:i:s\Z');

try {
    $stmt = $pdo->prepare(
        'INSERT INTO appointments (id, patient_name, mobile, email, location, service, preferred_date, preferred_slot, message, status, created_at)
         VALUES (:id, :patient_name, :mobile, :email, :location, :service, :preferred_date, :preferred_slot, :message, :status, :created_at)'
    );
    $stmt->execute([
        ':id' => $id,
        ':patient_name' => $patientName,
        ':mobile' => $mobile,
        ':email' => $fields['email'],
        ':location' => $fields['location'],
        ':service' => $fields['service'],
        ':preferred_date' => $fields['preferred_date'],
        ':preferred_slot' => $fields['preferred_slot'],
        ':message' => $fields['message'],
        ':status' => 'new',
        ':created_at' => gmdate('Y-m-d H:i:s'),
    ]);
} catch (Throwable $e) {
    error_log('doconnect appointments insert: ' . $e->getMessage());
    http_response_code(503);
    echo json_encode([
        'detail' => 'Could not save your request. The appointments table may be missing — contact the site admin or call us.',
    ]);
    exit;
}

$notifyRaw = $cfg['notify_email'] ?? '';
if (is_array($notifyRaw)) {
    $notifyList = $notifyRaw;
} elseif (is_string($notifyRaw) && trim($notifyRaw) !== '') {
    $notifyList = preg_split('/\s*,\s*/', trim($notifyRaw));
} else {
    $notifyList = [];
}
if ($notifyList !== []) {
    $subject = 'Doconnect: new callback request';
    $text = "Patient: $patientName\nMobile: $mobile\nService: " . ($fields['service'] ?? '-')
        . "\nLocation: " . ($fields['location'] ?? '-');
    $from = 'info@doconnect.org';
    $headers = "From: Doconnect <{$from}>\r\nReply-To: {$from}";
    foreach ($notifyList as $notify) {
        $notify = trim((string) $notify);
        if ($notify !== '' && filter_var($notify, FILTER_VALIDATE_EMAIL)) {
            @mail($notify, $subject, $text, $headers, '-f' . $from);
        }
    }
}

echo json_encode([
    'id' => $id,
    'patient_name' => $patientName,
    'mobile' => $mobile,
    'email' => $fields['email'],
    'location' => $fields['location'],
    'service' => $fields['service'],
    'preferred_date' => $fields['preferred_date'],
    'preferred_slot' => $fields['preferred_slot'],
    'message' => $fields['message'],
    'status' => 'new',
    'created_at' => $createdAt,
]);
