<?php

function jsonResponse(mixed $data, int $status = 200): void {
    http_response_code($status);
    header('Content-Type: application/json');
    echo json_encode($data);
    exit;
}

function getJsonInput(): array {
    $input = file_get_contents('php://input');
    $data = json_decode($input, true);
    return is_array($data) ? $data : [];
}

function validateRequired(array $data, array $fields): ?string {
    foreach ($fields as $field) {
        if (!isset($data[$field]) || trim((string)$data[$field]) === '') {
            return "Field '$field' is required";
        }
    }
    return null;
}

function getSessionId(): string {
    if (isset($_COOKIE['session_id'])) {
        return $_COOKIE['session_id'];
    }
    $sessionId = bin2hex(random_bytes(32));
    setcookie('session_id', $sessionId, time() + 86400 * 30, '/', '', false, true);
    return $sessionId;
}
