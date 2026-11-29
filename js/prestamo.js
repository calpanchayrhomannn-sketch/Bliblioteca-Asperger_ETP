document.addEventListener("DOMContentLoaded", () => {
    const CLAVE_PERSONAS = "monitor_registros_biblioteca_etp";
    const CLAVE_CATALOGO = "catalogo_libros_biblioteca_etp";
    const CLAVE_PRESTAMOS = "prestamos_biblioteca_etp";

    const filtroRol = document.getElementById("filtro-rol-prestamo");
    const selectPersona = document.getElementById("select-persona");
    const selectLibro = document.getElementById("select-libro");
    const selectEjemplar = document.getElementById("select-ejemplar");
    const fechaPrestamo = document.getElementById("fecha-prestamo");
    const fechaDevolucion = document.getElementById("fecha-devolucion");
    const formularioPrestamo = document.getElementById("formulario-prestamo");
    const cuerpoTabla = document.getElementById("cuerpo-tabla-prestamos");
    const buscadorPrestamos = document.getElementById("buscador-prestamos");

    const modalPrestamo = document.getElementById("modal-prestamo");
    const btnAbrirVentana = document.getElementById("btn-abrir-ventana-rapida");
    const btnCerrarModal = document.getElementById("btn-cerrar-modal-prestamo");
    const contenidoModal = document.getElementById("contenido-modal-clonado");

    const hoy = new Date().toISOString().split("T")[0];
    fechaPrestamo.value = hoy;

    const fechaSugerida = new Date();
    fechaSugerida.setDate(fechaSugerida.getDate() + 7);
    fechaDevolucion.value = fechaSugerida.toISOString().split("T")[0];

    function obtenerPersonas() {
        const datos = localStorage.getItem(CLAVE_PERSONAS);
        return datos ? JSON.parse(datos) : [];
    }

    function obtenerCatalogo() {
        const datos = localStorage.getItem(CLAVE_CATALOGO);
        return datos ? JSON.parse(datos) : [];
    }

    function guardarCatalogo(catalogo) {
        localStorage.setItem(CLAVE_CATALOGO, JSON.stringify(catalogo));
    }

    function obtenerPrestamos() {
        const datos = localStorage.getItem(CLAVE_PRESTAMOS);
        return datos ? JSON.parse(datos) : [];
    }

    function guardarPrestamos(prestamos) {
        localStorage.setItem(CLAVE_PRESTAMOS, JSON.stringify(prestamos));
    }

    function cargarPersonas() {
        const personas = obtenerPersonas();
        const rol = filtroRol.value;

        const filtradas = personas.filter((p) => rol === "Todos" || p.tipo === rol);
        selectPersona.innerHTML = '<option value="">-- Elegí un alumno o profesor --</option>';

        filtradas.forEach((p) => {
            const cursoInfo = p.tipo === "Alumno/a" && p.curso ? ` (${p.curso} ${p.division})` : "";
            const opcion = document.createElement("option");
            opcion.value = p.id;
            opcion.textContent = `[${p.tipo}] ${p.apellido}, ${p.nombre} - DNI ${p.dni}${cursoInfo}`;
            selectPersona.appendChild(opcion);
        });
    }

    function cargarLibrosDisponibles() {
        const catalogo = obtenerCatalogo();
        selectLibro.innerHTML = '<option value="">-- Elegí un libro con ejemplares --</option>';

        catalogo.forEach((libro) => {
            if (Array.isArray(libro.codigos) && libro.codigos.length > 0) {
                const opcion = document.createElement("option");
                opcion.value = libro.id;
                opcion.textContent = `${libro.titulo} (${libro.codigos.length} disponibles)`;
                selectLibro.appendChild(opcion);
            }
        });

        cargarEjemplaresDelLibro();
    }

    function cargarEjemplaresDelLibro() {
        const catalogo = obtenerCatalogo();
        const idLibro = Number(selectLibro.value);
        const libro = catalogo.find((l) => l.id === idLibro);

        selectEjemplar.innerHTML = "";

        if (!libro || !Array.isArray(libro.codigos) || libro.codigos.length === 0) {
            selectEjemplar.innerHTML = '<option value="">Sin ejemplares disponibles</option>';
            return;
        }

        libro.codigos.forEach((codigo) => {
            const opcion = document.createElement("option");
            opcion.value = codigo;
            opcion.textContent = codigo;
            selectEjemplar.appendChild(opcion);
        });
    }

    function renderizarPrestamos() {
        const prestamos = obtenerPrestamos();
        const texto = buscadorPrestamos.value.toLowerCase().trim();

        const filtrados = prestamos.filter((pr) => {
            if (!texto) return true;
            return (
                pr.solicitante.toLowerCase().includes(texto) ||
                pr.dni.toLowerCase().includes(texto) ||
                pr.tipo.toLowerCase().includes(texto) ||
                pr.tituloLibro.toLowerCase().includes(texto) ||
                pr.codigoEjemplar.toLowerCase().includes(texto)
            );
        });

        cuerpoTabla.innerHTML = "";

        if (filtrados.length === 0) {
            cuerpoTabla.innerHTML = '<tr><td colspan="10">No hay préstamos registrados.</td></tr>';
            return;
        }

        filtrados.forEach((pr) => {
            const fila = document.createElement("tr");
            const esActivo = pr.estado === "Prestado";
            fila.innerHTML = `
                <td>${pr.tipo}</td>
                <td>${pr.solicitante}</td>
                <td>${pr.dni}</td>
                <td>${pr.cursoDivision || "-"}</td>
                <td>${pr.tituloLibro}</td>
                <td><strong>${pr.codigoEjemplar}</strong></td>
                <td>${pr.fechaPrestamo}</td>
                <td>${pr.fechaDevolucion}</td>
                <td>
                    <span class="${esActivo ? "badge-prestado" : "badge-devuelto"}">${pr.estado}</span>
                </td>
                <td>
                    ${
                        esActivo
                            ? `<button type="button" class="btn-devolver" data-id="${pr.id}">Devolver</button>`
                            : "<span>—</span>"
                    }
                </td>
            `;
            cuerpoTabla.appendChild(fila);
        });
    }

    formularioPrestamo.addEventListener("submit", (e) => {
        e.preventDefault();

        const personas = obtenerPersonas();
        const catalogo = obtenerCatalogo();
        const persona = personas.find((p) => String(p.id) === selectPersona.value);
        const libro = catalogo.find((l) => String(l.id) === selectLibro.value);
        const codigoElegido = selectEjemplar.value;

        if (!persona || !libro || !codigoElegido) {
            alert("Seleccioná una persona, un libro y un código de ejemplar válido.");
            return;
        }

        const indiceCodigo = libro.codigos.indexOf(codigoElegido);
        if (indiceCodigo === -1) {
            alert("Ese ejemplar ya no está disponible.");
            cargarLibrosDisponibles();
            return;
        }

        libro.codigos.splice(indiceCodigo, 1);
        guardarCatalogo(catalogo);

        const prestamos = obtenerPrestamos();
        prestamos.unshift({
            id: Date.now(),
            tipo: persona.tipo,
            solicitante: `${persona.apellido}, ${persona.nombre}`,
            dni: persona.dni,
            cursoDivision: persona.tipo === "Alumno/a" ? `${persona.curso || ""} ${persona.division || ""}`.trim() : "-",
            idLibro: libro.id,
            tituloLibro: libro.titulo,
            codigoEjemplar: codigoElegido,
            fechaPrestamo: fechaPrestamo.value,
            fechaDevolucion: fechaDevolucion.value,
            estado: "Prestado"
        });

        guardarPrestamos(prestamos);
        cargarLibrosDisponibles();
        renderizarPrestamos();
        formularioPrestamo.reset();
        fechaPrestamo.value = hoy;
        fechaDevolucion.value = fechaSugerida.toISOString().split("T")[0];
    });

    cuerpoTabla.addEventListener("click", (e) => {
        const boton = e.target.closest(".btn-devolver");
        if (!boton) return;

        const idPrestamo = Number(boton.dataset.id);
        const prestamos = obtenerPrestamos();
        const prestamo = prestamos.find((p) => p.id === idPrestamo);
        if (!prestamo || prestamo.estado !== "Prestado") return;

        prestamo.estado = "Devuelto";
        guardarPrestamos(prestamos);

        const catalogo = obtenerCatalogo();
        const libro = catalogo.find((l) => l.id === prestamo.idLibro);
        if (libro && !libro.codigos.includes(prestamo.codigoEjemplar)) {
            libro.codigos.push(prestamo.codigoEjemplar);
            guardarCatalogo(catalogo);
        }

        cargarLibrosDisponibles();
        renderizarPrestamos();
    });

    filtroRol.addEventListener("change", cargarPersonas);
    selectLibro.addEventListener("change", cargarEjemplaresDelLibro);
    buscadorPrestamos.addEventListener("input", renderizarPrestamos);

    btnAbrirVentana.addEventListener("click", () => {
        contenidoModal.innerHTML = "";
        contenidoModal.appendChild(formularioPrestamo);
        modalPrestamo.classList.remove("oculto");
    });

    function cerrarVentanaModal() {
        const tarjeta = document.querySelector(".tarjeta-prestamo");
        if (tarjeta && formularioPrestamo.parentElement === contenidoModal) {
            tarjeta.appendChild(formularioPrestamo);
        }
        modalPrestamo.classList.add("oculto");
    }

    btnCerrarModal.addEventListener("click", cerrarVentanaModal);
    modalPrestamo.addEventListener("click", (e) => {
        if (e.target === modalPrestamo) cerrarVentanaModal();
    });

    cargarPersonas();
    cargarLibrosDisponibles();
    renderizarPrestamos();
});