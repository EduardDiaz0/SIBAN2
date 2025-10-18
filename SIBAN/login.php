<?php
session_start();
include("conexion.php");

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username']);
    $password = $_POST['password'];
    $hospital = $_POST['hospital'];

    // --- Eliminado el bloque de validación de reCAPTCHA ---

    // Buscar usuario en la base de datos
    $stmt = $pdo->prepare("SELECT * FROM usuarios WHERE username = :username AND hospital = :hospital");
    $stmt->execute([':username' => $username, ':hospital' => $hospital]);
    $user = $stmt->fetch();

    if ($user && password_verify($password, $user['password'])) {
        // Guardar sesión
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['username'] = $user['username'];
        $_SESSION['rol'] = $user['rol'];
        $_SESSION['hospital'] = $user['hospital'];

        // Redirigir al index principal
        header("Location: index.html");
        exit;
    } else {
        echo "<script>alert('Usuario, contraseña o sede incorrectos'); window.location.href='login.html';</script>";
    }
} else {
    header("Location: login.html");
    exit;
}
?>

