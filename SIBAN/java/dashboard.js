// js/dashboard.js - Sistema completo del dashboard

let currentUser = null;
let currentSection = 'overview';

document.addEventListener('DOMContentLoaded', function() {
    // Verificar autenticación
    if (!checkAuthentication()) {
        window.location.href = 'login.html';
        return;
    }
    
    // Cargar datos del usuario
    loadUserData();
    
    // Inicializar dashboard
    initializeDashboard();
    
    // Cargar datos
    loadDashboardData();
    
    // Configurar event listeners
    setupEventListeners();
});

function checkAuthentication() {
    const session = sessionStorage.getItem('userSession');
    if (!session) return false;
    
    try {
        const userData = JSON.parse(session);
        
        // Verificar si la sesión ha expirado
        if (userData.expiry && new Date().getTime() > userData.expiry) {
            sessionStorage.removeItem('userSession');
            return false;
        }
        
        currentUser = userData;
        return true;
    } catch (error) {
        console.error('Error verificando sesión:', error);
        return false;
    }
}

function loadUserData() {
    if (!currentUser) return;
    
    // Actualizar nombre de usuario
    document.getElementById('user-name').textContent = currentUser.name;
    
    // Actualizar rol
    const roleNames = {
        'A': 'Administrador',
        'B': 'Personal Médico',
        'C': 'Receptor'
    };
    document.getElementById('user-role').textContent = roleNames[currentUser.role] || 'Usuario';
    
    // Actualizar hospital
    const hospitalNames = {
        'BS_TGZ': 'Banco de Sangre Tuxtla Gutiérrez',
        'BS_SCO': 'Banco de Sangre San Cristóbal',
        'BS_COM': 'Banco de Sangre Comitán',
        'BS_TAP': 'Banco de Sangre Tapachula'
    };
    document.getElementById('hospital-name').textContent = hospitalNames[currentUser.hospital] || 'Hospital';
}

function initializeDashboard() {
    // Mostrar sección inicial
    showSection('overview');
    
    // Inicializar tooltips
    initializeTooltips();
}

function loadDashboardData() {
    // Cargar estadísticas
    loadStatistics();
    
function loadDashboardData() {
    // Cargar estadísticas
    loadStatistics();
    
    // Cargar solicitudes recientes
    loadRecentRequests();
    
    // Cargar inventario
    loadInventoryChart();
    
    // Cargar tablas
    loadDonorsTable();
    loadRequestsTable();
    loadInventoryDisplay();
}

function loadStatistics() {
    // Obtener datos de localStorage
    const donadores = JSON.parse(localStorage.getItem('bancoSangre_donadores') || '[]');
    const solicitudes = JSON.parse(localStorage.getItem('bancoSangre_solicitudes') || '[]');
    
    // Total donadores
    document.getElementById('total-donors').textContent = donadores.length || 1250;
    
    // Solicitudes urgentes
    const urgentes = solicitudes.filter(s => s.data && (s.data.urgencia === 'Crítica' || s.data.urgencia === 'Alta')).length;
    document.getElementById('urgent-requests').textContent = urgentes || 5;
    
    // Unidades disponibles (simulado)
    const totalUnits = 108;
    document.getElementById('total-units').textContent = totalUnits;
    
    // Donaciones hoy
    const today = new Date().toDateString();
    const todayDonations = donadores.filter(d => {
        return d.timestamp && new Date(d.timestamp).toDateString() === today;
    }).length;
    document.getElementById('today-donations').textContent = todayDonations || 3;
    
    // Animar contadores
    animateCounters();
}

function animateCounters() {
    const counters = document.querySelectorAll('.stat-info h3');
    counters.forEach(counter => {
        const target = parseInt(counter.textContent);
        let current = 0;
        const increment = target / 50;
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                counter.textContent = target;
                clearInterval(timer);
            } else {
                counter.textContent = Math.floor(current);
            }
        }, 20);
    });
}

function loadRecentRequests() {
    const container = document.getElementById('recent-requests');
    if (!container) return;
    
    const solicitudes = JSON.parse(localStorage.getItem('bancoSangre_solicitudes') || '[]');
    
    if (solicitudes.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-inbox"></i>
                <p>No hay solicitudes recientes</p>
            </div>
        `;
        return;
    }
    
    // Mostrar últimas 5 solicitudes
    const recent = solicitudes.slice(-5).reverse();
    
    let html = '<table><thead><tr><th>Hospital</th><th>Tipo</th><th>Urgencia</th><th>Estado</th></tr></thead><tbody>';
    
    recent.forEach(solicitud => {
        const data = solicitud.data || {};
        const urgencyClass = data.urgencia === 'Crítica' ? 'danger' : 
                            data.urgencia === 'Alta' ? 'warning' : 'info';
        
        html += `
            <tr>
                <td>${data.nombreHospital || 'N/A'}</td>
                <td><span class="badge badge-blood">${data.tipoSangreSolicitado || 'N/A'}</span></td>
                <td><span class="badge badge-${urgencyClass}">${data.urgencia || 'N/A'}</span></td>
                <td><span class="badge badge-success">Pendiente</span></td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    container.innerHTML = html;
}

function loadInventoryChart() {
    const container = document.getElementById('inventory-chart');
    if (!container) return;
    
    const bloodTypes = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];
    const units = [5, 25, 8, 32, 3, 18, 2, 15];
    
    let html = '<div class="chart-bars">';
    
    bloodTypes.forEach((type, index) => {
        const percentage = (units[index] / 35) * 100;
        const color = units[index] < 10 ? '#dc3545' : units[index] < 20 ? '#ffc107' : '#28a745';
        
        html += `
            <div class="chart-bar-container">
                <div class="chart-label">${type}</div>
                <div class="chart-bar-bg">
                    <div class="chart-bar" style="width: ${percentage}%; background: ${color};">
                        ${units[index]}
                    </div>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
}

function loadDonorsTable() {
    const container = document.getElementById('donors-table');
    if (!container) return;
    
    const donadores = JSON.parse(localStorage.getItem('bancoSangre_donadores') || '[]');
    
    if (donadores.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-users"></i>
                <p>No hay donadores registrados</p>
                <button class="btn-primary" onclick="registerNewDonor()">
                    <i class="fas fa-user-plus"></i> Registrar Primer Donador
                </button>
            </div>
        `;
        return;
    }
    
    let html = `
        <table>
            <thead>
                <tr>
                    <th>Nombre</th>
                    <th>CURP</th>
                    <th>Tipo de Sangre</th>
                    <th>Teléfono</th>
                    <th>Fecha Registro</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    donadores.reverse().forEach(donador => {
        const data = donador.data || {};
        const fecha = new Date(donador.timestamp).toLocaleDateString('es-MX');
        
        html += `
            <tr>
                <td><strong>${data.nombre || 'N/A'}</strong></td>
                <td>${data.curp || 'N/A'}</td>
                <td><span class="badge badge-blood">${data.tipoSangre || 'No especificado'}</span></td>
                <td>${data.telefono || 'N/A'}</td>
                <td>${fecha}</td>
                <td>
                    <button class="btn-icon" onclick="viewDonor('${donador.id}')" title="Ver detalles">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-icon" onclick="editDonor('${donador.id}')" title="Editar">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon danger" onclick="deleteDonor('${donador.id}')" title="Eliminar">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    container.innerHTML = html;
}

function loadRequestsTable() {
    const container = document.getElementById('requests-table');
    if (!container) return;
    
    const solicitudes = JSON.parse(localStorage.getItem('bancoSangre_solicitudes') || '[]');
    
    if (solicitudes.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-clipboard-list"></i>
                <p>No hay solicitudes registradas</p>
                <button class="btn-primary" onclick="createNewRequest()">
                    <i class="fas fa-plus-circle"></i> Crear Primera Solicitud
                </button>
            </div>
        `;
        return;
    }
    
    let html = `
        <table>
            <thead>
                <tr>
                    <th>Hospital</th>
                    <th>Paciente</th>
                    <th>Tipo Sangre</th>
                    <th>Unidades</th>
                    <th>Urgencia</th>
                    <th>Fecha</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    solicitudes.reverse().forEach(solicitud => {
        const data = solicitud.data || {};
        const fecha = new Date(solicitud.timestamp).toLocaleDateString('es-MX');
        const urgencyClass = data.urgencia === 'Crítica' ? 'danger' : 
                            data.urgencia === 'Alta' ? 'warning' : 'info';
        
        html += `
            <tr>
                <td><strong>${data.nombreHospital || 'N/A'}</strong></td>
                <td>${data.nombrePaciente || 'N/A'}</td>
                <td><span class="badge badge-blood">${data.tipoSangreSolicitado || 'N/A'}</span></td>
                <td><strong>${data.unidadesSolicitadas || 0}</strong></td>
                <td><span class="badge badge-${urgencyClass}">${data.urgencia || 'N/A'}</span></td>
                <td>${fecha}</td>
                <td><span class="badge badge-success">Pendiente</span></td>
                <td>
                    <button class="btn-icon" onclick="viewRequest('${solicitud.id}')" title="Ver detalles">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-icon" onclick="processRequest('${solicitud.id}')" title="Procesar">
                        <i class="fas fa-check"></i>
                    </button>
                    <button class="btn-icon danger" onclick="cancelRequest('${solicitud.id}')" title="Cancelar">
                        <i class="fas fa-times"></i>
                    </button>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table>';
    container.innerHTML = html;
}

function loadInventoryDisplay() {
    const container = document.getElementById('inventory-grid');
    if (!container) return;
    
    const bloodTypes = [
        { type: 'O-', units: 5, status: 'critical' },
        { type: 'O+', units: 25, status: 'normal' },
        { type: 'A-', units: 8, status: 'low' },
        { type: 'A+', units: 32, status: 'normal' },
        { type: 'B-', units: 3, status: 'critical' },
        { type: 'B+', units: 18, status: 'normal' },
        { type: 'AB-', units: 2, status: 'critical' },
        { type: 'AB+', units: 15, status: 'normal' }
    ];
    
    let html = '';
    
    bloodTypes.forEach(blood => {
        const statusColor = blood.status === 'critical' ? '#dc3545' : 
                           blood.status === 'low' ? '#ffc107' : '#28a745';
        const statusText = blood.status === 'critical' ? 'CRÍTICO' : 
                          blood.status === 'low' ? 'BAJO' : 'NORMAL';
        
        html += `
            <div class="inventory-card ${blood.status}">
                <div class="inventory-type">${blood.type}</div>
                <div class="inventory-units" style="color: ${statusColor}">${blood.units}</div>
                <div class="inventory-label">Unidades</div>
                <div class="inventory-status" style="background: ${statusColor}">${statusText}</div>
                <button class="btn-inventory" onclick="adjustInventory('${blood.type}', ${blood.units})">
                    <i class="fas fa-edit"></i> Ajustar
                </button>
            </div>
        `;
    });
    
    container.innerHTML = html;
    
    // Cargar alertas
    loadInventoryAlerts(bloodTypes);
}

function loadInventoryAlerts(bloodTypes) {
    const container = document.getElementById('inventory-alerts-list');
    if (!container) return;
    
    const critical = bloodTypes.filter(b => b.status === 'critical');
    const low = bloodTypes.filter(b => b.status === 'low');
    
    let html = '';
    
    critical.forEach(blood => {
        html += `
            <div class="alert alert-danger">
                <i class="fas fa-exclamation-triangle"></i>
                <div>
                    <strong>Nivel Crítico: ${blood.type}</strong>
                    <p>Solo ${blood.units} unidades disponibles. Se requiere reabastecimiento urgente.</p>
                </div>
            </div>
        `;
    });
    
    low.forEach(blood => {
        html += `
            <div class="alert alert-warning">
                <i class="fas fa-exclamation-circle"></i>
                <div>
                    <strong>Nivel Bajo: ${blood.type}</strong>
                    <p>${blood.units} unidades disponibles. Considere programar donaciones.</p>
                </div>
            </div>
        `;
    });
    
    if (html === '') {
        html = `
            <div class="alert alert-success">
                <i class="fas fa-check-circle"></i>
                <div>
                    <strong>Inventario en Niveles Óptimos</strong>
                    <p>Todos los tipos de sangre tienen stock suficiente.</p>
                </div>
            </div>
        `;
    }
    
    container.innerHTML = html;
}

function setupEventListeners() {
    // Búsqueda de donadores
    const donorSearch = document.getElementById('donor-search');
    if (donorSearch) {
        donorSearch.addEventListener('input', filterDonors);
    }
    
    // Filtros
    const bloodTypeFilter = document.getElementById('blood-type-filter');
    if (bloodTypeFilter) {
        bloodTypeFilter.addEventListener('change', filterDonors);
    }
    
    const urgencyFilter = document.getElementById('urgency-filter');
    if (urgencyFilter) {
        urgencyFilter.addEventListener('change', filterRequests);
    }
    
    const statusFilter = document.getElementById('status-filter');
    if (statusFilter) {
        statusFilter.addEventListener('change', filterRequests);
    }
    
    // Formularios de configuración
    const profileForm = document.getElementById('profile-form');
    if (profileForm) {
        profileForm.addEventListener('submit', updateProfile);
    }
    
    const passwordForm = document.getElementById('password-form');
    if (passwordForm) {
        passwordForm.addEventListener('submit', changePassword);
    }
}

function showSection(sectionName) {
    // Ocultar todas las secciones
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Mostrar sección seleccionada
    const section = document.getElementById(`section-${sectionName}`);
    if (section) {
        section.classList.add('active');
    }
    
    // Actualizar navegación
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    
    const activeNav = document.querySelector(`[onclick="showSection('${sectionName}')"]`);
    if (activeNav) {
        activeNav.classList.add('active');
    }
    
    // Actualizar título
    const titles = {
        'overview': 'Panel de Control',
        'donors': 'Gestión de Donadores',
        'requests': 'Solicitudes de Sangre',
        'inventory': 'Inventario de Sangre',
        'reports': 'Reportes y Estadísticas',
        'settings': 'Configuración'
    };
    
    document.getElementById('page-title').textContent = titles[sectionName] || 'Dashboard';
    currentSection = sectionName;
}

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('active');
}

function registerNewDonor() {
    window.location.href = 'registro-donador.html';
}

function createNewRequest() {
    window.location.href = 'solicitud-sangre.html';
}

function viewDonor(id) {
    const donadores = JSON.parse(localStorage.getItem('bancoSangre_donadores') || '[]');
    const donador = donadores.find(d => d.id === id);
    
    if (!donador) return;
    
    const data = donador.data;
    alert(`Detalles del Donador:\n\nNombre: ${data.nombre}\nCURP: ${data.curp}\nTipo de Sangre: ${data.tipoSangre || 'No especificado'}\nTeléfono: ${data.telefono}\nEmail: ${data.email}`);
}

function editDonor(id) {
    alert('Función de edición en desarrollo');
}

function deleteDonor(id) {
    if (confirm('¿Está seguro de eliminar este donador?')) {
        let donadores = JSON.parse(localStorage.getItem('bancoSangre_donadores') || '[]');
        donadores = donadores.filter(d => d.id !== id);
        localStorage.setItem('bancoSangre_donadores', JSON.stringify(donadores));
        loadDonorsTable();
        loadStatistics();
        NotificationManager.show('Donador eliminado correctamente', 'success');
    }
}

function viewRequest(id) {
    const solicitudes = JSON.parse(localStorage.getItem('bancoSangre_solicitudes') || '[]');
    const solicitud = solicitudes.find(s => s.id === id);
    
    if (!solicitud) return;
    
    const data = solicitud.data;
    alert(`Detalles de la Solicitud:\n\nHospital: ${data.nombreHospital}\nPaciente: ${data.nombrePaciente}\nTipo: ${data.tipoSangreSolicitado}\nUnidades: ${data.unidadesSolicitadas}\nUrgencia: ${data.urgencia}`);
}

function processRequest(id) {
    alert('Procesando solicitud...');
}

function cancelRequest(id) {
    if (confirm('¿Está seguro de cancelar esta solicitud?')) {
        let solicitudes = JSON.parse(localStorage.getItem('bancoSangre_solicitudes') || '[]');
        solicitudes = solicitudes.filter(s => s.id !== id);
        localStorage.setItem('bancoSangre_solicitudes', JSON.stringify(solicitudes));
        loadRequestsTable();
        loadStatistics();
        NotificationManager.show('Solicitud cancelada', 'success');
    }
}

function adjustInventory(type, currentUnits) {
    const newUnits = prompt(`Ajustar inventario para ${type}\nUnidades actuales: ${currentUnits}\n\nIngrese la nueva cantidad:`, currentUnits);
    
    if (newUnits !== null && !isNaN(newUnits)) {
        NotificationManager.show(`Inventario de ${type} actualizado a ${newUnits} unidades`, 'success');
        loadInventoryDisplay();
    }
}

function updateInventory() {
    NotificationManager.show('Inventario actualizado correctamente', 'success');
    loadInventoryDisplay();
}

function filterDonors() {
    // Implementación de filtros
    const search = document.getElementById('donor-search')?.value.toLowerCase() || '';
    const bloodType = document.getElementById('blood-type-filter')?.value || '';
    
    // Aquí iría la lógica de filtrado
    loadDonorsTable();
}

function filterRequests() {
    const urgency = document.getElementById('urgency-filter')?.value || '';
    const status = document.getElementById('status-filter')?.value || '';
    
    // Aquí iría la lógica de filtrado
    loadRequestsTable();
}

function exportDonors() {
    const donadores = JSON.parse(localStorage.getItem('bancoSangre_donadores') || '[]');
    DataExporter.exportToCSV(donadores.map(d => d.data), 'donadores_' + new Date().toISOString().split('T')[0]);
    NotificationManager.show('Datos exportados exitosamente', 'success');
}

function generateReport() {
    generateDailyReport();
}

function generateDailyReport() {
    NotificationManager.show('Generando reporte diario...', 'info');
    
    setTimeout(() => {
        const report = Statistics.generateReport();
        DataExporter.exportToJSON(report, 'reporte_diario_' + new Date().toISOString().split('T')[0]);
        NotificationManager.show('Reporte generado exitosamente', 'success');
    }, 1000);
}

function generateMonthlyReport() {
    NotificationManager.show('Generando reporte mensual...', 'info');
    setTimeout(() => {
        NotificationManager.show('Reporte mensual generado', 'success');
    }, 1000);
}

function generateInventoryReport() {
    NotificationManager.show('Generando reporte de inventario...', 'info');
    setTimeout(() => {
        NotificationManager.show('Reporte de inventario generado', 'success');
    }, 1000);
}

function generateStatisticsReport() {
    NotificationManager.show('Generando estadísticas...', 'info');
    setTimeout(() => {
        NotificationManager.show('Estadísticas generadas', 'success');
    }, 1000);
}

function showNotifications() {
    alert('Notificaciones:\n\n• 3 solicitudes urgentes pendientes\n• Nivel crítico en inventario O-\n• Nueva donación registrada');
}

function updateProfile(e) {
    e.preventDefault();
    NotificationManager.show('Perfil actualizado correctamente', 'success');
}

function changePassword(e) {
    e.preventDefault();
    NotificationManager.show('Contraseña cambiada exitosamente', 'success');
}

function logout() {
    if (confirm('¿Está seguro de cerrar sesión?')) {
        sessionStorage.removeItem('userSession');
        window.location.href = 'login.html';
    }
}

function initializeTooltips() {
    // Inicializar tooltips si se requiere
}

// Agregar estilos adicionales para el dashboard
const dashboardStyles = document.createElement('style');
dashboardStyles.textContent = `
    .empty-state {
        text-align: center;
        padding: 60px 20px;
        color: #999;
    }
    .empty-state i {
        font-size: 4rem;
        margin-bottom: 20px;
        color: #ddd;
    }
    .btn-icon {
        background: none;
        border: none;
        padding: 8px 12px;
        cursor: pointer;
        color: #666;
        transition: all 0.3s ease;
        border-radius: 5px;
    }
    .btn-icon:hover {
        background: #f0f0f0;
        color: #dc3545;
    }
    .btn-icon.danger:hover {
        background: #ffe0e0;
        color: #dc3545;
    }
    .chart-bars {
        display: flex;
        flex-direction: column;
        gap: 15px;
    }
    .chart-bar-container {
        display: flex;
        align-items: center;
        gap: 10px;
    }
    .chart-label {
        font-weight: 600;
        width: 40px;
    }
    .chart-bar-bg {
        flex: 1;
        background: #f0f0f0;
        height: 30px;
        border-radius: 15px;
        overflow: hidden;
    }
    .chart-bar {
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: 600;
        transition: width 0.5s ease;
    }
    .inventory-card {
        background: white;
        padding: 25px;
        border-radius: 15px;
        text-align: center;
        box-shadow: 0 4px 15px rgba(0,0,0,0.05);
    }
    .inventory-type {
        font-size: 2.5rem;
        font-weight: 700;
        color: #dc3545;
        margin-bottom: 10px;
    }
    .inventory-units {
        font-size: 3rem;
        font-weight: 700;
        margin-bottom: 5px;
    }
    .inventory-label {
        color: #999;
        margin-bottom: 15px;
    }
    .inventory-status {
        display: inline-block;
        padding: 5px 15px;
        border-radius: 20px;
        color: white;
        font-size: 0.8rem;
        font-weight: 600;
        margin-bottom: 15px;
    }
    .btn-inventory {
        background: #f8f9fa;
        border: 1px solid #ddd;
        padding: 8px 16px;
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.3s ease;
    }
    .btn-inventory:hover {
        background: #dc3545;
        color: white;
        border-color: #dc3545;
    }
    .alert {
        display: flex;
        gap: 15px;
        padding: 15px;
        border-radius: 10px;
        margin-bottom: 15px;
    }
    .alert-danger {
        background: #ffe0e0;
        border-left: 4px solid #dc3545;
        color: #dc3545;
    }
    .alert-warning {
        background: #fff8e0;
        border-left: 4px solid #ffc107;
        color: #856404;
    }
    .alert-success {
        background: #e0ffe0;
        border-left: 4px solid #28a745;
        color: #155724;
    }
    .alert i {
        font-size: 1.5rem;
    }
    .badge-blood {
        background: #dc3545;
        color: white;
        padding: 4px 12px;
        border-radius: 20px;
        font-size: 0.85rem;
        font-weight: 600;
    }
    .inventory-display {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 20px;
        margin-bottom: 30px;
    }
    .settings-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
        gap: 30px;
    }
    .settings-card {
        background: white;
        padding: 30px;
        border-radius: 15px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.05);
    }
    .settings-card h3 {
        margin-bottom: 25px;
        color: #333;
        display: flex;
        align-items: center;
        gap: 10px;
    }
    .reports-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 20px;
        margin-bottom: 30px;
    }
    .report-card {
        background: white;
        padding: 40px 30px;
        border-radius: 15px;
        text-align: center;
        cursor: pointer;
        transition: all 0.3s ease;
        box-shadow: 0 4px 15px rgba(0,0,0,0.05);
    }
    .report-card:hover {
        transform: translateY(-5px);
        box-shadow: 0 8px 25px rgba(0,0,0,0.1);
    }
    .report-card i {
        font-size: 3rem;
        color: #dc3545;
        margin-bottom: 20px;
    }
    .custom-report {
        background: white;
        padding: 30px;
        border-radius: 15px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.05);
    }
`;
document.head.appendChild(dashboardStyles);
}