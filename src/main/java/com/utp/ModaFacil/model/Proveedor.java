package com.utp.ModaFacil.model;

public class Proveedor {

    private Long idProveedor;
    private String nombre;
    private String ruc;
    private String contacto;
    private String telefono;
    private String imagen;
    private int productosAsociados;
    private boolean activo = true; 

    public Long getIdProveedor() {
        return idProveedor;
    }

    public void setIdProveedor(Long idProveedor) {
        this.idProveedor = idProveedor;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public String getRuc() {
        return ruc;
    }

    public void setRuc(String ruc) {
        this.ruc = ruc;
    }

    public String getContacto() {
        return contacto;
    }

    public void setContacto(String contacto) {
        this.contacto = contacto;
    }

    public String getTelefono() {
        return telefono;
    }

    public void setTelefono(String telefono) {
        this.telefono = telefono;
    }

    public String getImagen() {
        return imagen;
    }

    public void setImagen(String imagen) {
        this.imagen = imagen;
    }

    public int getProductosAsociados() {
        return productosAsociados;
    }

    public void setProductosAsociados(int productosAsociados) {
        this.productosAsociados = productosAsociados;
    }

    public boolean isActivo() {
        return activo;
    }

    public void setActivo(boolean activo) { 
        this.activo = activo;
    }
}