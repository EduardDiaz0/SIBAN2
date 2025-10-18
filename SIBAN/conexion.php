<?php
$host = "sql306.byethost24.com";     // Servidor de la BD
$user = "b24_40176457";          // Usuario de MySQL
$pass = "123456";              // Contraseña de MySQL
$db   = "b24_40176457_Siban1";  // Nombre de la base de datos
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";

$options = [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (PDOException $e) {
    die("❌ Conexión fallida: " . $e->getMessage());
}
?>
