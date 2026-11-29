<?php
require __DIR__ . '/conexion.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') responder(405,['ok'=>false,'mensaje'=>'Método no permitido.']);
$d=entrada(); $accion=$d['accion'] ?? ''; $correo=filter_var(trim((string)($d['correo'] ?? '')), FILTER_VALIDATE_EMAIL); $clave=(string)($d['clave'] ?? '');
if (!$correo || strlen($clave)<8 || strlen($clave)>200) responder(422,['ok'=>false,'mensaje'=>'Ingresá un correo válido y una contraseña de al menos 8 caracteres.']);
if ($accion==='registro') {
  $nombre=trim((string)($d['nombre'] ?? ''));
  if ($nombre==='' || mb_strlen($nombre)>70) responder(422,['ok'=>false,'mensaje'=>'Ingresá tu nombre (hasta 70 caracteres).']);
  $q=$pdo->prepare('SELECT id FROM usuarios WHERE correo=?'); $q->execute([$correo]);
  if ($q->fetch()) responder(409,['ok'=>false,'mensaje'=>'Ese correo ya tiene una cuenta.']);
  $q=$pdo->prepare('INSERT INTO usuarios (nombre,correo,clave_hash) VALUES (?,?,?)'); $q->execute([$nombre,$correo,password_hash($clave,PASSWORD_DEFAULT)]);
  responder(201,['ok'=>true,'mensaje'=>'Cuenta creada correctamente. Ya podés iniciar sesión.']);
}
if ($accion==='acceso') {
  $q=$pdo->prepare('SELECT id,nombre,clave_hash FROM usuarios WHERE correo=? LIMIT 1'); $q->execute([$correo]); $usuario=$q->fetch();
  if (!$usuario || !password_verify($clave,$usuario['clave_hash'])) responder(401,['ok'=>false,'mensaje'=>'Correo o contraseña incorrectos.']);
  if (session_status()!==PHP_SESSION_ACTIVE) { session_set_cookie_params(['httponly'=>true,'secure'=>!empty($_SERVER['HTTPS']),'samesite'=>'Lax']); session_start(); }
  session_regenerate_id(true); $_SESSION['usuario_id']=(int)$usuario['id'];
  responder(200,['ok'=>true,'mensaje'=>'¡Bienvenido/a, '.$usuario['nombre'].'!']);
}
responder(400,['ok'=>false,'mensaje'=>'Acción desconocida.']);
