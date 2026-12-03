document.addEventListener("DOMContentLoaded", () => {

    const modal = document.getElementById(
        "modalProductosAsociados"
    );

    const formulario = document.getElementById(
        "formAsociarProducto"
    );

    const campos = document.getElementById(
        "camposAsociacion"
    );

    const selectProducto = document.getElementById(
        "ofertaProducto"
    );

    const inputPrecio = document.getElementById(
        "ofertaPrecio"
    );

    const btnAsociar = document.getElementById(
        "btnAsociarProducto"
    );

    const tabla = document.getElementById(
        "tablaOfertasAsociadas"
    );

    const resultado = document.getElementById(
        "ofertasResultado"
    );

    const disponibilidad = document.getElementById(
        "ofertasDisponibilidad"
    );

    let urlConsulta = null;
    let urlAsociar = null;
    let botonActual = null;
    let procesando = false;
    let peticionConsulta = null;
    let huboCambios = false;
    let productoDesvincular = null;
    let filaEditandoPrecio = null;

    const confirmarDesvinculacion =
        document.getElementById("confirmarDesvinculacion");

    const descripcionDesvinculacion =
        document.getElementById("desvincularDescripcion");

    const btnCancelarDesvinculacion =
        document.getElementById("btnCancelarDesvinculacion");

    const btnConfirmarDesvinculacion =
        document.getElementById("btnConfirmarDesvinculacion");


    // MOSTRAR MENSAJES
    function mostrarMensaje(mensaje, exito = false) {

        resultado.className = exito
            ? "alert alert-success"
            : "alert alert-danger";

        resultado.textContent = mensaje;
    }


    // LIMPIAR MENSAJES
    function limpiarMensaje() {

        resultado.className = "alert d-none";
        resultado.textContent = "";
    }


    // PROCESAR RESPUESTA DEL SERVIDOR
    async function procesarRespuesta(respuesta) {

        const tipoContenido =
            respuesta.headers.get("content-type") ?? "";

        if (respuesta.redirected ||
            !tipoContenido.includes("application/json")) {

            throw new Error(
                "La sesión expiró o la respuesta no es válida."
            );
        }

        const datos = await respuesta.json();

        if (!respuesta.ok || !datos.ok) {

            throw new Error(
                datos.mensaje ??
                "No se pudo completar la operación."
            );
        }

        return datos;
    }


    // FORMATEAR PRECIO
    function formatearPrecio(precio) {

        return "S/ " + Number(precio).toFixed(2);
    }


    // MOSTRAR DATOS DEL PROVEEDOR
    function mostrarProveedor(proveedor) {

        document.getElementById("ofertasNombreProveedor")
            .textContent = proveedor.nombre;

        document.getElementById("ofertasRucProveedor")
            .textContent = "RUC: " + (proveedor.ruc ?? "-");

        const estado = document.getElementById(
            "ofertasEstadoProveedor"
        );

        estado.className = proveedor.activo
            ? "badge-estado-prov badge-prov-activo"
            : "badge-estado-prov badge-prov-inactivo";

        estado.textContent = proveedor.activo
            ? "Activo"
            : "Inactivo";
    }
    //---------------------
    //Ultima modificacion
    // CREAR BOTÓN DE ACCIÓN
    function crearBotonOferta(icono, titulo, claseExtra = "") {

        const boton = document.createElement("button");

        boton.type = "button";

        boton.className =
            "btn-oferta-accion " + claseExtra;

        boton.title = titulo;

        boton.setAttribute("aria-label", titulo);

        const icon = document.createElement("i");

        icon.className = "bi " + icono;

        boton.appendChild(icon);

        return boton;
    }

    // MOSTRAR PRODUCTOS ASOCIADOS
    // MOSTRAR PRODUCTOS ASOCIADOS
    function mostrarProductosAsociados(productos) {

        tabla.replaceChildren();
        filaEditandoPrecio = null;

        document.getElementById("ofertasTotalProductos")
            .textContent = productos.length + " productos";

        // Actualizar contador principal
        const contador = botonActual?.querySelector(
            ".cantidad-productos-asociados"
        );

        if (contador) {
            contador.textContent = productos.length;
        }

        // Sin productos
        if (productos.length === 0) {

            const fila = tabla.insertRow();
            const celda = fila.insertCell();

            celda.colSpan = 4;
            celda.className = "text-center text-muted py-4";

            celda.textContent =
                "Este proveedor no tiene productos asociados.";

            return;
        }

        productos.forEach(producto => {

            const fila = tabla.insertRow();

            // PRODUCTO
            const celdaProducto = fila.insertCell();

            const nombre = document.createElement("strong");

            nombre.textContent = producto.nombre;

            const detalle = document.createElement("div");

            detalle.className = "small text-muted";

            detalle.textContent =
                producto.codigo + " · " + producto.categoria;

            celdaProducto.append(nombre, detalle);

            // PRECIO
            const celdaPrecio = fila.insertCell();

            celdaPrecio.className = "ofertas-precio";

            celdaPrecio.textContent =
                formatearPrecio(producto.precio);

            // ESTADO
            const celdaEstado = fila.insertCell();

            const badge = document.createElement("span");

            badge.className = producto.activo
                ? "badge-estado-prov badge-prov-activo"
                : "badge-estado-prov badge-prov-inactivo";

            badge.textContent = producto.activo
                ? "Activo"
                : "Inactivo";

            celdaEstado.appendChild(badge);

            // ACCIONES
            const celdaAcciones = fila.insertCell();

            const acciones = document.createElement("div");

            acciones.className = "ofertas-acciones";

            // EDITAR PRECIO
            const btnEditar = crearBotonOferta(
                "bi-pencil",
                "Editar precio"
            );

            btnEditar.addEventListener("click", () => {

                editarPrecioOferta(
                    producto,
                    fila,
                    celdaPrecio,
                    acciones
                );

            });

            // DESVINCULAR
            const btnDesvincular = crearBotonOferta(
                "bi-link-45deg",
                "Desvincular producto",
                "btn-oferta-desvincular"
            );

            btnDesvincular.addEventListener("click", () => {

                solicitarDesvinculacion(producto);

            });

            acciones.append(btnEditar, btnDesvincular);

            celdaAcciones.appendChild(acciones);

        });
    }

    // CARGAR SELECTOR DE PRODUCTOS
    function mostrarProductosDisponibles(
        productos,
        proveedorActivo
    ) {

        selectProducto.replaceChildren();

        selectProducto.add(
            new Option("Seleccione un producto", "")
        );

        productos.forEach(producto => {

            const texto =
                producto.codigo + " - " + producto.nombre;

            selectProducto.add(
                new Option(texto, producto.idProducto)
            );

        });

        campos.disabled =
            !proveedorActivo || productos.length === 0;

        if (!proveedorActivo) {

            disponibilidad.textContent =
                "El proveedor está inactivo. "
                + "Actívalo para asociar nuevos productos.";

        } else if (productos.length === 0) {

            disponibilidad.textContent =
                "No existen productos disponibles para asociar.";

        } else {

            disponibilidad.textContent =
                productos.length + " productos disponibles.";

        }
    }


    // CONSULTAR INFORMACIÓN DEL PROVEEDOR
    async function cargarOfertas() {

        if (peticionConsulta) {
            peticionConsulta.abort();
        }

        const controlador = new AbortController();
        peticionConsulta = controlador;

        campos.disabled = true;

        disponibilidad.textContent =
            "Cargando productos...";

        try {

            const respuesta = await fetch(urlConsulta, {

                signal: controlador.signal,
                cache: "no-store"

            });

            const datos =
                await procesarRespuesta(respuesta);

            if (controlador.signal.aborted) {
                return false;
            }

            mostrarProveedor(datos.proveedor);

            mostrarProductosAsociados(datos.asociados);

            mostrarProductosDisponibles(
                datos.disponibles,
                datos.proveedor.activo
            );

            return true;

        } catch (error) {

            if (error.name === "AbortError" ||
                controlador.signal.aborted) {

                return false;
            }

            campos.disabled = true;
            disponibilidad.textContent = "";

            mostrarMensaje(error.message);

            console.error(
                "Error al cargar las ofertas:",
                error
            );

            return false;
        }
    }


    // ABRIR MODAL
    modal.addEventListener("show.bs.modal", (event) => {

        const boton = event.relatedTarget;

        if (!boton) {
            return;
        }

        botonActual = boton;

        urlConsulta = boton.dataset.url;
        urlAsociar = boton.dataset.asociarUrl;

        huboCambios = false;
        procesando = false;

        formulario.reset();
        limpiarMensaje();

        cancelarDesvinculacion();
        filaEditandoPrecio = null;

        tabla.replaceChildren();
        selectProducto.replaceChildren();

        document.getElementById("ofertasNombreProveedor")
            .textContent = boton.dataset.nombre;

        document.getElementById("ofertasRucProveedor")
            .textContent = "";

        document.getElementById("ofertasEstadoProveedor")
            .textContent = "";

        document.getElementById("ofertasTotalProductos")
            .textContent = "";

        cargarOfertas();

    });


    // ASOCIAR NUEVO PRODUCTO
    formulario.addEventListener("submit", async (event) => {

        event.preventDefault();

        if (procesando ||
            filaEditandoPrecio ||
            !urlAsociar ||
            campos.disabled ||
            !formulario.reportValidity()) {
            return;
        }

        limpiarMensaje();

        // Obtener datos antes de deshabilitar el formulario
        const datos = new URLSearchParams(
            new FormData(formulario)
        );

        procesando = true;
        campos.disabled = true;

        btnAsociar.innerHTML = `
            <span class="spinner-border spinner-border-sm me-2">
            </span>
            Asociando...
        `;

        let necesitaRecarga = false;

        try {
            cancelarDesvinculacion();
            const respuesta = await fetch(urlAsociar, {

                method: "POST",

                headers: {
                    "Content-Type":
                        "application/x-www-form-urlencoded"
                },

                body: datos

            });

            const resultadoAsociacion =
                await procesarRespuesta(respuesta);

            huboCambios = true;
            necesitaRecarga = true;

            inputPrecio.value = "";

            // Actualizar listado, contador y selector
            const actualizado = await cargarOfertas();

            if (actualizado) {

                mostrarMensaje(
                    resultadoAsociacion.mensaje,
                    true
                );

            } else {

                mostrarMensaje(
                    "El producto fue asociado, pero no "
                    + "se pudo actualizar el listado. "
                    + "Cierra y vuelve a abrir el modal."
                );

            }

        } catch (error) {

            mostrarMensaje(error.message);

            console.error(
                "Error al asociar producto:",
                error
            );

        } finally {

            procesando = false;

            // Si no se realizó la asociación,
            // permitir un nuevo intento.
            if (!necesitaRecarga) {
                campos.disabled = false;
            }

            btnAsociar.innerHTML = `
                <i class="bi bi-plus-circle me-2"></i>
                Asociar producto
            `;

        }

    });


    // EVITAR CERRAR DURANTE EL REGISTRO
    modal.addEventListener("hide.bs.modal", (event) => {

        if (procesando) {

            event.preventDefault();
            return;
        }

        peticionConsulta?.abort();

    });


    // LIMPIAR AL CERRAR
    modal.addEventListener("hidden.bs.modal", () => {

        formulario.reset();
        limpiarMensaje();

        urlConsulta = null;
        urlAsociar = null;

        if (huboCambios) {

            // Actualiza también los datos administrados
            // por el módulo original de proveedores.
            window.location.reload();

        } else {

            botonActual?.focus();

        }

    });

    // EJECUTAR OPERACIÓN SOBRE UNA OFERTA
    async function ejecutarOperacionOferta(url, datos = null) {

        if (procesando) {
            return false;
        }

        limpiarMensaje();

        const estadoCamposAnterior = campos.disabled;

        procesando = true;
        campos.disabled = true;

        let operacionExitosa = false;

        // Deshabilitar botones mientras se procesa
        tabla.querySelectorAll("button").forEach(boton => {
            boton.disabled = true;
        });

        btnCancelarDesvinculacion.disabled = true;
        btnConfirmarDesvinculacion.disabled = true;

        try {

            const opciones = {
                method: "POST"
            };

            if (datos !== null) {

                opciones.headers = {
                    "Content-Type":
                        "application/x-www-form-urlencoded"
                };

                opciones.body = datos;
            }

            const respuesta = await fetch(url, opciones);

            const resultadoOperacion =
                await procesarRespuesta(respuesta);

            operacionExitosa = true;
            huboCambios = true;

            cancelarDesvinculacion();

            // Actualizar tabla, contador y selector
            const actualizado = await cargarOfertas();

            if (actualizado) {

                mostrarMensaje(
                    resultadoOperacion.mensaje,
                    true
                );

            } else {

                mostrarMensaje(
                    "La operación fue exitosa, pero no se "
                    + "pudo actualizar el listado. Cierra "
                    + "y vuelve a abrir el modal."
                );

            }

            return true;

        } catch (error) {

            mostrarMensaje(error.message);

            console.error(
                "Error al procesar la oferta:",
                error
            );

            return false;

        } finally {

            procesando = false;

            if (!operacionExitosa) {

                campos.disabled = estadoCamposAnterior;

            }

            tabla.querySelectorAll("button").forEach(boton => {
                boton.disabled = false;
            });

            btnCancelarDesvinculacion.disabled = false;
            btnConfirmarDesvinculacion.disabled = false;

        }
    }

    // EDITAR PRECIO DIRECTAMENTE EN LA TABLA
    function editarPrecioOferta(
        producto,
        fila,
        celdaPrecio,
        acciones
    ) {

        if (procesando || filaEditandoPrecio) {
            return;
        }

        cancelarDesvinculacion();
        limpiarMensaje();

        filaEditandoPrecio = fila;

        // Conservar botones originales
        const botonesOriginales =
            Array.from(acciones.children);

        // Conservar estado del formulario de asociación
        const estadoCamposAnterior = campos.disabled;

        campos.disabled = true;

        // Crear input de precio
        const input = document.createElement("input");

        input.type = "number";
        input.min = "0.01";
        input.max = "999999.99";
        input.step = "0.01";
        input.required = true;

        input.value =
            Number(producto.precio).toFixed(2);

        input.className =
            "form-control oferta-input-precio";

        input.setAttribute(
            "aria-label",
            "Nuevo precio de " + producto.nombre
        );

        celdaPrecio.replaceChildren(input);

        // BOTÓN GUARDAR
        const btnGuardar = crearBotonOferta(
            "bi-check-lg",
            "Guardar precio",
            "btn-oferta-guardar"
        );

        // BOTÓN CANCELAR
        const btnCancelar = crearBotonOferta(
            "bi-x-lg",
            "Cancelar edición"
        );

        acciones.replaceChildren(
            btnGuardar,
            btnCancelar
        );

        // CANCELAR EDICIÓN
        function cancelarEdicion() {

            if (procesando) {
                return;
            }

            celdaPrecio.textContent =
                formatearPrecio(producto.precio);

            acciones.replaceChildren(
                ...botonesOriginales
            );

            filaEditandoPrecio = null;

            campos.disabled = estadoCamposAnterior;

        }

        btnCancelar.addEventListener(
            "click",
            cancelarEdicion
        );

        // GUARDAR PRECIO
        btnGuardar.addEventListener("click", async () => {

            if (procesando || !input.reportValidity()) {
                return;
            }

            const datos = new URLSearchParams({
                precio: input.value
            });

            const url =
                `${urlConsulta}/${encodeURIComponent(producto.idProducto)}/precio`;

            input.disabled = true;

            const guardado =
                await ejecutarOperacionOferta(url, datos);

            if (!guardado) {

                input.disabled = false;
                input.focus();

            }

        });

        // PERMITIR GUARDAR CON ENTER O CANCELAR CON ESC
        input.addEventListener("keydown", event => {
            if (event.key === "Enter") {
                event.preventDefault();
                btnGuardar.click();
            }
            if (event.key === "Escape") {
                event.preventDefault();
                event.stopPropagation();
                cancelarEdicion();
            }
        });
        input.focus();
        input.select();
    }

    // SOLICITAR CONFIRMACIÓN
    function solicitarDesvinculacion(producto) {
        if (procesando || filaEditandoPrecio) {
            return;
        }
        limpiarMensaje();
        productoDesvincular = producto;
        descripcionDesvinculacion.textContent =
            "¿Deseas desvincular el producto "
            + producto.codigo + " - "
            + producto.nombre
            + " de este proveedor? "
            + "El producto no será eliminado del catálogo "
            + "administrativo.";
        confirmarDesvinculacion.classList.remove("d-none");
        confirmarDesvinculacion.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });
    }

    // CANCELAR DESVINCULACIÓN
    function cancelarDesvinculacion() {
        productoDesvincular = null;
        confirmarDesvinculacion.classList.add("d-none");
        descripcionDesvinculacion.textContent = "";
    }

    // EVENTO CANCELAR
    btnCancelarDesvinculacion.addEventListener(
        "click",
        () => {
            if (!procesando) {

                cancelarDesvinculacion();
            }

        }
    );

    // EVENTO CONFIRMAR DESVINCULACIÓN
    btnConfirmarDesvinculacion.addEventListener(
        "click",
        async () => {
            if (procesando ||
                !productoDesvincular ||
                !urlConsulta) {
                return;
            }
            const url =
                `${urlConsulta}/${encodeURIComponent(productoDesvincular.idProducto)}/desvincular`;
            await ejecutarOperacionOferta(url);

        }
    );

});
