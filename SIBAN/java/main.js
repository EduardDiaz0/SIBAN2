// js/main.js - Funcionalidad principal
document.addEventListener('DOMContentLoaded', function() {
    initializeEmailJS();
    loadInventory();
    initializeCounters();
    setupMobileMenu();
});

// Inicializar EmailJS
function initializeEmailJS() {
    emailjs.init("YOUR_PUBLIC_KEY"); // Reemplazar con tu clave pública de EmailJS
}

// Configurar menú móvil
function setupMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger) {
        hamburger.addEventListener('click', toggleMenu);
    }
}

function toggleMenu() {
    const navMenu = document.querySelector('.nav-menu');
    navMenu.classList.toggle('active');
}

// Función para hacer scroll suave al contacto
function scrollToContact() {
    const contactSection = document.getElementById('contacto');
    if (contactSection) {
        contactSection.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// Cargar inventario de sangre
function loadInventory() {
    const inventoryGrid = document.getElementById('inventory-grid');
    if (!inventoryGrid) return;

    const bloodTypes = [
        { type: 'O-', units: 5, status: 'critical-stock' },
        { type: 'O+', units: 25, status: 'normal' },
        { type: 'A-', units: 8, status: 'low-stock' },
        { type: 'A+', units: 32, status: 'normal' },
        { type: 'B-', units: 3, status: 'critical-stock' },
        { type: 'B+', units: 18, status: 'normal' },
        { type: 'AB-', units: 2, status: 'critical-stock' },
        { type: 'AB+', units: 15, status: 'low-stock' }
    ];

    inventoryGrid.innerHTML = '';
    
    bloodTypes.forEach(blood => {
        const item = document.createElement('div');
        item.className = `inventory-item ${blood.status}`;
        
        let statusText = '';
        let statusColor = '#28a745';
        
        if (blood.status === 'critical-stock') {
            statusText = 'Crítico';
            statusColor = '#dc3545';
        } else if (blood.status === 'low-stock') {
            statusText = 'Bajo';
            statusColor = '#ffc107';
        } else {
            statusText = 'Normal';
        }
        
        item.innerHTML = `
            <div class="blood-type-large">${blood.type}</div>
            <div class="units" style="color: ${statusColor}">${blood.units}</div>
            <div class="label">Unidades disponibles</div>
            <div class="status">${statusText}</div>
        `;
        
        inventoryGrid.appendChild(item);
    });
}

// Inicializar contadores animados
function initializeCounters() {
    const counters = [
        { id: 'total-donantes', target: 1250, duration: 2000 },
        { id: 'total-donaciones', target: 3480, duration: 2500 },
        { id: 'vidas-salvadas', target: 8920, duration: 3000 }
    ];

    counters.forEach(counter => {
        animateCounter(counter.id, counter.target, counter.duration);
    });
}

// Animar contadores
function animateCounter(elementId, target, duration) {
    const element = document.getElementById(elementId);
    if (!element) return;

    let start = 0;
    const increment = target / (duration / 50);
    
    const timer = setInterval(() => {
        start += increment;
        element.textContent = Math.floor(start).toLocaleString();
        
        if (start >= target) {
            element.textContent = target.toLocaleString();
            clearInterval(timer);
        }
    }, 50);
}

// Función para guardar datos localmente (simulando base de datos)
function saveToLocalDB(type, data) {
    try {
        let records = JSON.parse(localStorage.getItem(type) || '[]');
        data.id = Date.now();
        data.fecha = new Date().toISOString();
        records.push(data);
        localStorage.setItem(type, JSON.stringify(records));
        
        // Actualizar contadores
        updateCounters();
        
        return true;
    } catch (error) {
        console.error('Error guardando en localStorage:', error);
        return false;
    }
}

// Actualizar contadores después de nuevos registros
function updateCounters() {
    try {
        const donadores = JSON.parse(localStorage.getItem('donadores') || '[]');
        const solicitudes = JSON.parse(localStorage.getItem('solicitudes') || '[]');
        
        const totalDonadores = document.getElementById('total-donantes');
        const totalSolicitudes = document.getElementById('total-donaciones');
        
        if (totalDonadores) {
            totalDonadores.textContent = (1250 + donadores.length).toLocaleString();
        }
        
        if (totalSolicitudes) {
            totalSolicitudes.textContent = (3480 + solicitudes.length).toLocaleString();
        }
    } catch (error) {
        console.error('Error actualizando contadores:', error);
    }
}

// Función para enviar email
async function sendEmail(templateId, templateParams) {
    try {
        const result = await emailjs.send(
            'YOUR_SERVICE_ID', // Reemplazar con tu Service ID de EmailJS
            templateId,
            templateParams
        );
        
        console.log('Email enviado exitosamente:', result);
        return true;
    } catch (error) {
        console.error('Error enviando email:', error);
        return false;
    }
}

// Función para mostrar notificaciones
function showNotification(message, type = 'success') {
    // Crear elemento de notificación
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i>
        <span>${message}</span>
        <button onclick="this.parentElement.remove()" class="close-notification">&times;</button>
    `;
    
    // Agregar estilos si no existen
    if (!document.getElementById('notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.textContent = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                background: white;
                border-radius: 8px;
                padding: 15px 20px;
                box-shadow: 0 5px 15px rgba(0,0,0,0.2);
                z-index: 10000;
                display: flex;
                align-items: center;
                gap: 10px;
                min-width: 300px;
                animation: slideInRight 0.3s ease;
            }
            
            .notification.success {
                border-left: 4px solid #28a745;
                color: #28a745;
            }
            
            .notification.error {
                border-left: 4px solid #dc3545;
                color: #dc3545;
            }
            
            .notification .close-notification {
                background: none;
                border: none;
                font-size: 18px;
                cursor: pointer;
                margin-left: auto;
            }
            
            @keyframes slideInRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(styles);
    }
    
    // Agregar al DOM
    document.body.appendChild(notification);
    
    // Auto-remover después de 5 segundos
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Función para validar CURP
function validarCURP(curp) {
    const curpRegex = /^[A-Z]{4}[0-9]{6}[HM][A-Z]{5}[0-9A-Z][0-9]$/;
    return curpRegex.test(curp.toUpperCase());
}

// Función para validar email
function validarEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Función para validar teléfono
function validarTelefono(telefono) {
    const telefonoRegex = /^[0-9\s\-\(\)]{10,15}$/;
    return telefonoRegex.test(telefono.replace(/\s/g, ''));
}

// Función para limpiar y formatear datos
function limpiarDatos(data) {
    const cleanData = {};
    
    for (let key in data) {
        if (data[key] !== undefined && data[key] !== null) {
            if (typeof data[key] === 'string') {
                cleanData[key] = data[key].trim();
            } else {
                cleanData[key] = data[key];
            }
        }
    }
    
    return cleanData;
}

// Exportar funciones para uso en otros archivos
window.BancoSangre = {
    saveToLocalDB,
    sendEmail,
    showNotification,
    validarCURP,
    validarEmail,
    validarTelefono,
    limpiarDatos
};