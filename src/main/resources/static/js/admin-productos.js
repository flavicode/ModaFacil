const formulario = document.getElementById("formFiltros");
const buscarProducto = document.getElementById("buscarProducto");
const filtroEstado = document.getElementById("filtroEstado");
const cantidadProductos = document.getElementById("cantidadProductos");
let temporizador;

// Buscar producto
buscarProducto.addEventListener("input", () => {

    clearTimeout(temporizador);

    temporizador = setTimeout(() => {
        formulario.requestSubmit();
    }, 600);

});

// Filtrar por estado
filtroEstado.addEventListener("change", () => {

    clearTimeout(temporizador);

    formulario.requestSubmit();

});

// CAMBIAR CANTIDAD DE PRODUCTOS POR PÁGINA
cantidadProductos.addEventListener("change", () => {

    clearTimeout(temporizador);

    formulario.requestSubmit();

});

// ACTIVAR Y DESACTIVAR PRODUCTOS
document.addEventListener("change", async (event) => {

    // Verificar que sea un interruptor de estado
    if (!event.target.matches(".switch-estado")) {
        return;
    }

    const interruptor = event.target;
    const idProducto = interruptor.dataset.id;
    const url = interruptor.dataset.url;
    const activo = interruptor.checked;

    // Obtener la fila correspondiente
    const fila = interruptor.closest("tr");
    // Obtener la etiqueta de estado
    const etiqueta = fila.querySelector(".estado-producto");
    // Deshabilitar mientras se realiza la petición
    interruptor.disabled = true;

    try {
        const respuesta = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: new URLSearchParams({
                activo: activo
            })
        });

        if (!respuesta.ok) {
            throw new Error("No se pudo actualizar el estado");
        }

        const resultado = await respuesta.json();

        if (!resultado.ok) {
            throw new Error(resultado.mensaje);
        }

        // Actualizar el interruptor
        interruptor.checked = resultado.activo;
        // Actualizar el texto
        etiqueta.textContent =
            resultado.activo ? "Activo" : "Inactivo";
        // Actualizar los colores
        etiqueta.classList.toggle(
            "estado-activo",
            resultado.activo
        );
        etiqueta.classList.toggle(
            "estado-inactivo",
            !resultado.activo
        );
        console.log(
            "Producto actualizado:",
            idProducto,
            resultado.activo
        );

        // Actualizar resultados conservando la página actual
        const estadoFiltro =document.getElementById("filtroEstado");
        if (estadoFiltro && estadoFiltro.value !== "todos") {
            window.location.reload();
        }

    } catch (error) {
        // Restaurar el estado anterior del interruptor
        interruptor.checked = !activo;
        alert("No se pudo actualizar el estado del producto.");
        console.error(error);

    } finally {
        interruptor.disabled = false;

    }
});

// MODAL DETALLE DEL PRODUCTO
// Obtener el elemento HTML del modal
const modalDetalleElemento = document.getElementById(
    "modalDetalleProducto"
);

// Crear instancia del modal de Bootstrap
const modalDetalle = new bootstrap.Modal(
    modalDetalleElemento,
    {
        backdrop: "static",
        keyboard: false
    }
);

let peticionDetalle;
let botonDetalleActual;

// Detectar clic en el botón del ojo
document.addEventListener("click", async (event) => {
    const boton = event.target.closest(".btn-detalle");
    if (!boton) {
        return;
    }
    botonDetalleActual = boton;
    const url = boton.dataset.url;
    //
    console.log("ID del producto:", boton.dataset.id);
    console.log("URL del detalle:", url);
    // Cancelar una petición anterior
    if (peticionDetalle) {
        peticionDetalle.abort();
    }
    const controlador = new AbortController();
    peticionDetalle = controlador;
    const mensaje = document.getElementById("detalleMensaje");
    const contenido = document.getElementById("detalleContenido");
    // Mostrar mensaje de carga
    contenido.classList.add("d-none");
    mensaje.classList.remove("d-none");
    mensaje.textContent = "Cargando detalle del producto...";
    // Abrir modal
    modalDetalle.show(boton);
    try {
        // Consultar al Controller
        const respuesta = await fetch(url, {
            signal: controlador.signal,
            cache: "no-store"
        });
        //
        console.log("Estado HTTP:", respuesta.status);
        console.log("Respuesta:", respuesta);
        if (!respuesta.ok || respuesta.redirected) {
            throw new Error("No se pudo obtener el producto");
        }
        // Convertir la respuesta a JSON
        const producto = await respuesta.json();
        //
        console.log("Producto recibido:", producto);
        if (controlador.signal.aborted) {
            return;
        }
        // Mostrar información
        mostrarDetalleProducto(producto);
        // Ocultar mensaje de carga
        mensaje.classList.add("d-none");
        // Mostrar contenido
        contenido.classList.remove("d-none");
    } catch (error) {
        if (error.name === "AbortError") {
            return;
        }
        mensaje.textContent =
            "No se pudo cargar el detalle del producto.";
        console.error(error);
    }
});
// Cancelar petición al cerrar el modal
modalDetalleElemento.addEventListener("hide.bs.modal", () => {
    if (peticionDetalle) {
        peticionDetalle.abort();
    }
});
// Devolver el foco al botón que abrió el modal
modalDetalleElemento.addEventListener("hidden.bs.modal", () => {
    botonDetalleActual?.focus();
});



// MOSTRAR INFORMACIÓN DEL PRODUCTO
function mostrarDetalleProducto(producto) {
    // Función auxiliar para mostrar textos
    function asignarTexto(id, valor) {
        document.getElementById(id).textContent =
            valor ?? "No especificado";
    }
    // INFORMACIÓN PRINCIPAL
    asignarTexto("detalleNombre", producto.nombre);
    asignarTexto(
        "detalleCodigo",
        "Código: " + producto.codigo
    );
    asignarTexto(
        "detalleCategoria",
        producto.categoria
    );
    // IMAGEN
    const imagen = document.getElementById("detalleImagen");
    if (producto.imagen) {
        imagen.src =
            modalDetalleElemento.dataset.imgBase +
            encodeURIComponent(producto.imagen);
        imagen.alt = producto.nombre;
        imagen.classList.remove("d-none");
    } else {
        imagen.removeAttribute("src");
        imagen.classList.add("d-none");
    }

    // DESCRIPCIÓN
    asignarTexto(
        "detalleDescripcion",
        producto.descripcion
    );
    // ESPECIFICACIONES
    asignarTexto("detalleMaterial", producto.material);
    asignarTexto("detalleTipoTela", producto.tipoTela);
    asignarTexto("detalleAjuste", producto.ajuste);
    asignarTexto("detalleManga", producto.manga);
    asignarTexto("detalleCuello", producto.cuello);
    asignarTexto("detalleGenero", producto.genero);
    asignarTexto("detalleOcasion", producto.ocasion);

    // ESTADO
    const estado = document.getElementById("detalleEstado");
    estado.textContent = producto.activo
        ? "Activo"
        : "Inactivo";
    estado.classList.toggle(
        "estado-activo",
        producto.activo
    );
    estado.classList.toggle(
        "estado-inactivo",
        !producto.activo
    );

    // TALLAS
    const contenedorTallas =
        document.getElementById("detalleTallas");

    // Limpiar las tallas anteriores
    contenedorTallas.replaceChildren();
    if (producto.tallas && producto.tallas.length > 0) {
        producto.tallas.forEach((talla) => {
            const elemento = document.createElement("span");
            elemento.className = "detalle-talla";
            elemento.textContent = talla;
            contenedorTallas.appendChild(elemento);
        });
    } else {
        contenedorTallas.textContent =
            "Sin tallas registradas";
    }
}

// MODAL EDITAR PRODUCTO
const modalEditarElemento = document.getElementById("modalEditarProducto");
const formularioEditar = document.getElementById("formEditarProducto");
const mensajeEditar = document.getElementById("editarMensaje");
const imagenEditar = document.getElementById("editarImagen");
const archivoImagenEditar = document.getElementById("editarArchivoImagen");
const btnCambiarImagen = document.getElementById("btnCambiarImagen");
const btnGuardarProducto = document.getElementById("btnGuardarProducto");
const btnEditarInventario = document.getElementById("btnEditarInventario");
const resultadoEditar = document.getElementById("editarResultado");
let urlActualizarProducto;

const modalEditar = bootstrap.Modal.getOrCreateInstance(modalEditarElemento, {
    backdrop: "static",
    keyboard: false
});

let peticionEditar;
let botonEditarActual;
let imagenTemporal = null;

// CARGAR INFORMACIÓN AL ABRIR EL MODAL
modalEditarElemento.addEventListener("show.bs.modal", async (event) => {

    const boton = event.relatedTarget;

    if (!boton) {
        return;
    }

    botonEditarActual = boton;

    const idProducto = boton.dataset.id;
    const url = boton.dataset.url;
    // URL para actualizar el producto
    urlActualizarProducto = boton.dataset.updateUrl;
    // Limpiar mensajes anteriores
    resultadoEditar.className = "alert d-none";
    resultadoEditar.textContent = "";

    console.log("Editar producto:", idProducto);
    console.log("URL del producto:", url);

    // Cancelar una petición anterior
    if (peticionEditar) {
        peticionEditar.abort();
    }

    const controlador = new AbortController();
    peticionEditar = controlador;

    // Limpiar formulario
    formularioEditar.reset();
    imagenEditar.removeAttribute("src");
    document.getElementById("editarCodigo").textContent = "";

    // Mostrar mensaje de carga
    formularioEditar.classList.add("d-none");
    mensajeEditar.classList.remove("d-none");
    mensajeEditar.classList.remove("text-danger");
    mensajeEditar.textContent = "Cargando información del producto...";

    btnGuardarProducto.disabled = true;
    btnEditarInventario.disabled = true;

    try {
        const respuesta = await fetch(url, {
            signal: controlador.signal,
            cache: "no-store"
        });

        if (!respuesta.ok || respuesta.redirected) {
            throw new Error("No se pudo obtener el producto");
        }

        const producto = await respuesta.json();

        if (controlador.signal.aborted) {
            return;
        }

        console.log("Producto para editar:", producto);

        // Cargar información en el formulario
        mostrarEditarProducto(producto, idProducto);

        // Mostrar formulario
        mensajeEditar.classList.add("d-none");
        formularioEditar.classList.remove("d-none");
        // Habilitar botones
        btnEditarInventario.disabled = false;
        btnGuardarProducto.disabled = false;
        btnGuardarProducto.innerHTML = `<i class="bi bi-floppy me-2"></i>Guardar cambios`;

    } catch (error) {

        if (error.name === "AbortError") {
            return;
        }

        mensajeEditar.classList.add("text-danger");
        mensajeEditar.textContent = "No se pudo cargar la información del producto.";

        console.error(error);
    }
});

// MOSTRAR INFORMACIÓN PARA EDITAR
function mostrarEditarProducto(producto, idProducto) {

    // Función auxiliar para asignar valores
    function asignarValor(id, valor) {
        document.getElementById(id).value = valor ?? "";
    }

    // INFORMACIÓN PRINCIPAL
    asignarValor("editarIdProducto", idProducto);
    asignarValor("editarNombre", producto.nombre);

    document.getElementById("editarCodigo").textContent =
        producto.codigo ?? "";

    // CATEGORÍAS SEGÚN EL GÉNERO
    cargarCategoriasPorGenero(producto.genero,producto.idCategoria);

    // DESCRIPCIÓN
    asignarValor("editarDescripcion", producto.descripcion);

    // ESPECIFICACIONES
    asignarValor("editarMaterial", producto.material);
    asignarValor("editarTipoTela", producto.tipoTela);
    asignarValor("editarAjuste", producto.ajuste);
    asignarValor("editarManga", producto.manga);
    asignarValor("editarCuello", producto.cuello);
    asignarValor("editarGenero", producto.genero);
    asignarValor("editarOcasion", producto.ocasion);

    // IMAGEN DEL PRODUCTO
    if (producto.imagen) {

        imagenEditar.src =
            modalEditarElemento.dataset.imgBase +
            encodeURIComponent(producto.imagen);

        imagenEditar.alt = producto.nombre;
        imagenEditar.classList.remove("d-none");

    } else {

        imagenEditar.removeAttribute("src");
        imagenEditar.classList.add("d-none");
    }
}

// ABRIR EXPLORADOR DE ARCHIVOS
btnCambiarImagen.addEventListener("click", () => {
    archivoImagenEditar.click();
});

// PREVISUALIZAR NUEVA IMAGEN
archivoImagenEditar.addEventListener("change", () => {

    const archivo = archivoImagenEditar.files[0];

    if (!archivo) {
        return;
    }
    // Validar tamaño máximo de la imagen
    if (archivo.size > 5 * 1024 * 1024) {
        alert("La imagen no puede superar los 5 MB.");
        archivoImagenEditar.value = "";
        return;
    }

    // Validar formato de imagen
    const formatosPermitidos = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ];

    if (!formatosPermitidos.includes(archivo.type)) {
        alert("Seleccione una imagen JPG, PNG o WEBP.");
        archivoImagenEditar.value = "";
        return;
    }

    // Liberar imagen temporal anterior
    if (imagenTemporal) {
        URL.revokeObjectURL(imagenTemporal);
    }

    // Crear URL temporal
    imagenTemporal = URL.createObjectURL(archivo);

    // Mostrar nueva imagen
    imagenEditar.src = imagenTemporal;
    imagenEditar.classList.remove("d-none");

    console.log("Nueva imagen seleccionada:", archivo.name);
});

// CANCELAR PETICIÓN AL CERRAR EL MODAL
modalEditarElemento.addEventListener("hide.bs.modal", (event) => {
    if (btnCambiarImagen.disabled) {
        event.preventDefault();
        return;
    }
    if (peticionEditar) {
        peticionEditar.abort();
    }
});

// LIMPIAR MODAL AL CERRAR
modalEditarElemento.addEventListener("hidden.bs.modal", () => {

    if (imagenTemporal) {
        URL.revokeObjectURL(imagenTemporal);
        imagenTemporal = null;
    }

    formularioEditar.reset();
    imagenEditar.removeAttribute("src");

    botonEditarActual?.focus();
});

// GUARDAR CAMBIOS DEL PRODUCTO
formularioEditar.addEventListener("submit", async (event) => {
    event.preventDefault();
    // Validar formulario y URL
    if (btnGuardarProducto.disabled ||
        !formularioEditar.reportValidity() ||
        !urlActualizarProducto) {
        return;
    }
    // Limpiar mensajes anteriores
    resultadoEditar.className = "alert d-none";
    resultadoEditar.textContent = "";
    // Obtener datos del formulario
    const datos = new FormData(formularioEditar);
    // Deshabilitar botones durante el guardado
    btnGuardarProducto.disabled = true;
    btnEditarInventario.disabled = true;
    btnCambiarImagen.disabled = true;
    // Mostrar indicador de carga
    btnGuardarProducto.innerHTML = `
        <span class="spinner-border spinner-border-sm me-2"></span>
        Guardando...
    `;
    let guardado = false;
    try {
        // Enviar datos al Controller
        const respuesta = await fetch(urlActualizarProducto, {
            method: "POST",
            body: datos
        });
        // Validar sesión
        if (respuesta.redirected) {
            throw new Error("La sesión ha expirado.");
        }
        // Validar formato de respuesta
        const tipoContenido = respuesta.headers.get("content-type") ?? "";
        if (!tipoContenido.includes("application/json")) {
            throw new Error("El servidor devolvió una respuesta inesperada.");
        }
        // Convertir respuesta a JSON
        const resultado = await respuesta.json();
        // Validar resultado
        if (!respuesta.ok || !resultado.ok) {
            throw new Error(
                resultado.mensaje ?? "No se pudo actualizar el producto."
            );
        }
        // Mostrar mensaje de éxito
        resultadoEditar.className = "alert alert-success";
        resultadoEditar.textContent = resultado.mensaje;
        guardado = true;
        // Recargar página
        setTimeout(() => {
            window.location.reload();
        }, 1000);
    } catch (error) {
        // Mostrar mensaje de error
        resultadoEditar.className = "alert alert-danger";
        resultadoEditar.textContent = error.message;
        console.error("Error al actualizar producto:", error);
    } finally {
        // Restaurar botones si ocurrió un error
        if (!guardado) {

            btnGuardarProducto.disabled = false;
            btnEditarInventario.disabled = false;
            btnCambiarImagen.disabled = false;

            btnGuardarProducto.innerHTML = `
                <i class="bi bi-floppy me-2"></i>
                Guardar cambios
            `;
        }
    }
});

// CARGAR CATEGORÍAS SEGÚN EL GÉNERO
function cargarCategoriasPorGenero(
    genero,
    idCategoriaSeleccionada = null,
    idSelector = "editarCategoria"
) {

    const selectCategoria =
        document.getElementById(idSelector);

    // Eliminar categorías anteriores
    selectCategoria.replaceChildren();

    // Obtener categorías del género
    const categorias =
        categoriasAdminPorGenero?.[genero] ?? [];

    // Agregar opción inicial
    selectCategoria.add(
        new Option(
            genero
                ? "Seleccione una categoría"
                : "Seleccione primero un género",
            ""
        )
    );

    // Agregar categorías disponibles
    categorias.forEach(categoria => {

        selectCategoria.add(
            new Option(
                categoria.nombre,
                categoria.idCategoria
            )
        );

    });

    // Seleccionar categoría cuando se está editando
    if (idCategoriaSeleccionada !== null) {

        selectCategoria.value =
            String(idCategoriaSeleccionada);

    }

    if (selectCategoria.selectedIndex === -1) {
        selectCategoria.value = "";
    }

    selectCategoria.disabled =
        categorias.length === 0;
}


// ACTUALIZAR CATEGORÍAS EN EL MODAL EDITAR
document.getElementById("editarGenero")
    .addEventListener("change", (event) => {

        const categoriaActual =
            document.getElementById("editarCategoria").value;

        cargarCategoriasPorGenero(
            event.target.value,
            categoriaActual
        );

    });

// REDIRIGIR AL INVENTARIO DEL PRODUCTO
btnEditarInventario.addEventListener("click", () => {

    const idProducto = document.getElementById("editarIdProducto").value;
    const urlInventario = btnEditarInventario.dataset.url;

    if (!idProducto || !urlInventario) {
        return;
    }

    window.location.href =
        `${urlInventario}?idProducto=${encodeURIComponent(idProducto)}`;
});

// ==========================================
// MODAL REGISTRAR PRODUCTO
// ==========================================
const modalRegistrarElemento = document.getElementById("modalRegistrarProducto");
const formularioRegistrar = document.getElementById("formRegistrarProducto");
const resultadoRegistrar = document.getElementById("registrarResultado");
const imagenRegistrar = document.getElementById("registrarImagen");
const placeholderRegistrar = document.getElementById("registrarImagenPlaceholder");
const archivoImagenRegistrar = document.getElementById("registrarArchivoImagen");
const btnSeleccionarImagen = document.getElementById("btnSeleccionarImagen");
const btnConfirmarRegistro = document.getElementById("btnConfirmarRegistro");
const generoRegistrar = document.getElementById("registrarGenero");
const categoriaRegistrar = document.getElementById("registrarCategoria");
let imagenTemporalRegistro = null;
let registrandoProducto = false;

// CONFIGURAR MODAL
bootstrap.Modal.getOrCreateInstance(modalRegistrarElemento, {
    backdrop: "static",
    keyboard: false
});

// MOSTRAR MENSAJES
function mostrarResultadoRegistro(mensaje, exito = false) {
    resultadoRegistrar.className = exito ? "alert alert-success" : "alert alert-danger";
    resultadoRegistrar.textContent = mensaje;
}

// LIMPIAR IMAGEN
function limpiarImagenRegistro() {
    if (imagenTemporalRegistro) {
        URL.revokeObjectURL(imagenTemporalRegistro);
        imagenTemporalRegistro = null;
    }
    archivoImagenRegistrar.value = "";
    imagenRegistrar.removeAttribute("src");
    imagenRegistrar.classList.add("d-none");
    placeholderRegistrar.classList.remove("d-none");
}

// LIMPIAR FORMULARIO AL ABRIR
modalRegistrarElemento.addEventListener("show.bs.modal", () => {
    formularioRegistrar.reset();
    limpiarImagenRegistro();
    resultadoRegistrar.className = "alert d-none";
    resultadoRegistrar.textContent = "";
    cargarCategoriasPorGenero("", null, "registrarCategoria");
    btnConfirmarRegistro.disabled = false;
    btnSeleccionarImagen.disabled = false;
    registrandoProducto = false;
});

// CARGAR CATEGORÍAS SEGÚN EL GÉNERO
generoRegistrar.addEventListener("change", () => {
    cargarCategoriasPorGenero(generoRegistrar.value, null, "registrarCategoria");
});
// ABRIR EXPLORADOR DE ARCHIVOS
btnSeleccionarImagen.addEventListener("click", () => {
    archivoImagenRegistrar.click();
});

// PREVISUALIZAR IMAGEN
archivoImagenRegistrar.addEventListener("change", () => {
    const archivo = archivoImagenRegistrar.files[0];
    if (!archivo) {
        limpiarImagenRegistro();
        return;
    }
    // Validar tamaño
    if (archivo.size > 5 * 1024 * 1024) {
        limpiarImagenRegistro();
        mostrarResultadoRegistro("La imagen no puede superar los 5 MB.");
        return;
    }
    // Validar formato
    const formatosPermitidos = ["image/jpeg", "image/png", "image/webp"];
    if (!formatosPermitidos.includes(archivo.type)) {
        limpiarImagenRegistro();
        mostrarResultadoRegistro("Seleccione una imagen JPG, PNG o WEBP.");
        return;
    }
    // Liberar imagen anterior
    if (imagenTemporalRegistro) {
        URL.revokeObjectURL(imagenTemporalRegistro);
    }
    // Crear vista previa
    imagenTemporalRegistro = URL.createObjectURL(archivo);
    imagenRegistrar.src = imagenTemporalRegistro;
    imagenRegistrar.classList.remove("d-none");
    placeholderRegistrar.classList.add("d-none");
    resultadoRegistrar.className = "alert d-none";
    resultadoRegistrar.textContent = "";
});

// REGISTRAR PRODUCTO
formularioRegistrar.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (registrandoProducto || !formularioRegistrar.reportValidity()) {
        return;
    }
    // Validar categoría
    if (!categoriaRegistrar.value) {
        mostrarResultadoRegistro("Debe seleccionar una categoría.");
        return;
    }
    // Validar imagen obligatoria
    if (!archivoImagenRegistrar.files.length) {
        mostrarResultadoRegistro("Debe seleccionar una imagen del producto.");
        return;
    }
    resultadoRegistrar.className = "alert d-none";
    resultadoRegistrar.textContent = "";
    // Obtener datos antes de deshabilitar controles
    const datos = new FormData(formularioRegistrar);
    registrandoProducto = true;
    btnConfirmarRegistro.disabled = true;
    btnSeleccionarImagen.disabled = true;
    btnConfirmarRegistro.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span> Registrando...`;
    let registrado = false;
    try {
        const respuesta = await fetch(formularioRegistrar.action, { method: "POST", body: datos });
        if (respuesta.redirected) {
            throw new Error("La sesión ha expirado.");
        }
        const tipoContenido = respuesta.headers.get("content-type") ?? "";
        if (!tipoContenido.includes("application/json")) {
            throw new Error("El servidor devolvió una respuesta inesperada.");
        }
        const resultado = await respuesta.json();
        if (!respuesta.ok || !resultado.ok) {
            throw new Error(resultado.mensaje ?? "No se pudo registrar el producto.");
        }
        mostrarResultadoRegistro(resultado.mensaje, true);
        registrado = true;
        setTimeout(() => {
            const url = new URL(window.location.href);
            url.searchParams.delete("busqueda");
            url.searchParams.delete("estado");
            url.searchParams.set("pagina", "1");
            window.location.href = url.toString();
        }, 1000);
    } catch (error) {
        mostrarResultadoRegistro(error.message);
        console.error("Error al registrar producto:", error);
    } finally {
        if (!registrado) {
            registrandoProducto = false;
            btnConfirmarRegistro.disabled = false;
            btnSeleccionarImagen.disabled = false;
            btnConfirmarRegistro.innerHTML = `<i class="bi bi-check-circle me-2"></i> Registrar producto`;
        }
    }
});
// EVITAR CERRAR DURANTE EL REGISTRO
modalRegistrarElemento.addEventListener("hide.bs.modal", (event) => {
    if (registrandoProducto) {
        event.preventDefault();
    }
});
// LIMPIAR AL CERRAR EL MODAL
modalRegistrarElemento.addEventListener("hidden.bs.modal", () => {
    formularioRegistrar.reset();
    limpiarImagenRegistro();
    resultadoRegistrar.className = "alert d-none";
    resultadoRegistrar.textContent = "";
    document.getElementById("btnRegistrarProducto")?.focus();
});

// ==========================================
// MODAL ELIMINAR PRODUCTO
// ==========================================
const modalEliminarElemento = document.getElementById("modalEliminarProducto");
const btnConfirmarEliminacion = document.getElementById("btnConfirmarEliminacion");
const btnCancelarEliminacion = document.getElementById("btnCancelarEliminacion");
const resultadoEliminar = document.getElementById("eliminarResultado");
let urlEliminarProducto = null;
let botonEliminarActual = null;
let eliminandoProducto = false;

// CARGAR INFORMACIÓN AL ABRIR EL MODAL
modalEliminarElemento.addEventListener("show.bs.modal", (event) => {
    const boton = event.relatedTarget;
    if (!boton) {
        return;
    }
    botonEliminarActual = boton;
    urlEliminarProducto = boton.dataset.url;
    // Información del producto
    document.getElementById("eliminarNombre").textContent = boton.dataset.nombre;
    document.getElementById("eliminarCodigo").textContent = boton.dataset.codigo;
    // Limpiar mensajes anteriores
    resultadoEliminar.className = "alert d-none";
    resultadoEliminar.textContent = "";
    // Restaurar botones
    eliminandoProducto = false;
    btnConfirmarEliminacion.disabled = false;
    btnCancelarEliminacion.disabled = false;
    btnConfirmarEliminacion.innerHTML = `<i class="bi bi-trash me-2"></i> Eliminar producto`;
});

// CONFIRMAR ELIMINACIÓN
btnConfirmarEliminacion.addEventListener("click", async () => {
    if (eliminandoProducto || !urlEliminarProducto) {
        return;
    }
    eliminandoProducto = true;
    btnConfirmarEliminacion.disabled = true;
    btnCancelarEliminacion.disabled = true;
    resultadoEliminar.className = "alert d-none";
    resultadoEliminar.textContent = "";
    btnConfirmarEliminacion.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span> Eliminando...`;
    let eliminado = false;
    try {
        // Enviar solicitud al Controller
        const respuesta = await fetch(urlEliminarProducto, { method: "POST" });
        // Validar sesión
        if (respuesta.redirected) {
            throw new Error("La sesión ha expirado.");
        }
        // Validar tipo de respuesta
        const tipoContenido = respuesta.headers.get("content-type") ?? "";
        if (!tipoContenido.includes("application/json")) {
            throw new Error("El servidor devolvió una respuesta inesperada.");
        }
        const resultado = await respuesta.json();
        // Validar resultado
        if (!respuesta.ok || !resultado.ok) {
            throw new Error(resultado.mensaje ?? "No se pudo eliminar el producto.");
        }
        // Mostrar éxito
        resultadoEliminar.className = "alert alert-success";
        resultadoEliminar.textContent = resultado.mensaje;
        eliminado = true;
        // Recargar manteniendo filtros y página
        setTimeout(() => {
            window.location.reload();
        }, 1000);
    } catch (error) {
        resultadoEliminar.className = "alert alert-danger";
        resultadoEliminar.textContent = error.message;
        console.error("Error al eliminar producto:", error);
    } finally {
        if (!eliminado) {
            eliminandoProducto = false;
            btnConfirmarEliminacion.disabled = false;
            btnCancelarEliminacion.disabled = false;
            btnConfirmarEliminacion.innerHTML = `<i class="bi bi-trash me-2"></i> Eliminar producto`;
        }
    }
});

// EVITAR CERRAR DURANTE LA ELIMINACIÓN
modalEliminarElemento.addEventListener("hide.bs.modal", (event) => {
    if (eliminandoProducto) {
        event.preventDefault();
    }
});

// LIMPIAR MODAL AL CERRAR
modalEliminarElemento.addEventListener("hidden.bs.modal", () => {
    urlEliminarProducto = null;
    resultadoEliminar.className = "alert d-none";
    resultadoEliminar.textContent = "";
    botonEliminarActual?.focus();
});

