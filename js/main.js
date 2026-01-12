// ============================================
// VARIABLES GLOBALES
// ============================================

let carrito = [];

// ============================================
// INICIALIZACIÓN
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    crearUsuariosPrueba();
    inicializarProductos();
    cargarProductos();
    verificarSesion();
    cargarCarrito();
    inicializarEventos();
});

function crearUsuariosPrueba() {
    let usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    
    const adminExiste = usuarios.find(u => u.email === 'admin@maxigas.cl');
    if (!adminExiste) {
        usuarios.push({
            id: 9001,
            nombre: 'Administrador',
            apellidos: 'Sistema',
            rut: '11.111.111-1',
            fechaNacimiento: '1990-01-01',
            email: 'admin@maxigas.cl',
            password: 'Admin123',
            telefono: '+56912345678',
            direccion: '',
            comuna: '',
            fechaRegistro: new Date().toISOString(),
            rol: 'admin',
            foto: 'https://via.placeholder.com/150'
        });
    }
    
    const repartidorExiste = usuarios.find(u => u.email === 'repartidor@maxigas.cl');
    if (!repartidorExiste) {
        usuarios.push({
            id: 9002,
            nombre: 'Juan',
            apellidos: 'Pérez',
            rut: '22.222.222-2',
            fechaNacimiento: '1995-01-01',
            email: 'repartidor@maxigas.cl',
            password: 'Repartidor123',
            telefono: '+56987654321',
            direccion: '',
            comuna: '',
            fechaRegistro: new Date().toISOString(),
            rol: 'repartidor',
            foto: 'https://via.placeholder.com/150'
        });
    }
    
    localStorage.setItem('usuarios', JSON.stringify(usuarios));
}

function inicializarProductos() {
    const productos = JSON.parse(localStorage.getItem('productos') || '[]');
    
    if (productos.length === 0) {
        const productosIniciales = [
            {
                id: 1,
                nombre: 'Cilindro 5 kg',
                categoria: 'Gas Licuado',
                descripcion: 'Ideal para hogares pequeños',
                precio: 8990,
                stock: 50,
                stockCritico: 10,
                imagen: 'img/5-kg.png',
                estado: 'disponible'
            },
            {
                id: 2,
                nombre: 'Cilindro 11 kg',
                categoria: 'Gas Licuado',
                descripcion: 'El más popular para uso doméstico',
                precio: 16990,
                stock: 100,
                stockCritico: 20,
                imagen: 'img/11-kg.png',
                estado: 'disponible'
            },
            {
                id: 3,
                nombre: 'Cilindro 15 kg',
                categoria: 'Gas Licuado',
                descripcion: 'Mayor rendimiento y duración',
                precio: 22990,
                stock: 75,
                stockCritico: 15,
                imagen: 'img/15-kg.png',
                estado: 'disponible'
            }
        ];
        
        localStorage.setItem('productos', JSON.stringify(productosIniciales));
    }
}

// ============================================
// EVENTOS
// ============================================

function inicializarEventos() {
    // Login Form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Register Form
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
    
    // Pedido Form
    const pedidoForm = document.getElementById('pedidoForm');
    if (pedidoForm) {
        pedidoForm.addEventListener('submit', handlePedido);
    }
    
    // Actualizar Perfil
    const formActualizar = document.getElementById('formActualizarPerfil');
    if (formActualizar) {
        formActualizar.addEventListener('submit', handleActualizarPerfil);
    }
}

// ============================================
// GESTIÓN DE SESIÓN
// ============================================

function verificarSesion() {
    const usuarioActual = JSON.parse(localStorage.getItem('usuarioActual') || 'null');
    
    if (usuarioActual) {
        document.getElementById('loginBtns').style.display = 'none';
        document.getElementById('perfilNav').style.display = 'block';
        document.getElementById('carritoNav').style.display = 'block';
        document.getElementById('nombreUsuarioNav').textContent = usuarioActual.nombre;
    } else {
        document.getElementById('loginBtns').style.display = 'block';
        document.getElementById('perfilNav').style.display = 'none';
        document.getElementById('carritoNav').style.display = 'none';
    }
}

// ============================================
// LOGIN Y REGISTRO
// ============================================

function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    const usuario = usuarios.find(u => u.email === email && u.password === password);
    
    if (usuario) {
        localStorage.setItem('usuarioActual', JSON.stringify(usuario));
        
        const modal = bootstrap.Modal.getInstance(document.getElementById('loginModal'));
        modal.hide();
        
        if (usuario.rol === 'admin') {
            window.location.href = 'admindashboard.html';
        } else if (usuario.rol === 'repartidor') {
            window.location.href = 'repartidor.html';
        } else {
            alert(`¡Bienvenido ${usuario.nombre}!`);
            location.reload();
        }
    } else {
        alert('Correo o contraseña incorrectos');
    }
}

function handleRegister(e) {
    e.preventDefault();
    
    const nombre = document.getElementById('nombre').value.trim();
    const apellidos = document.getElementById('apellidos').value.trim();
    const rut = document.getElementById('rut').value.trim();
    const fechaNacimiento = document.getElementById('fecha-nacimiento').value;
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    
    // Validaciones
    if (!validarTexto(nombre) || !validarTexto(apellidos)) {
        alert('Nombre y apellidos solo deben contener letras');
        return;
    }
    
    if (!validarRUT(rut)) {
        alert('El RUT ingresado no es válido');
        return;
    }
    
    if (!validarEdad(fechaNacimiento)) {
        alert('Debes ser mayor de 18 años');
        return;
    }
    
    if (!validarEmail(email)) {
        alert('El correo electrónico no es válido');
        return;
    }
    
    if (!validarContrasena(password)) {
        alert('La contraseña debe tener mínimo 8 caracteres, una mayúscula, una minúscula y un número');
        return;
    }
    
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    const usuarioExiste = usuarios.find(u => u.email === email || u.rut === rut);
    
    if (usuarioExiste) {
        alert('Ya existe un usuario con este correo o RUT');
        return;
    }
    
    const nuevoUsuario = {
        id: Date.now(),
        nombre,
        apellidos,
        rut,
        fechaNacimiento,
        email,
        password,
        telefono: '',
        direccion: '',
        comuna: '',
        fechaRegistro: new Date().toISOString(),
        rol: 'cliente',
        foto: 'https://via.placeholder.com/150'
    };
    
    usuarios.push(nuevoUsuario);
    localStorage.setItem('usuarios', JSON.stringify(usuarios));
    localStorage.setItem('usuarioActual', JSON.stringify(nuevoUsuario));
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('registerModal'));
    modal.hide();
    
    alert('¡Registro exitoso!');
    location.reload();
}

// ============================================
// PRODUCTOS
// ============================================

function cargarProductos() {
    const productos = JSON.parse(localStorage.getItem('productos') || '[]');
    const container = document.getElementById('productosContainer');
    
    if (!container) return;
    
    container.innerHTML = '';
    
    productos.forEach(producto => {
        const col = document.createElement('div');
        col.className = 'col-md-4';
        col.innerHTML = `
            <div class="card h-100 shadow-sm">
                <img src="${producto.imagen}" class="card-img-top p-4" alt="${producto.nombre}" style="height: 250px; object-fit: contain;">
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title text-danger fw-bold">${producto.nombre}</h5>
                    <p class="card-text text-muted">${producto.descripcion}</p>
                    <p class="fs-3 fw-bold text-primary mb-2">$${producto.precio.toLocaleString('es-CL')}</p>
                    <p class="text-muted small mb-3">
                        <i class="bi bi-box-seam"></i> Stock: ${producto.stock} unidades
                    </p>
                    <div class="mt-auto">
                        ${producto.stock > 0 ? 
                            `<button class="btn btn-danger w-100" onclick="agregarAlCarrito(${producto.id})">
                                <i class="bi bi-cart-plus"></i> Agregar al Carrito
                            </button>` :
                            `<button class="btn btn-secondary w-100" disabled>
                                <i class="bi bi-x-circle"></i> Agotado
                            </button>`
                        }
                    </div>
                </div>
            </div>
        `;
        container.appendChild(col);
    });
}

// ============================================
// CARRITO
// ============================================

function agregarAlCarrito(productoId) {
    const usuarioActual = JSON.parse(localStorage.getItem('usuarioActual') || 'null');
    
    if (!usuarioActual) {
        alert('Debes iniciar sesión para agregar productos al carrito');
        const modal = new bootstrap.Modal(document.getElementById('loginModal'));
        modal.show();
        return;
    }
    
    const productos = JSON.parse(localStorage.getItem('productos') || '[]');
    const producto = productos.find(p => p.id === productoId);
    
    if (producto && producto.stock > 0) {
        const itemExistente = carrito.find(item => item.id === productoId);
        
        if (itemExistente) {
            if (itemExistente.cantidad < producto.stock) {
                itemExistente.cantidad++;
            } else {
                alert('No hay suficiente stock disponible');
                return;
            }
        } else {
            carrito.push({
                id: producto.id,
                nombre: producto.nombre,
                precio: producto.precio,
                imagen: producto.imagen,
                cantidad: 1
            });
        }
        
        guardarCarrito();
        actualizarContadorCarrito();
        
        // Mostrar toast de Bootstrap
        const toast = document.createElement('div');
        toast.className = 'toast position-fixed bottom-0 end-0 m-3';
        toast.setAttribute('role', 'alert');
        toast.innerHTML = `
            <div class="toast-header bg-success text-white">
                <strong class="me-auto">Producto agregado</strong>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast"></button>
            </div>
            <div class="toast-body">
                ${producto.nombre} agregado al carrito
            </div>
        `;
        document.body.appendChild(toast);
        const bsToast = new bootstrap.Toast(toast);
        bsToast.show();
        setTimeout(() => toast.remove(), 3000);
    }
}

function guardarCarrito() {
    const usuarioActual = JSON.parse(localStorage.getItem('usuarioActual'));
    if (usuarioActual) {
        localStorage.setItem(`carrito_${usuarioActual.id}`, JSON.stringify(carrito));
    }
}

function cargarCarrito() {
    const usuarioActual = JSON.parse(localStorage.getItem('usuarioActual') || 'null');
    if (usuarioActual) {
        carrito = JSON.parse(localStorage.getItem(`carrito_${usuarioActual.id}`) || '[]');
        actualizarContadorCarrito();
    }
}

function actualizarContadorCarrito() {
    const count = carrito.reduce((sum, item) => sum + item.cantidad, 0);
    const badge = document.getElementById('carritoCount');
    if (badge) {
        badge.textContent = count;
    }
}

function verCarrito() {
    document.getElementById('vistaInicio').style.display = 'none';
    document.getElementById('vistaCarrito').style.display = 'block';
    document.getElementById('vistaPerfil').style.display = 'none';
    document.getElementById('vistaHistorial').style.display = 'none';
    
    mostrarCarrito();
}

function mostrarCarrito() {
    const container = document.getElementById('carritoItems');
    
    if (carrito.length === 0) {
        container.innerHTML = `
            <div class="alert alert-info">
                <i class="bi bi-cart-x fs-1 d-block text-center mb-3"></i>
                <p class="text-center mb-0">Tu carrito está vacío</p>
            </div>
        `;
        document.getElementById('subtotal').textContent = '$0';
        document.getElementById('total').textContent = '$2.990';
        return;
    }
    
    let html = '';
    let subtotal = 0;
    
    carrito.forEach(item => {
        const itemTotal = item.precio * item.cantidad;
        subtotal += itemTotal;
        
        html += `
            <div class="card mb-3 shadow-sm">
                <div class="row g-0">
                    <div class="col-md-2 d-flex align-items-center">
                        <img src="${item.imagen}" class="img-fluid p-3" alt="${item.nombre}">
                    </div>
                    <div class="col-md-10">
                        <div class="card-body">
                            <div class="d-flex justify-content-between align-items-start">
                                <div>
                                    <h5 class="card-title">${item.nombre}</h5>
                                    <p class="text-muted mb-0">$${item.precio.toLocaleString('es-CL')} c/u</p>
                                </div>
                                <div class="text-end">
                                    <div class="btn-group mb-2">
                                        <button class="btn btn-sm btn-outline-secondary" onclick="cambiarCantidad(${item.id}, -1)">-</button>
                                        <button class="btn btn-sm btn-outline-secondary" disabled>${item.cantidad}</button>
                                        <button class="btn btn-sm btn-outline-secondary" onclick="cambiarCantidad(${item.id}, 1)">+</button>
                                    </div>
                                    <p class="fw-bold fs-5 text-primary mb-2">$${itemTotal.toLocaleString('es-CL')}</p>
                                    <button class="btn btn-sm btn-danger" onclick="eliminarDelCarrito(${item.id})">
                                        <i class="bi bi-trash"></i> Eliminar
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
    document.getElementById('subtotal').textContent = `$${subtotal.toLocaleString('es-CL')}`;
    document.getElementById('total').textContent = `$${(subtotal + 2990).toLocaleString('es-CL')}`;
}

function cambiarCantidad(productoId, cambio) {
    const item = carrito.find(i => i.id === productoId);
    const productos = JSON.parse(localStorage.getItem('productos') || '[]');
    const producto = productos.find(p => p.id === productoId);
    
    if (item) {
        item.cantidad += cambio;
        
        if (item.cantidad <= 0) {
            eliminarDelCarrito(productoId);
        } else if (item.cantidad > producto.stock) {
            item.cantidad = producto.stock;
            alert('No hay suficiente stock disponible');
        }
        
        guardarCarrito();
        mostrarCarrito();
        actualizarContadorCarrito();
    }
}

function eliminarDelCarrito(productoId) {
    carrito = carrito.filter(item => item.id !== productoId);
    guardarCarrito();
    mostrarCarrito();
    actualizarContadorCarrito();
}

function procederAlPago() {
    if (carrito.length === 0) {
        alert('Tu carrito está vacío');
        return;
    }
    
    const modal = new bootstrap.Modal(document.getElementById('pedidoModal'));
    modal.show();
}

// ============================================
// PEDIDO
// ============================================

function handlePedido(e) {
    e.preventDefault();
    
    const usuarioActual = JSON.parse(localStorage.getItem('usuarioActual'));
    const direccion = document.getElementById('direccion').value.trim();
    const comuna = document.getElementById('comuna').value.trim();
    const telefono = document.getElementById('telefono').value.trim();
    const metodoPago = document.getElementById('metodoPago').value;
    
    const pedidos = JSON.parse(localStorage.getItem('pedidos') || '[]');
    const subtotal = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
    
    const nuevoPedido = {
        id: Date.now(),
        numeroSolicitud: `PED-${Date.now()}`,
        clienteId: usuarioActual.id,
        clienteNombre: `${usuarioActual.nombre} ${usuarioActual.apellidos}`,
        productos: [...carrito],
        direccion,
        comuna,
        telefono,
        metodoPago,
        subtotal,
        envio: 2990,
        total: subtotal + 2990,
        estado: 'Pendiente',
        fecha: new Date().toISOString(),
        repartidorAsignado: null
    };
    
    pedidos.push(nuevoPedido);
    localStorage.setItem('pedidos', JSON.stringify(pedidos));
    
    // Actualizar stock
    const productos = JSON.parse(localStorage.getItem('productos') || '[]');
    carrito.forEach(item => {
        const producto = productos.find(p => p.id === item.id);
        if (producto) {
            producto.stock -= item.cantidad;
        }
    });
    localStorage.setItem('productos', JSON.stringify(productos));
    
    // Limpiar carrito
    carrito = [];
    guardarCarrito();
    actualizarContadorCarrito();
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('pedidoModal'));
    modal.hide();
    
    alert(`¡Pedido realizado con éxito! N° ${nuevoPedido.numeroSolicitud}`);
    volverInicio();
    cargarProductos();
}

// ============================================
// PERFIL
// ============================================

function verPerfil() {
    document.getElementById('vistaInicio').style.display = 'none';
    document.getElementById('vistaCarrito').style.display = 'none';
    document.getElementById('vistaPerfil').style.display = 'block';
    document.getElementById('vistaHistorial').style.display = 'none';
    
    cargarDatosPerfil();
}

function cargarDatosPerfil() {
    const usuario = JSON.parse(localStorage.getItem('usuarioActual'));
    
    document.getElementById('fotoPerfil').src = usuario.foto || 'https://via.placeholder.com/150';
    document.getElementById('nombrePerfil').textContent = `${usuario.nombre} ${usuario.apellidos}`;
    document.getElementById('emailPerfil').textContent = usuario.email;
    document.getElementById('perfilNombre').value = usuario.nombre;
    document.getElementById('perfilApellidos').value = usuario.apellidos;
    document.getElementById('perfilRut').value = usuario.rut;
    document.getElementById('perfilTelefono').value = usuario.telefono || '';
    document.getElementById('perfilDireccion').value = usuario.direccion || '';
    document.getElementById('perfilComuna').value = usuario.comuna || '';
}

function cambiarFoto() {
    const input = document.getElementById('inputFoto');
    const file = input.files[0];
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const usuario = JSON.parse(localStorage.getItem('usuarioActual'));
            usuario.foto = e.target.result;
            
            const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
            const index = usuarios.findIndex(u => u.id === usuario.id);
            usuarios[index] = usuario;
            
            localStorage.setItem('usuarios', JSON.stringify(usuarios));
            localStorage.setItem('usuarioActual', JSON.stringify(usuario));
            
            document.getElementById('fotoPerfil').src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
}

function handleActualizarPerfil(e) {
    e.preventDefault();
    
    const usuario = JSON.parse(localStorage.getItem('usuarioActual'));
    usuario.nombre = document.getElementById('perfilNombre').value;
    usuario.apellidos = document.getElementById('perfilApellidos').value;
    usuario.telefono = document.getElementById('perfilTelefono').value;
    usuario.direccion = document.getElementById('perfilDireccion').value;
    usuario.comuna = document.getElementById('perfilComuna').value;
    
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    const index = usuarios.findIndex(u => u.id === usuario.id);
    usuarios[index] = usuario;
    
    localStorage.setItem('usuarios', JSON.stringify(usuarios));
    localStorage.setItem('usuarioActual', JSON.stringify(usuario));
    
    alert('Datos actualizados correctamente');
    verificarSesion();
}

// ============================================
// HISTORIAL
// ============================================

function verHistorial() {
    document.getElementById('vistaInicio').style.display = 'none';
    document.getElementById('vistaCarrito').style.display = 'none';
    document.getElementById('vistaPerfil').style.display = 'none';
    document.getElementById('vistaHistorial').style.display = 'block';
    
    cargarHistorialPedidos();
}

function cargarHistorialPedidos() {
    const usuarioActual = JSON.parse(localStorage.getItem('usuarioActual'));
    const pedidos = JSON.parse(localStorage.getItem('pedidos') || '[]');
    
    const misPedidos = pedidos.filter(p => p.clienteId === usuarioActual.id);
    const container = document.getElementById('historialContainer');
    
    if (misPedidos.length === 0) {
        container.innerHTML = '<div class="alert alert-info"><i class="bi bi-info-circle"></i> No tienes pedidos registrados</div>';
        return;
    }
    
    let html = '';
    misPedidos.reverse().forEach(pedido => {
        const badgeClass = pedido.estado === 'Pendiente' ? 'bg-warning' : 
                          pedido.estado === 'En Ruta' ? 'bg-primary' :
                          pedido.estado === 'Entregado' ? 'bg-success' : 'bg-danger';
        
        html += `
            <div class="card mb-3 shadow-sm">
                <div class="card-header bg-danger text-white d-flex justify-content-between align-items-center">
                    <span><strong>Pedido ${pedido.numeroSolicitud}</strong></span>
                    <span class="badge ${badgeClass}">${pedido.estado}</span>
                </div>
                <div class="card-body">
                    <div class="row">
                        <div class="col-md-8">
                            <p><i class="bi bi-calendar"></i> <strong>Fecha:</strong> ${new Date(pedido.fecha).toLocaleString('es-CL')}</p>
                            <p><i class="bi bi-geo-alt"></i> <strong>Dirección:</strong> ${pedido.direccion}, ${pedido.comuna}</p>
                            <p><i class="bi bi-box"></i> <strong>Productos:</strong></p>
                            <ul class="list-unstyled ms-3">
                                ${pedido.productos.map(p => `<li>• ${p.nombre} x${p.cantidad} - $${(p.precio * p.cantidad).toLocaleString('es-CL')}</li>`).join('')}
                            </ul>
                        </div>
                        <div class="col-md-4 text-end">
                            <p><strong>Subtotal:</strong> $${pedido.subtotal.toLocaleString('es-CL')}</p>
                            <p><strong>Envío:</strong> $${pedido.envio.toLocaleString('es-CL')}</p>
                            <hr>
                            <h5 class="text-primary"><strong>Total:</strong> $${pedido.total.toLocaleString('es-CL')}</h5>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// ============================================
// NAVEGACIÓN
// ============================================

function volverInicio() {
    document.getElementById('vistaInicio').style.display = 'block';
    document.getElementById('vistaCarrito').style.display = 'none';
    document.getElementById('vistaPerfil').style.display = 'none';
    document.getElementById('vistaHistorial').style.display = 'none';
}

function cerrarSesion() {
    if (confirm('¿Estás seguro que deseas cerrar sesión?')) {
        localStorage.removeItem('usuarioActual');
        carrito = [];
        window.location.href = 'index.html';
    }
}

// ==================== FUNCIÓN DE SOPORTE ====================

function contactSupport() {
    window.open('https://wa.me/56912345678?text=Hola,%20necesito%20soporte%20técnico', '_blank');
}