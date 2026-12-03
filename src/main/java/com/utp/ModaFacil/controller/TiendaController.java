
package com.utp.ModaFacil.controller;

import org.springframework.boot.webmvc.error.ErrorController;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

import jakarta.servlet.RequestDispatcher;
import jakarta.servlet.http.HttpServletRequest;

import jakarta.servlet.http.HttpSession;

@Controller
public class TiendaController implements ErrorController {

    // Vistas publicas
    @GetMapping("/")
    public String inicio(Model model) {
        model.addAttribute("paginaActual", "inicio");
        return "inicio";
    }

    @GetMapping("/contacto")
    public String contacto(Model model) {
        model.addAttribute("paginaActual", "contacto");
        return "contacto";
    }


    // Cerrar sesion
    @GetMapping("/logout")
    public String logout(HttpSession session) {
        session.invalidate();
        return "redirect:/";
    }

    // MANEJO DE ERRORES
    @RequestMapping("/error")
    public String manejarError(HttpServletRequest request) {

        Object estado = request.getAttribute(
            RequestDispatcher.ERROR_STATUS_CODE
        );

        if (estado instanceof Integer codigo && codigo == 404) {
            return "error404";
        }

        return "error500";
    }

    // Visualizar layout
    @GetMapping("/layout")
    public String layout() {
        return "layout";
    }
}