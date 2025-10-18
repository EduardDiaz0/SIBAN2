<?php
$host = "sql306.byethost24.com";     // Servidor de la BD
$user = "b24_40176457";          // Usuario de MySQL
$pass = "123456";              // Contraseña de MySQL
$db   = "b24_40176457_Siban1";  // Nombre de la base de datos
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";

$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION, // Lanzar excepciones en errores
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
    die("❌ Conexión fallida: " . $e->getMessage());
}

// Obtener datos del formulario y asignar valores por defecto
$nombreHospital = $_POST['nombreHospital'] ?? '';
$tipoInstitucion = $_POST['tipoInstitucion'] ?? '';
$direccionHospital = $_POST['direccionHospital'] ?? '';
$telefonoHospital = $_POST['telefonoHospital'] ?? '';
$emailHospital = $_POST['emailHospital'] ?? '';

$nombreMedico = $_POST['nombreMedico'] ?? '';
$cedulaMedico = $_POST['cedulaMedico'] ?? '';
$especialidad = $_POST['especialidad'] ?? '';
$telefonoMedico = $_POST['telefonoMedico'] ?? '';

$nombrePaciente = $_POST['nombrePaciente'] ?? '';
$edadPaciente = isset($_POST['edadPaciente']) ? (int)$_POST['edadPaciente'] : 0;
$sexoPaciente = $_POST['sexoPaciente'] ?? '';
$pesoPaciente = isset($_POST['pesoPaciente']) && $_POST['pesoPaciente'] !== '' ? (float)$_POST['pesoPaciente'] : null;

$diagnostico = $_POST['diagnostico'] ?? '';

$tipoSangreSolicitado = $_POST['tipoSangreSolicitado'] ?? '';
$tipoComponente = $_POST['tipoComponente'] ?? '';
$unidadesSolicitadas = isset($_POST['unidadesSolicitadas']) ? (int)$_POST['unidadesSolicitadas'] : 0;
$urgencia = $_POST['urgencia'] ?? '';
$fechaNecesidad = $_POST['fechaNecesidad'] ?? '';
$ubicacionPaciente = $_POST['ubicacionPaciente'] ?? '';

$antecedentes = $_POST['antecedentes'] ?? '';
$estudiosCompatibilidad = isset($_POST['estudiosCompatibilidad']) ? 1 : 0;
$transfusionPrevia = isset($_POST['transfusionPrevia']) ? 1 : 0;
$observacionesAdicionales = $_POST['observacionesAdicionales'] ?? '';

$responsabilidad = isset($_POST['responsabilidad']) ? 1 : 0;
$urgenciaConfirmacion = isset($_POST['urgenciaConfirmacion']) ? 1 : 0;

// Preparar consulta con parámetros nombrados
$sql = "INSERT INTO solicitudes_sangre 
(nombreHospital, tipoInstitucion, direccionHospital, telefonoHospital, emailHospital,
 nombreMedico, cedulaMedico, especialidad, telefonoMedico,
 nombrePaciente, edadPaciente, sexoPaciente, pesoPaciente, diagnostico,
 tipoSangreSolicitado, tipoComponente, unidadesSolicitadas, urgencia, fechaNecesidad, ubicacionPaciente,
 antecedentes, estudiosCompatibilidad, transfusionPrevia, observacionesAdicionales,
 responsabilidad, urgenciaConfirmacion)
VALUES
(:nombreHospital, :tipoInstitucion, :direccionHospital, :telefonoHospital, :emailHospital,
 :nombreMedico, :cedulaMedico, :especialidad, :telefonoMedico,
 :nombrePaciente, :edadPaciente, :sexoPaciente, :pesoPaciente, :diagnostico,
 :tipoSangreSolicitado, :tipoComponente, :unidadesSolicitadas, :urgencia, :fechaNecesidad, :ubicacionPaciente,
 :antecedentes, :estudiosCompatibilidad, :transfusionPrevia, :observacionesAdicionales,
 :responsabilidad, :urgenciaConfirmacion)";

$stmt = $pdo->prepare($sql);

// Ejecutar la consulta con un array de parámetros
try {
    $stmt->execute([
        ':nombreHospital' => $nombreHospital,
        ':tipoInstitucion' => $tipoInstitucion,
        ':direccionHospital' => $direccionHospital,
        ':telefonoHospital' => $telefonoHospital,
        ':emailHospital' => $emailHospital,
        ':nombreMedico' => $nombreMedico,
        ':cedulaMedico' => $cedulaMedico,
        ':especialidad' => $especialidad,
        ':telefonoMedico' => $telefonoMedico,
        ':nombrePaciente' => $nombrePaciente,
        ':edadPaciente' => $edadPaciente,
        ':sexoPaciente' => $sexoPaciente,
        ':pesoPaciente' => $pesoPaciente,
        ':diagnostico' => $diagnostico,
        ':tipoSangreSolicitado' => $tipoSangreSolicitado,
        ':tipoComponente' => $tipoComponente,
        ':unidadesSolicitadas' => $unidadesSolicitadas,
        ':urgencia' => $urgencia,
        ':fechaNecesidad' => $fechaNecesidad,
        ':ubicacionPaciente' => $ubicacionPaciente,
        ':antecedentes' => $antecedentes,
        ':estudiosCompatibilidad' => $estudiosCompatibilidad,
        ':transfusionPrevia' => $transfusionPrevia,
        ':observacionesAdicionales' => $observacionesAdicionales,
        ':responsabilidad' => $responsabilidad,
        ':urgenciaConfirmacion' => $urgenciaConfirmacion
    ]);

    echo "✅ Solicitud registrada correctamente.";

} catch (PDOException $e) {
    echo "❌ Error al guardar la solicitud: " . $e->getMessage();
}
?>
