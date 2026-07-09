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

$error = validateRequired($data, ['email', 'password']);
if ($error) {
    jsonResponse(['success' => false, 'message' => $error], 400);
}

$db = (new Database())->getConnection();

$stmt = $db->prepare("SELECT id, name, email, password FROM users WHERE email = :email");
$stmt->execute([':email' => $data['email']]);
$user = $stmt->fetch();

if (!$user || !password_verify($data['password'], $user['password'])) {
    jsonResponse(['success' => false, 'message' => 'Invalid email or password'], 401);
}

jsonResponse([
    'success' => true,
    'message' => 'Signed in successfully',
    'user' => [
        'id' => $user['id'],
        'name' => $user['name'],
        'email' => $user['email'],
    ],
]);
