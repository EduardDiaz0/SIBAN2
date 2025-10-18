// js/donador.js - Funcionalidad para registro de donadores
document.addEventListener('DOMContentLoaded', function() {
    initializeEmailJS();
    setupFormValidation();
    loadSavedData();
});

function initializeEmailJS() {
    emailjs.init("YOUR_PUBLIC_KEY"); // Reemplazar con tu clave pública
}

function setupFormValidation() {
    const form = document.getElementById('donador-form');
    if (!form) return;

    // Validación en tiempo real
    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('blur', validateField);
        input.addEventListener('input', clearFieldError);
    });

    // Validación específica para CURP
    const curpInput = document.getElementById('curp');
    if (curpInput) {
        curpInput.addEventListener('input', function() {
            this.value = this.value.toUpperCase();
        });
    }

    // Validación de edad mínima
    const fechaNacimiento = document.getElementById('fecha-nacimiento');
    if (fechaNacimiento) {
        fechaNacimiento.addEventListener('change', validateAge);
    }

    // Envío del formulario
    form.addEventListener('submit', handleFormSubmit);
}

function validateField(event) {
    const field = event.target;
    const fieldName = field.name;
    const value = field.value.trim();

    // Limpiar errores previos
    clearFieldError(event);

    let isValid = true;
    let errorMessage = '';

    switch (fieldName) {
        case 'nombre':
            if (value.length < 2) {
                errorMessage = 'El nombre debe tener al menos 2 caracteres';
                isValid = false;
            }
            break;
            
        case 'curp':
            if (value && !BancoSangre.validarCURP(value)) {
                errorMessage = 'CURP inválida. Formato: ABCD123456HDFRRL09';
                isValid = false;
            }
            break;
            
        case 'email':
            if (value && !BancoSangre.validarEmail(value)) {
                errorMessage = 'Email inválido';
                isValid = false;
            }
            break;
            
        case 'telefono':
            if (value && !BancoSangre.validarTelefono(value)) {
                errorMessage = 'Teléfono inválido. Use formato: 961 123 4567';
                isValid = false;
            }
            break;
            
        case 'peso':
            const peso = parseFloat(value);
            if (peso && peso < 50) {
                errorMessage = 'El peso mínimo para donar es 50 kg';
                isValid = false;
            }
            break;
    }

    if (!isValid) {
        showFieldError(field, errorMessage);
    }

    return isValid;
}

function validateAge() {
    const fechaNacimiento = document.getElementById('fecha-nacimiento');
    if (!fechaNacimiento.value) return;

    const birthDate = new Date(fechaNacimiento.value);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }

    if (age < 18 || age > 65) {
        showFieldError(fechaNacimiento, 'La edad debe estar entre 18 y 65 años para donar sangre');
        return false;
    }

    clearFieldError({ target: fechaNacimiento });
    return true;
}

function showFieldError(field, message) {
    // Remover error previo
    const existingError = field.parentNode.querySelector('.field-error');
    if (existingError) {
        existingError.remove();
    }

    // Crear nuevo elemento de error
    const errorElement = document.createElement('div');
    errorElement.className = 'field-error';
    errorElement.textContent = message;
    errorElement.style.cssText = `
        color: #dc3545;
        font-size: 0.875rem;
        margin-top: 5px;
        display: flex;
        align-items: center;
        gap: 5px;
    `;
    
    // Agregar ícono de error
    const icon = document.createElement('i');
    icon.className = 'fas fa-exclamation-circle';
    errorElement.insertBefore(icon, errorElement.firstChild);

    // Agregar después del campo
    field.parentNode.appendChild(errorElement);
    
    // Estilo del campo con error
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
    
    // Deshabilitar botón durante el envío
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Procesando...';

    try {
        // Validar todos los campos
        const formData = new FormData(form);
        const data = {};
        
        for (let [key, value] of formData.entries()) {
            data[key] = value;
        }

        // Validaciones específicas
        if (!validateAllFields(form)) {
            throw new Error('Por favor corrija los errores en el formulario');
        }

        // Limpiar y procesar datos
        const cleanData = BancoSangre.limpiarDatos(data);
        
        // Guardar en localStorage (simulando base de datos)
        const saved = BancoSangre.saveToLocalDB('donadores', cleanData);
        
        if (!saved) {
            throw new Error('Error al guardar los datos localmente');
        }

        // Preparar datos para el email
        const emailData = {
            to_email: 'diegoivanvillalobos3112@gmail.com',
            from_name: cleanData.nombre,
            from_email: cleanData.email,
            message: formatDonorDataForEmail(cleanData),
            subject: 'Nuevo Registro de Donador - Banco de Sangre UNACH'
        };

        // Enviar email
        await BancoSangre.sendEmail('template_donador', emailData);

        // Mostrar mensaje de éxito
        BancoSangre.showNotification(
            '¡Registro exitoso! Los datos han sido enviados al banco de sangre.',
            'success'
        );

        // Limpiar formulario
        form.reset();
        
        // Guardar datos para posible reutilización
        saveFormData(cleanData);

    } catch (error) {
        console.error('Error en el registro:', error);
        BancoSangre.showNotification(
            error.message || 'Error al procesar el registro. Intente nuevamente.',
            'error'
        );
    } finally {
        // Rehabilitar botón
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Registrar Donador';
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
    const curp = form.querySelector('[name="curp"]');
    if (curp && curp.value && !BancoSangre.validarCURP(curp.value)) {
        showFieldError(curp, 'CURP inválida');
        isValid = false;
    }

    const email = form.querySelector('[name="email"]');
    if (email && email.value && !BancoSangre.validarEmail(email.value)) {
        showFieldError(email, 'Email inválido');
        isValid = false;
    }

    return isValid;
}

function formatDonorDataForEmail(data) {
    return `
NUEVO REGISTRO DE DONADOR - BANCO DE SANGRE UNACH

=== INFORMACIÓN PERSONAL ===
Nombre: ${data.nombre || 'N/A'}
CURP: ${data.curp || 'N/A'}
Fecha de Nacimiento: ${data.fechaNacimiento || 'N/A'}
Sexo: ${data.sexo || 'N/A'}
Teléfono: ${data.telefono || 'N/A'}
Email: ${data.email || 'N/A'}

=== DIRECCIÓN ===
Dirección: ${data.direccion || 'N/A'}
Ciudad: ${data.ciudad || 'N/A'}
Estado: ${data.estado || 'N/A'}
Código Postal: ${data.codigoPostal || 'N/A'}

=== INFORMACIÓN MÉDICA ===
Tipo de Sangre: ${data.tipoSangre || 'No especificado'}
Peso: ${data.peso || 'N/A'} kg
Estatura: ${data.estatura || 'N/A'} cm
Ocupación: ${data.ocupacion || 'N/A'}
Contacto de Emergencia: ${data.contactoEmergencia || 'N/A'}

=== CUESTIONARIO DE SALUD ===
Primera vez donando: ${data.primeraVez ? 'Sí' : 'No'}
Toma medicamentos: ${data.medicamentos ? 'Sí' : 'No'}
Enfermedades crónicas: ${data.enfermedades ? 'Sí' : 'No'}
Cirugías recientes: ${data.cirugias ? 'Sí' : 'No'}
Observaciones: ${data.observaciones || 'Ninguna'}

=== AUTORIZACIONES ===
Autorización de datos: ${data.autorizacion ? 'Sí' : 'No'}
Notificaciones: ${data.notificaciones ? 'Sí' : 'No'}

Fecha de registro: ${new Date().toLocaleString('es-MX')}
    `.trim();
}

function generarPDF() {
    const form = document.getElementById('donador-form');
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
        doc.text('Registro de Donador', 105, 30, { align: 'center' });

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

        // Secciones del PDF
        const sections = [
            {
                title: 'INFORMACIÓN PERSONAL',
                fields: [
                    { label: 'Nombre', value: data.nombre },
                    { label: 'CURP', value: data.curp },
                    { label: 'Fecha de Nacimiento', value: data.fechaNacimiento },
                    { label: 'Sexo', value: data.sexo },
                    { label: 'Teléfono', value: data.telefono },
                    { label: 'Email', value: data.email }
                ]
            },
            {
                title: 'DIRECCIÓN',
                fields: [
                    { label: 'Dirección', value: data.direccion },
                    { label: 'Ciudad', value: data.ciudad },
                    { label: 'Estado', value: data.estado },
                    { label: 'Código Postal', value: data.codigoPostal }
                ]
            },
            {
                title: 'INFORMACIÓN MÉDICA',
                fields: [
                    { label: 'Tipo de Sangre', value: data.tipoSangre || 'No especificado' },
                    { label: 'Peso (kg)', value: data.peso },
                    { label: 'Estatura (cm)', value: data.estatura },
                    { label: 'Ocupación', value: data.ocupacion },
                    { label: 'Contacto de Emergencia', value: data.contactoEmergencia }
                ]
            }
        ];

        sections.forEach(section => {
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
                    doc.setFont('helvetica', 'bold');
                    doc.text(`${field.label}:`, 20, yPosition);
                    doc.setFont('helvetica', 'normal');
                    doc.text(String(field.value), 60, yPosition);
                    yPosition += 7;
                }
            });

            yPosition += 10;
        });

        // Pie de página
        yPosition = Math.max(yPosition, 260);
        doc.setFontSize(8);
        doc.setTextColor(128, 128, 128);
        doc.text(`Generado el: ${new Date().toLocaleString('es-MX')}`, 20, yPosition);
        doc.text('Universidad Autónoma de Chiapas', 190, yPosition, { align: 'right' });

        // Descargar PDF
        const fileName = `Registro_Donador_${data.nombre?.replace(/\s+/g, '_') || 'Sin_nombre'}_${new Date().getTime()}.pdf`;
        doc.save(fileName);

        BancoSangre.showNotification('PDF generado exitosamente', 'success');

    } catch (error) {
        console.error('Error generando PDF:', error);
        BancoSangre.showNotification('Error al generar el PDF', 'error');
    }
}

function limpiarFormulario() {
    if (confirm('¿Está seguro de que desea limpiar todos los campos del formulario?')) {
        const form = document.getElementById('donador-form');
        form.reset();
        
        // Limpiar errores
        const errors = form.querySelectorAll('.field-error');
        errors.forEach(error => error.remove());
        
        // Restablecer estilos
        const fields = form.querySelectorAll('input, select, textarea');
        fields.forEach(field => {
            field.style.borderColor = '#ddd';
        });

        BancoSangre.showNotification('Formulario limpiado', 'success');
    }
}

function saveFormData(data) {
    // Guardar datos parciales para autocompletado futuro
    const partialData = {
        ciudad: data.ciudad,
        estado: data.estado,
        email: data.email
    };
    
    localStorage.setItem('donadorPartial', JSON.stringify(partialData));
}

function loadSavedData() {
    try {
        const saved = localStorage.getItem('donadorPartial');
        if (saved) {
            const data = JSON.parse(saved);
            
            // Cargar datos guardados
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