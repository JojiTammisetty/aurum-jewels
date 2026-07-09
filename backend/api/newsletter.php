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

if (!isset($data['email']) || trim($data['email']) === '') {
    jsonResponse(['success' => false, 'message' => 'Email is required'], 400);
}

if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
    jsonResponse(['success' => false, 'message' => 'Invalid email address'], 400);
}

$db = (new Database())->getConnection();

$check = $db->prepare("SELECT id, is_active FROM newsletter_subscribers WHERE email = :email");
$check->execute([':email' => $data['email']]);
$existing = $check->fetch();

if ($existing) {
    if (!$existing['is_active']) {
        $stmt = $db->prepare("UPDATE newsletter_subscribers SET is_active = 1 WHERE id = :id");
        $stmt->execute([':id' => $existing['id']]);
    }
    jsonResponse(['success' => true, 'message' => 'You are already subscribed to The Inner Circle.']);
} else {
    $stmt = $db->prepare("INSERT INTO newsletter_subscribers (email, is_active) VALUES (:email, 1)");
    $stmt->execute([':email' => htmlspecialchars($data['email'])]);
    jsonResponse(['success' => true, 'message' => 'Welcome to The Inner Circle. You will receive exclusive updates.']);
}
