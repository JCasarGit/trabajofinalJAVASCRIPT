// Esperamos a que el HTML de la página cargue completamente
document.addEventListener("DOMContentLoaded", function() {
    
    // Buscamos el contenedor donde irán las noticias
    const contenedorNoticias = document.getElementById("contenedor-noticias");
    
    // Como este script se cargará en todas las páginas, comprobamos si estamos en el index
    // (si existe el contenedor de noticias, entonces estamos en el index)
    if (contenedorNoticias) {
        cargarNoticias(contenedorNoticias);
    }
});

function cargarNoticias(contenedor) {
    // Utilizamos la API Fetch (Ajax moderno) para pedir el archivo JSON
    fetch('data/noticias.json')
        .then(respuesta => {
            // Si la respuesta no es correcta, lanzamos un error
            if (!respuesta.ok) {
                throw new Error("No se pudo cargar el archivo de noticias");
            }
            // Convertimos la respuesta a formato JSON
            return respuesta.json();
        })
        .then(datos => {
            // Limpiamos el texto que decía "Cargando noticias..."
            contenedor.innerHTML = "";
            
            // Recorremos cada noticia del JSON y creamos el HTML
            datos.forEach(noticia => {
                // Creamos un elemento 'article' para cada noticia
                const articulo = document.createElement("article");
                articulo.classList.add("noticia"); // Le ponemos una clase por si quieres darle estilos CSS luego
                
                // Inyectamos el contenido
                articulo.innerHTML = `
                    <h3>${noticia.titulo}</h3>
                    <p><strong>Fecha:</strong> ${noticia.fecha}</p>
                    <p>${noticia.resumen}</p>
                    <hr style="margin: 15px 0; border: 0; border-top: 1px solid #ccc;">
                `;
                
                // Añadimos el artículo al contenedor principal
                contenedor.appendChild(articulo);
            });
        })
        .catch(error => {
            // Si hay algún error (por ejemplo, el archivo no existe), lo mostramos
            console.error("Error en Ajax:", error);
            contenedor.innerHTML = "<p style='color: red;'>Error al cargar las noticias. Inténtalo más tarde.</p>";
        });
}
// --- LÓGICA PARA LA PÁGINA DE PRESUPUESTO ---

document.addEventListener("DOMContentLoaded", function() {
    
    // Verificamos si estamos en la página de presupuesto
    const formulario = document.getElementById("formulario-presupuesto");
    
    if (formulario) {
        
        // --- 1. CÁLCULO DINÁMICO DEL PRESUPUESTO ---
        const selectProducto = document.getElementById("producto");
        const checkboxesExtras = document.querySelectorAll(".extra");
        const inputPlazo = document.getElementById("plazo");
        const spanTotal = document.getElementById("total-precio");

        function calcularTotal() {
            // Cogemos el precio del producto principal
            let precioBase = parseFloat(selectProducto.value) || 0;
            
            // Sumamos los extras seleccionados
            let precioExtras = 0;
            checkboxesExtras.forEach(function(checkbox) {
                if (checkbox.checked) {
                    precioExtras += parseFloat(checkbox.value);
                }
            });

            let subtotal = precioBase + precioExtras;

            // Calculamos el descuento por los días de plazo (máximo 15%)
            let diasEspera = parseInt(inputPlazo.value) || 0;
            let porcentajeDescuento = diasEspera > 15 ? 15 : diasEspera;
            let descuento = subtotal * (porcentajeDescuento / 100);

            // Total final
            let totalFinal = subtotal - descuento;
            
            // Lo pintamos en el HTML con 2 decimales
            spanTotal.textContent = totalFinal.toFixed(2) + " €";
        }

        // Añadimos "escuchadores" para que calcule automáticamente si el usuario toca algo
        selectProducto.addEventListener("change", calcularTotal);
        inputPlazo.addEventListener("input", calcularTotal);
        checkboxesExtras.forEach(chk => chk.addEventListener("change", calcularTotal));

        // --- 2. VALIDACIÓN DEL FORMULARIO AL ENVIAR ---
        formulario.addEventListener("submit", function(evento) {
            
            let esValido = true; // Asumimos que todo está bien hasta que se demuestre lo contrario

            // Expresiones regulares para validar
            const regexLetras = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
            const regexNumeros = /^[0-9]+$/;
            const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            // Validar Nombre (solo letras, max 15)
            const nombre = document.getElementById("nombre").value;
            if (!regexLetras.test(nombre) || nombre.length > 15 || nombre.length === 0) {
                document.getElementById("error-nombre").style.display = "block";
                esValido = false;
            } else {
                document.getElementById("error-nombre").style.display = "none";
            }

            // Validar Apellidos (solo letras, max 40)
            const apellidos = document.getElementById("apellidos").value;
            if (!regexLetras.test(apellidos) || apellidos.length > 40 || apellidos.length === 0) {
                document.getElementById("error-apellidos").style.display = "block";
                esValido = false;
            } else {
                document.getElementById("error-apellidos").style.display = "none";
            }

            // Validar Teléfono (solo números, max 9)
            const telefono = document.getElementById("telefono").value;
            if (!regexNumeros.test(telefono) || telefono.length > 9 || telefono.length === 0) {
                document.getElementById("error-telefono").style.display = "block";
                esValido = false;
            } else {
                document.getElementById("error-telefono").style.display = "none";
            }

            // Validar Email
            const email = document.getElementById("email").value;
            if (!regexEmail.test(email)) {
                document.getElementById("error-email").style.display = "block";
                esValido = false;
            } else {
                document.getElementById("error-email").style.display = "none";
            }

            // Validar check de Condiciones de privacidad
            const condiciones = document.getElementById("condiciones");
            if (!condiciones.checked) {
                document.getElementById("error-condiciones").style.display = "block";
                esValido = false;
            } else {
                document.getElementById("error-condiciones").style.display = "none";
            }

            // Si hay algún error, bloqueamos el envío del formulario
            if (!esValido) {
                evento.preventDefault(); 
            } else {
                // Si todo está bien, simulamos el envío para que el profe lo vea
                evento.preventDefault(); // Lo frenamos solo para que no recargue la página de verdad en la demo
                alert("¡Validación superada! Presupuesto enviado correctamente a Apex Simracing.");
            }
        });

        // Al darle al botón de Limpiar Formulario, también ponemos el precio a 0
        document.getElementById("btn-reset").addEventListener("click", function() {
            setTimeout(calcularTotal, 50); // Pequeño retraso para que le dé tiempo a limpiar los campos primero
            
            // Ocultamos todos los mensajes de error
            document.querySelectorAll(".error").forEach(err => err.style.display = "none");
        });
    }
});
// --- 3. MAPA DINÁMICO (PÁGINA DE CONTACTO) ---
document.addEventListener("DOMContentLoaded", function() {
    
    const contenedorMapa = document.getElementById('mapa');
    
    if (contenedorMapa) {
        // Coordenadas de nuestra tienda ficticia en Madrid
        const latTienda = 40.4168;
        const lngTienda = -3.7038;

        // Inicializamos el mapa centrado en la tienda
        const mapa = L.map('mapa').setView([latTienda, lngTienda], 13);

        // Cargamos la capa visual de OpenStreetMap
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(mapa);

        // Ponemos un marcador en nuestra tienda
        L.marker([latTienda, lngTienda]).addTo(mapa)
            .bindPopup('<b>Apex Simracing</b><br>Nuestra sede principal.')
            .openPopup();

        // Pedimos la ubicación del usuario para calcular la ruta
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                function(position) {
                    const latCliente = position.coords.latitude;
                    const lngCliente = position.coords.longitude;

                    // Usamos el plugin Routing Machine para trazar la ruta
                    L.Routing.control({
                        waypoints: [
                            L.latLng(latCliente, lngCliente), // Inicio (Cliente)
                            L.latLng(latTienda, lngTienda)    // Fin (Tienda)
                        ],
                        language: 'es',
                        routeWhileDragging: false,
                        showAlternatives: false
                    }).addTo(mapa);
                }, 
                function(error) {
                    console.warn("No se pudo obtener la ubicación o el usuario la denegó.");
                    // Si no da permiso, simplemente se queda el mapa mostrando la tienda
                }
            );
        } else {
            console.warn("Tu navegador no soporta geolocalización.");
        }
    }
});
// --- 4. GALERÍA DINÁMICA (PÁGINA DE GALERÍA) ---
document.addEventListener("DOMContentLoaded", function() {
    
    const imagenPrincipal = document.getElementById('imagen-principal');
    const miniaturas = document.querySelectorAll('.miniatura');

    // Comprobamos si estamos en la página de galería
    if (imagenPrincipal && miniaturas.length > 0) {
        
        miniaturas.forEach(miniatura => {
            miniatura.addEventListener('click', function() {
                
                // 1. Efecto visual: bajamos la opacidad de la foto grande rápidamente
                imagenPrincipal.style.opacity = '0.5';
                
                setTimeout(() => {
                    // 2. Cambiamos la fuente (src) y el texto alternativo (alt) por la de la miniatura clickeada
                    imagenPrincipal.src = this.src;
                    imagenPrincipal.alt = this.alt;
                    
                    // 3. Devolvemos la opacidad a 1 para hacer un efecto de "fundido"
                    imagenPrincipal.style.opacity = '1';
                }, 150); // Un pequeñísimo retraso de 150 milisegundos

                // 4. Actualizamos las clases para el borde rojo de la miniatura seleccionada
                miniaturas.forEach(m => m.classList.remove('activa')); // Quitamos a todas
                this.classList.add('activa'); // Se la ponemos solo a la que hemos clickeado
            });
        });
    }
});