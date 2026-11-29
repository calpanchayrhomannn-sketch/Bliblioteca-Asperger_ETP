const CLAVE_CATALOGO = "catalogo_libros_biblioteca_etp";

function generarCodigosIniciales(prefijo, cantidad) {
    const codigos = [];
    for (let i = 1; i <= cantidad; i++) {
        codigos.push(`${prefijo}-${String(i).padStart(2, "0")}`);
    }
    return codigos;
}

const librosPorDefecto = [
    {
        id: 1,
        titulo: "Fundamentos de Programación en Java",
        autor: "Luis Joyanes Aguilar",
        categoria: "Informática y Programación",
        anio: 2020,
        codigos: generarCodigosIniciales("INF-001", 5)
    },
    {
        id: 2,
        titulo: "Sistemas de Bases de Datos: Diseño y SQL",
        autor: "Ramez Elmasri",
        categoria: "Informática y Programación",
        anio: 2019,
        codigos: generarCodigosIniciales("INF-002", 5)
    },
    {
        id: 3,
        titulo: "Redes de Computadoras y Protocolos TCP/IP",
        autor: "Andrew S. Tanenbaum",
        categoria: "Informática y Programación",
        anio: 2021,
        codigos: generarCodigosIniciales("INF-003", 5)
    },
    {
        id: 4,
        titulo: "Principios de Electrónica Analógica y Digital",
        autor: "Albert Paul Malvino",
        categoria: "Electrónica y Automatización",
        anio: 2018,
        codigos: generarCodigosIniciales("ELE-001", 5)
    },
    {
        id: 5,
        titulo: "Autómatas Programables (PLC) y Automatización",
        autor: "Josep Balcells",
        categoria: "Electrónica y Automatización",
        anio: 2020,
        codigos: generarCodigosIniciales("ELE-002", 5)
    },
    {
        id: 6,
        titulo: "Máquinas Eléctricas y Accionamientos",
        autor: "Stephen J. Chapman",
        categoria: "Electromecánica",
        anio: 2017,
        codigos: generarCodigosIniciales("ELM-001", 5)
    },
    {
        id: 7,
        titulo: "Tecnología Mecánica y Procesos de Taller",
        autor: "A. L. Casillas",
        categoria: "Electromecánica",
        anio: 2016,
        codigos: generarCodigosIniciales("ELM-002", 5)
    },
    {
        id: 8,
        titulo: "Dibujo Técnico Industrial y Diseño CAD 2D/3D",
        autor: "Jesús Félez",
        categoria: "Construcciones y CAD",
        anio: 2021,
        codigos: generarCodigosIniciales("CAD-001", 5)
    },
    {
        id: 9,
        titulo: "Manual de AutoCAD y Modelado Paramétrico",
        autor: "Autodesk Press",
        categoria: "Construcciones y CAD",
        anio: 2023,
        codigos: generarCodigosIniciales("CAD-002", 5)
    },
    {
        id: 10,
        titulo: "Compendio de Normas IRAM de Dibujo Tecnológico",
        autor: "Instituto IRAM",
        categoria: "Manuales y Normas Técnicas",
        anio: 2022,
        codigos: generarCodigosIniciales("NOR-001", 5)
    }
];

const librosAgregados = [];

let catalogoVisible = [];
let idLibroActivo = null;

function construirCatalogoDesdeRegistros() {
    const guardado = localStorage.getItem(CLAVE_CATALOGO);
    if (guardado) {
        const parsed = JSON.parse(guardado);
        if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
        }
    }

    const combinados = [...librosAgregados, ...librosPorDefecto];
    const inicial = combinados.map((libro) => ({
        ...libro,
        codigos: [...libro.codigos]
    }));
    localStorage.setItem(CLAVE_CATALOGO, JSON.stringify(inicial));
    return inicial;
}

function guardarCatalogoStorage() {
    localStorage.setItem(CLAVE_CATALOGO, JSON.stringify(catalogoVisible));
}

const formularioLibro = document.getElementById("formulario-libro");
const grillaLibros = document.getElementById("grilla-libros");
const contadorLibros = document.getElementById("contador-libros");
const buscadorLibros = document.getElementById("buscador-libros");
const filtroCategoria = document.getElementById("filtro-categoria");
const enlacesCategoriaMenu = document.querySelectorAll("[data-categoria]");

const modalCodigos = document.getElementById("modal-codigos");
const modalTituloLibro = document.getElementById("modal-titulo-libro");
const modalSubtituloLibro = document.getElementById("modal-subtitulo-libro");
const cuerpoTablaCodigos = document.getElementById("cuerpo-tabla-codigos");
const botonCerrarModal = document.getElementById("boton-cerrar-modal");
const formularioNuevoCodigo = document.getElementById("formulario-nuevo-codigo");
const codigoEjemplarNuevo = document.getElementById("codigo-ejemplar-nuevo");

function codigoYaExiste(codigoBuscado) {
    const limpio = codigoBuscado.trim().toUpperCase();
    return catalogoVisible.some((libro) =>
        libro.codigos.some((cod) => cod.toUpperCase() === limpio)
    );
}

function mostrarLibros() {
    const texto = buscadorLibros.value.toLowerCase().trim();
    const categoria = filtroCategoria.value;

    const filtrados = catalogoVisible.filter((libro) => {
        const coincideCodigo = libro.codigos.some((cod) =>
            cod.toLowerCase().includes(texto)
        );
        const coincideTexto =
            libro.titulo.toLowerCase().includes(texto) ||
            libro.autor.toLowerCase().includes(texto) ||
            coincideCodigo;
        const coincideCategoria =
            categoria === "Todas" || libro.categoria === categoria;
        return coincideTexto && coincideCategoria;
    });

    contadorLibros.textContent = filtrados.length;
    grillaLibros.innerHTML = "";

    if (filtrados.length === 0) {
        grillaLibros.innerHTML = `<p class="mensaje-vacio">No se encontraron libros con ese criterio.</p>`;
        return;
    }

    filtrados.forEach((libro) => {
        const totalEjemplares = libro.codigos.length;
        const chipsCodigos = libro.codigos
            .map((cod) => `<span class="etiqueta-codigo">${cod}</span>`)
            .join("");

        const tarjeta = document.createElement("article");
        tarjeta.classList.add("tarjeta-libro");

        tarjeta.innerHTML = `
            <div>
                <div class="cabecera-tarjeta">
                    <span class="etiqueta-categoria">${libro.categoria}</span>
                    <span class="estado-libro">${totalEjemplares} ej.</span>
                </div>
                <h3 class="titulo-libro">${libro.titulo}</h3>
                <p class="dato-libro"><strong>Autor:</strong> ${libro.autor}</p>
                <p class="dato-libro"><strong>Año:</strong> ${libro.anio}</p>
                <div class="lista-codigos-resumen">${chipsCodigos}</div>
            </div>
            <div class="acciones-tarjeta">
                <button type="button" class="boton-estado" onclick="abrirModalCodigos(${libro.id})">
                    Ver / Agregar códigos
                </button>
                <button type="button" class="boton-eliminar" onclick="eliminarLibro(${libro.id})">
                    Eliminar
                </button>
            </div>
        `;

        grillaLibros.appendChild(tarjeta);
    });
}

formularioLibro.addEventListener("submit", function (evento) {
    evento.preventDefault();

    const titulo = document.getElementById("titulo-libro").value.trim();
    const autor = document.getElementById("autor-libro").value.trim();
    const categoria = document.getElementById("categoria-libro").value;
    const anio = parseInt(document.getElementById("anio-libro").value, 10);
    const codigoBase = document.getElementById("codigo-libro").value.trim().toUpperCase();
    const cantidad = parseInt(document.getElementById("cantidad-ejemplares").value, 10) || 1;

    const nuevosCodigos = [];
    for (let i = 1; i <= cantidad; i++) {
        const codigoGenerado = `${codigoBase}-${String(i).padStart(2, "0")}`;
        if (codigoYaExiste(codigoGenerado)) {
            alert(`El código ${codigoGenerado} ya está registrado. Usa otro código base.`);
            return;
        }
        nuevosCodigos.push(codigoGenerado);
    }

    const nuevoLibro = {
        id: Date.now(),
        titulo,
        autor,
        categoria,
        anio,
        codigos: nuevosCodigos
    };

    librosAgregados.unshift(nuevoLibro);
    catalogoVisible.unshift({
        ...nuevoLibro,
        codigos: [...nuevoLibro.codigos]
    });

    guardarCatalogoStorage();
    mostrarLibros();
    formularioLibro.reset();
    document.getElementById("cantidad-ejemplares").value = 5;
});

function abrirModalCodigos(idLibro) {
    idLibroActivo = idLibro;
    renderizarTablaCodigos();
    modalCodigos.classList.remove("oculto");
}

function renderizarTablaCodigos() {
    const libro = catalogoVisible.find((l) => l.id === idLibroActivo);
    if (!libro) return;

    modalTituloLibro.textContent = libro.titulo;
    modalSubtituloLibro.textContent = `${libro.autor} • ${libro.categoria} (${libro.codigos.length} ejemplares)`;
    cuerpoTablaCodigos.innerHTML = "";

    libro.codigos.forEach((codigo, indice) => {
        const fila = document.createElement("tr");
        fila.innerHTML = `
            <td><strong>${codigo}</strong></td>
            <td>
                <button type="button" class="boton-eliminar" onclick="quitarCodigo(${indice})">
                    Quitar código
                </button>
            </td>
        `;
        cuerpoTablaCodigos.appendChild(fila);
    });
}

formularioNuevoCodigo.addEventListener("submit", function (evento) {
    evento.preventDefault();
    const libro = catalogoVisible.find((l) => l.id === idLibroActivo);
    if (!libro) return;

    const nuevoCod = codigoEjemplarNuevo.value.trim().toUpperCase();
    if (!nuevoCod) return;

    if (codigoYaExiste(nuevoCod)) {
        alert(`El código "${nuevoCod}" ya existe en el catálogo.`);
        return;
    }

    libro.codigos.push(nuevoCod);
    guardarCatalogoStorage();
    codigoEjemplarNuevo.value = "";
    renderizarTablaCodigos();
    mostrarLibros();
});

function quitarCodigo(indice) {
    const libro = catalogoVisible.find((l) => l.id === idLibroActivo);
    if (!libro) return;

    if (libro.codigos.length === 1) {
        alert("Debe quedar al menos un código de ejemplar o puedes eliminar el libro.");
        return;
    }

    libro.codigos.splice(indice, 1);
    guardarCatalogoStorage();
    renderizarTablaCodigos();
    mostrarLibros();
}

function eliminarLibro(id) {
    catalogoVisible = catalogoVisible.filter((l) => l.id !== id);
    guardarCatalogoStorage();
    mostrarLibros();
}

botonCerrarModal.addEventListener("click", function () {
    modalCodigos.classList.add("oculto");
    idLibroActivo = null;
});

modalCodigos.addEventListener("click", function (evento) {
    if (evento.target === modalCodigos) {
        modalCodigos.classList.add("oculto");
        idLibroActivo = null;
    }
});

buscadorLibros.addEventListener("input", mostrarLibros);
filtroCategoria.addEventListener("change", mostrarLibros);

enlacesCategoriaMenu.forEach((enlace) => {
    enlace.addEventListener("click", function () {
        const cat = this.getAttribute("data-categoria");
        if (cat) {
            filtroCategoria.value = cat;
            mostrarLibros();
        }
    });
});

catalogoVisible = construirCatalogoDesdeRegistros();
mostrarLibros();