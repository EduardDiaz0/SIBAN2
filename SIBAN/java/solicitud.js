// js/solicitud.js - Funcionalidad para solicitudes de sangre
document.addEventListener('DOMContentLoaded', function() {
    initializeEmailJS();
    setupFormValidation();
    setMinDateTime();
    loadSavedData();
});

function initializeEmailJS() {
    emailjs.init("YOUR_PUBLIC_KEY"); // Reemplazar con tu clave pública
}

function setupFormValidation() {
    const form = document.getElementById('solicitud-form');
    if (!form) return;

    // Validación en tiempo real
    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('blur', validateField);
        input.addEventListener('input', clearFieldError);
    });

    // Validación específica para cédula profesional
    const cedulaInput = document.getElementById('cedula-medico');
    if (cedulaInput) {
        cedulaInput.addEventListener('input', function() {
            this.value = this.value.replace(/[^0-9]/g, '');
        });
    }

    // Validación de fecha y hora
    const fechaNecesidad = document.getElementById('fecha-necesidad');
    if (fechaNecesidad) {
        fechaNecesidad.addEventListener('change', validateDateTime);
    }

    // Validación de urgencia vs fecha
    const urgencia = document.getElementById('urgencia');
    if (urgencia) {
        urgencia.addEventListener('change', validateUrgencyDate);
    }

    // Envío del formulario
    form.addEventListener('submit', handleFormSubmit);
}

function setMinDateTime() {
    const fechaNecesidad = document.getElementById('fecha-necesidad');
    if (fechaNecesidad) {
        const now = new Date();
        // Agregar 1 hora mínima
        now.setHours(now.getHours() + 1);
        const minDateTime = now.toISOString().slice(0, 16);
        fechaNecesidad.min = minDateTime;
    }
}

function validateField(event) {
    const field = event.target;
    const fieldName = field.name;
    const value = field.value.trim();

    clearFieldError(event);

    let isValid = true;
    let errorMessage = '';

    switch (fieldName) {
        case 'nombreHospital':
            if (value.length < 3) {
                errorMessage = 'El nombre del hospital debe tener al menos 3 caracteres';
                isValid = false;
            }
            break;
            
        case 'cedulaMedico':
            if (value && (value.length < 6 || value.length > 8)) {
                errorMessage = 'La cédula debe tener entre 6 y 8 dígitos';
                isValid = false;
            }
            break;
            
        case 'emailHospital':
            if (value && !BancoSangre.validarEmail(value)) {
                errorMessage = 'Email institucional inválido';
                isValid = false;
            }
            break;
            
        case 'telefonoHospital':
        case 'telefonoMedico':
            if (value && !BancoSangre.validarTelefono(value)) {
                errorMessage = 'Teléfono inválido. Use formato: 961 123 4567';
                isValid = false;
            }
            break;
            
        case 'edadPaciente':
            const edad = parseInt(value);
            if (edad && (edad < 0 || edad > 120)) {
                errorMessage = 'Edad inválida';
                isValid = false;
            }
            break;
            
        case 'unidadesSolicitadas':
            const unidades = parseInt(value);
            if (unidades && (unidades < 1 || unidades > 20)) {
                errorMessage = 'Las unidades deben estar entre 1 y 20';
                isValid = false;
            }
            break;
    }

    if (!isValid) {
        showFieldError(field, errorMessage);
    }

    return isValid;
}

function validateDateTime() {
    const fechaNecesidad = document.getElementById('fecha-necesidad');
    const urgencia = document.getElementById('urgencia');
    
    if (!fechaNecesidad.value) return;

    const solicitudDate = new Date(fechaNecesidad.value);
    const now = new Date();
    const hoursDiff = (solicitudDate - now) / (1000 * 60 * 60);

    if (solicitudDate <= now) {
        showFieldError(fechaNecesidad, 'La fecha debe ser posterior a la actual');
        return false;
    }

    // Validar coherencia con urgencia
    if (urgencia.value) {
        validateUrgencyDate();
    }

    clearFieldError({ target: fechaNecesidad });
    return true;
}

function validateUrgencyDate() {
    const fechaNecesidad = document.getElementById('fecha-necesidad');
    const urgencia = document.getElementById('urgencia');
    
    if (!fechaNecesidad.value || !urgencia.value) return;

    const solicitudDate = new Date(fechaNecesidad.value);
    const now = new Date();
    const hoursDiff = (solicitudDate - now) / (1000 * 60 * 60);

    let maxHours = 0;
    let warningMessage = '';

    switch (urgencia.value) {
        case 'Crítica':
            maxHours = 2;
            warningMessage = 'Las solicitudes críticas requieren atención en menos de 2 horas';
            break;
        case 'Alta':
            maxHours = 6;
            warningMessage = 'Las solicitudes de urgencia alta requieren atención en menos de 6 horas';
            break;
        case 'Media':
            maxHours = 24;
            break;
        case 'Programada':
            if (hoursDiff < 24) {
                showFieldError(fechaNecesidad, 'Las solicitudes programadas deben ser con más de 24 horas de anticipación');
                return false;
            }
            break;
    }

    if (maxHours > 0 && hoursDiff > maxHours) {
        showFieldError(urgencia, `${warningMessage}. Considere cambiar el nivel de urgencia.`);
        return false;
    }

    clearFieldError({ target: urgencia });
    clearFieldError({ target: fechaNecesidad });
    return true;
}

function showFieldError(field, message) {
    const existingError = field.parentNode.querySelector('.field-error');
    if (existingError) {
        existingError.remove();
    }

    const errorElement = document.createElement('div');
    errorElement.className = 'field-error';
    errorElement.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
    errorElement.style.cssText = `
        color: #dc3545;
        font-size: 0.875rem;
        margin-top: 5px;
        display: flex;
        align-items: center;
        gap: 5px;
    `;

    field.parentNode.appendChild(errorElement);
    field.style.borderColor = '#dc3545';
}

function clearFieldError(event) {
    const field = event.target;
    const existingError = field.parentNode.querySelector('.field-error');
    if (existingError) {
        existingError.remove();
    }
    field.style.borderColor = '#ddd';
}

async function handleFormSubmit(event) {
    event.preventDefault();
    
    const form = event.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando solicitud...';

    try {
        // Obtener datos del formulario
        const formData = new FormData(form);
        const data = {};
        
        for (let [key, value] of formData.entries()) {
            data[key] = value;
        }

        // Validar todos los campos
        if (!validateAllFields(form)) {
            throw new Error('Por favor corrija los errores en el formulario');
        }

        // Limpiar y procesar datos
        const cleanData = BancoSangre.limpiarDatos(data);
        
        // Calcular prioridad basada en urgencia
        cleanData.prioridad = calculatePriority(cleanData.urgencia, cleanData.fechaNecesidad);
        
        // Guardar en localStorage
        const saved = BancoSangre.saveToLocalDB('solicitudes', cleanData);
        
        if (!saved) {
            throw new Error('Error al guardar la solicitud localmente');
        }

        // Preparar datos para el email
        const emailData = {
            to_email: 'diegoivanvillalobos3112@gmail.com',
            from_name: cleanData.nombreMedico,
            from_email: cleanData.emailHospital,
            message: formatRequestDataForEmail(cleanData),
            subject: `SOLICITUD ${cleanData.urgencia.toUpperCase()} - Banco de Sangre UNACH`,
            urgencia: cleanData.urgencia,
            hospital: cleanData.nombreHospital
        };

        // Enviar email
        await BancoSangre.sendEmail('template_solicitud', emailData);

        // Mostrar mensaje de éxito
        BancoSangre.showNotification(
            `¡Solicitud enviada exitosamente! Número de referencia: ${cleanData.id}`,
            'success'
        );

        // Limpiar formulario
        form.reset();
        setMinDateTime();
        
        // Guardar datos para reutilización
        saveFormData(cleanData);

        // Redirigir después de 3 segundos
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 3000);

    } catch (error) {
        console.error('Error en la solicitud:', error);
        BancoSangre.showNotification(
            error.message || 'Error al procesar la solicitud. Intente nuevamente.',
            'error'
        );
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Enviar Solicitud';
    }
}

function validateAllFields(form) {
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;

    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            showFieldError(field, 'Este campo es obligatorio');
            isValid = false;
        }
    });

    // Validaciones específicas
    const fechaNecesidad = form.querySelector('[name="fechaNecesidad"]');
    if (fechaNecesidad && fechaNecesidad.value) {
        const solicitudDate = new Date(fechaNecesidad.value);
        if (solicitudDate <= new Date()) {
            showFieldError(fechaNecesidad, 'La fecha debe ser posterior a la actual');
            isValid = false;
        }
    }

    // Validar coherencia urgencia-fecha
    if (!validateUrgencyDate()) {
        isValid = false;
    }

    return isValid;
}

function calculatePriority(urgencia, fechaNecesidad) {
    const now = new Date();
    const solicitudDate = new Date(fechaNecesidad);
    const hoursDiff = (solicitudDate - now) / (1000 * 60 * 60);
    
    let priority = 0;
    
    switch (urgencia) {
        case 'Crítica':
            priority = 100;
            break;
        case 'Alta':
            priority = 75;
            break;
        case 'Media':
            priority = 50;
            break;
        case 'Programada':
            priority = 25;
            break;
    }
    
    // Ajustar por tiempo disponible
    if (hoursDiff < 2) priority += 20;
    else if (hoursDiff < 6) priority += 10;
    else if (hoursDiff < 24) priority += 5;
    
    return Math.min(priority, 100);
}

function formatRequestDataForEmail(data) {
    return `
SOLICITUD DE SANGRE - BANCO DE SANGRE UNACH
NIVEL DE URGENCIA: ${data.urgencia.toUpperCase()}
REFERENCIA: ${data.id}

=== INFORMACIÓN DEL HOSPITAL ===
Hospital: ${data.nombreHospital || 'N/A'}
Tipo: ${data.tipoInstitucion || 'N/A'}
Dirección: ${data.direccionHospital || 'N/A'}
Teléfono: ${data.telefonoHospital || 'N/A'}
Email: ${data.emailHospital || 'N/A'}

=== MÉDICO RESPONSABLE ===
Nombre: ${data.nombreMedico || 'N/A'}
Cédula: ${data.cedulaMedico || 'N/A'}
Especialidad: ${data.especialidad || 'N/A'}
Teléfono Directo: ${data.telefonoMedico || 'N/A'}

=== INFORMACIÓN DEL PACIENTE ===
Nombre: ${data.nombrePaciente || 'N/A'}
Edad: ${data.edadPaciente || 'N/A'} años
Sexo: ${data.sexoPaciente || 'N/A'}
Peso: ${data.pesoPaciente || 'N/A'} kg
Diagnóstico: ${data.diagnostico || 'N/A'}
Ubicación: ${data.ubicacionPaciente || 'N/A'}

=== DETALLES DE LA SOLICITUD ===
Tipo de Sangre: ${data.tipoSangreSolicitado || 'N/A'}
Tipo de Componente: ${data.tipoComponente || 'N/A'}
Unidades Solicitadas: ${data.unidadesSolicitadas || 'N/A'}
Nivel de Urgencia: ${data.urgencia || 'N/A'}
Fecha Límite: ${data.fechaNecesidad ? new Date(data.fechaNecesidad).toLocaleString('es-MX') : 'N/A'}

=== INFORMACIÓN ADICIONAL ===
Antecedentes: ${data.antecedentes || 'Ninguno'}
Estudios de Compatibilidad: ${data.estudiosCompatibilidad ? 'Requeridos' : 'No requeridos'}
Transfusiones Previas: ${data.transfusionPrevia ? 'Sí' : 'No'}
Observaciones: ${data.observacionesAdicionales || 'Ninguna'}

=== PRIORIDAD CALCULADA ===
Nivel de Prioridad: ${data.prioridad}/100

Fecha de solicitud: ${new Date().toLocaleString('es-MX')}

*** ESTA ES UNA SOLICITUD ${data.urgencia.toUpperCase()} ***
${data.urgencia === 'Crítica' ? '⚠️ REQUIERE ATENCIÓN INMEDIATA ⚠️' : ''}
    `.trim();
}

function generarPDFSolicitud() {
    const form = document.getElementById('solicitud-form');
    if (!form) return;

    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        // Configurar fuente
        doc.setFont('helvetica');
        
        // Encabezado
        doc.setFontSize(20);
        doc.setTextColor(220, 53, 69);
        doc.text('BANCO DE SANGRE UNACH', 105, 20, { align: 'center' });
        
        doc.setFontSize(16);
        doc.setTextColor(0, 0, 0);
        doc.text('Solicitud de Sangre', 105, 30, { align: 'center' });

        // Línea separadora
        doc.setLineWidth(0.5);
        doc.line(20, 35, 190, 35);

        let yPosition = 50;

        // Obtener datos del formulario
        const formData = new FormData(form);
        const data = {};
        for (let [key, value] of formData.entries()) {
            data[key] = value;
        }

        // Urgencia destacada
        if (data.urgencia) {
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            
            let urgenciaColor = [0, 0, 0];
            if (data.urgencia === 'Crítica') urgenciaColor = [220, 53, 69];
            else if (data.urgencia === 'Alta') urgenciaColor = [255, 107, 107];
            
            doc.setTextColor(...urgenciaColor);
            doc.text(`NIVEL DE URGENCIA: ${data.urgencia.toUpperCase()}`, 105, yPosition, { align: 'center' });
            yPosition += 15;
        }

        doc.setTextColor(0, 0, 0);

        // Secciones del PDF
        const sections = [
            {
                title: 'INFORMACIÓN DEL HOSPITAL',
                fields: [
                    { label: 'Hospital/Clínica', value: data.nombreHospital },
                    { label: 'Tipo de Institución', value: data.tipoInstitucion },
                    { label: 'Dirección', value: data.direccionHospital },
                    { label: 'Teléfono', value: data.telefonoHospital },
                    { label: 'Email', value: data.emailHospital }
                ]
            },
            {
                title: 'MÉDICO RESPONSABLE',
                fields: [
                    { label: 'Nombre', value: data.nombreMedico },
                    { label: 'Cédula Profesional', value: data.cedulaMedico },
                    { label: 'Especialidad', value: data.especialidad },
                    { label: 'Teléfono Directo', value: data.telefonoMedico }
                ]
            },
            {
                title: 'INFORMACIÓN DEL PACIENTE',
                fields: [
                    { label: 'Nombre', value: data.nombrePaciente },
                    { label: 'Edad', value: data.edadPaciente ? `${data.edadPaciente} años` : '' },
                    { label: 'Sexo', value: data.sexoPaciente },
                    { label: 'Peso', value: data.pesoPaciente ? `${data.pesoPaciente} kg` : '' },
                    { label: 'Ubicación', value: data.ubicacionPaciente }
                ]
            },
            {
                title: 'DETALLES DE LA SOLICITUD',
                fields: [
                    { label: 'Tipo de Sangre', value: data.tipoSangreSolicitado },
                    { label: 'Componente', value: data.tipoComponente },
                    { label: 'Unidades', value: data.unidadesSolicitadas },
                    { label: 'Fecha Requerida', value: data.fechaNecesidad ? new Date(data.fechaNecesidad).toLocaleString('es-MX') : '' }
                ]
            }
        ];

        sections.forEach(section => {
            // Verificar espacio en la página
            if (yPosition > 250) {
                doc.addPage();
                yPosition = 30;
            }

            // Título de sección
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(220, 53, 69);
            doc.text(section.title, 20, yPosition);
            yPosition += 10;

            // Campos de la sección
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(0, 0, 0);

            section.fields.forEach(field => {
                if (field.value) {
                    if (yPosition > 280) {
                        doc.addPage();
                        yPosition = 30;
                    }
                    
                    doc.setFont('helvetica', 'bold');
                    doc.text(`${field.label}:`, 20, yPosition);
                    doc.setFont('helvetica', 'normal');
                    
                    // Manejar texto largo
                    const text = String(field.value);
                    const lines = doc.splitTextToSize(text, 120);
                    doc.text(lines, 60, yPosition);
                    yPosition += lines.length * 7;
                }
            });

            yPosition += 10;
        });

        // Diagnóstico en sección separada si existe
        if (data.diagnostico) {
            if (yPosition > 250) {
                doc.addPage();
                yPosition = 30;
            }
            
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(220, 53, 69);
            doc.text('DIAGNÓSTICO/MOTIVO', 20, yPosition);
            yPosition += 10;
            
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(0, 0, 0);
            const diagnosticoLines = doc.splitTextToSize(data.diagnostico, 170);
            doc.text(diagnosticoLines, 20, yPosition);
            yPosition += diagnosticoLines.length * 7 + 10;
        }

        // Pie de página
        const pageCount = doc.internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(8);
            doc.setTextColor(128, 128, 128);
            doc.text(`Página ${i} de ${pageCount}`, 190, 285, { align: 'right' });
            doc.text(`Generado: ${new Date().toLocaleString('es-MX')}`, 20, 285);
            doc.text('Universidad Autónoma de Chiapas - Banco de Sangre', 105, 290, { align: 'center' });
        }

        // Descargar PDF
        const fileName = `Solicitud_Sangre_${data.nombreHospital?.replace(/\s+/g, '_') || 'Hospital'}_${new Date().getTime()}.pdf`;
        doc.save(fileName);

        BancoSangre.showNotification('PDF generado exitosamente', 'success');

    } catch (error) {
        console.error('Error generando PDF:', error);
        BancoSangre.showNotification('Error al generar el PDF', 'error');
    }
}

function limpiarFormulario() {
    if (confirm('¿Está seguro de que desea limpiar todos los campos del formulario?')) {
        const form = document.getElementById('solicitud-form');
        form.reset();
        
        // Limpiar errores
        const errors = form.querySelectorAll('.field-error');
        errors.forEach(error => error.remove());
        
        // Restablecer estilos
        const fields = form.querySelectorAll('input, select, textarea');
        fields.forEach(field => {
            field.style.borderColor = '#ddd';
        });

        // Restablecer fecha mínima
        setMinDateTime();

        BancoSangre.showNotification('Formulario limpiado', 'success');
    }
}

function saveFormData(data) {
    // Guardar datos del hospital para reutilización
    const hospitalData = {
        nombreHospital: data.nombreHospital,
        tipoInstitucion: data.tipoInstitucion,
        direccionHospital: data.direccionHospital,
        telefonoHospital: data.telefonoHospital,
        emailHospital: data.emailHospital,
        nombreMedico: data.nombreMedico,
        cedulaMedico: data.cedulaMedico,
        especialidad: data.especialidad,
        telefonoMedico: data.telefonoMedico
    };
    
    localStorage.setItem('hospitalData', JSON.stringify(hospitalData));
}

function loadSavedData() {
    try {
        const saved = localStorage.getItem('hospitalData');
        if (saved) {
            const data = JSON.parse(saved);
            
            // Cargar datos del hospital si están vacíos
            Object.keys(data).forEach(key => {
                const field = document.querySelector(`[name="${key}"]`);
                if (field && !field.value) {
                    field.value = data[key];
                }
            });
        }
    } catch (error) {
        console.error('Error cargando datos guardados:', error);
    }
}