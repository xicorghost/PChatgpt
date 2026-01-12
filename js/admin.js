// ============================================
// ADMIN.JS - ARCHIVO PRINCIPAL
// ============================================

// INICIALIZACIÓN
document.addEventListener('DOMContentLoaded', function() {
    const usuarioActual = JSON.parse(localStorage.getItem('usuarioActual') || 'null');
    
    if (!usuarioActual || usuarioActual.rol !== 'admin') {
        alert('Acceso denegado. Debes iniciar sesión como administrador.');
        window.location.href = 'index.html';
        return;
    }
    
    document.getElementById('adminNombre').textContent = `${usuarioActual.nombre}`;
    
    inicializarCategorias();
    cargarDashboard();
    cargarSelectCategorias();
    inicializarEventos();
});

function inicializarCategorias() {
    const categorias = JSON.parse(localStorage.getItem('categorias') || '[]');
    
    if (categorias.length === 0) {
        const categoriasIniciales = [
            { id: 1, nombre: 'Gas Licuado', descripcion: 'Cilindros de gas para uso doméstico', productos: 3 },
            { id: 2, nombre: 'Accesorios', descripcion: 'Accesorios y repuestos para gas', productos: 0 }
        ];
        localStorage.setItem('categorias', JSON.stringify(categoriasIniciales));
    }
}

function inicializarEventos() {
    document.getElementById('formNuevoProducto').addEventListener('submit', handleNuevoProducto);
    document.getElementById('formNuevaCategoria').addEventListener('submit', handleNuevaCategoria);
    document.getElementById('formNuevoUsuario').addEventListener('submit', handleNuevoUsuario);
    document.getElementById('formPerfilAdmin').addEventListener('submit', handleActualizarPerfilAdmin);
}

// ============================================
// NAVEGACIÓN
// ============================================

function mostrarSeccion(seccionId) {
    document.querySelectorAll('.seccion').forEach(seccion => {
        seccion.classList.remove('active');
    });
    
    document.getElementById(seccionId).classList.add('active');
    
    document.querySelectorAll('.sidebar a').forEach(link => {
        link.classList.remove('active');
    });
    document.getElementById(`link-${seccionId}`).classList.add('active');
    
    switch(seccionId) {
        case 'dashboard': cargarDashboard(); break;
        case 'ordenes': cargarOrdenes(); break;
        case 'productos': cargarProductos(); break;
        case 'categorias': cargarCategorias(); break;
        case 'usuarios': cargarUsuarios(); break;
        case 'reportes': cargarReportes(); break;
        case 'perfil': cargarPerfilAdmin(); break;
        case 'tienda': cargarVistaTienda(); break;
    }
}

// ============================================
// DASHBOARD
// ============================================

function cargarDashboard() {
    const pedidos = JSON.parse(localStorage.getItem('pedidos') || '[]');
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    const productos = JSON.parse(localStorage.getItem('productos') || '[]');
    
    const hoy = new Date().toDateString();
    
    const pedidosHoy = pedidos.filter(p => new Date(p.fecha).toDateString() === hoy).length;
    const totalUsuarios = usuarios.filter(u => u.rol === 'cliente').length;
    const repartidores = usuarios.filter(u => u.rol === 'repartidor').length;
    
    const ingresosHoy = pedidos
        .filter(p => new Date(p.fecha).toDateString() === hoy && p.estado === 'Entregado')
        .reduce((total, p) => total + p.total, 0);
    
    document.getElementById('statPedidosHoy').textContent = pedidosHoy;
    document.getElementById('statUsuarios').textContent = totalUsuarios;
    document.getElementById('statRepartidores').textContent = repartidores;
    document.getElementById('statIngresos').textContent = `$${ingresosHoy.toLocaleString('es-CL')}`;
    
    // Pedidos recientes
    const pedidosRecientes = pedidos.slice(-5).reverse();
    let htmlRecientes = '';
    pedidosRecientes.forEach(p => {
        const badgeClass = p.estado === 'Pendiente' ? 'bg-warning' : 
                          p.estado === 'En Ruta' ? 'bg-primary' : 
                          p.estado === 'Entregado' ? 'bg-success' : 'bg-danger';
        htmlRecientes += `
            <div class="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom">
                <div>
                    <strong>${p.numeroSolicitud}</strong><br>
                    <small class="text-muted">${p.clienteNombre}</small>
                </div>
                <span class="badge ${badgeClass}">${p.estado}</span>
            </div>
        `;
    });
    document.getElementById('pedidosRecientes').innerHTML = htmlRecientes || '<p class="text-muted">No hay pedidos recientes</p>';
    
    // Productos con stock bajo
    const productosStockBajo = productos.filter(p => p.stock <= p.stockCritico);
    let htmlStock = '';
    productosStockBajo.forEach(p => {
        htmlStock += `
            <div class="alert alert-warning mb-2 py-2">
                <strong>${p.nombre}</strong>: ${p.stock} unidades 
                <span class="text-danger">(Crítico: ${p.stockCritico})</span>
            </div>
        `;
    });
    document.getElementById('productosStockBajo').innerHTML = htmlStock || '<p class="text-success">Todos los productos tienen stock suficiente</p>';
}

// ============================================
// ÓRDENES
// ============================================

function cargarOrdenes(filtro = 'Todos') {
    const pedidos = JSON.parse(localStorage.getItem('pedidos') || '[]');
    const tbody = document.getElementById('tablaOrdenes');
    
    let pedidosFiltrados = filtro === 'Todos' ? pedidos : pedidos.filter(p => p.estado === filtro);
    pedidosFiltrados.reverse();
    
    let html = '';
    pedidosFiltrados.forEach(pedido => {
        const badgeClass = pedido.estado === 'Pendiente' ? 'badge pendiente' : 
                          pedido.estado === 'Asignado' || pedido.estado === 'En Ruta' ? 'badge en-ruta' :
                          pedido.estado === 'Entregado' ? 'badge entregado' : 'badge cancelado';
        
        const productosResumen = pedido.productos.map(p => `${p.nombre} (x${p.cantidad})`).join(', ');
        
        html += `
            <tr>
                <td><strong>${pedido.numeroSolicitud}</strong></td>
                <td>${pedido.clienteNombre}</td>
                <td><small>${productosResumen}</small></td>
                <td><small>${pedido.direccion}, ${pedido.comuna}</small></td>
                <td class="fw-bold text-primary">$${pedido.total.toLocaleString('es-CL')}</td>
                <td><span class="${badgeClass}">${pedido.estado}</span></td>
                <td><small>${new Date(pedido.fecha).toLocaleDateString('es-CL')}</small></td>
                <td>
                    ${pedido.estado === 'Pendiente' ? 
                        `<button class="btn-small" onclick="abrirModalAsignar('${pedido.numeroSolicitud}')">Asignar</button>` : ''
                    }
                    <button class="btn-small" onclick="verDetallePedido('${pedido.numeroSolicitud}')">Ver</button>
                    ${pedido.estado === 'Pendiente' ? 
                        `<button class="btn-small bg-danger" onclick="cancelarPedido('${pedido.numeroSolicitud}')">Cancelar</button>` : ''
                    }
                </td>
            </tr>
        `;
    });
    
    tbody.innerHTML = html || '<tr><td colspan="8" class="text-center">No hay pedidos</td></tr>';
}

function filtrarOrdenes(estado) {
    cargarOrdenes(estado);
}

function abrirModalAsignar(numeroSolicitud) {
    document.getElementById('pedidoIdAsignar').value = numeroSolicitud;
    
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    const repartidores = usuarios.filter(u => u.rol === 'repartidor');
    
    const select = document.getElementById('selectRepartidor');
    select.innerHTML = '<option value="">Seleccione un repartidor...</option>';
    
    repartidores.forEach(r => {
        select.innerHTML += `<option value="${r.id}">${r.nombre} ${r.apellidos}</option>`;
    });
    
    const modal = new bootstrap.Modal(document.getElementById('modalAsignarRepartidor'));
    modal.show();
}

function confirmarAsignacion() {
    const numeroSolicitud = document.getElementById('pedidoIdAsignar').value;
    const repartidorId = parseInt(document.getElementById('selectRepartidor').value);
    
    if (!repartidorId) {
        alert('Debes seleccionar un repartidor');
        return;
    }
    
    const pedidos = JSON.parse(localStorage.getItem('pedidos') || '[]');
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    
    const indexPedido = pedidos.findIndex(p => p.numeroSolicitud === numeroSolicitud);
    const repartidor = usuarios.find(u => u.id === repartidorId);
    
    if (indexPedido !== -1 && repartidor) {
        pedidos[indexPedido].repartidorAsignado = repartidorId;
        pedidos[indexPedido].repartidorNombre = `${repartidor.nombre} ${repartidor.apellidos}`;
        pedidos[indexPedido].estado = 'Asignado';
        pedidos[indexPedido].fechaAsignacion = new Date().toISOString();
        
        localStorage.setItem('pedidos', JSON.stringify(pedidos));
        
        const modal = bootstrap.Modal.getInstance(document.getElementById('modalAsignarRepartidor'));
        modal.hide();
        
        mostrarToast('Éxito', `Pedido asignado a ${repartidor.nombre}`, 'success');
        cargarOrdenes();
        cargarDashboard();
    }
}

function cancelarPedido(numeroSolicitud) {
    if (confirm('¿Estás seguro que deseas cancelar este pedido?')) {
        const pedidos = JSON.parse(localStorage.getItem('pedidos') || '[]');
        const index = pedidos.findIndex(p => p.numeroSolicitud === numeroSolicitud);
        
        if (index !== -1 && pedidos[index].estado === 'Pendiente') {
            pedidos[index].estado = 'Cancelado';
            pedidos[index].fechaCancelacion = new Date().toISOString();
            
            const productos = JSON.parse(localStorage.getItem('productos') || '[]');
            pedidos[index].productos.forEach(itemPedido => {
                const producto = productos.find(p => p.id === itemPedido.id);
                if (producto) {
                    producto.stock += itemPedido.cantidad;
                }
            });
            localStorage.setItem('productos', JSON.stringify(productos));
            localStorage.setItem('pedidos', JSON.stringify(pedidos));
            
            mostrarToast('Pedido cancelado', 'El stock ha sido devuelto', 'info');
            cargarOrdenes();
            cargarDashboard();
        }
    }
}

function verDetallePedido(numeroSolicitud) {
    const pedidos = JSON.parse(localStorage.getItem('pedidos') || '[]');
    const pedido = pedidos.find(p => p.numeroSolicitud === numeroSolicitud);
    
    if (pedido) {
        const productosHTML = pedido.productos.map(p => 
            `• ${p.nombre} x${p.cantidad} - $${(p.precio * p.cantidad).toLocaleString('es-CL')}`
        ).join('\n');
        
        alert(`DETALLE DEL PEDIDO\n\nNúmero: ${pedido.numeroSolicitud}\nCliente: ${pedido.clienteNombre}\nDirección: ${pedido.direccion}, ${pedido.comuna}\nTeléfono: ${pedido.telefono}\nEstado: ${pedido.estado}\nFecha: ${new Date(pedido.fecha).toLocaleString('es-CL')}\n\nProductos:\n${productosHTML}\n\nSubtotal: $${pedido.subtotal.toLocaleString('es-CL')}\nEnvío: $${pedido.envio.toLocaleString('es-CL')}\nTotal: $${pedido.total.toLocaleString('es-CL')}${pedido.repartidorNombre ? `\n\nRepartidor: ${pedido.repartidorNombre}` : ''}`);
    }
}

// ============================================
// UTILIDADES
// ============================================

function mostrarToast(titulo, mensaje, tipo) {
    const bgClass = tipo === 'success' ? 'bg-success' : tipo === 'danger' ? 'bg-danger' : tipo === 'info' ? 'bg-info' : 'bg-warning';
    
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

function cerrarSesion() {
    if (confirm('¿Estás seguro que deseas cerrar sesión?')) {
        localStorage.removeItem('usuarioActual');
        window.location.href = 'index.html';
    }
}