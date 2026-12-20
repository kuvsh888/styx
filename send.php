<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=UTF-8');

/* ==========================================================================
   НАСТРОЙКИ ПОЧТЫ «СТИКС»
   ========================================================================== */
$recipientEmail = 'Styx-ch@mail.ru';
$senderEmail    = 'no-reply@styx-pavlovsk.ru';
$minFillSeconds = 2;

/* ==========================================================================
   ОБРАБОТКА ЗАПРОСА
   ========================================================================== */
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'ok' => false,
        'error' => 'Метод не поддерживается'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$rawBody = file_get_contents('php://input');
$data = json_decode($rawBody ?: '', true);

if (!is_array($data)) {
    $data = $_POST;
}

$honeypot = trim((string)($data['website'] ?? ''));
if ($honeypot !== '') {
    echo json_encode(['ok' => true], JSON_UNESCAPED_UNICODE);
    exit;
}

$formStartedAt = isset($data['form_started_at']) ? (int)$data['form_started_at'] : 0;
if ($formStartedAt > 0 && (time() - $formStartedAt) < $minFillSeconds) {
    http_response_code(429);
    echo json_encode([
        'ok' => false,
        'error' => 'Подождите пару секунд и повторите отправку заявки.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$consent = !empty($data['consent']);
if (!$consent) {
    http_response_code(400);
    echo json_encode([
        'ok' => false,
        'error' => 'Необходимо согласие на обработку персональных данных (152-ФЗ).'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$phoneRaw = trim((string)($data['phone'] ?? ''));
$phoneDigits = preg_replace('/\D+/', '', $phoneRaw);

if (!is_string($phoneDigits) || strlen($phoneDigits) !== 11 || ($phoneDigits[0] !== '7' && $phoneDigits[0] !== '8')) {
    http_response_code(400);
    echo json_encode([
        'ok' => false,
        'error' => 'Укажите корректный номер телефона в формате +7 (XXX) XXX-XX-XX.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

$cleanText = static function ($value, int $maxLength = 500): string {
    $text = trim(strip_tags((string)$value));
    if (function_exists('mb_substr')) {
        return mb_substr($text, 0, $maxLength, 'UTF-8');
    }
    return substr($text, 0, $maxLength);
};

$contactMethod = $cleanText($data['contact_method'] ?? 'MAX', 50);
$source        = $cleanText($data['source'] ?? 'Сайт СТИКС', 120);
$service       = $cleanText($data['service'] ?? '', 200);
$comment       = $cleanText($data['comment'] ?? '', 500);
$calcTotal     = $cleanText($data['calc_total'] ?? '', 60);
$calcSummary   = $cleanText($data['calc_summary'] ?? '', 1000);

$lines = [
    'Новая заявка — Ритуальная компания «СТИКС» (г. Павловск)',
    'Источник: ' . $source,
    'Телефон: ' . $cleanText($phoneRaw, 30),
    'Способ связи: ' . $contactMethod,
];

if ($service !== '') {
    $lines[] = 'Услуга / товар: ' . $service;
}
if ($comment !== '') {
    $lines[] = 'Комментарий: ' . $comment;
}
if ($calcTotal !== '') {
    $lines[] = 'Ориентировочная сумма: ' . $calcTotal;
}
if ($calcSummary !== '') {
    $lines[] = "Параметры расчёта:\n" . $calcSummary;
}

$lines[] = 'Время (сервер): ' . date('d.m.Y H:i');
$message = implode("\n", $lines);

$subjectRaw = 'Заявка с сайта СТИКС: ' . $cleanText($phoneRaw, 30);
$subject = '=?UTF-8?B?' . base64_encode($subjectRaw) . '?=';
$headers = implode("\r\n", [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'From: ' . $senderEmail,
    'Reply-To: ' . $recipientEmail
]);

$sent = @mail($recipientEmail, $subject, $message, $headers);

if ($sent) {
    echo json_encode(['ok' => true], JSON_UNESCAPED_UNICODE);
    exit;
}

http_response_code(502);
echo json_encode([
    'ok' => false,
    'error' => 'Не удалось отправить письмо на сервере. Позвоните по номеру 8-905-050-62-94.'
], JSON_UNESCAPED_UNICODE);
