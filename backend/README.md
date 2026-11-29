# Backend PHP + MySQL para XAMPP

1. Copiá esta carpeta `backend` dentro de la carpeta del sitio.
2. Copiá `config.example.php` como `config.php` y completá host, base, usuario y contraseña de MySQL.
3. En phpMyAdmin, importá `base_datos.sql`.
4. Ejecutá el sitio desde `http://localhost/Pagina-Web-Conurbano-Leyends/` (no abriendo el HTML como archivo).
5. Activá Apache y MySQL desde XAMPP.

`auth.php` registra usuarios usando `password_hash()` y verifica el acceso con `password_verify()`. `contacto.php` guarda los mensajes en `mensajes_contacto`. Las consultas usan PDO y sentencias preparadas.

**Seguridad:** no publiques `config.php` con credenciales reales. El sitio estático en GitHub Pages no puede ejecutar PHP; para usar la base de datos necesitás alojar el sitio y PHP en un servidor compatible o usar XAMPP localmente. Antes de producción, agregá HTTPS, protección CSRF y límites anti-spam/rate limiting.
