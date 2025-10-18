-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 15-10-2025 a las 17:16:16
-- Versión del servidor: 8.0.42
-- Versión de PHP: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `siban1`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `donadores`
--

CREATE TABLE `donadores` (
  `id` int NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `curp` varchar(18) NOT NULL,
  `fechaNacimiento` date NOT NULL,
  `sexo` varchar(10) NOT NULL,
  `telefono` varchar(20) NOT NULL,
  `email` varchar(100) NOT NULL,
  `direccion` text NOT NULL,
  `ciudad` varchar(50) NOT NULL,
  `estado` varchar(50) NOT NULL,
  `codigoPostal` varchar(10) DEFAULT NULL,
  `tipoSangre` varchar(5) DEFAULT NULL,
  `peso` int NOT NULL,
  `estatura` int NOT NULL,
  `ocupacion` varchar(100) NOT NULL,
  `contactoEmergencia` varchar(100) NOT NULL,
  `primeraVez` tinyint(1) DEFAULT '0',
  `medicamentos` tinyint(1) DEFAULT '0',
  `enfermedades` tinyint(1) DEFAULT '0',
  `cirugias` tinyint(1) DEFAULT '0',
  `observaciones` text,
  `autorizacion` tinyint(1) NOT NULL,
  `notificaciones` tinyint(1) DEFAULT '0',
  `fechaRegistro` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `donadores`
--

INSERT INTO `donadores` (`id`, `nombre`, `curp`, `fechaNacimiento`, `sexo`, `telefono`, `email`, `direccion`, `ciudad`, `estado`, `codigoPostal`, `tipoSangre`, `peso`, `estatura`, `ocupacion`, `contactoEmergencia`, `primeraVez`, `medicamentos`, `enfermedades`, `cirugias`, `observaciones`, `autorizacion`, `notificaciones`, `fechaRegistro`) VALUES
(1, 'Luis Eduardo ', 'jasndaisdniqdns', '2025-10-01', 'Masculino', '9612765584', 'luis.mazariegos32@unach.mx', 'jksaiakshdkasd', 'Tuxtla Gutiérrez', 'Chiapas', '29045', '', 65, 171, 'estudiante', 'mama - 975107251729', 1, 0, 0, 0, '', 1, 1, '2025-10-02 05:05:04'),
(2, 'Javier', 'uashkaskjdks', '2025-10-08', 'Masculino', '961 2128 323', 'javi.priv@unach.mx', 'UAUASDHUashod', 'Tuxtla Gutiérrez', 'Chiapas', '29076', 'A+', 75, 183, 'estudiante', 'mama 9412412321', 1, 0, 0, 0, '', 1, 1, '2025-10-02 15:20:29'),
(3, 'Luis Angel Santiago Hernández ', 'SAHL040321HMCNRSA1', '2004-03-21', 'Masculino', '9611152295', 'luis.santiago91@unach.mx', 'ciudad maya Berriozábal \r\ncalle chiapan mz 9 lt 7', 'Tuxtla Gutiérrez', 'Chiapas', '29130', 'O-', 60, 173, 'estudiante', '9612506593', 1, 0, 0, 0, '', 1, 1, '2025-10-02 16:21:37'),
(4, 'Javier Guzmán Domínguez  ', 'GUDJ050504HCSZMVA8', '2005-05-04', 'Masculino', '9641074615', 'javi.priv@unach.mx', 'CIUDAD MAYA BERRIOZABAL\r\nCHIAPAN MZ1', 'Tuxtla Gutiérrez', 'Chiapas', '29130', 'A+', 80, 184, 'estudiante', '9611152295', 1, 0, 0, 0, 'NINGUNA', 1, 1, '2025-10-02 18:08:41'),
(5, 'Mazariegos Díaz Luis Eduardo', 'MAZA080406HCSZZSA8', '2025-10-15', 'Masculino', '9611152295', 'pr1@gmail.com', 'a', 'Tuxtla Gutiérrez', 'Chiapas', '29045', 'A-', 70, 173, 'estudiante', 'Ma-96125125221', 1, 0, 0, 0, 'no se', 1, 1, '2025-10-15 15:15:06');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `solicitudes_sangre`
--

CREATE TABLE `solicitudes_sangre` (
  `id` int NOT NULL,
  `nombreHospital` varchar(150) NOT NULL,
  `tipoInstitucion` varchar(50) NOT NULL,
  `direccionHospital` text NOT NULL,
  `telefonoHospital` varchar(20) NOT NULL,
  `emailHospital` varchar(100) NOT NULL,
  `nombreMedico` varchar(150) NOT NULL,
  `cedulaMedico` varchar(50) NOT NULL,
  `especialidad` varchar(100) NOT NULL,
  `telefonoMedico` varchar(20) NOT NULL,
  `nombrePaciente` varchar(150) NOT NULL,
  `edadPaciente` int NOT NULL,
  `sexoPaciente` enum('Masculino','Femenino') NOT NULL,
  `pesoPaciente` float DEFAULT NULL,
  `diagnostico` text NOT NULL,
  `tipoSangreSolicitado` varchar(5) NOT NULL,
  `tipoComponente` varchar(50) NOT NULL,
  `unidadesSolicitadas` int NOT NULL,
  `urgencia` varchar(20) NOT NULL,
  `fechaNecesidad` datetime NOT NULL,
  `ubicacionPaciente` varchar(100) NOT NULL,
  `antecedentes` text,
  `estudiosCompatibilidad` tinyint(1) DEFAULT '0',
  `transfusionPrevia` tinyint(1) DEFAULT '0',
  `observacionesAdicionales` text,
  `responsabilidad` tinyint(1) NOT NULL,
  `urgenciaConfirmacion` tinyint(1) NOT NULL,
  `fechaSolicitud` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `solicitudes_sangre`
--

INSERT INTO `solicitudes_sangre` (`id`, `nombreHospital`, `tipoInstitucion`, `direccionHospital`, `telefonoHospital`, `emailHospital`, `nombreMedico`, `cedulaMedico`, `especialidad`, `telefonoMedico`, `nombrePaciente`, `edadPaciente`, `sexoPaciente`, `pesoPaciente`, `diagnostico`, `tipoSangreSolicitado`, `tipoComponente`, `unidadesSolicitadas`, `urgencia`, `fechaNecesidad`, `ubicacionPaciente`, `antecedentes`, `estudiosCompatibilidad`, `transfusionPrevia`, `observacionesAdicionales`, `responsabilidad`, `urgenciaConfirmacion`, `fechaSolicitud`) VALUES
(1, 'roja', 'Hospital Público', 'si', '09876162', 'mr.hacking08@gmail.com', 'sasass', '123123asd', 'sd1sd12s', '9612765584', 'Luis', 20, 'Masculino', 70, 'si', 'A+', 'Sangre Total', 1, 'Crítica', '2025-10-02 11:10:00', 'piso', 'si', 1, 1, 'si', 1, 1, '2025-10-02 17:10:18'),
(2, 'CRUZ ROJA ', 'Cruz Roja', 'KJJCCKCNKNKECNFN', '09876162', 'mr.hacking08@gmail.com', 'sasass', '123123asd', 'sd1sd12s', '9611152295', 'Luis', 20, 'Masculino', 70, 'GHCGGCGCGgcg', 'A-', 'Sangre Total', 3, 'Crítica', '2025-10-02 12:13:00', 'piso 2', 'bhdqhxhhqejq', 1, 1, 'hgsgxwhg', 1, 1, '2025-10-02 18:14:48');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id` int NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `nombre_completo` varchar(150) DEFAULT NULL,
  `rol` enum('Admin','Doctor','Receptor') NOT NULL,
  `hospital` enum('BS_TGZ','BS_SCO','BS_COM','BS_TAP') NOT NULL,
  `fecha_registro` timestamp NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id`, `username`, `password`, `nombre_completo`, `rol`, `hospital`, `fecha_registro`) VALUES
(1, 'Eduard', '$2y$10$GbyBYqXfhGXpRKaVJlvDrO6GwUBc8CvBArhhHrN/BafLn5TqAUyTK', 'Luis Eduardo Mazariegos Díaz', 'Doctor', 'BS_TGZ', '2025-10-02 17:54:06'),
(2, 'Edu', '$2y$10$tQxRhDBEMw/BORiz.vLWgepxeSlXz.YX6rhsmd/trkhOof5M3y86G', 'Luis Eduardo', 'Admin', 'BS_TGZ', '2025-10-02 17:55:11'),
(3, 'Eduardoo', '$2y$10$N48WA5JoVul39OZ7s6JDJeWRub0fXXvjHuvZVhzA.BWoPSlzahFIC', 'Eduardo', 'Doctor', 'BS_TGZ', '2025-10-02 17:58:13'),
(4, 'Holaaa', '$2y$10$5TsjaAb8FsstNbe7SgHRp.YcXrSLsHoSBkmezrWnKORCqJxQ8PZVa', 'Holaaa', 'Doctor', 'BS_TGZ', '2025-10-07 04:04:29'),
(5, 'EDUA', '$2y$10$CIsOhfkCxiDszETIZjWLSuR1lyrwq3faAj9i639f6cej9yZfi6d8y', 'Holas', 'Admin', 'BS_TGZ', '2025-10-07 13:46:19'),
(6, 'Eduu', '$2y$10$BzJ4Oce1J2lzbJBTaiOdkuH1iYyh8Y8uqfCMpznx6yfB.379QDZcG', 'Eduardd', 'Admin', 'BS_TGZ', '2025-10-13 05:59:41');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `donadores`
--
ALTER TABLE `donadores`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `solicitudes_sangre`
--
ALTER TABLE `solicitudes_sangre`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `donadores`
--
ALTER TABLE `donadores`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `solicitudes_sangre`
--
ALTER TABLE `solicitudes_sangre`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
