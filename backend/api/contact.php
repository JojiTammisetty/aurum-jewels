<?php

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/helpers.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}

$data = getJsonInput();

$error = validateRequired($data, ['name', 'email', 'message']);
if ($error) {
    jsonResponse(['success' => false, 'message' => $error], 400);
}

if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
    jsonResponse(['success' => false, 'message' => 'Invalid email address'], 400);
}

$db = (new Database())->getConnection();
$stmt = $db->prepare("INSERT INTO contact_messages (name, email, message, is_read) VALUES (:name, :email, :message, 0)");
$stmt->execute([
    ':name' => htmlspecialchars($data['name']),
    ':email' => htmlspecialchars($data['email']),
    ':message' => htmlspecialchars($data['message']),
]);

jsonResponse(['success' => true, 'message' => 'Your message has been received. Our concierge will respond shortly.']);
