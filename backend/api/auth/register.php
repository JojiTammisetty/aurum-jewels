<?php

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/helpers.php';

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

$error = validateRequired($data, ['name', 'email', 'password']);
if ($error) {
    jsonResponse(['success' => false, 'message' => $error], 400);
}

if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
    jsonResponse(['success' => false, 'message' => 'Invalid email address'], 400);
}

if (strlen($data['password']) < 6) {
    jsonResponse(['success' => false, 'message' => 'Password must be at least 6 characters'], 400);
}

$db = (new Database())->getConnection();

// Check if email already exists
$check = $db->prepare("SELECT id FROM users WHERE email = :email");
$check->execute([':email' => $data['email']]);
if ($check->fetch()) {
    jsonResponse(['success' => false, 'message' => 'An account with this email already exists'], 409);
}

$hashedPassword = password_hash($data['password'], PASSWORD_BCRYPT);

$stmt = $db->prepare("INSERT INTO users (name, email, password) VALUES (:name, :email, :password)");
$stmt->execute([
    ':name' => htmlspecialchars($data['name']),
    ':email' => htmlspecialchars($data['email']),
    ':password' => $hashedPassword,
]);

jsonResponse(['success' => true, 'message' => 'Account created successfully. Please sign in.']);
