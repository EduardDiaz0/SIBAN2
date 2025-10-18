<?php
// Conectar a la base de datos
$conexion = new mysqli("sql306.byethost24.com", "b24_40176457", "123456", "b24_40176457_Siban1");

// Verificar conexión
if ($conexion->connect_error) {
    die("Error de conexión: " . $conexion->connect_error);
}

// Recibir datos del formulario
$nombre = $_POST['nombre'];
$curp = $_POST['curp'];
$fechaNacimiento = $_POST['fechaNacimiento'];
$sexo = $_POST['sexo'];
$telefono = $_POST['telefono'];
$email = $_POST['email'];
$direccion = $_POST['direccion'];
$ciudad = $_POST['ciudad'];
$estado = $_POST['estado'];
$codigoPostal = $_POST['codigoPostal'];
$tipoSangre = $_POST['tipoSangre'];
$peso = $_POST['peso'];
$estatura = $_POST['estatura'];
$ocupacion = $_POST['ocupacion'];
$contactoEmergencia = $_POST['contactoEmergencia'];
$primeraVez = isset($_POST['primeraVez']) ? 1 : 0;
$medicamentos = isset($_POST['medicamentos']) ? 1 : 0;
$enfermedades = isset($_POST['enfermedades']) ? 1 : 0;
$cirugias = isset($_POST['cirugias']) ? 1 : 0;
$observaciones = $_POST['observaciones'];
$autorizacion = isset($_POST['autorizacion']) ? 1 : 0;
$notificaciones = isset($_POST['notificaciones']) ? 1 : 0;

// Insertar datos
$sql = "INSERT INTO donadores 
(nombre, curp, fechaNacimiento, sexo, telefono, email, direccion, ciudad, estado, codigoPostal, tipoSangre, peso, estatura, ocupacion, contactoEmergencia, primeraVez, medicamentos, enfermedades, cirugias, observaciones, autorizacion, notificaciones) 
VALUES 
('$nombre', '$curp', '$fechaNacimiento', '$sexo', '$telefono', '$email', '$direccion', '$ciudad', '$estado', '$codigoPostal', '$tipoSangre', '$peso', '$estatura', '$ocupacion', '$contactoEmergencia', '$primeraVez', '$medicamentos', '$enfermedades', '$cirugias', '$observaciones', '$autorizacion', '$notificaciones')";

if ($conexion->query($sql) === TRUE) {
    echo "<h2>✅ Registro exitoso</h2><a href='index.html'>Volver al inicio</a>";
} else {
    echo "Error: " . $sql . "<br>" . $conexion->error;
}

$conexion->close();
?>
