let modalStockInstance = null;

let proveedoresInventario = new Map();

let stockOriginal = new Map();

const STOCK_MAXIMO = 2147483647;

const TALLAS_DISPONIBLES = [
    "XS", "S", "M", "L", "XL", "XXL",
    "24", "26", "28", "30", "32",
    "34", "36", "38", "40", "42",
    "44", "46", "48"
];


// ABRIR MODAL DE INVENTARIO
function abrirModalStock(btn) {

    const id = btn.dataset.id;

    document.getElementById("modalProductoId").value = id;

    document.getElementById("modalProductoNombre")
        .textContent = btn.dataset.nombre;

    document.getElementById("modalProductoCodigo")
        .textContent = btn.dataset.codigo;

    document.getElementById("modalProductoCategoria")
        .textContent = btn.dataset.categoria;

    document.getElementById("modalStockActualTexto")
        .textContent = btn.dataset.total + " unidades";

    const imagen =
        document.getElementById("modalProductoImg");

    imagen.onerror = function () {

        this.onerror = null;
        this.src = "/img/logo.png";

    };

    imagen.src = btn.dataset.imagen;

    // Limpiar información anterior
    proveedoresInventario = new Map();

    stockOriginal = new Map();

    document.getElementById("modalInputsOcultos")
        .replaceChildren();

    // Obtener proveedores asociados
    const datosProveedores =
        btn.parentElement.querySelectorAll(
            ".datos-proveedor"
        );

    datosProveedores.forEach(elemento => {

        const idProveedor =
            elemento.dataset.idProveedor;

        const proveedor = {

            idProveedor: idProveedor,

            nombreProveedor:
                elemento.dataset.proveedor,

            tallas: new Map()

        };

        elemento.querySelectorAll(".datos-talla")
            .forEach(tallaElemento => {

                const talla =
                    tallaElemento.dataset.talla;

                const stock =
                    Number(tallaElemento.dataset.stock);

                proveedor.tallas.set(talla, stock);

                stockOriginal.set(
                    idProveedor + ":" + talla,
                    stock
                );

            });

        proveedoresInventario.set(
            idProveedor,
            proveedor
        );

    });

    cargarProveedoresInventario();

    renderizarMatrizStock();

    mostrarMensajeTalla("");

    if (!modalStockInstance) {

        modalStockInstance = new bootstrap.Modal(
            document.getElementById(
                "modalActualizarStock"
            )
        );

    }

    modalStockInstance.show();
}

// CARGAR SELECTOR DE PROVEEDORES
function cargarProveedoresInventario() {

    const select = document.getElementById(
        "nuevoProveedorStock"
    );

    select.replaceChildren();

    select.add(
        new Option("Seleccione un proveedor", "")
    );

    proveedoresInventario.forEach(proveedor => {

        select.add(new Option(
            proveedor.nombreProveedor,
            proveedor.idProveedor
        ));

    });

    // Seleccionar el primer proveedor disponible
    if (proveedoresInventario.size > 0) {

        select.value =
            proveedoresInventario.keys().next().value;

    }

    document.getElementById("nuevoStockInicial")
        .value = "0";

    cargarTallasDisponibles();
}


// CARGAR TALLAS QUE EL PROVEEDOR NO TIENE
function cargarTallasDisponibles() {

    const idProveedor = document.getElementById(
        "nuevoProveedorStock"
    ).value;

    const proveedor =
        proveedoresInventario.get(idProveedor);

    const selectTallas = document.getElementById(
        "nuevaTallaStock"
    );

    selectTallas.replaceChildren();

    selectTallas.add(
        new Option("Seleccione", "")
    );

    if (proveedor) {

        TALLAS_DISPONIBLES.forEach(talla => {

            if (!proveedor.tallas.has(talla)) {

                selectTallas.add(
                    new Option(talla, talla)
                );

            }

        });

    }

    const sinTallas =
        !proveedor || selectTallas.options.length <= 1;

    selectTallas.disabled = sinTallas;

    document.getElementById("btnAgregarTalla")
        .disabled = sinTallas;
}

// AGREGAR TALLA AL INVENTARIO
function agregarNuevaTalla() {

    mostrarMensajeTalla("");
    const inputsValidos = Array.from(
        document.querySelectorAll(".input-matriz-stock")
    ).every(input => input.validity.valid);

    if (!inputsValidos) {

        mostrarMensajeTalla(
            "Corrija las cantidades de stock antes de agregar una talla."
        );

        return;
    }

    const idProveedor = document.getElementById(
        "nuevoProveedorStock"
    ).value;

    const talla = document.getElementById(
        "nuevaTallaStock"
    ).value;

    const valorStock = document.getElementById(
        "nuevoStockInicial"
    ).value;

    const stock = Number(valorStock);

    const proveedor =
        proveedoresInventario.get(idProveedor);

    // Validar proveedor
    if (!proveedor) {

        mostrarMensajeTalla(
            "Seleccione un proveedor."
        );

        return;
    }

    // Validar talla
    if (!TALLAS_DISPONIBLES.includes(talla)) {

        mostrarMensajeTalla(
            "Seleccione una talla válida."
        );

        return;
    }

    // Validar cantidad
    if (valorStock.trim() === "" ||
        !Number.isInteger(stock) ||
        stock < 0 ||
        stock > STOCK_MAXIMO) {

        mostrarMensajeTalla(
            "Ingrese una cantidad entera válida."
        );

        return;
    }

    // Evitar tallas duplicadas
    if (proveedor.tallas.has(talla)) {

        mostrarMensajeTalla(
            "El proveedor ya tiene registrada esta talla."
        );

        return;
    }

    // Agregar temporalmente a la matriz
    proveedor.tallas.set(talla, stock);

    // Actualizar interfaz
    renderizarMatrizStock();

    cargarTallasDisponibles();

    document.getElementById("nuevoStockInicial")
        .value = "0";

    mostrarMensajeTalla(
        "Talla agregada. Presiona Guardar cambios "
        + "para registrarla en la base de datos.",
        true
    );
}


// MOSTRAR MENSAJES
function mostrarMensajeTalla(mensaje, exito = false) {

    const elemento = document.getElementById(
        "mensajeNuevaTalla"
    );

    if (!mensaje) {

        elemento.className = "small mt-2 d-none";

        elemento.textContent = "";

        return;
    }

    elemento.className = exito
        ? "small mt-2 text-success"
        : "small mt-2 text-danger";

    elemento.textContent = mensaje;
}

// CONSTRUIR MATRIZ DE INVENTARIO
function renderizarMatrizStock() {

    const thead = document.getElementById(
        "modalMatrizHead"
    );

    const tbody = document.getElementById(
        "modalMatrizBody"
    );

    thead.replaceChildren();

    tbody.replaceChildren();

    // Obtener todas las tallas del producto
    const tallasUnicas = new Set();

    proveedoresInventario.forEach(proveedor => {

        proveedor.tallas.forEach((stock, talla) => {

            tallasUnicas.add(talla);

        });

    });

    const ordenLetras = [
        "XS", "S", "M", "L", "XL", "XXL"
    ];

    // Ordenar tallas alfabéticas y numéricas
    const tallasOrdenadas =
        Array.from(tallasUnicas).sort((a, b) => {

            const indiceA = ordenLetras.indexOf(a);
            const indiceB = ordenLetras.indexOf(b);

            if (indiceA !== -1 && indiceB !== -1) {
                return indiceA - indiceB;
            }

            if (indiceA !== -1) return -1;

            if (indiceB !== -1) return 1;

            return a.localeCompare(
                b,
                undefined,
                { numeric: true }
            );

        });

    // Crear encabezado
    const encabezado = document.createElement("tr");

    const thProveedor = document.createElement("th");

    thProveedor.className = "col-proveedor-header";

    thProveedor.textContent = "Proveedor";

    encabezado.appendChild(thProveedor);

    tallasOrdenadas.forEach(talla => {

        const th = document.createElement("th");

        th.textContent = talla;

        encabezado.appendChild(th);

    });

    // Si todavía no existen tallas
    if (tallasOrdenadas.length === 0) {

        const th = document.createElement("th");

        th.textContent = "Tallas";

        encabezado.appendChild(th);

    }

    thead.appendChild(encabezado);

    // Crear filas por proveedor
    proveedoresInventario.forEach(proveedor => {

        const fila = tbody.insertRow();

        const celdaProveedor = fila.insertCell();

        celdaProveedor.className =
            "matriz-proveedor-nombre";

        celdaProveedor.textContent =
            proveedor.nombreProveedor;

        // Proveedor sin tallas iniciales
        if (tallasOrdenadas.length === 0) {

            const celda = fila.insertCell();

            celda.className = "text-muted small";

            celda.textContent =
                "Sin tallas registradas";

            return;
        }

        tallasOrdenadas.forEach(talla => {

            const celda = fila.insertCell();

            // Talla no registrada para este proveedor
            if (!proveedor.tallas.has(talla)) {

                celda.className =
                    "matriz-talla-no-registrada";

                celda.textContent = "—";

                celda.title =
                    "Talla no registrada para este proveedor";

                return;
            }

            // Talla registrada
            const stock = proveedor.tallas.get(talla);

            const stepper = document.createElement("div");

            stepper.className = "matriz-stepper";

            stepper.classList.toggle(
                "celda-con-stock",
                stock > 0
            );

            // Botón disminuir
            const btnMenos =
                document.createElement("button");

            btnMenos.type = "button";

            btnMenos.textContent = "−";

            btnMenos.setAttribute(
                "aria-label",
                "Disminuir stock"
            );

            // Input cantidad
            const input =
                document.createElement("input");

            input.type = "number";
            input.min = "0";
            input.max = String(STOCK_MAXIMO);
            input.step = "1";
            input.required = true;

            input.className = "input-matriz-stock";

            input.value = stock;

            input.dataset.proveedor =
                proveedor.idProveedor;

            input.dataset.talla = talla;

            input.setAttribute(
                "aria-label",
                proveedor.nombreProveedor + " talla " + talla
            );

            input.addEventListener("input", () => {

                sincronizarCeldaMatriz(input);

            });

            // Botón aumentar
            const btnMas =
                document.createElement("button");

            btnMas.type = "button";

            btnMas.textContent = "+";

            btnMas.setAttribute(
                "aria-label",
                "Aumentar stock"
            );

            // Eventos
            btnMenos.addEventListener("click", () => {

                cambiarCantidadMatriz(input, -1);

            });

            btnMas.addEventListener("click", () => {

                cambiarCantidadMatriz(input, 1);

            });

            stepper.append(
                btnMenos,
                input,
                btnMas
            );
            celda.appendChild(stepper);
        });
    });
    actualizarTotalInventario();
}

// AUMENTAR O DISMINUIR STOCK
function cambiarCantidadMatriz(input, delta) {

    let valorActual = Number(input.value);

    if (!Number.isInteger(valorActual)) {
        valorActual = 0;
    }

    const nuevoValor = Math.min(
        STOCK_MAXIMO,
        Math.max(0, valorActual + delta)
    );

    input.value = nuevoValor;

    sincronizarCeldaMatriz(input);
}


// SINCRONIZAR STOCK CON LA MATRIZ
function sincronizarCeldaMatriz(input) {

    const idProveedor =
        input.dataset.proveedor;

    const talla =
        input.dataset.talla;

    const proveedor =
        proveedoresInventario.get(idProveedor);

    const cantidad = Number(input.value);

    if (!proveedor ||
        input.value.trim() === "" ||
        !Number.isInteger(cantidad) ||
        cantidad < 0 ||
        cantidad > STOCK_MAXIMO) {

        document.getElementById("btnGuardarStock")
            .disabled = true;

        return;
    }

    proveedor.tallas.set(talla, cantidad);

    input.closest(".matriz-stepper")
        .classList.toggle(
            "celda-con-stock",
            cantidad > 0
        );

    actualizarTotalInventario();
}


// CALCULAR STOCK TOTAL
function actualizarTotalInventario() {

    let total = 0;

    proveedoresInventario.forEach(proveedor => {

        proveedor.tallas.forEach(stock => {

            total += stock;

        });

    });

    document.getElementById("modalNuevoStockTexto")
        .textContent = total + " unidades";

    const inputsValidos = Array.from(
        document.querySelectorAll(".input-matriz-stock")
    ).every(input => input.validity.valid);

    document.getElementById("btnGuardarStock")
        .disabled = !hayCambiosInventario() || !inputsValidos;

}


// COMPROBAR SI EXISTEN CAMBIOS
function hayCambiosInventario() {

    for (const proveedor of proveedoresInventario.values()) {

        for (const [talla, stock] of proveedor.tallas) {

            const clave =
                proveedor.idProveedor + ":" + talla;

            if (!stockOriginal.has(clave) ||
                stockOriginal.get(clave) !== stock) {

                return true;
            }
        }
    }

    return false;
}

// PREPARAR DATOS PARA EL POST
function prepararDatosInventario() {

    const contenedor = document.getElementById(
        "modalInputsOcultos"
    );

    contenedor.replaceChildren();

    proveedoresInventario.forEach(proveedor => {

        proveedor.tallas.forEach((stock, talla) => {

            const clave =
                proveedor.idProveedor + ":" + talla;

            // Enviar únicamente registros nuevos o modificados
            if (stockOriginal.has(clave) &&
                stockOriginal.get(clave) === stock) {
                return;
            }
            const datos = {
                proveedores: proveedor.idProveedor,
                tallas: talla,
                cantidades: stock
            };
            Object.entries(datos).forEach(
                ([nombre, valor]) => {
                    const input =
                        document.createElement("input");
                    input.type = "hidden";
                    input.name = nombre;
                    input.value = valor;
                    contenedor.appendChild(input);
                }
            );
        });
    });
    return contenedor.children.length > 0;
}

document.addEventListener('DOMContentLoaded', () => {
    // EVENTOS DEL MODAL DE INVENTARIO
    document.getElementById("nuevoProveedorStock")
        .addEventListener("change", () => {
            cargarTallasDisponibles();
            mostrarMensajeTalla("");
        });

    document.getElementById("btnAgregarTalla")
        .addEventListener("click", () => {
            agregarNuevaTalla();
        });

    // GUARDAR INVENTARIO EN LA BASE DE DATOS
    const formStock = document.getElementById(
        "formActualizarStock"
    );

    formStock.addEventListener("submit", event => {

        if (!formStock.reportValidity()) {

            event.preventDefault();

            return;
        }

        if (!prepararDatosInventario()) {

            event.preventDefault();

            mostrarMensajeTalla(
                "No existen cambios para guardar."
            );

            return;
        }

        // Evitar envíos duplicados
        const boton = document.getElementById(
            "btnGuardarStock"
        );

        boton.disabled = true;

        boton.innerHTML = `
            <span class="spinner-border spinner-border-sm me-2">
            </span>
            Guardando...
        `;

    });
                const inputBusqueda = document.getElementById('filtroBusqueda');
                const selectEstado = document.getElementById('filtroEstado');
                const selectCategoria = document.getElementById('filtroCategoria');
                const btnReset = document.getElementById('btnResetFiltros');
                const filas = document.querySelectorAll('.fila-producto');
                const parametros = new URLSearchParams(window.location.search);
                const idProducto = parametros.get('idProducto');

                function aplicarFiltros() {
                    const texto = inputBusqueda.value.trim().toLowerCase();
                    const estado = selectEstado.value;
                    const categoria = selectCategoria.value;
                    let visibles = 0;

                    filas.forEach(fila => {
                        const nombre = fila.getAttribute('data-nombre');
                        const codigo = fila.getAttribute('data-codigo');
                        const cat = fila.getAttribute('data-categoria');
                        const est = fila.getAttribute('data-estado');

                        const coincideTexto = nombre.includes(texto) || codigo.includes(texto);
                        const coincideEstado = (estado === 'todos') || (est === estado);
                        const coincideCat = (categoria === 'todas') || (cat === categoria);

                        if (coincideTexto && coincideEstado && coincideCat) {
                            fila.style.display = '';
                            visibles++;
                        } else {
                            fila.style.display = 'none';
                        }
                    });

                    document.getElementById('contadorResultados').textContent =
                        `Mostrando ${visibles} de ${filas.length} productos`;
                }

                inputBusqueda.addEventListener('input', aplicarFiltros);
                selectEstado.addEventListener('change', aplicarFiltros);
                selectCategoria.addEventListener('change', aplicarFiltros);

                btnReset.addEventListener('click', () => {
                    inputBusqueda.value = '';
                    selectEstado.value = 'todos';
                    selectCategoria.value = 'todas';
                    const url = new URL(window.location.href);
                    url.searchParams.delete('idProducto');
                    window.history.replaceState({}, '', url);
                    aplicarFiltros();
                });

                // FILTRAR PRODUCTO AL INGRESAR DESDE PRODUCTOS
                if (idProducto) {

                    const botonProducto = Array.from(
                        document.querySelectorAll('.btn-actualizar-stock')
                    ).find(boton => boton.dataset.id === idProducto);

                    if (botonProducto) {
                        inputBusqueda.value = botonProducto.dataset.codigo;
                        aplicarFiltros();
                    } else {
                        alert("El producto no está disponible en el inventario.");
                    }
                }
            });