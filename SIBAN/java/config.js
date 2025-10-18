// js/config.js - Configuración centralizada del sistema

// ⚠️ IMPORTANTE: Reemplaza estos valores con tus propias claves de EmailJS
const CONFIG = {
    // EmailJS Configuration
    emailjs: {
        publicKey: "YOUR_PUBLIC_KEY", // Reemplazar con tu Public Key de EmailJS
        serviceId: "YOUR_SERVICE_ID", // Reemplazar con tu Service ID de EmailJS
        templates: {
            donador: "template_donador",     // ID del template para donadores
            solicitud: "template_solicitud"  // ID del template para solicitudes
        }
    },

    // Email de destino para todas las notificaciones
    destinationEmail: "diegoivanvillalobos3112@gmail.com",

    // Configuración de la institución
    institution: {
        name: "Universidad Autónoma de Chiapas",
        shortName: "UNACH",
        department: "Banco de Sangre",
        phone: "+52 961 617 8000",
        address: "Boulevard Belisario Domínguez Km. 1081, Tuxtla Gutiérrez, Chiapas",
        website: "https://www.unach.mx",
        googleMapsUrl: "https://maps.google.com/maps?q=Universidad+Autónoma+de+Chiapas+Tuxtla+Gutiérrez"
    },

    // Horarios de atención
    schedule: {
        regular: "Lunes a Viernes: 7:00 AM - 6:00 PM",
        emergency: "Emergencias: 24/7",
        weekend: "Sábados: 8:00 AM - 2:00 PM"
    },

    // Configuración de validaciones
    validation: {
        // Edad mínima y máxima para donar sangre
        minAge: 18,
        maxAge: 65,
        
        // Peso mínimo para donar (en kg)
        minWeight: 50,
        
        // Patrones de validación
        patterns: {
            curp: /^[A-Z]{4}[0-9]{6}[HM][A-Z]{5}[0-9A-Z][0-9]$/,
            email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            phone: /^[0-9\s\-\(\)]{10,15}$/,
            cedulaProfesional: /^[0-9]{6,8}$/
        }
    },

    // Tipos de sangre disponibles
    bloodTypes: [
        { value: "O-", label: "O-", description: "Donante Universal" },
        { value: "O+", label: "O+", description: "Más Común" },
        { value: "A-", label: "A-", description: "Donante A-, AB-" },
        { value: "A+", label: "A+", description: "Donante A+, AB+" },
        { value: "B-", label: "B-", description: "Donante B-, AB-" },
        { value: "B+", label: "B+", description: "Donante B+, AB+" },
        { value: "AB-", label: "AB-", description: "Donante AB-" },
        { value: "AB+", label: "AB+", description: "Receptor Universal" }
    ],

    // Niveles de urgencia para solicitudes
    urgencyLevels: [
        { 
            value: "Crítica", 
            label: "Crítica (0-2 horas)", 
            maxHours: 2,
            priority: 100,
            color: "#dc3545"
        },
        { 
            value: "Alta", 
            label: "Alta (2-6 horas)", 
            maxHours: 6,
            priority: 75,
            color: "#ff6b6b"
        },
        { 
            value: "Media", 
            label: "Media (6-24 horas)", 
            maxHours: 24,
            priority: 50,
            color: "#ffc107"
        },
        { 
            value: "Programada", 
            label: "Programada (+24 horas)", 
            minHours: 24,
            priority: 25,
            color: "#28a745"
        }
    ],

    // Tipos de componentes sanguíneos
    bloodComponents: [
        { value: "Sangre Total", label: "Sangre Total" },
        { value: "Glóbulos Rojos", label: "Glóbulos Rojos" },
        { value: "Plasma", label: "Plasma" },
        { value: "Plaquetas", label: "Plaquetas" },
        { value: "Crioprecipitado", label: "Crioprecipitado" }
    ],

    // Tipos de instituciones médicas
    institutionTypes: [
        { value: "Hospital Público", label: "Hospital Público" },
        { value: "Hospital Privado", label: "Hospital Privado" },
        { value: "Clínica", label: "Clínica" },
        { value: "Cruz Roja", label: "Cruz Roja" },
        { value: "IMSS", label: "IMSS" },
        { value: "ISSSTE", label: "ISSSTE" },
        { value: "Otro", label: "Otro" }
    ],

    // Configuración de localStorage
    localStorage: {
        keys: {
            donadores: "bancoSangre_donadores",
            solicitudes: "bancoSangre_solicitudes",
            donadorPartial: "bancoSangre_donadorPartial",
            hospitalData: "bancoSangre_hospitalData",
            inventario: "bancoSangre_inventario",
            configuracion: "bancoSangre_configuracion"
        }
    },

    // Configuración de inventario
    inventory: {
        // Niveles mínimos de stock por tipo de sangre
        minimumLevels: {
            "O-": 10,
            "O+": 20,
            "A-": 12,
            "A+": 25,
            "B-": 8,
            "B+": 15,
            "AB-": 5,
            "AB+": 10
        },
        
        // Estados del inventario
        stockStates: {
            normal: { min: 100, color: "#28a745", label: "Normal" },
            low: { min: 50, color: "#ffc107", label: "Bajo" },
            critical: { min: 0, color: "#dc3545", label: "Crítico" }
        }
    },

    // Configuración de PDFs
    pdf: {
        margin: 20,
        fontSize: {
            title: 20,
            subtitle: 16,
            section: 14,
            normal: 10,
            small: 8
        },
        colors: {
            primary: [220, 53, 69],    // RGB para rojo UNACH
            secondary: [255, 215, 0],   // RGB para dorado
            text: [0, 0, 0],           // RGB para negro
            gray: [128, 128, 128]       // RGB para gris
        }
    },

    // URLs de APIs externas (si se implementan en el futuro)
    apis: {
        bloodBank: "http://localhost:3001", // JSON Server local
        notifications: "/api/notifications",
        reports: "/api/reports"
    },

    // Mensajes del sistema
    messages: {
        success: {
            donorRegistered: "¡Registro exitoso! Gracias por ser un donador voluntario.",
            requestSent: "¡Solicitud enviada exitosamente! Se ha notificado al banco de sangre.",
            pdfGenerated: "PDF generado y descargado exitosamente.",
            formCleaned: "Formulario limpiado correctamente."
        },
        errors: {
            emailFailed: "Error al enviar el email. Intente nuevamente.",
            invalidData: "Por favor verifique los datos ingresados.",
            serverError: "Error del servidor. Intente más tarde.",
            pdfError: "Error al generar el PDF. Intente nuevamente."
        },
        warnings: {
            unsavedChanges: "Tiene cambios sin guardar. ¿Desea continuar?",
            clearForm: "¿Está seguro de que desea limpiar el formulario?",
            urgentRequest: "Esta es una solicitud urgente que requiere atención inmediata."
        }
    },

    // Configuración de notificaciones
    notifications: {
        duration: 5000, // 5 segundos
        position: "top-right",
        maxVisible: 3
    },

    // Configuración de animaciones
    animations: {
        counterDuration: 2000,
        fadeInDuration: 300,
        slideInDuration: 500
    }
};

// Función para validar configuración
function validateConfig() {
    const errors = [];
    
    if (!CONFIG.emailjs.publicKey || CONFIG.emailjs.publicKey === "YOUR_PUBLIC_KEY") {
        errors.push("❌ Falta configurar EmailJS Public Key");
    }
    
    if (!CONFIG.emailjs.serviceId || CONFIG.emailjs.serviceId === "YOUR_SERVICE_ID") {
        errors.push("❌ Falta configurar EmailJS Service ID");
    }
    
    if (!CONFIG.destinationEmail.includes("@")) {
        errors.push("❌ Email de destino inválido");
    }
    
    if (errors.length > 0) {
        console.warn("⚠️ CONFIGURACIÓN INCOMPLETA:");
        errors.forEach(error => console.warn(error));
        console.warn("📖 Revisa el archivo README.md para instrucciones de configuración");
    } else {
        console.log("✅ Configuración válida");
    }
    
    return errors.length === 0;
}

// Función para obtener configuración específica
function getConfig(path) {
    return path.split('.').reduce((obj, key) => obj && obj[key], CONFIG);
}

// Función para actualizar configuración dinámicamente
function updateConfig(path, value) {
    const keys = path.split('.');
    const lastKey = keys.pop();
    const target = keys.reduce((obj, key) => obj[key], CONFIG);
    
    if (target) {
        target[lastKey] = value;
        localStorage.setItem('bankConfig_' + path, JSON.stringify(value));
    }
}

// Función para cargar configuración desde localStorage
function loadStoredConfig() {
    const stored = localStorage.getItem('bankConfig_main');
    if (stored) {
        try {
            const storedConfig = JSON.parse(stored);
            Object.assign(CONFIG, storedConfig);
        } catch (error) {
            console.error('Error cargando configuración guardada:', error);
        }
    }
}

// Función para guardar configuración actual
function saveConfig() {
    localStorage.setItem('bankConfig_main', JSON.stringify(CONFIG));
}

// Función para resetear configuración a valores por defecto
function resetConfig() {
    localStorage.removeItem('bankConfig_main');
    location.reload();
}

// Funciones utilitarias para componentes específicos
const ConfigUtils = {
    // Obtener tipos de sangre como opciones para select
    getBloodTypeOptions() {
        return CONFIG.bloodTypes.map(type => ({
            value: type.value,
            label: `${type.label} - ${type.description}`
        }));
    },

    // Obtener niveles de urgencia
    getUrgencyLevels() {
        return CONFIG.urgencyLevels;
    },

    // Validar tipo de sangre
    isValidBloodType(type) {
        return CONFIG.bloodTypes.some(bt => bt.value === type);
    },

    // Obtener color por urgencia
    getUrgencyColor(urgency) {
        const level = CONFIG.urgencyLevels.find(u => u.value === urgency);
        return level ? level.color : '#666';
    },

    // Validar edad para donación
    isValidDonorAge(birthDate) {
        const today = new Date();
        const birth = new Date(birthDate);
        const age = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();
        
        let finalAge = age;
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
            finalAge--;
        }
        
        return finalAge >= CONFIG.validation.minAge && finalAge <= CONFIG.validation.maxAge;
    },

    // Obtener estado del inventario por cantidad
    getInventoryState(quantity, bloodType) {
        const minLevel = CONFIG.inventory.minimumLevels[bloodType] || 10;
        const percentage = (quantity / minLevel) * 100;
        
        if (percentage >= 100) return CONFIG.inventory.stockStates.normal;
        if (percentage >= 50) return CONFIG.inventory.stockStates.low;
        return CONFIG.inventory.stockStates.critical;
    },

    // Formatear teléfono
    formatPhone(phone) {
        const cleaned = phone.replace(/\D/g, '');
        const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
        if (match) {
            return `${match[1]} ${match[2]} ${match[3]}`;
        }
        return phone;
    },

    // Generar ID único
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    // Formatear fecha para mostrar
    formatDate(date) {
        return new Date(date).toLocaleDateString('es-MX', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    },

    // Calcular prioridad de solicitud
    calculatePriority(urgency, requestDate) {
        const urgencyLevel = CONFIG.urgencyLevels.find(u => u.value === urgency);
        if (!urgencyLevel) return 0;

        const now = new Date();
        const request = new Date(requestDate);
        const hoursDiff = (request - now) / (1000 * 60 * 60);

        let priority = urgencyLevel.priority;

        // Ajustar por tiempo disponible
        if (hoursDiff < 2) priority = Math.min(priority + 20, 100);
        else if (hoursDiff < 6) priority = Math.min(priority + 10, 100);
        else if (hoursDiff < 24) priority = Math.min(priority + 5, 100);

        return Math.max(0, Math.min(100, priority));
    }
};

// Inicializar configuración al cargar
document.addEventListener('DOMContentLoaded', function() {
    loadStoredConfig();
    validateConfig();
});

// Exportar configuración global
window.CONFIG = CONFIG;
window.ConfigUtils = ConfigUtils;
window.getConfig = getConfig;
window.updateConfig = updateConfig;

// Log de inicio
console.log('🩸 Sistema Banco de Sangre UNACH v1.0.0');
console.log('📋 Configuración cargada:', CONFIG.institution.name);