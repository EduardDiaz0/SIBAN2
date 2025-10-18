<?php
$host = "sql306.byethost24.com";     // Servidor de la BD
$user = "b24_40176457";          // Usuario de MySQL
$pass = "123456";              // Contraseña de MySQL
$db   = "b24_40176457_Siban1";  // Nombre de la base de datos

$conn = new mysqli($host, $user, $pass, $db);

// Verificar conexión
if ($conn->connect_error) {
    die("Error de conexión: " . $conn->connect_error);
}
?>
