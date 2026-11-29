<?php
require __DIR__ . '/conexion.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') responder(405,['ok'=>false,'mensaje'=>'Método no permitido.']);
$d=entrada(); $nombre=trim((string)($d['nombre']??'')); $correo=filter_var(trim((string)($d['correo']??'')),FILTER_VALIDATE_EMAIL); $asunto=trim((string)($d['asunto']??'Consulta general')); $mensaje=trim((string)($d['mensaje']??''));
if ($nombre==='' || mb_strlen($nombre)>70 || !$correo || $mensaje==='' || mb_strlen($mensaje)>1200 || mb_strlen($asunto)>100) responder(422,['ok'=>false,'mensaje'=>'Revisá los campos: hay datos vacíos o con formato incorrecto.']);
$q=$pdo->prepare('INSERT INTO mensajes_contacto (nombre,correo,asunto,mensaje) VALUES (?,?,?,?)'); $q->execute([$nombre,$correo,$asunto,$mensaje]);
responder(201,['ok'=>true,'mensaje'=>'¡Gracias! Tu mensaje quedó guardado correctamente.']);
