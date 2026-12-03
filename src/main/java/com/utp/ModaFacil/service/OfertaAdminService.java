package com.utp.ModaFacil.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;

import com.utp.ModaFacil.dao.OfertaDAO;
import com.utp.ModaFacil.dao.ProveedorDAO;
import com.utp.ModaFacil.model.OfertaAdmin;
import com.utp.ModaFacil.model.Proveedor;

@Service
public class OfertaAdminService {

    private final OfertaDAO ofertaDAO;
    private final ProveedorDAO proveedorDAO;

    public OfertaAdminService(
            OfertaDAO ofertaDAO,
            ProveedorDAO proveedorDAO) {

        this.ofertaDAO = ofertaDAO;
        this.proveedorDAO = proveedorDAO;
    }

    // OBTENER PROVEEDOR
    public Proveedor obtenerProveedor(Long idProveedor) {

        return proveedorDAO.buscarPorId(idProveedor)
            .orElseThrow(() -> new IllegalArgumentException(
                "El proveedor no existe."
            ));
    }

    // LISTAR PRODUCTOS ASOCIADOS
    public List<OfertaAdmin> listarProductosAsociados(
            Long idProveedor) {

        return ofertaDAO.listarProductosAsociados(
            idProveedor
        );
    }

    // LISTAR PRODUCTOS DISPONIBLES
    public List<OfertaAdmin> listarProductosDisponibles(
            Long idProveedor) {

        Proveedor proveedor = obtenerProveedor(idProveedor);

        if (!proveedor.isActivo()) {
            return List.of();
        }

        return ofertaDAO.listarProductosDisponibles(
            idProveedor
        );
    }

    // ASOCIAR PRODUCTO
    public void asociarProducto(
            Long idProveedor,
            Long idProducto,
            BigDecimal precio) {

        // Validar proveedor
        Proveedor proveedor = obtenerProveedor(idProveedor);

        if (!proveedor.isActivo()) {
            throw new IllegalStateException(
                "No se pueden asociar productos "
                + "a un proveedor inactivo."
            );
        }

        // Validar producto
        if (idProducto == null || idProducto <= 0) {
            throw new IllegalArgumentException(
                "Debe seleccionar un producto."
            );
        }

        // Validar precio
       validarPrecio(precio);

        // Registrar asociación
        try {

            boolean asociado = ofertaDAO.asociarProducto(
                idProveedor,
                idProducto,
                precio
            );

            if (!asociado) {
                throw new IllegalStateException(
                    "El producto o proveedor no existe "
                    + "o se encuentra inactivo."
                );
            }

        } catch (DuplicateKeyException e) {

            throw new IllegalStateException(
                "El producto ya está asociado "
                + "a este proveedor."
            );
        }
    }

    // VALIDAR PRECIO
    private void validarPrecio(BigDecimal precio) {

        if (precio == null ||
            precio.compareTo(BigDecimal.ZERO) <= 0) {

            throw new IllegalArgumentException(
                "El precio debe ser mayor a cero."
            );
        }

        if (precio.stripTrailingZeros().scale() > 2 ||
            precio.compareTo(
                new BigDecimal("999999.99")) > 0) {

            throw new IllegalArgumentException(
                "Ingrese un precio válido con "
                + "un máximo de dos decimales."
            );
        }
    }

    // ACTUALIZAR PRECIO DE UN PRODUCTO ASOCIADO
    public boolean actualizarPrecio(
            Long idProveedor,
            Long idProducto,
            BigDecimal precio) {

        obtenerProveedor(idProveedor);

        if (idProducto == null || idProducto <= 0) {

            throw new IllegalArgumentException(
                "El producto seleccionado no es válido."
            );
        }

        validarPrecio(precio);

        boolean actualizado = ofertaDAO.actualizarPrecioAdmin(
            idProveedor,
            idProducto,
            precio
        );

        // Contemplar que se haya guardado el mismo precio
        if (!actualizado) {

            BigDecimal precioActual = ofertaDAO.obtenerPrecio(
                idProducto,
                idProveedor
            );

            return precioActual != null &&
                precioActual.compareTo(precio) == 0;
        }

        return true;
    }

    // DESVINCULAR PRODUCTO DEL PROVEEDOR
    public boolean desvincularProducto(
            Long idProveedor,
            Long idProducto) {

        obtenerProveedor(idProveedor);

        if (idProducto == null || idProducto <= 0) {

            throw new IllegalArgumentException(
                "El producto seleccionado no es válido."
            );
        }

        // Verificar existencia de la oferta
        if (ofertaDAO.obtenerOferta(
                idProducto,
                idProveedor) == null) {

            return false;
        }

        // Verificar dependencias
        if (ofertaDAO.tieneDependenciasOferta(
                idProveedor,
                idProducto)) {

            throw new IllegalStateException(
                "No se puede desvincular el producto porque "
                + "tiene inventario, carritos o ventas asociados."
            );
        }

        boolean eliminado = ofertaDAO.desvincularProducto(
            idProveedor,
            idProducto
        );

        if (!eliminado &&
            ofertaDAO.obtenerOferta(
                idProducto,
                idProveedor) != null) {

            throw new IllegalStateException(
                "No se puede desvincular porque "
                + "la oferta tiene registros asociados."
            );
        }

        return eliminado;
    }
}