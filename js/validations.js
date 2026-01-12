//validations.js
// ============================================
// VALIDACIONES DE FORMULARIOS
// ============================================

// Validar solo letras (para nombres y apellidos)
function validarTexto(texto) {
    const regex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
    return regex.test(texto) && texto.trim().length >= 2;
}

// Validar RUT chileno
function validarRUT(rut) {
    // Eliminar puntos y guión
    rut = rut.replace(/\./g, '').replace(/-/g, '');
    
    if (rut.length < 8) return false;
    
    const cuerpo = rut.slice(0, -1);
    const dv = rut.slice(-1).toUpperCase();
    
    // Calcular dígito verificador
    let suma = 0;
    let multiplicador = 2;
    
    for (let i = cuerpo.length - 1; i >= 0; i--) {
        suma += parseInt(cuerpo.charAt(i)) * multiplicador;
        multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
    }
    
    const dvEsperado = 11 - (suma % 11);
    let dvCalculado = dvEsperado === 11 ? '0' : dvEsperado === 10 ? 'K' : dvEsperado.toString();
    
    return dv === dvCalculado;
}

// Formatear RUT mientras se escribe
function formatearRUT(input) {
    let valor = input.value.replace(/\./g, '').replace(/-/g, '').toUpperCase();
    
    if (valor.length === 0) return;
    
    // Separar cuerpo y dígito verificador
    let cuerpo = valor.slice(0, -1);
    let dv = valor.slice(-1);
    
    // Agregar puntos cada 3 dígitos desde la derecha
    if (cuerpo.length > 0) {
        cuerpo = cuerpo.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
        input.value = cuerpo + (dv ? '-' + dv : '');
    } else {
        input.value = valor;
    }
}

// Validar edad mayor a 18 años
function validarEdad(fechaNacimiento) {
    const hoy = new Date();
    const nacimiento = new Date(fechaNacimiento);
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const mes = hoy.getMonth() - nacimiento.getMonth();
    
    if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
        edad--;
    }
    
    return edad >= 18;
}

// Validar contraseña (mínimo 8 caracteres, al menos una mayúscula, una minúscula y un número)
function validarContrasena(contrasena) {
    if (contrasena.length < 8) return false;
    
    const tieneMayuscula = /[A-Z]/.test(contrasena);
    const tieneMinuscula = /[a-z]/.test(contrasena);
    const tieneNumero = /[0-9]/.test(contrasena);
    
    return tieneMayuscula && tieneMinuscula && tieneNumero;
}

// Validar email
function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

// Validar teléfono chileno
function validarTelefono(telefono) {
    const regex = /^(\+?56)?[\s]?[9]\s?[0-9]{4}[\s]?[0-9]{4}$/;
    return regex.test(telefono);
}

// Mostrar error en campo
function mostrarError(campo, mensaje) {
    campo.classList.add('error');
    campo.classList.remove('valid');
    const errorSpan = campo.parentElement.querySelector('.error-message');
    if (errorSpan) {
        errorSpan.textContent = mensaje;
    }
}

// Mostrar campo válido
function mostrarValido(campo) {
    campo.classList.remove('error');
    campo.classList.add('valid');
    const errorSpan = campo.parentElement.querySelector('.error-message');
    if (errorSpan) {
        errorSpan.textContent = '';
    }
}

// Limpiar validación
function limpiarValidacion(campo) {
    campo.classList.remove('error');
    campo.classList.remove('valid');
    const errorSpan = campo.parentElement.querySelector('.error-message');
    if (errorSpan) {
        errorSpan.textContent = '';
    }
}

// ============================================
// VALIDACIÓN EN TIEMPO REAL
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    // Validar nombre
    const nombreInput = document.getElementById('nombre');
    if (nombreInput) {
        nombreInput.addEventListener('blur', function() {
            if (this.value.trim() === '') {
                mostrarError(this, 'El nombre es obligatorio');
            } else if (!validarTexto(this.value)) {
                mostrarError(this, 'El nombre solo debe contener letras');
            } else {
                mostrarValido(this);
            }
        });
        
        nombreInput.addEventListener('input', function() {
            if (this.value.trim() !== '' && validarTexto(this.value)) {
                mostrarValido(this);
            }
        });
    }
    
    // Validar apellidos
    const apellidosInput = document.getElementById('apellidos');
    if (apellidosInput) {
        apellidosInput.addEventListener('blur', function() {
            if (this.value.trim() === '') {
                mostrarError(this, 'Los apellidos son obligatorios');
            } else if (!validarTexto(this.value)) {
                mostrarError(this, 'Los apellidos solo deben contener letras');
            } else {
                mostrarValido(this);
            }
        });
        
        apellidosInput.addEventListener('input', function() {
            if (this.value.trim() !== '' && validarTexto(this.value)) {
                mostrarValido(this);
            }
        });
    }
    
    // Validar y formatear RUT
    const rutInput = document.getElementById('rut');
    if (rutInput) {
        rutInput.addEventListener('input', function(e) {
            // Permitir solo números, K y guión
            let valor = this.value.toUpperCase().replace(/[^0-9K-]/g, '');
            this.value = valor;
        });
        
        rutInput.addEventListener('blur', function() {
            // Formatear al salir del campo
            if (this.value.trim() !== '') {
                formatearRUT(this);
            }
            
            if (this.value.trim() === '') {
                mostrarError(this, 'El RUT es obligatorio');
            } else if (!validarRUT(this.value)) {
                mostrarError(this, 'El RUT ingresado no es válido');
            } else {
                mostrarValido(this);
            }
        });
    }
    
    // Validar fecha de nacimiento
    const fechaNacimientoInput = document.getElementById('fecha-nacimiento');
    if (fechaNacimientoInput) {
        fechaNacimientoInput.addEventListener('blur', function() {
            if (this.value.trim() === '') {
                mostrarError(this, 'La fecha de nacimiento es obligatoria');
            } else if (!validarEdad(this.value)) {
                mostrarError(this, 'Debes ser mayor de 18 años para registrarte');
            } else {
                mostrarValido(this);
            }
        });
        
        fechaNacimientoInput.addEventListener('change', function() {
            if (this.value.trim() !== '' && validarEdad(this.value)) {
                mostrarValido(this);
            }
        });
    }
    
    // Validar email
    const emailInput = document.getElementById('email');
    if (emailInput) {
        emailInput.addEventListener('blur', function() {
            if (this.value.trim() === '') {
                mostrarError(this, 'El correo electrónico es obligatorio');
            } else if (!validarEmail(this.value)) {
                mostrarError(this, 'El correo electrónico no es válido');
            } else {
                mostrarValido(this);
            }
        });
        
        emailInput.addEventListener('input', function() {
            if (this.value.trim() !== '' && validarEmail(this.value)) {
                mostrarValido(this);
            }
        });
    }
    
    // Validar contraseña
    const passwordInput = document.getElementById('password');
    if (passwordInput) {
        passwordInput.addEventListener('blur', function() {
            if (this.value.trim() === '') {
                mostrarError(this, 'La contraseña es obligatoria');
            } else if (!validarContrasena(this.value)) {
                mostrarError(this, 'La contraseña debe tener mínimo 8 caracteres, una mayúscula, una minúscula y un número');
            } else {
                mostrarValido(this);
            }
        });
        
        passwordInput.addEventListener('input', function() {
            if (this.value.trim() !== '' && validarContrasena(this.value)) {
                mostrarValido(this);
            }
        });
    }
    
    // Validar teléfono
    const telefonoInput = document.getElementById('telefono');
    if (telefonoInput) {
        telefonoInput.addEventListener('blur', function() {
            if (this.value.trim() === '') {
                mostrarError(this, 'El teléfono es obligatorio');
            } else if (!validarTelefono(this.value)) {
                mostrarError(this, 'El formato del teléfono no es válido (ej: +56 9 1234 5678)');
            } else {
                mostrarValido(this);
            }
        });
    }
});

// Exportar funciones para uso en otros archivos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        validarTexto,
        validarRUT,
        validarEdad,
        validarContrasena,
        validarEmail,
        validarTelefono,
        mostrarError,
        mostrarValido,
        limpiarValidacion
    };
}