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

$error = validateRequired($data, ['name', 'email', 'phone', 'type', 'date', 'time']);
if ($error) {
    jsonResponse(['success' => false, 'message' => $error], 400);
}

if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
    jsonResponse(['success' => false, 'message' => 'Invalid email address'], 400);
}

$validTypes = ['Boutique Visit', 'Virtual Styling'];
if (!in_array($data['type'], $validTypes)) {
    jsonResponse(['success' => false, 'message' => 'Invalid consultation type'], 400);
}

$db = (new Database())->getConnection();
$stmt = $db->prepare("INSERT INTO appointments (name, email, phone, type, date, time, notes, status) VALUES (:name, :email, :phone, :type, :date, :time, :notes, 'pending')");
$stmt->execute([
    ':name' => htmlspecialchars($data['name']),
    ':email' => htmlspecialchars($data['email']),
    ':phone' => htmlspecialchars($data['phone']),
    ':type' => htmlspecialchars($data['type']),
    ':date' => htmlspecialchars($data['date']),
    ':time' => htmlspecialchars($data['time']),
    ':notes' => htmlspecialchars($data['notes'] ?? ''),
]);

jsonResponse(['success' => true, 'message' => 'Consultation request received. Our concierge will confirm within 24 hours.']);
