package com.utp.ModaFacil.controller;

import java.math.BigDecimal;
import java.util.Map;

import org.springframework.dao.DataAccessException;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.dao.DataIntegrityViolationException;

import com.utp.ModaFacil.model.Proveedor;
import com.utp.ModaFacil.model.Usuario;
import com.utp.ModaFacil.service.OfertaAdminService;

import jakarta.servlet.http.HttpSession;

@Controller
@ResponseBody
@RequestMapping("/admin/proveedores/{idProveedor}/ofertas")
public class OfertaAdminController {

    private final OfertaAdminService ofertaAdminService;

    public OfertaAdminController(
            OfertaAdminService ofertaAdminService) {

        this.ofertaAdminService = ofertaAdminService;
    }

    // CONSULTAR PRODUCTOS DEL PROVEEDOR
    @GetMapping
    public ResponseEntity<Map<String, Object>> listar(
            @PathVariable("idProveedor") Long idProveedor,
            HttpSession session) {

        if (!esAdmin(session)) {
            return ResponseEntity.status(403).body(
                Map.of(
                    "ok", false,
                    "mensaje", "No tienes permisos."
                )
            );
        }

        try {

            Proveedor proveedor =
                ofertaAdminService.obtenerProveedor(
                    idProveedor
                );

            return ResponseEntity.ok(
                Map.of(
                    "ok", true,
                    "proveedor", proveedor,
                    "asociados",
                        ofertaAdminService
                            .listarProductosAsociados(idProveedor),
                    "disponibles",
                        ofertaAdminService
                            .listarProductosDisponibles(idProveedor)
                )
            );

        } catch (IllegalArgumentException e) {

            return ResponseEntity.status(404).body(
                Map.of(
                    "ok", false,
                    "mensaje", e.getMessage()
                )
            );

        } catch (DataAccessException e) {

            e.printStackTrace();

            return ResponseEntity.status(500).body(
                Map.of(
                    "ok", false,
                    "mensaje",
                    "No se pudieron consultar los productos."
                )
            );
        }
    }

    // ASOCIAR NUEVO PRODUCTO
    @PostMapping("/asociar")
    public ResponseEntity<Map<String, Object>> asociar(

            @PathVariable("idProveedor") Long idProveedor,

            @RequestParam("idProducto")
            Long idProducto,

            @RequestParam("precio")
            BigDecimal precio,

            HttpSession session) {

        if (!esAdmin(session)) {

            return ResponseEntity.status(403).body(
                Map.of(
                    "ok", false,
                    "mensaje", "No tienes permisos."
                )
            );
        }

        try {

            ofertaAdminService.asociarProducto(
                idProveedor,
                idProducto,
                precio
            );

            return ResponseEntity.status(201).body(
                Map.of(
                    "ok", true,
                    "mensaje",
                    "Producto asociado correctamente."
                )
            );

        } catch (IllegalArgumentException e) {

            return ResponseEntity.badRequest().body(
                Map.of(
                    "ok", false,
                    "mensaje", e.getMessage()
                )
            );

        } catch (IllegalStateException e) {

            return ResponseEntity.status(409).body(
                Map.of(
                    "ok", false,
                    "mensaje", e.getMessage()
                )
            );

        } catch (DataAccessException e) {

            e.printStackTrace();

            return ResponseEntity.status(500).body(
                Map.of(
                    "ok", false,
                    "mensaje",
                    "No se pudo asociar el producto."
                )
            );
        }
    }

    // VALIDAR PERMISOS
    private boolean esAdmin(HttpSession session) {

        Usuario usuario =
            (Usuario) session.getAttribute("logged");

        return usuario != null &&
            "ADMIN".equalsIgnoreCase(
                String.valueOf(usuario.getRol())
            );
    }

    // ACTUALIZAR PRECIO
    @PostMapping("/{idProducto}/precio")
    public ResponseEntity<Map<String, Object>> actualizarPrecio(

            @PathVariable("idProveedor") Long idProveedor,

            @PathVariable("idProducto") Long idProducto,

            @RequestParam("precio") BigDecimal precio,

            HttpSession session) {

        if (!esAdmin(session)) {

            return ResponseEntity.status(403).body(
                Map.of(
                    "ok", false,
                    "mensaje", "No tienes permisos."
                )
            );
        }

        try {

            boolean actualizado =
                ofertaAdminService.actualizarPrecio(
                    idProveedor,
                    idProducto,
                    precio
                );

            if (!actualizado) {

                return ResponseEntity.status(404).body(
                    Map.of(
                        "ok", false,
                        "mensaje", "La oferta no existe."
                    )
                );
            }

            return ResponseEntity.ok(
                Map.of(
                    "ok", true,
                    "mensaje",
                    "Precio actualizado correctamente."
                )
            );

        } catch (IllegalArgumentException e) {

            return ResponseEntity.badRequest().body(
                Map.of(
                    "ok", false,
                    "mensaje", e.getMessage()
                )
            );

        } catch (DataAccessException e) {

            e.printStackTrace();

            return ResponseEntity.status(500).body(
                Map.of(
                    "ok", false,
                    "mensaje",
                    "No se pudo actualizar el precio."
                )
            );
        }
    }

    // DESVINCULAR PRODUCTO
    @PostMapping("/{idProducto}/desvincular")
    public ResponseEntity<Map<String, Object>> desvincular(

            @PathVariable("idProveedor") Long idProveedor,

            @PathVariable("idProducto") Long idProducto,

            HttpSession session) {

        if (!esAdmin(session)) {

            return ResponseEntity.status(403).body(
                Map.of(
                    "ok", false,
                    "mensaje", "No tienes permisos."
                )
            );
        }

        try {

            boolean eliminado =
                ofertaAdminService.desvincularProducto(
                    idProveedor,
                    idProducto
                );

            if (!eliminado) {

                return ResponseEntity.status(404).body(
                    Map.of(
                        "ok", false,
                        "mensaje",
                        "La asociación no existe."
                    )
                );
            }

            return ResponseEntity.ok(
                Map.of(
                    "ok", true,
                    "mensaje",
                    "Producto desvinculado correctamente."
                )
            );

        } catch (IllegalArgumentException e) {

            return ResponseEntity.badRequest().body(
                Map.of(
                    "ok", false,
                    "mensaje", e.getMessage()
                )
            );

        } catch (IllegalStateException e) {

            return ResponseEntity.status(409).body(
                Map.of(
                    "ok", false,
                    "mensaje", e.getMessage()
                )
            );

        } catch (DataIntegrityViolationException e) {

            return ResponseEntity.status(409).body(
                Map.of(
                    "ok", false,
                    "mensaje",
                    "La oferta tiene registros asociados."
                )
            );

        } catch (DataAccessException e) {

            e.printStackTrace();

            return ResponseEntity.status(500).body(
                Map.of(
                    "ok", false,
                    "mensaje",
                    "No se pudo desvincular el producto."
                )
            );
        }
    }
}