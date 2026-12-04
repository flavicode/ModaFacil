package com.utp.ModaFacil.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.utp.ModaFacil.dao.ProveedorDAO;
import com.utp.ModaFacil.model.Proveedor;

@Service
public class ProveedorService {

    private static final Set<String> EXTENSIONES_PERMITIDAS = Set.of("jpg", "jpeg", "png", "webp");
    private static final long MAX_TAMANO_BYTES = 5L * 1024 * 1024;
    private static final Path CARPETA_IMAGENES_PROV = Paths.get("src/main/resources/static/img/proveedores");

    private final ProveedorDAO proveedorDAO;

    public ProveedorService(ProveedorDAO proveedorDAO) {
        this.proveedorDAO = proveedorDAO;
    }

    public List<Proveedor> listarProveedores(String busqueda) {
        return proveedorDAO.listarProveedores(busqueda);
    }

    public Optional<Proveedor> obtenerPorId(Long idProveedor) {
        return proveedorDAO.buscarPorId(idProveedor);
    }

    public boolean registrarProveedor(Proveedor proveedor, MultipartFile imagenArchivo) {
        validarProveedor(proveedor);

        if (imagenArchivo != null && !imagenArchivo.isEmpty()) {
            proveedor.setImagen(guardarImagenProveedor(imagenArchivo));
        } else {
            proveedor.setImagen(null);
        }

        return proveedorDAO.registrar(proveedor) > 0;
    }

    public boolean actualizarProveedor(Long idProveedor, Proveedor datos) {
        Optional<Proveedor> existenteOpt = proveedorDAO.buscarPorId(idProveedor);
        if (existenteOpt.isEmpty()) {
            return false;
        }

        Proveedor existente = existenteOpt.get();
        validarProveedor(datos);
        datos.setIdProveedor(idProveedor);
        datos.setImagen(existente.getImagen());

        return proveedorDAO.actualizar(datos) > 0;
    }
    

    public boolean eliminarProveedor(Long idProveedor) {
        return proveedorDAO.eliminar(idProveedor) > 0;
    }

    private String guardarImagenProveedor(MultipartFile archivo) {
        if (archivo.getSize() > MAX_TAMANO_BYTES) {
            throw new IllegalArgumentException("La imagen supera el tamaño máximo permitido de 5 MB.");
        }

        String original = archivo.getOriginalFilename();
        String ext = "";
        if (original != null && original.contains(".")) {
            ext = original.substring(original.lastIndexOf('.') + 1).toLowerCase();
        }

        if (!EXTENSIONES_PERMITIDAS.contains(ext)) {
            throw new IllegalArgumentException("Solo se permiten imágenes JPG, PNG o WEBP.");
        }

        try {
            Files.createDirectories(CARPETA_IMAGENES_PROV);
            String nombreArchivo = "prov_" + UUID.randomUUID() + "." + ext;
            Path destino = CARPETA_IMAGENES_PROV.resolve(nombreArchivo);
            Files.write(destino, archivo.getBytes());
            return nombreArchivo;
        } catch (IOException e) {
            throw new IllegalArgumentException("No se pudo guardar la imagen del proveedor.");
        }
    }

    private void validarProveedor(Proveedor proveedor) {
        if (proveedor.getNombre() == null || proveedor.getNombre().isBlank()) {
            throw new IllegalArgumentException("El nombre del proveedor es obligatorio.");
        }
        if (proveedor.getRuc() != null && !proveedor.getRuc().isBlank()) {
            String rucLimpio = proveedor.getRuc().trim();
            if (!rucLimpio.matches("\\d{11}")) {
                throw new IllegalArgumentException("El RUC debe tener exactamente 11 dígitos.");
            }
            proveedor.setRuc(rucLimpio);
        } else {
            proveedor.setRuc(null);
        }
        proveedor.setNombre(proveedor.getNombre().trim());
        proveedor.setContacto(proveedor.getContacto() != null && !proveedor.getContacto().isBlank()
                ? proveedor.getContacto().trim() : null);
        proveedor.setTelefono(proveedor.getTelefono() != null && !proveedor.getTelefono().isBlank()
                ? proveedor.getTelefono().trim() : null);
    }
}