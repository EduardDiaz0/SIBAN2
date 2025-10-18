// js/utils.js - Utilidades adicionales para el sistema

// Clase para manejo de datos locales
class LocalStorage {
    static save(key, data) {
        try {
            const timestamp = new Date().toISOString();
            const dataWithTimestamp = {
                data: data,
                timestamp: timestamp,
                id: ConfigUtils.generateId()
            };
            
            let existingData = this.getAll(key);
            existingData.push(dataWithTimestamp);
            
            localStorage.setItem(CONFIG.localStorage.keys[key], JSON.stringify(existingData));
            return dataWithTimestamp.id;
        } catch (error) {
            console.error('Error guardando en localStorage:', error);
            return null;
        }
    }

    static getAll(key) {
        try {
            const stored = localStorage.getItem(CONFIG.localStorage.keys[key]);
            return stored ? JSON.parse(stored) : [];
        } catch (error) {
            console.error('Error leyendo de localStorage:', error);
            return [];
        }
    }

    static getById(key, id) {
        const allData = this.getAll(key);
        return allData.find(item => item.id === id);
    }

    static update(key, id, newData) {
        try {
            let allData = this.getAll(key);
            const index = allData.findIndex(item => item.id === id);
            
            if (index !== -1) {
                allData[index].data = { ...allData[index].data, ...newData };
                allData[index].timestamp = new Date().toISOString();
                localStorage.setItem(CONFIG.localStorage.keys[key], JSON.stringify(allData));
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error actualizando localStorage:', error);
            return false;
        }
    }

    static delete(key, id) {
        try {
            let allData = this.getAll(key);
            allData = allData.filter(item => item.id !== id);
            localStorage.setItem(CONFIG.localStorage.keys[key], JSON.stringify(allData));
            return true;
        } catch (error) {
            console.error('Error eliminando de localStorage:', error);
            return false;
        }
    }

    static clear(key) {
        try {
            localStorage.removeItem(CONFIG.localStorage.keys[key]);
            return true;
        } catch (error) {
            console.error('Error limpiando localStorage:', error);
            return false;
        }
    }

    static exportData(key) {
        const data = this.getAll(key);
        const jsonString = JSON.stringify(data, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `${key}_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}

// Clase para manejo de notificaciones
class NotificationManager {
    static notifications = [];

    static show(message, type = 'success', duration = null) {
        const notification = this.create(message, type, duration);
        document.body.appendChild(notification);
        
        // Animar entrada
        setTimeout(() => notification.classList.add('show'), 100);
        
        // Auto-remover
        const timeout = duration || CONFIG.notifications.duration;
        setTimeout(() => this.remove(notification), timeout);
        
        return notification;
    }

    static create(message, type, duration) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        
        const icon = this.getIcon(type);
        notification.innerHTML = `
            <div class="notification-content">
                <i class="${icon}"></i>
                <span class="notification-message">${message}</span>
            </div>
            <button class="notification-close" onclick="NotificationManager.remove(this.parentElement)">
                <i class="fas fa-times"></i>
            </button>
        `;

        // Posicionar
        const position = CONFIG.notifications.position;
        notification.style.position = 'fixed';
        notification.style.zIndex = '10000';
        
        if (position.includes('top')) notification.style.top = '20px';
        if (position.includes('bottom')) notification.style.bottom = '20px';
        if (position.includes('right')) notification.style.right = '20px';
        if (position.includes('left')) notification.style.left = '20px';

        // Limitar número visible
        if (this.notifications.length >= CONFIG.notifications.maxVisible) {
            this.remove(this.notifications[0]);
        }

        this.notifications.push(notification);
        return notification;
    }

    static getIcon(type) {
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            warning: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle'
        };
        return icons[type] || icons.info;
    }

    static remove(notification) {
        if (notification && notification.parentElement) {
            notification.classList.add('hide');
            setTimeout(() => {
                if (notification.parentElement) {
                    notification.parentElement.removeChild(notification);
                }
                this.notifications = this.notifications.filter(n => n !== notification);
            }, 300);
        }
    }

    static clear() {
        this.notifications.forEach(notification => this.remove(notification));
    }
}

// Clase para generación avanzada de PDFs
class PDFGenerator {
    static generateDonorPDF(data) {
        try {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();

            // Configuración
            const margin = CONFIG.pdf.margin;
            const pageWidth = doc.internal.pageSize.width;
            const pageHeight = doc.internal.pageSize.height;

            // Header con logo
            this.addHeader(doc, 'Registro de Donador de Sangre');

            let yPos = 60;

            // Información personal
            yPos = this.addSection(doc, 'INFORMACIÓN PERSONAL', yPos, [
                { label: 'Nombre completo', value: data.nombre },
                { label: 'CURP', value: data.curp },
                { label: 'Fecha de nacimiento', value: data.fechaNacimiento },
                { label: 'Sexo', value: data.sexo },
                { label: 'Teléfono', value: data.telefono },
                { label: 'Email', value: data.email }
            ]);

            // Dirección
            yPos = this.addSection(doc, 'DIRECCIÓN', yPos, [
                { label: 'Dirección', value: data.direccion },
                { label: 'Ciudad', value: data.ciudad },
                { label: 'Estado', value: data.estado },
                { label: 'Código postal', value: data.codigoPostal }
            ]);

            // Información médica
            yPos = this.addSection(doc, 'INFORMACIÓN MÉDICA', yPos, [
                { label: 'Tipo de sangre', value: data.tipoSangre || 'Por determinar' },
                { label: 'Peso', value: `${data.peso} kg` },
                { label: 'Estatura', value: `${data.estatura} cm` },
                { label: 'Ocupación', value: data.ocupacion },
                { label: 'Contacto de emergencia', value: data.contactoEmergencia }
            ]);

            // Cuestionario de salud
            const healthQuestions = [
                { label: 'Primera vez donando', value: data.primeraVez ? 'Sí' : 'No' },
                { label: 'Toma medicamentos', value: data.medicamentos ? 'Sí' : 'No' },
                { label: 'Enfermedades crónicas', value: data.enfermedades ? 'Sí' : 'No' },
                { label: 'Cirugías recientes', value: data.cirugias ? 'Sí' : 'No' }
            ];

            if (data.observaciones) {
                healthQuestions.push({ label: 'Observaciones', value: data.observaciones });
            }

            yPos = this.addSection(doc, 'CUESTIONARIO DE SALUD', yPos, healthQuestions);

            // Footer
            this.addFooter(doc);

            return doc;
        } catch (error) {
            console.error('Error generando PDF de donador:', error);
            throw error;
        }
    }

    static generateRequestPDF(data) {
        try {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();

            // Header
            this.addHeader(doc, 'Solicitud de Sangre');

            let yPos = 60;

            // Urgencia destacada
            if (data.urgencia === 'Crítica') {
                doc.setFontSize(16);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(...CONFIG.pdf.colors.primary);
                doc.text('⚠️ SOLICITUD CRÍTICA ⚠️', doc.internal.pageSize.width / 2, yPos, { align: 'center' });
                yPos += 20;
            }

            doc.setTextColor(...CONFIG.pdf.colors.text);

            // Información del hospital
            yPos = this.addSection(doc, 'HOSPITAL/INSTITUCIÓN', yPos, [
                { label: 'Nombre', value: data.nombreHospital },
                { label: 'Tipo', value: data.tipoInstitucion },
                { label: 'Dirección', value: data.direccionHospital },
                { label: 'Teléfono', value: data.telefonoHospital },
                { label: 'Email', value: data.emailHospital }
            ]);

            // Médico responsable
            yPos = this.addSection(doc, 'MÉDICO RESPONSABLE', yPos, [
                { label: 'Nombre', value: data.nombreMedico },
                { label: 'Cédula profesional', value: data.cedulaMedico },
                { label: 'Especialidad', value: data.especialidad },
                { label: 'Teléfono directo', value: data.telefonoMedico }
            ]);

            // Información del paciente
            yPos = this.addSection(doc, 'PACIENTE', yPos, [
                { label: 'Nombre', value: data.nombrePaciente },
                { label: 'Edad', value: `${data.edadPaciente} años` },
                { label: 'Sexo', value: data.sexoPaciente },
                { label: 'Peso', value: data.pesoPaciente ? `${data.pesoPaciente} kg` : 'N/A' },
                { label: 'Ubicación', value: data.ubicacionPaciente }
            ]);

            // Detalles de la solicitud
            yPos = this.addSection(doc, 'SOLICITUD DE SANGRE', yPos, [
                { label: 'Tipo de sangre', value: data.tipoSangreSolicitado },
                { label: 'Componente', value: data.tipoComponente },
                { label: 'Unidades', value: data.unidadesSolicitadas },
                { label: 'Urgencia', value: data.urgencia },
                { label: 'Fecha requerida', value: ConfigUtils.formatDate(data.fechaNecesidad) }
            ]);

            // Diagnóstico
            if (data.diagnostico) {
                yPos = this.addLongText(doc, 'DIAGNÓSTICO', data.diagnostico, yPos);
            }

            // Footer
            this.addFooter(doc);

            return doc;
        } catch (error) {
            console.error('Error generando PDF de solicitud:', error);
            throw error;
        }
    }

    static addHeader(doc, title) {
        const pageWidth = doc.internal.pageSize.width;
        
        // Logo/Título principal
        doc.setFontSize(CONFIG.pdf.fontSize.title);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...CONFIG.pdf.colors.primary);
        doc.text(CONFIG.institution.name, pageWidth / 2, 25, { align: 'center' });
        
        // Subtítulo
        doc.setFontSize(CONFIG.pdf.fontSize.subtitle);
        doc.setTextColor(...CONFIG.pdf.colors.text);
        doc.text(title, pageWidth / 2, 35, { align: 'center' });
        
        // Línea separadora
        doc.setLineWidth(0.5);
        doc.setDrawColor(...CONFIG.pdf.colors.primary);
        doc.line(CONFIG.pdf.margin, 45, pageWidth - CONFIG.pdf.margin, 45);
    }

    static addSection(doc, title, yPos, fields) {
        // Verificar espacio
        if (yPos > 250) {
            doc.addPage();
            yPos = 30;
        }

        // Título de sección
        doc.setFontSize(CONFIG.pdf.fontSize.section);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...CONFIG.pdf.colors.primary);
        doc.text(title, CONFIG.pdf.margin, yPos);
        yPos += 15;

        // Campos
        doc.setFontSize(CONFIG.pdf.fontSize.normal);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...CONFIG.pdf.colors.text);

        fields.forEach(field => {
            if (field.value && field.value.trim()) {
                if (yPos > 280) {
                    doc.addPage();
                    yPos = 30;
                }

                doc.setFont('helvetica', 'bold');
                doc.text(`${field.label}:`, CONFIG.pdf.margin, yPos);
                
                doc.setFont('helvetica', 'normal');
                const lines = doc.splitTextToSize(String(field.value), 120);
                doc.text(lines, CONFIG.pdf.margin + 60, yPos);
                yPos += lines.length * 7;
            }
        });

        return yPos + 10;
    }

    static addLongText(doc, title, text, yPos) {
        if (yPos > 230) {
            doc.addPage();
            yPos = 30;
        }

        // Título
        doc.setFontSize(CONFIG.pdf.fontSize.section);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...CONFIG.pdf.colors.primary);
        doc.text(title, CONFIG.pdf.margin, yPos);
        yPos += 15;

        // Texto
        doc.setFontSize(CONFIG.pdf.fontSize.normal);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...CONFIG.pdf.colors.text);
        
        const lines = doc.splitTextToSize(text, doc.internal.pageSize.width - (CONFIG.pdf.margin * 2));
        doc.text(lines, CONFIG.pdf.margin, yPos);
        
        return yPos + (lines.length * 7) + 15;
    }

    static addFooter(doc) {
        const pageHeight = doc.internal.pageSize.height;
        const pageWidth = doc.internal.pageSize.width;
        
        doc.setFontSize(CONFIG.pdf.fontSize.small);
        doc.setTextColor(...CONFIG.pdf.colors.gray);
        
        // Fecha de generación
        const now = new Date();
        doc.text(`Generado: ${now.toLocaleDateString('es-MX')} ${now.toLocaleTimeString('es-MX')}`, 
                CONFIG.pdf.margin, pageHeight - 15);
        
        // Institución
        doc.text(CONFIG.institution.name, 
                pageWidth - CONFIG.pdf.margin, pageHeight - 15, { align: 'right' });
        
        // Información de contacto
        doc.text(`${CONFIG.institution.phone} | ${CONFIG.destinationEmail}`, 
                pageWidth / 2, pageHeight - 10, { align: 'center' });
    }
}

// Clase para validaciones avanzadas
class Validator {
    static validateCURP(curp) {
        if (!curp) return { valid: false, message: 'CURP es requerida' };
        
        const cleanCURP = curp.toUpperCase().trim();
        
        if (!CONFIG.validation.patterns.curp.test(cleanCURP)) {
            return { valid: false, message: 'Formato de CURP inválido' };
        }
        
        return { valid: true, message: 'CURP válida' };
    }

    static validateEmail(email) {
        if (!email) return { valid: false, message: 'Email es requerido' };
        
        if (!CONFIG.validation.patterns.email.test(email)) {
            return { valid: false, message: 'Formato de email inválido' };
        }
        
        return { valid: true, message: 'Email válido' };
    }

    static validatePhone(phone) {
        if (!phone) return { valid: false, message: 'Teléfono es requerido' };
        
        const cleanPhone = phone.replace(/\s/g, '');
        
        if (!CONFIG.validation.patterns.phone.test(cleanPhone)) {
            return { valid: false, message: 'Formato de teléfono inválido' };
        }
        
        return { valid: true, message: 'Teléfono válido' };
    }

    static validateAge(birthDate) {
        if (!birthDate) return { valid: false, message: 'Fecha de nacimiento es requerida' };
        
        if (!ConfigUtils.isValidDonorAge(birthDate)) {
            return { 
                valid: false, 
                message: `Edad debe estar entre ${CONFIG.validation.minAge} y ${CONFIG.validation.maxAge} años` 
            };
        }
        
        return { valid: true, message: 'Edad válida para donación' };
}
}