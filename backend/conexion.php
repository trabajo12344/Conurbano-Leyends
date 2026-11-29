<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
function responder(int $codigo, array $datos): never { http_response_code($codigo); echo json_encode($datos, JSON_UNESCAPED_UNICODE); exit; }
$configPath = __DIR__ . '/config.php';
if (!file_exists($configPath)) responder(503, ['ok'=>false,'mensaje'=>'Falta crear backend/config.php a partir de config.example.php.']);
$config = require $configPath;
try {
  $dsn = 'mysql:host='.$config['host'].';dbname='.$config['database'].';charset='.$config['charset'];
  $pdo = new PDO($dsn, $config['username'], $config['password'], [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC, PDO::ATTR_EMULATE_PREPARES=>false]);
} catch (Throwable $e) { responder(503, ['ok'=>false,'mensaje'=>'No se pudo conectar con MySQL. Revisá XAMPP y backend/config.php.']); }
function entrada(): array { $data=json_decode(file_get_contents('php://input'), true); return is_array($data) ? $data : []; }
