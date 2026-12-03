package com.utp.ModaFacil.service;

import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.utp.ModaFacil.dao.ProductoDAO;
import com.utp.ModaFacil.model.Categoria;
import com.utp.ModaFacil.model.ProductoAdmin;
import com.utp.ModaFacil.model.ProductoDetalleAdmin;
import com.utp.ModaFacil.model.ProductoEditarAdmin;
import com.utp.ModaFacil.model.ProductoRegistrarAdmin;
import com.utp.ModaFacil.model.PaginaProductosAdmin;

@Service
public class ProductoAdminService {
    private final ProductoDAO productoDAO;
    public ProductoAdminService(ProductoDAO productoDAO) {
        this.productoDAO = productoDAO;
    }
    public List<ProductoAdmin> buscarProductos(
            String busqueda, String estado) {
        busqueda = busqueda == null
                ? ""
                : busqueda.trim();
        estado = estado == null
                ? "todos"
                : estado.trim().toLowerCase(Locale.ROOT);
        if (!List.of("todos", "activo", "inactivo")
                .contains(estado)) {
            estado = "todos";
        }
        return productoDAO.buscarProductosAdmin(busqueda, estado);
    }
    public long contarProductos() {
        System.out.println("BASE DE DATOS CONECTADA: " +productoDAO.diagnosticarBaseDatos());
        return productoDAO.contarProductosAdmin();
    }

    public boolean actualizarEstado(Long idProducto, boolean activo) {
        return productoDAO.actualizarEstado(idProducto, activo);
    }

    public Optional<ProductoDetalleAdmin> obtenerDetalle(
        Long idProducto) {
            System.out.println("[SERVICE] Consultando producto: " + idProducto);//
        return productoDAO.obtenerDetalleAdmin(idProducto);
        }

    public List<Categoria> listarCategorias() {
        return productoDAO.listarCategorias();
    }

    public Map<String, List<Categoria>> obtenerCategoriasPorGenero() {
        return productoDAO.obtenerCategoriasPorGenero();
    }
    
    public boolean actualizarProducto(
        Long idProducto,
        ProductoEditarAdmin producto,
        String imagen) {
        // Validar nombre
        if (producto.nombre() == null || producto.nombre().isBlank()) {
            throw new IllegalArgumentException("El nombre es obligatorio.");
        }
        // Validar categoría
        if (producto.idCategoria() == null) {
            throw new IllegalArgumentException("Debe seleccionar una categoría.");
        }
        // Validar género
        if (producto.genero() == null ||
            !List.of("Hombre", "Mujer").contains(producto.genero())) {
            throw new IllegalArgumentException("El género seleccionado no es válido.");
        }
        // Validar relación entre categoría y género
        if (!productoDAO.existeCategoriaPorGenero(
                producto.idCategoria(), producto.genero())) {
            throw new IllegalArgumentException(
                "La categoría no corresponde al género seleccionado."
            );
        }
        // Validar longitud de los campos
        validarLongitud(producto.nombre(), 120, "Nombre");
        validarLongitud(producto.descripcion(), 255, "Descripción");
        validarLongitud(producto.material(), 60, "Material");
        validarLongitud(producto.tipoTela(), 60, "Tipo de tela");
        validarLongitud(producto.ajuste(), 40, "Ajuste");
        validarLongitud(producto.manga(), 40, "Manga");
        validarLongitud(producto.cuello(), 60, "Cuello");
        validarLongitud(producto.ocasion(), 60, "Ocasión");
        // Actualizar producto
        return productoDAO.actualizarProductoAdmin(idProducto,producto,imagen
        );
    }

    private void validarLongitud(String valor, int maximo, String campo) {
        if (valor != null && valor.length() > maximo) {
            throw new IllegalArgumentException(
                campo + " no puede superar los " + maximo + " caracteres."
            );
        }
    }

    // REGISTRAR NUEVO PRODUCTO
    public boolean registrarProducto(
            ProductoRegistrarAdmin producto,
            String imagen) {

        // Validar campos obligatorios
        validarObligatorio(producto.nombre(), "Nombre");
        validarObligatorio(producto.material(), "Material");
        validarObligatorio(producto.tipoTela(), "Tipo de tela");
        validarObligatorio(producto.ajuste(), "Ajuste");
        validarObligatorio(producto.manga(), "Manga");
        validarObligatorio(producto.cuello(), "Cuello");
        validarObligatorio(producto.ocasion(), "Ocasión");
        validarObligatorio(imagen, "Imagen");

        // Validar categoría
        if (producto.idCategoria() == null) {
            throw new IllegalArgumentException(
                "Debe seleccionar una categoría."
            );
        }

        // Validar género
        if (producto.genero() == null ||
            !List.of("Hombre", "Mujer").contains(producto.genero())) {

            throw new IllegalArgumentException(
                "El género seleccionado no es válido."
            );
        }

        // Validar relación categoría - género
        if (!productoDAO.existeCategoriaPorGenero(
                producto.idCategoria(),
                producto.genero())) {

            throw new IllegalArgumentException(
                "La categoría no corresponde al género seleccionado."
            );
        }

        // Validar longitud de los campos
        validarLongitud(producto.nombre(), 120, "Nombre");
        validarLongitud(producto.descripcion(), 255, "Descripción");
        validarLongitud(producto.material(), 60, "Material");
        validarLongitud(producto.tipoTela(), 60, "Tipo de tela");
        validarLongitud(producto.ajuste(), 40, "Ajuste");
        validarLongitud(producto.manga(), 40, "Manga");
        validarLongitud(producto.cuello(), 60, "Cuello");
        validarLongitud(producto.ocasion(), 60, "Ocasión");
        validarLongitud(imagen, 120, "Imagen");

        // Registrar producto en la base de datos
        return productoDAO.registrarProductoAdmin(
            producto,
            imagen
        );
    }

    private void validarObligatorio(String valor, String campo) {
        if (valor == null || valor.isBlank()) {
            throw new IllegalArgumentException(
                "El campo " + campo + " es obligatorio."
            );
        }
    }

    // BUSCAR PRODUCTOS CON PAGINACIÓN()
    public PaginaProductosAdmin buscarProductosPaginados(
            String busqueda,
            String estado,
            int pagina,
            int cantidad) {

        // Normalizar búsqueda
        busqueda = busqueda == null
                ? ""
                : busqueda.trim();

        // Normalizar estado
        estado = estado == null
                ? "todos"
                : estado.trim().toLowerCase(Locale.ROOT);

        if (!List.of("todos", "activo", "inactivo")
                .contains(estado)) {

            estado = "todos";
        }

        // Validar cantidad permitida
        if (!List.of(2, 10, 20, 50).contains(cantidad)) {
            cantidad = 10;
        }

        // Evitar páginas negativas o iguales a cero
        pagina = Math.max(1, pagina);

        // Obtener total según los filtros
        long totalProductos =
            productoDAO.contarProductosAdmin(busqueda, estado);

        // Calcular total de páginas
        int totalPaginas = (int) Math.ceil(
            (double) totalProductos / cantidad
        );

        // Controlar páginas fuera de rango
        pagina = Math.min(
            pagina,
            Math.max(1, totalPaginas)
        );

        // Calcular desplazamiento
        long offset = (long) (pagina - 1) * cantidad;

        // Consultar productos de la página
        List<ProductoAdmin> productos =
            productoDAO.buscarProductosAdmin(
                busqueda,
                estado,
                cantidad,
                offset
            );

        // Calcular contador de resultados
        long desde = productos.isEmpty()
                ? 0
                : offset + 1;

        long hasta = productos.isEmpty()
                ? 0
                : offset + productos.size();

        // Devolver resultado completo
        return new PaginaProductosAdmin(
            productos,
            totalProductos,
            pagina,
            cantidad,
            totalPaginas,
            desde,
            hasta,
            busqueda,
            estado
        );
    }

    // ELIMINAR PRODUCTO
    public boolean eliminarProducto(Long idProducto) {
        // Validar identificador
        if (idProducto == null || idProducto <= 0) {
            throw new IllegalArgumentException("El identificador del producto no es válido.");
        }
        // Verificar existencia
        if (!productoDAO.existeProductoAdmin(idProducto)) {
            return false;
        }
        // Validar dependencias
        if (productoDAO.tieneDependenciasProducto(idProducto)) {
            throw new IllegalStateException("No se puede eliminar el producto porque tiene proveedores, inventario, carritos o ventas asociadas. Puedes desactivarlo.");
        }
        // Eliminar producto
        boolean eliminado = productoDAO.eliminarProductoAdmin(idProducto);
        // Comprobar si surgió una nueva dependencia
        if (!eliminado && productoDAO.existeProductoAdmin(idProducto)) {
            throw new IllegalStateException("No se puede eliminar el producto porque tiene asociaciones registradas.");
        }
        return eliminado;
    }


}