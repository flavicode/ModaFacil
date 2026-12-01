document.addEventListener("DOMContentLoaded", () => {
    const toggles = document.querySelectorAll(".toggle-estado-prov");

    toggles.forEach((checkbox) => {
        checkbox.addEventListener("change", async function () {
            const id = this.dataset.id;
            const nuevoEstado = this.checked;
            const contenedor = this.closest(".estado-prov-control");
            const badge = contenedor ? contenedor.querySelector(".badge-estado-prov") : null;
            const label = this.closest(".switch-estado-prov");

            if (!id) return;

            this.disabled = true;

            try {
                const body = new URLSearchParams({ activo: String(nuevoEstado) });

                const resp = await fetch(`/admin/proveedores/${encodeURIComponent(id)}/estado`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
                        "X-Requested-With": "XMLHttpRequest"
                    },
                    body: body.toString()
                });

                const contentType = resp.headers.get("content-type") || "";
                if (!contentType.includes("application/json")) {
                    throw new Error("La sesión expiró o la respuesta del servidor no es válida.");
                }

                const data = await resp.json();

                if (!resp.ok || !data.ok) {
                    throw new Error(data.mensaje || "No se pudo actualizar el estado del proveedor.");
                }

                const estadoFinal = typeof data.activo === "boolean" ? data.activo : nuevoEstado;
                this.checked = estadoFinal;

                if (badge) {
                    badge.textContent = estadoFinal ? "Activo" : "Inactivo";
                    badge.classList.toggle("badge-prov-activo", estadoFinal);
                    badge.classList.toggle("badge-prov-inactivo", !estadoFinal);
                }

                if (label) {
                    label.title = estadoFinal ? "Desactivar proveedor" : "Activar proveedor";
                }
            } catch (err) {
                this.checked = !nuevoEstado;
                alert(err.message || "Ocurrió un error al cambiar el estado.");
            } finally {
                this.disabled = false;
            }
        });
    });
});