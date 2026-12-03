package com.utp.ModaFacil.model;

import java.util.List;

public record PaginaProductosAdmin(

    List<ProductoAdmin> productos,
    long totalProductos,
    int pagina,
    int cantidad,
    int totalPaginas,
    long desde,
    long hasta,
    String busqueda,
    String estado

) {
}