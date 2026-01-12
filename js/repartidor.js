// ============================================
// PANEL REPARTIDOR
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    const usuarioActual = JSON.parse(localStorage.getItem('usuarioActual') || 'null');
    
    if (!usuarioActual || usuarioActual.rol !== 'repartidor') {
        alert('Acceso denegado. Debes iniciar sesión como repartidor.');
        window.location.href = 'index.html';
        return;
    }
    
    document.getElementById('nombreRepartidor').textContent = `${usuarioActual.nombre} ${usuarioActual.apellidos}`;
    
    cargarPedidosAsignados();
    actualizarEstadisticas();
});

// ============================================
// CARGAR PEDIDOS ASIGNADOS
// ============================================

function cargarPedidosAsignados() {
    const usuarioActual = JSON.parse(localStorage.getItem('usuarioActual'));
    const pedidos = JSON.parse(localStorage.getItem('pedidos') || '[]');
    
    const pedidosAsignados = pedidos.filter(p => 
        p.repartidorAsignado === usuarioActual.id && 
        (p.estado === 'Asignado' || p.estado === 'En Ruta')
    );
    
    const lista = document.getElementById('pedidosLista');
    
    if (pedidosAsignados.length === 0) {
        lista.innerHTML = `
            <div class="text-center text-muted py-5">
                <i class="bi bi-inbox fs-1 d-block mb-3"></i>
                <p class="fs-5">No tienes pedidos asignados en este momento</p>
            </div>
        `;
        return;
    }
    
    let html = '';
    pedidosAsignados.forEach(pedido => {
        const badgeClass = pedido.estado === 'En Ruta' ? 'bg-primary' : 'bg-warning';
        const productosHTML = pedido.productos.map(p => 
            `<li class="list-group-item">
                <div class="d-flex justify-content-between">
                    <span>${p.nombre} x${p.cantidad}</span>
                    <span class="text-primary fw-bold">$${(p.precio * p.cantidad).toLocaleString('es-CL')}</span>
                </div>
            </li>`
        ).join('');
        
        html += `
            <div class="card mb-3 shadow-sm">
                <div class="card-header bg-light d-flex justify-content-between align-items-center">
                    <h5 class="mb-0 text-danger">
                        <i class="bi bi-receipt"></i> Pedido ${pedido.numeroSolicitud}
                    </h5>
                    <span class="badge ${badgeClass} fs-6">${pedido.estado}</span>
                </div>
                <div class="card-body">
                    <div class="row">
                        <div class="col-md-6">
                            <p><i class="bi bi-person-fill text-primary"></i> <strong>Cliente:</strong> ${pedido.clienteNombre}</p>
                            <p><i class="bi bi-telephone-fill text-success"></i> <strong>Teléfono:</strong> ${pedido.telefono}</p>
                            <p><i class="bi bi-geo-alt-fill text-danger"></i> <strong>Dirección:</strong></p>
                            <p class="ms-4">${pedido.direccion}<br>${pedido.comuna}</p>
                            <p><i class="bi bi-calendar text-info"></i> <strong>Fecha:</strong> ${new Date(pedido.fecha).toLocaleString('es-CL')}</p>
                        </div>
                        <div class="col-md-6">
                            <p><i class="bi bi-box-seam text-warning"></i> <strong>Productos:</strong></p>
                            <ul class="list-group mb-3">
                                ${productosHTML}
                            </ul>
                            <div class="alert alert-info">
                                <strong>Total del Pedido:</strong> $${pedido.total.toLocaleString('es-CL')}
                            </div>
                        </div>
                    </div>
                </div>
                <div class="card-footer bg-white d-flex justify-content-end gap-2">
                    ${pedido.estado === 'Asignado' ? 
                        `<button class="btn btn-primary" onclick="iniciarRuta('${pedido.numeroSolicitud}')">
                            <i class="bi bi-truck"></i> Iniciar Ruta
                        </button>` : 
                        `<button class="btn btn-success" onclick="completarEntrega('${pedido.numeroSolicitud}')">
                            <i class="bi bi-check-circle"></i> Marcar Entregado
                        </button>`
                    }
                </div>
            </div>
        `;
    });
    
    lista.innerHTML = html;
}

// ============================================
// INICIAR RUTA
// ============================================

function iniciarRuta(numeroSolicitud) {
    if (confirm('¿Confirmas que vas a iniciar la ruta de entrega?')) {
        const pedidos = JSON.parse(localStorage.getItem('pedidos') || '[]');
        const index = pedidos.findIndex(p => p.numeroSolicitud === numeroSolicitud);
        
        if (index !== -1) {
            pedidos[index].estado = 'En Ruta';
            pedidos[index].horaInicioRuta = new Date().toISOString();
            localStorage.setItem('pedidos', JSON.stringify(pedidos));
            
            // Toast de Bootstrap
            mostrarToast('Ruta iniciada', '¡Buena suerte con la entrega!', 'success');
            
            cargarPedidosAsignados();
            actualizarEstadisticas();
        }
    }
}

// ============================================
// COMPLETAR ENTREGA
// ============================================

function completarEntrega(numeroSolicitud) {
    if (confirm('¿Confirmas que el pedido ha sido entregado exitosamente?')) {
        const pedidos = JSON.parse(localStorage.getItem('pedidos') || '[]');
        const index = pedidos.findIndex(p => p.numeroSolicitud === numeroSolicitud);
        
        if (index !== -1) {
            pedidos[index].estado = 'Entregado';
            pedidos[index].horaEntrega = new Date().toISOString();
            localStorage.setItem('pedidos', JSON.stringify(pedidos));
            
            mostrarToast('¡Entrega confirmada!', 'El pedido se ha marcado como entregado exitosamente', 'success');
            
            cargarPedidosAsignados();
            actualizarEstadisticas();
        }
    }
}

// ============================================
// ACTUALIZAR ESTADÍSTICAS
// ============================================

function actualizarEstadisticas() {
    const usuarioActual = JSON.parse(localStorage.getItem('usuarioActual'));
    const pedidos = JSON.parse(localStorage.getItem('pedidos') || '[]');
    
    const hoy = new Date().toDateString();
    
    const pendientes = pedidos.filter(p => 
        p.repartidorAsignado === usuarioActual.id && 
        (p.estado === 'Asignado' || p.estado === 'En Ruta')
    ).length;
    
    const completadasHoy = pedidos.filter(p => 
        p.repartidorAsignado === usuarioActual.id && 
        p.estado === 'Entregado' &&
        p.horaEntrega &&
        new Date(p.horaEntrega).toDateString() === hoy
    ).length;
    
    const totalDia = pendientes + completadasHoy;
    
    document.getElementById('statPendientes').textContent = pendientes;
    document.getElementById('statCompletadas').textContent = completadasHoy;
    document.getElementById('statTotal').textContent = totalDia;
}

// ============================================
// UTILIDADES
// ============================================

function mostrarToast(titulo, mensaje, tipo) {
    const bgClass = tipo === 'success' ? 'bg-success' : tipo === 'danger' ? 'bg-danger' : 'bg-info';
    
    const toast = document.createElement('div');
    toast.className = 'toast position-fixed bottom-0 end-0 m-3';
    toast.setAttribute('role', 'alert');
    toast.innerHTML = `
        <div class="toast-header ${bgClass} text-white">
            <strong class="me-auto">${titulo}</strong>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast"></button>
        </div>
        <div class="toast-body">${mensaje}</div>
    `;
    
    document.body.appendChild(toast);
    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();
    
    setTimeout(() => toast.remove(), 5000);
}

// ==================== FUNCIÓN DE SOPORTE ====================

function contactSupport() {
    window.open('https://wa.me/56912345691?text=Hola,%20necesito%20soporte%20con%20administración', '_blank');
}

function cerrarSesion() {
    if (confirm('¿Estás seguro que deseas cerrar sesión?')) {
        localStorage.removeItem('usuarioActual');
        window.location.href = 'index.html';
    }
}