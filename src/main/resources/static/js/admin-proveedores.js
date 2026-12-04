document.addEventListener("DOMContentLoaded", () => {
    const modalDetalleEl = document.getElementById("modalDetalleProveedor");
    const modalEditarEl = document.getElementById("modalEditarProveedor");
    const formEditar = document.getElementById("formEditarProveedor");
    const mainEl = document.querySelector("main");

    const modalDetalle = modalDetalleEl ? new bootstrap.Modal(modalDetalleEl) : null;
    const modalEditar = modalEditarEl ? new bootstrap.Modal(modalEditarEl) : null;

    function mostrarAlerta(tipo, mensaje) {
        if (!mainEl) {
            alert(mensaje);
            return;
        }

        const previa = mainEl.querySelector(".alerta-dinamica-prov");
        if (previa) previa.remove();

        const alerta = document.createElement("div");
        alerta.className = `alert alert-${tipo} alert-dismissible fade show rounded-3 alerta-dinamica-prov`;
        alerta.setAttribute("role", "alert");

        const texto = document.createElement("span");
        texto.textContent = mensaje;

        const btnClose = document.createElement("button");
        btnClose.type = "button";
        btnClose.className = "btn-close";
        btnClose.setAttribute("data-bs-dismiss", "alert");
        btnClose.setAttribute("aria-label", "Cerrar");

        alerta.appendChild(texto);
        alerta.appendChild(btnClose);

        const encabezado = mainEl.querySelector(".d-flex.flex-wrap.justify-content-between");
        if (encabezado && encabezado.nextSibling) {
            mainEl.insertBefore(alerta, encabezado.nextSibling);
        } else {
            mainEl.prepend(alerta);
        }
    }

    async function obtenerProveedorPorId(id) {
        const resp = await fetch(`/admin/proveedores/${encodeURIComponent(id)}/detalle`, {
            method: "GET",
            headers: {
                "X-Requested-With": "XMLHttpRequest"
            }
        });

        const contentType = resp.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
            throw new Error("La sesión expiró o la respuesta del servidor no es válida.");
        }

        if (!resp.ok) {
            throw new Error("No se pudo obtener la información del proveedor.");
        }

        return await resp.json();
    }

    // 1. VER DETALLE
    document.querySelectorAll(".btn-ver-prov").forEach((btn) => {
        btn.addEventListener("click", async function () {
            const id = this.dataset.id;
            if (!id || !modalDetalle) return;

            try {
                const prov = await obtenerProveedorPorId(id);
                document.getElementById("detNombre").textContent = prov.nombre || "-";
                document.getElementById("detRuc").textContent = prov.ruc || "-";
                document.getElementById("detContacto").textContent = prov.contacto || "-";
                document.getElementById("detTelefono").textContent = prov.telefono || "-";
                document.getElementById("detProductos").textContent = prov.productosAsociados ?? 0;

                modalDetalle.show();
            } catch (err) {
                mostrarAlerta("danger", err.message || "Error al cargar el detalle del proveedor.");
            }
        });
    });

    // 2. EDITAR (CARGAR DATOS EN MODAL)
    document.querySelectorAll(".btn-editar-prov").forEach((btn) => {
        btn.addEventListener("click", async function () {
            const id = this.dataset.id;
            if (!id || !modalEditar) return;

            try {
                const prov = await obtenerProveedorPorId(id);
                document.getElementById("editIdProveedor").value = prov.idProveedor ?? id;
                document.getElementById("editNombre").value = prov.nombre || "";
                document.getElementById("editRuc").value = prov.ruc || "";
                document.getElementById("editContacto").value = prov.contacto || "";
                document.getElementById("editTelefono").value = prov.telefono || "";

                modalEditar.show();
            } catch (err) {
                mostrarAlerta("danger", err.message || "Error al cargar los datos para editar.");
            }
        });
    });

    // 2B. EDITAR (ENVIAR ACTUALIZACIÓN)
    if (formEditar) {
        formEditar.addEventListener("submit", async function (e) {
            e.preventDefault();

            const id = document.getElementById("editIdProveedor").value;
            if (!id) return;

            const btnSubmit = this.querySelector("button[type='submit']");
            if (btnSubmit) btnSubmit.disabled = true;

            try {
                const params = new URLSearchParams({
                    nombre: document.getElementById("editNombre").value,
                    ruc: document.getElementById("editRuc").value,
                    contacto: document.getElementById("editContacto").value,
                    telefono: document.getElementById("editTelefono").value
                });

                const resp = await fetch(`/admin/proveedores/${encodeURIComponent(id)}/actualizar`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
                        "X-Requested-With": "XMLHttpRequest"
                    },
                    body: params.toString()
                });

                const contentType = resp.headers.get("content-type") || "";
                if (!contentType.includes("application/json")) {
                    throw new Error("La sesión expiró o la respuesta del servidor no es válida.");
                }

                const data = await resp.json();

                if (!resp.ok || !data.ok) {
                    throw new Error(data.mensaje || "No se pudo actualizar el proveedor.");
                }

                modalEditar.hide();
                window.location.reload();
            } catch (err) {
                mostrarAlerta("danger", err.message || "Ocurrió un error al actualizar.");
                if (modalEditar) modalEditar.hide();
            } finally {
                if (btnSubmit) btnSubmit.disabled = false;
            }
        });
    }

    // 3. ELIMINAR
    document.querySelectorAll(".btn-eliminar-prov").forEach((btn) => {
        btn.addEventListener("click", async function () {
            const id = this.dataset.id;
            const nombre = this.dataset.nombre || "este proveedor";
            if (!id) return;

            const confirmar = window.confirm(`¿Estás segura de que deseas eliminar al proveedor "${nombre}"?`);
            if (!confirmar) return;

            this.disabled = true;

            try {
                const resp = await fetch(`/admin/proveedores/${encodeURIComponent(id)}/eliminar`, {
                    method: "POST",
                    headers: {
                        "X-Requested-With": "XMLHttpRequest"
                    }
                });

                const contentType = resp.headers.get("content-type") || "";
                if (!contentType.includes("application/json")) {
                    throw new Error("La sesión expiró o la respuesta del servidor no es válida.");
                }

                const data = await resp.json();
                if (!resp.ok || !data.ok) {
                    throw new Error(data.mensaje || "No se pudo eliminar el proveedor.");
                }

                window.location.reload();
            } catch (err) {
                mostrarAlerta("danger", err.message || "Ocurrió un error al eliminar el proveedor.");
            } finally {
                this.disabled = false;
            }
        });
    });

    // 4. VISTA PREVIA DE IMAGEN EN REGISTRAR PROVEEDOR
    const btnSeleccionarImg = document.getElementById("btnSeleccionarImgProv");
    const inputImg = document.getElementById("provImagenInput");
    const previewImg = document.getElementById("provImagenPreview");
    const placeholderImg = document.getElementById("provPlaceholder");
    const dropzoneImg = document.getElementById("provDropzone");
    const modalRegistrarEl = document.getElementById("modalRegistrarProveedor");

    const TIPOS_PERMITIDOS = ["image/jpeg", "image/png", "image/webp"];
    const MAX_BYTES = 5 * 1024 * 1024;

    function limpiarPreviewImagen() {
        if (inputImg) inputImg.value = "";
        if (previewImg) {
            previewImg.src = "";
            previewImg.classList.add("d-none");
        }
        if (placeholderImg) placeholderImg.classList.remove("d-none");
    }

    function procesarArchivoImagen(file) {
        if (!file) return;

        if (!TIPOS_PERMITIDOS.includes(file.type)) {
            mostrarAlerta("danger", "Solo se permiten imágenes en formato JPG, PNG o WEBP.");
            limpiarPreviewImagen();
            return;
        }

        if (file.size > MAX_BYTES) {
            mostrarAlerta("danger", "La imagen supera el tamaño máximo permitido de 5 MB.");
            limpiarPreviewImagen();
            return;
        }

        const reader = new FileReader();
        reader.onload = (ev) => {
            if (previewImg && placeholderImg && ev.target?.result) {
                previewImg.src = ev.target.result;
                previewImg.classList.remove("d-none");
                placeholderImg.classList.add("d-none");
            }
        };
        reader.readAsDataURL(file);
    }

    if (btnSeleccionarImg && inputImg) {
        btnSeleccionarImg.addEventListener("click", () => inputImg.click());
        inputImg.addEventListener("change", function () {
            if (this.files && this.files[0]) {
                procesarArchivoImagen(this.files[0]);
            }
        });
    }

    if (dropzoneImg) {
        ["dragenter", "dragover"].forEach((eventName) => {
            dropzoneImg.addEventListener(eventName, (e) => {
                e.preventDefault();
                dropzoneImg.classList.add("dragover");
            });
        });

        ["dragleave", "drop"].forEach((eventName) => {
            dropzoneImg.addEventListener(eventName, (e) => {
                e.preventDefault();
                dropzoneImg.classList.remove("dragover");
            });
        });

        dropzoneImg.addEventListener("drop", (e) => {
            const archivo = e.dataTransfer?.files?.[0];
            if (archivo && inputImg) {
                const dt = new DataTransfer();
                dt.items.add(archivo);
                inputImg.files = dt.files;
                procesarArchivoImagen(archivo);
            }
        });
    }

    if (modalRegistrarEl) {
        modalRegistrarEl.addEventListener("hidden.bs.modal", () => {
            const formReg = document.getElementById("formRegistrarProveedor");
            if (formReg) formReg.reset();
            limpiarPreviewImagen();
        });
    }
});