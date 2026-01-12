// ============================================
// ADMIN-FUNCIONES.JS - FUNCIONES AUXILIARES
// ============================================

// PRODUCTOS
function cargarProductos() {
    const productos = JSON.parse(localStorage.getItem('productos') || '[]');
    const tbody = document.getElementById('tablaProductos');
    
    let html = '';
    productos.forEach(producto => {
        const estadoBadge = producto.stock > producto.stockCritico ? 
            '<span class="badge entregado">Disponible</span>' : 
            producto.stock > 0 ? '<span class="badge pendiente">Stock Bajo</span>' : 
            '<span class="badge cancelado">Agotado</span>';
        
        html += `
            <tr>
                <td><img src="${producto.imagen}" class="img-thumbnail" style="width: 60px; height: 60px; object-fit: contain;" alt="${producto.nombre}"></td>
                <td><strong>${producto.nombre}</strong></td>
                <td>${producto.categoria}</td>
                <td><small>${producto.descripcion}</small></td>
                <td class="fw-bold text-primary">$${producto.precio.toLocaleString('es-CL')}</td>
                <td>${producto.stock}</td>
                <td class="text-danger">${producto.stockCritico}</td>
                <td>${estadoBadge}</td>
                <td>
                    <button class="btn-small" onclick="editarProducto(${producto.id})">Editar</button>
                    <button class="btn-small bg-success" onclick="agregarStock(${producto.id})">+ Stock</button>
                </td>
            </tr>
        `;
    });
    
    tbody.innerHTML = html || '<tr><td colspan="9" class="text-center">No hay productos</td></tr>';
}

function handleNuevoProducto(e) {
    e.preventDefault();
    
    const productos = JSON.parse(localStorage.getItem('productos') || '[]');
    const categorias = JSON.parse(localStorage.getItem('categorias') || '[]');
    
    const nombre = document.getElementById('productoNombre').value;
    const categoriaId = parseInt(document.getElementById('productoCategoria').value);
    const descripcion = document.getElementById('productoDescripcion').value;
    const precio = parseInt(document.getElementById('productoPrecio').value);
    const stock = parseInt(document.getElementById('productoStock').value);
    const stockCritico = parseInt(document.getElementById('productoStockCritico').value);
    
    const categoria = categorias.find(c => c.id === categoriaId);
    
    let imagen = document.getElementById('productoImagenURL').value;
    
    if (!imagen) {
        const fileInput = document.getElementById('productoImagen');
        if (fileInput.files[0]) {
            const reader = new FileReader();
            reader.onload = function(e) {
                crearProducto(nombre, categoria.nombre, descripcion, precio, stock, stockCritico, e.target.result);
            };
            reader.readAsDataURL(fileInput.files[0]);
            return;
        } else {
            imagen = 'https://via.placeholder.com/200';
        }
    }
    
    crearProducto(nombre, categoria.nombre, descripcion, precio, stock, stockCritico, imagen);
}

function crearProducto(nombre, categoria, descripcion, precio, stock, stockCritico, imagen) {
    const productos = JSON.parse(localStorage.getItem('productos') || '[]');
    
    const nuevoProducto = {
        id: Date.now(),
        nombre,
        categoria,
        descripcion,
        precio,
        stock,
        stockCritico,
        imagen,
        estado: 'disponible'
    };
    
    productos.push(nuevoProducto);
    localStorage.setItem('productos', JSON.stringify(productos));
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('modalNuevoProducto'));
    modal.hide();
    document.getElementById('formNuevoProducto').reset();
    
    mostrarToast('Producto agregado', `${nombre} ha sido agregado al catálogo`, 'success');
    cargarProductos();
}

function agregarStock(productoId) {
    const cantidad = prompt('¿Cuántas unidades deseas agregar al stock?');
    
    if (cantidad && !isNaN(cantidad)) {
        const productos = JSON.parse(localStorage.getItem('productos') || '[]');
        const producto = productos.find(p => p.id === productoId);
        
        if (producto) {
            producto.stock += parseInt(cantidad);
            localStorage.setItem('productos', JSON.stringify(productos));
            
            mostrarToast('Stock actualizado', `Se agregaron ${cantidad} unidades`, 'success');
            cargarProductos();
            cargarDashboard();
        }
    }
}

function editarProducto(productoId) {
    const productos = JSON.parse(localStorage.getItem('productos') || '[]');
    const producto = productos.find(p => p.id === productoId);
    
    if (producto) {
        const nuevoPrecio = prompt(`Editar precio de ${producto.nombre}:`, producto.precio);
        if (nuevoPrecio && !isNaN(nuevoPrecio)) {
            producto.precio = parseInt(nuevoPrecio);
            localStorage.setItem('productos', JSON.stringify(productos));
            mostrarToast('Precio actualizado', 'El precio ha sido modificado', 'success');
            cargarProductos();
        }
    }
}

function cargarSelectCategorias() {
    const categorias = JSON.parse(localStorage.getItem('categorias') || '[]');
    const select = document.getElementById('productoCategoria');
    
    if (select) {
        select.innerHTML = '<option value="">Seleccione...</option>';
        categorias.forEach(c => {
            select.innerHTML += `<option value="${c.id}">${c.nombre}</option>`;
        });
    }
}

// ============================================
// CATEGORÍAS
// ============================================

function cargarCategorias() {
    const categorias = JSON.parse(localStorage.getItem('categorias') || '[]');
    const productos = JSON.parse(localStorage.getItem('productos') || '[]');
    const container = document.getElementById('categoriasContainer');
    
    let html = '';
    categorias.forEach(cat => {
        const numProductos = productos.filter(p => p.categoria === cat.nombre).length;
        
        html += `
            <div class="col-md-4 mb-3">
                <div class="card shadow-sm h-100">
                    <div class="card-body">
                        <h5 class="text-danger"><i class="bi bi-tag"></i> ${cat.nombre}</h5>
                        <p class="text-muted">${cat.descripcion}</p>
                        <p class="mb-0"><strong>${numProductos}</strong> productos</p>
                    </div>
                    <div class="card-footer bg-white">
                        <button class="btn btn-sm btn-outline-danger" onclick="eliminarCategoria(${cat.id})">
                            <i class="bi bi-trash"></i> Eliminar
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html || '<div class="col-12"><p class="text-muted">No hay categorías registradas</p></div>';
}

function handleNuevaCategoria(e) {
    e.preventDefault();
    
    const categorias = JSON.parse(localStorage.getItem('categorias') || '[]');
    
    const nuevaCategoria = {
        id: Date.now(),
        nombre: document.getElementById('categoriaNombre').value,
        descripcion: document.getElementById('categoriaDescripcion').value,
        productos: 0
    };
    
    categorias.push(nuevaCategoria);
    localStorage.setItem('categorias', JSON.stringify(categorias));
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('modalNuevaCategoria'));
    modal.hide();
    document.getElementById('formNuevaCategoria').reset();
    
    mostrarToast('Categoría creada', nuevaCategoria.nombre, 'success');
    cargarCategorias();
    cargarSelectCategorias();
}

function eliminarCategoria(id) {
    if (confirm('¿Estás seguro de eliminar esta categoría?')) {
        let categorias = JSON.parse(localStorage.getItem('categorias') || '[]');
        categorias = categorias.filter(c => c.id !== id);
        localStorage.setItem('categorias', JSON.stringify(categorias));
        
        mostrarToast('Categoría eliminada', '', 'info');
        cargarCategorias();
    }
}

// ============================================
// USUARIOS
// ============================================

function cargarUsuarios() {
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    const tbody = document.getElementById('tablaUsuarios');
    
    let html = '';
    usuarios.forEach(usuario => {
        const tipoBadge = usuario.rol === 'admin' ? 'badge cancelado' : 
                         usuario.rol === 'repartidor' ? 'badge en-ruta' : 
                         'badge entregado';
        
        html += `
            <tr>
                <td><strong>#${usuario.id}</strong></td>
                <td>${usuario.rut}</td>
                <td>${usuario.nombre} ${usuario.apellidos}</td>
                <td>${usuario.email}</td>
                <td>${usuario.telefono || 'N/A'}</td>
                <td>${new Date(usuario.fechaRegistro).toLocaleDateString('es-CL')}</td>
                <td><span class="${tipoBadge}">${usuario.rol.toUpperCase()}</span></td>
                <td>
                    <button class="btn-small" onclick="verDetalleUsuario(${usuario.id})">Ver</button>
                </td>
            </tr>
        `;
    });
    
    tbody.innerHTML = html;
}

function handleNuevoUsuario(e) {
    e.preventDefault();
    
    const nombre = document.getElementById('nuevoUsuarioNombre').value.trim();
    const apellidos = document.getElementById('nuevoUsuarioApellidos').value.trim();
    const rut = document.getElementById('nuevoUsuarioRut').value.trim();
    const fechaNacimiento = document.getElementById('nuevoUsuarioFechaNac').value;
    const email = document.getElementById('nuevoUsuarioEmail').value.trim();
    const password = document.getElementById('nuevoUsuarioPassword').value;
    const telefono = document.getElementById('nuevoUsuarioTelefono').value.trim();
    const tipo = document.getElementById('nuevoUsuarioTipo').value;
    
    if (!validarTexto(nombre) || !validarTexto(apellidos)) {
        alert('Nombre y apellidos solo deben contener letras');
        return;
    }
    
    if (!validarRUT(rut)) {
        alert('El RUT ingresado no es válido');
        return;
    }
    
    if (!validarEdad(fechaNacimiento)) {
        alert('El usuario debe ser mayor de 18 años');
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
    const existe = usuarios.find(u => u.email === email || u.rut === rut);
    
    if (existe) {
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
        telefono,
        direccion: '',
        comuna: '',
        fechaRegistro: new Date().toISOString(),
        rol: tipo,
        foto: 'https://via.placeholder.com/150'
    };
    
    usuarios.push(nuevoUsuario);
    localStorage.setItem('usuarios', JSON.stringify(usuarios));
    
    const modal = bootstrap.Modal.getInstance(document.getElementById('modalNuevoUsuario'));
    modal.hide();
    document.getElementById('formNuevoUsuario').reset();
    
    mostrarToast('Usuario registrado', `${nombre} ${apellidos} - ${tipo}`, 'success');
    cargarUsuarios();
    cargarDashboard();
}

function verDetalleUsuario(userId) {
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    const usuario = usuarios.find(u => u.id === userId);
    
    if (usuario) {
        alert(`INFORMACIÓN DEL USUARIO\n\nID: ${usuario.id}\nNombre: ${usuario.nombre} ${usuario.apellidos}\nRUT: ${usuario.rut}\nEmail: ${usuario.email}\nTeléfono: ${usuario.telefono || 'N/A'}\nTipo: ${usuario.rol.toUpperCase()}\nFecha Registro: ${new Date(usuario.fechaRegistro).toLocaleString('es-CL')}`);
    }
}

// ============================================
// REPORTES
// ============================================

function cargarReportes() {
    const pedidos = JSON.parse(localStorage.getItem('pedidos') || '[]');
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    
    const hoy = new Date();
    const hace7dias = new Date(hoy.getTime() - 7 * 24 * 60 * 60 * 1000);
    const hace30dias = new Date(hoy.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    const ventasSemana = pedidos
        .filter(p => new Date(p.fecha) >= hace7dias && p.estado === 'Entregado')
        .reduce((sum, p) => sum + p.total, 0);
    
    const ventasMes = pedidos
        .filter(p => new Date(p.fecha) >= hace30dias && p.estado === 'Entregado')
        .reduce((sum, p) => sum + p.total, 0);
    
    const pedidosMes = pedidos.filter(p => new Date(p.fecha) >= hace30dias).length;
    
    const clientesMes = usuarios.filter(u => 
        u.rol === 'cliente' && new Date(u.fechaRegistro) >= hace30dias
    ).length;
    
    document.getElementById('reporteVentasSemana').textContent = `$${ventasSemana.toLocaleString('es-CL')}`;
    document.getElementById('reporteVentasMes').textContent = `$${ventasMes.toLocaleString('es-CL')}`;
    document.getElementById('reportePedidosMes').textContent = pedidosMes;
    document.getElementById('reporteClientesMes').textContent = clientesMes;
    
    // Productos más vendidos
    const productosVendidos = {};
    pedidos.forEach(pedido => {
        pedido.productos.forEach(prod => {
            if (!productosVendidos[prod.nombre]) {
                productosVendidos[prod.nombre] = 0;
            }
            productosVendidos[prod.nombre] += prod.cantidad;
        });
    });
    
    const topProductos = Object.entries(productosVendidos)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
    
    let htmlTop = '<ol class="list-group list-group-numbered">';
    topProductos.forEach(([nombre, cantidad]) => {
        htmlTop += `<li class="list-group-item d-flex justify-content-between align-items-center">
            ${nombre}
            <span class="badge bg-primary rounded-pill">${cantidad} vendidos</span>
        </li>`;
    });
    htmlTop += '</ol>';
    document.getElementById('productosMasVendidos').innerHTML = htmlTop;
    
    // Estado de pedidos
    const estados = {
        'Pendiente': 0,
        'Asignado': 0,
        'En Ruta': 0,
        'Entregado': 0,
        'Cancelado': 0
    };
    
    pedidos.forEach(p => {
        if (estados[p.estado] !== undefined) {
            estados[p.estado]++;
        }
    });
    
    let htmlEstados = '<ul class="list-group">';
    Object.entries(estados).forEach(([estado, cantidad]) => {
        const badgeClass = estado === 'Pendiente' ? 'bg-warning' : 
                          estado === 'En Ruta' ? 'bg-primary' : 
                          estado === 'Entregado' ? 'bg-success' : 
                          estado === 'Asignado' ? 'bg-info' : 'bg-danger';
        htmlEstados += `
            <li class="list-group-item d-flex justify-content-between align-items-center">
                ${estado}
                <span class="badge ${badgeClass} rounded-pill">${cantidad}</span>
            </li>
        `;
    });
    htmlEstados += '</ul>';
    document.getElementById('estadoPedidos').innerHTML = htmlEstados;
}

// ============================================
// PERFIL ADMIN
// ============================================

function cargarPerfilAdmin() {
    const usuario = JSON.parse(localStorage.getItem('usuarioActual'));
    
    document.getElementById('adminFoto').src = usuario.foto || 'https://via.placeholder.com/150';
    document.getElementById('adminNombrePerfil').textContent = `${usuario.nombre} ${usuario.apellidos}`;
    document.getElementById('adminEmailPerfil').textContent = usuario.email;
    document.getElementById('adminPerfilNombre').value = usuario.nombre;
    document.getElementById('adminPerfilApellidos').value = usuario.apellidos;
    document.getElementById('adminPerfilRut').value = usuario.rut;
    document.getElementById('adminPerfilTelefono').value = usuario.telefono || '';
}

function cambiarFotoAdmin() {
    const input = document.getElementById('inputFotoAdmin');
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
            
            document.getElementById('adminFoto').src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
}

function handleActualizarPerfilAdmin(e) {
    e.preventDefault();
    
    const usuario = JSON.parse(localStorage.getItem('usuarioActual'));
    usuario.nombre = document.getElementById('adminPerfilNombre').value;
    usuario.apellidos = document.getElementById('adminPerfilApellidos').value;
    usuario.telefono = document.getElementById('adminPerfilTelefono').value;
    
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    const index = usuarios.findIndex(u => u.id === usuario.id);
    usuarios[index] = usuario;
    
    localStorage.setItem('usuarios', JSON.stringify(usuarios));
    localStorage.setItem('usuarioActual', JSON.stringify(usuario));
    
    mostrarToast('Perfil actualizado', 'Tus datos han sido actualizados', 'success');
    document.getElementById('adminNombre').textContent = usuario.nombre;
}

// ============================================
// VISTA TIENDA
// ============================================

function cargarVistaTienda() {
    const productos = JSON.parse(localStorage.getItem('productos') || '[]');
    const pedidos = JSON.parse(localStorage.getItem('pedidos') || '[]');
    const container = document.getElementById('vistaTienda');
    
    let html = '';
    productos.forEach(producto => {
        html += `
            <div class="col-md-4">
                <div class="card h-100 shadow-sm">
                    <img src="${producto.imagen}" class="card-img-top p-4" alt="${producto.nombre}" style="height: 250px; object-fit: contain;">
                    <div class="card-body">
                        <h5 class="card-title text-danger fw-bold">${producto.nombre}</h5>
                        <p class="card-text text-muted">${producto.descripcion}</p>
                        <p class="fs-3 fw-bold text-primary">$${producto.precio.toLocaleString('es-CL')}</p>
                        <p class="text-muted small">Stock: ${producto.stock} unidades</p>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
    
    // Comentarios de usuarios (simulados)
    const comentariosHTML = `
        <div class="card mb-3 shadow-sm">
            <div class="card-body">
                <div class="d-flex justify-content-between">
                    <div>
                        <h6 class="mb-1">María González <span class="text-warning">★★★★★</span></h6>
                        <small class="text-muted">Hace 2 días</small>
                    </div>
                </div>
                <p class="mt-2 mb-0">"Excelente servicio, llegó rápido y en perfectas condiciones"</p>
            </div>
        </div>
        <div class="card mb-3 shadow-sm">
            <div class="card-body">
                <div class="d-flex justify-content-between">
                    <div>
                        <h6 class="mb-1">Pedro Ramírez <span class="text-warning">★★★★☆</span></h6>
                        <small class="text-muted">Hace 5 días</small>
                    </div>
                </div>
                <p class="mt-2 mb-0">"Muy buen precio y atención. Recomendado"</p>
            </div>
        </div>
    `;
    
    document.getElementById('comentariosUsuarios').innerHTML = comentariosHTML;
}