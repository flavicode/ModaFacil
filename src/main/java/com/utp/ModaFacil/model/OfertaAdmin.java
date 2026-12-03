package com.utp.ModaFacil.model;

import java.math.BigDecimal;

public record OfertaAdmin(
    Long idProducto,
    String codigo,
    String nombre,
    String imagen,
    String categoria,
    BigDecimal precio,
    boolean activo
) {
}