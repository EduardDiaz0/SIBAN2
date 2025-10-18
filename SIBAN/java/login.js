// js/login.js - Sistema de autenticación

// Base de datos de usuarios (en producción esto estaría en un servidor)
const USERS_DB = {
    'admin': {
        password: 'admin123',
        role: 'A', // Supervisor/Administrador
        name: 'Dr. Carlos Mendoza',
        hospital: 'BS_TGZ',
        permissions: ['all']
    },
    'doctor': {
        password: 'doc123',
        role: 'B', // Usuario Interno - Personal BS
        name: 'Dra. Ana López',
        hospital: 'BS_TGZ',
        permissions: ['view_inventory', 'register_donor', 'manage_requests']
    },
    'receptor': {
        password: 'rec123',
        role: 'C', // Donador/Receptor
        name: 'Juan Pérez',
        hospital: 'BS_TGZ',
        permissions: ['view_own_data', 'request_blood']
    },
    'admin_sco': {
        password: 'admin123',
        role: 'B',
        name: 'Dr. Roberto García',
        hospital: 'BS_SCO',
        permissions: ['view_inventory', 'register_donor', 'manage_requests']
    }
};

document.addEventListener('DOMContentLoaded', function() {
    // Mostrar fecha actual
    updateCurrentDate();
    
    // Verificar si ya hay sesión activa
    checkExistingSession();
    
    // Configurar formulario
    setupLoginForm();
    
    // Cargar datos guardados si existe "recordar sesión"
    loadRememberedData();
});

function updateCurrentDate() {
    const dateElement = document.getElementById('current-date');
    if (dateElement) {
        const now = new Date();
        dateElement.textContent = now.toLocaleDateString('es-MX', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }
}

function checkExistingSession() {
    const session = sessionStorage.getItem('userSession');
    if (session) {
        const userData = JSON.parse(session);
        // Si ya hay sesión activa y no ha expirado, redirigir al dashboard
        if (userData.expiry && new Date().getTime() < userData.expiry) {
            window.location.href = 'dashboard.html';
        } else {
            // Sesión expirada
            sessionStorage.removeItem('userSession');
        }
    }
}

function setupLoginForm() {
    const form = document.getElementById('login-form');
    if (!form) return;

    form.addEventListener('submit', handleLogin);
}

async function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const hospital = document.getElementById('hospital').value;
    const remember = document.getElementById('remember').checked;

    // Validar campos
    if (!username || !password || !hospital) {
        showNotification('Por favor complete todos los campos', 'error');
        return;
    }

    // Mostrar loading
    const submitBtn = event.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Validando...';

    // Simular delay de red (remover en producción)
    await new Promise(resolve => setTimeout(resolve, 1000));

    try {
        // Autenticar usuario
        const user = authenticateUser(username, password, hospital);
        
        if (user) {
            // Login exitoso
            createSession(user, remember);
            
            // Registrar en log de accesos
            logAccess(user);
            
            showNotification('Inicio de sesión exitoso', 'success');
            
            // Redirigir después de 1 segundo
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
        } else {
            showNotification('Usuario, contraseña o sede incorrectos', 'error');
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
        }
    } catch (error) {
        console.error('Error en login:', error);
        showNotification('Error al iniciar sesión. Intente nuevamente.', 'error');
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
    }
}

function authenticateUser(username, password, hospital) {
    const user = USERS_DB[username];
    
    if (!user) return null;
    
    // Verificar contraseña
    if (user.password !== password) return null;
    
    // Verificar hospital (admin puede acceder a todos)
    if (user.role !== 'A' && user.hospital !== hospital) return null;
    
    return {
        username: username,
        role: user.role,
        name: user.name,
        hospital: hospital,
        permissions: user.permissions,
        loginTime: new Date().toISOString()
    };
}

function createSession(userData, remember) {
    // Crear sesión con expiración de 8 horas
    const sessionData = {
        ...userData,
        expiry: new Date().getTime() + (8 * 60 * 60 * 1000) // 8 horas
    };
    
    // Guardar en sessionStorage
    sessionStorage.setItem('userSession', JSON.stringify(sessionData));
    
    // Si "recordar sesión", guardar en localStorage
    if (remember) {
        localStorage.setItem('rememberedUser', userData.username);
        localStorage.setItem('rememberedHospital', userData.hospital);
    } else {
        localStorage.removeItem('rememberedUser');
        localStorage.removeItem('rememberedHospital');
    }
}

function loadRememberedData() {
    const rememberedUser = localStorage.getItem('rememberedUser');
    const rememberedHospital = localStorage.getItem('rememberedHospital');
    
    if (rememberedUser) {
        document.getElementById('username').value = rememberedUser;
        document.getElementById('remember').checked = true;
    }
    
    if (rememberedHospital) {
        document.getElementById('hospital').value = rememberedHospital;
    }
}

function logAccess(userData) {
    // Registrar acceso en localStorage para auditoría
    let accessLog = JSON.parse(localStorage.getItem('accessLog') || '[]');
    
    accessLog.push({
        username: userData.username,
        name: userData.name,
        role: userData.role,
        hospital: userData.hospital,
        timestamp: new Date().toISOString(),
        ip: 'localhost', // En producción obtener IP real
        userAgent: navigator.userAgent
    });
    
    // Mantener solo los últimos 100 accesos
    if (accessLog.length > 100) {
        accessLog = accessLog.slice(-100);
    }
    
    localStorage.setItem('accessLog', JSON.stringify(accessLog));
}

function togglePassword() {
    const passwordInput = document.getElementById('password');
    const eyeIcon = document.getElementById('eye-icon');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        eyeIcon.classList.remove('fa-eye');
        eyeIcon.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        eyeIcon.classList.remove('fa-eye-slash');
        eyeIcon.classList.add('fa-eye');
    }
}

function showPasswordRecovery() {
    const modal = document.getElementById('recovery-modal');
    modal.style.display = 'flex';
}

function closeRecoveryModal() {
    const modal = document.getElementById('recovery-modal');
    modal.style.display = 'none';
}

// Manejar formulario de recuperación
document.addEventListener('DOMContentLoaded', function() {
    const recoveryForm = document.getElementById('recovery-form');
    if (recoveryForm) {
        recoveryForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = document.getElementById('recovery-email').value;
            
            showNotification('Solicitud enviada. Revise su correo electrónico.', 'success');
            closeRecoveryModal();
            
            // En producción, enviar email real
            console.log('Solicitud de recuperación para:', email);
        });
    }
});

// Función para mostrar notificaciones
function showNotification(message, type = 'info') {
    // Crear notificación
    const notification = document.createElement('div');
    notification.className = `notification notification-${type} show`;
    
    const icon = type === 'success' ? 'fa-check-circle' : 
                 type === 'error' ? 'fa-exclamation-circle' : 
                 'fa-info-circle';
    
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${icon}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Agregar estilos si no existen
    ensureNotificationStyles();
    
    document.body.appendChild(notification);
    
    // Auto-remover después de 5 segundos
    setTimeout(() => {
        if (notification.parentElement) {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

function ensureNotificationStyles() {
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
                opacity: 0;
                transform: translateX(100%);
                transition: all 0.3s ease;
            }
            .notification.show {
                opacity: 1;
                transform: translateX(0);
            }
            .notification-success {
                border-left: 4px solid #28a745;
                color: #28a745;
            }
            .notification-error {
                border-left: 4px solid #dc3545;
                color: #dc3545;
            }
            .notification-info {
                border-left: 4px solid #007bff;
                color: #007bff;
            }
            .notification-content {
                display: flex;
                align-items: center;
                gap: 10px;
                flex: 1;
            }
            .notification-content span {
                color: #333;
            }
            .notification-close {
                background: none;
                border: none;
                color: #999;
                cursor: pointer;
                font-size: 14px;
                padding: 0;
            }
        `;
        document.head.appendChild(styles);
    }
}

// Cerrar modal al hacer clic fuera
window.onclick = function(event) {
    const modal = document.getElementById('recovery-modal');
    if (event.target === modal) {
        closeRecoveryModal();
    }
}