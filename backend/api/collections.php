<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/helpers.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}

$db = (new Database())->getConnection();

$type = $_GET['type'] ?? 'collections';

if ($type === 'signature') {
    $stmt = $db->query("SELECT * FROM signature_collections ORDER BY created_at ASC");
    jsonResponse(['success' => true, 'data' => $stmt->fetchAll()]);
} else {
    $stmt = $db->query("SELECT * FROM collections ORDER BY created_at ASC");
    jsonResponse(['success' => true, 'data' => $stmt->fetchAll()]);
}
