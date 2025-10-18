<?php
include("conexion.php");

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim($_POST['username']);
    $password = $_POST['password'];
    $nombre_completo = trim($_POST['nombre_completo']);
    $rol = $_POST['rol'];
    $hospital = $_POST['hospital'];

    // Verificar si el usuario ya existe
    $stmt = $pdo->prepare("SELECT * FROM usuarios WHERE username = :username");
    $stmt->execute([':username' => $username]);
    if ($stmt->rowCount() > 0) {
        echo "<script>alert('El usuario ya existe'); window.location.href='registro.html';</script>";
        exit;
    }

    // Guardar usuario
    $hashed_password = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare("INSERT INTO usuarios (username, password, nombre_completo, rol, hospital)
                           VALUES (:username, :password, :nombre_completo, :rol, :hospital)");
    $stmt->execute([
        ':username' => $username,
        ':password' => $hashed_password,
        ':nombre_completo' => $nombre_completo,
        ':rol' => $rol,
        ':hospital' => $hospital
    ]);

    echo "<script>alert('Registro exitoso'); window.location.href='login.html';</script>";
} else {
    header("Location: registro.html");
    exit;
}
?>
