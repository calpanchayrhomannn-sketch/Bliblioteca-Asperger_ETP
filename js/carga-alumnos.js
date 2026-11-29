document.addEventListener('DOMContentLoaded', () => {
    const formularioMonitor = document.getElementById('formulario-registro');
    const cuerpoTablaMonitor = document.getElementById('cuerpo-tabla-registros');
    const buscadorMonitor = document.getElementById('buscador-registro');
    const btnGuardarTexto = document.querySelector('#btn-guardar .texto-boton');
    const botonesFiltroMonitor = document.querySelectorAll('.btn-filtro');
    const radiosTipo = document.querySelectorAll('input[name="tipo-registro"]');
    const camposCursoDivision = document.getElementById('campos-curso-division');
    const inputCurso = document.getElementById('curso');
    const inputDivision = document.getElementById('division');

    const CLAVE_MONITOR = 'monitor_registros_biblioteca_etp';

    const registrosBaseMonitor = [
        { id: 1001, tipo: 'Alumno/a', dni: '45812390', nombre: 'Valentín', apellido: 'Mamani', sexo: 'Masculino', correo: 'valentin.mamani@etp.edu.ar', telefono: '3884120911', curso: '1°', division: '2ª' },
        { id: 1002, tipo: 'Alumno/a', dni: '46109482', nombre: 'Sofía', apellido: 'Quispe', sexo: 'Femenino', correo: 'sofia.quispe@etp.edu.ar', telefono: '3884551023', curso: '1°', division: '5ª' },
        { id: 1003, tipo: 'Alumno/a', dni: '45329811', nombre: 'Mateo', apellido: 'Tolaba', sexo: 'Masculino', correo: 'mateo.tolaba@etp.edu.ar', telefono: '3884893310', curso: '2°', division: '1ª' },
        { id: 1004, tipo: 'Alumno/a', dni: '45904122', nombre: 'Camila', apellido: 'Cruz', sexo: 'Femenino', correo: 'camila.cruz@etp.edu.ar', telefono: '3884237745', curso: '2°', division: '4ª' },
        { id: 1005, tipo: 'Alumno/a', dni: '44781205', nombre: 'Lucas', apellido: 'Choque', sexo: 'Masculino', correo: 'lucas.choque@etp.edu.ar', telefono: '3884601982', curso: '3°', division: '3ª' },
        { id: 1006, tipo: 'Alumno/a', dni: '44915630', nombre: 'Martina', apellido: 'Flores', sexo: 'Femenino', correo: 'martina.flores@etp.edu.ar', telefono: '3884772109', curso: '3°', division: '4ª' },
        { id: 1007, tipo: 'Alumno/a', dni: '44120987', nombre: 'Joaquín', apellido: 'Vilte', sexo: 'Masculino', correo: 'joaquin.vilte@etp.edu.ar', telefono: '3884318840', curso: '4°', division: '2ª' },
        { id: 1008, tipo: 'Alumno/a', dni: '43890412', nombre: 'Agustina', apellido: 'Soriano', sexo: 'Femenino', correo: 'agustina.soriano@etp.edu.ar', telefono: '3884945127', curso: '5°', division: '1ª' },
        { id: 1009, tipo: 'Alumno/a', dni: '43512764', nombre: 'Franco', apellido: 'Aramayo', sexo: 'Masculino', correo: 'franco.aramayo@etp.edu.ar', telefono: '3884186632', curso: '5°', division: '3ª' },
        { id: 1010, tipo: 'Alumno/a', dni: '42987315', nombre: 'Lucía', apellido: 'Condorí', sexo: 'Femenino', correo: 'lucia.condori@etp.edu.ar', telefono: '3884509921', curso: '6°', division: '2ª' },
        { id: 2001, tipo: 'Profesor/a', dni: '28451902', nombre: 'Carlos', apellido: 'Mendoza', sexo: 'Masculino', correo: 'carlos.mendoza@etp.edu.ar', telefono: '3884701122', curso: '', division: '' },
        { id: 2002, tipo: 'Profesor/a', dni: '30198445', nombre: 'Valeria', apellido: 'Ríos', sexo: 'Femenino', correo: 'valeria.rios@etp.edu.ar', telefono: '3884812233', curso: '', division: '' },
        { id: 2003, tipo: 'Profesor/a', dni: '27654321', nombre: 'Héctor', apellido: 'Salazar', sexo: 'Masculino', correo: 'hector.salazar@etp.edu.ar', telefono: '3884923344', curso: '', division: '' },
        { id: 2004, tipo: 'Profesor/a', dni: '31876540', nombre: 'Patricia', apellido: 'Vargas', sexo: 'Femenino', correo: 'patricia.vargas@etp.edu.ar', telefono: '3884634455', curso: '', division: '' }
    ];

    let registrosMonitor = iniciarMonitorRegistros();
    let indiceEdicionMonitor = null;
    let filtroActualMonitor = 'todos';

    function iniciarMonitorRegistros() {
        const almacenados = localStorage.getItem(CLAVE_MONITOR);
        if (!almacenados) {
            localStorage.setItem(CLAVE_MONITOR, JSON.stringify(registrosBaseMonitor));
            return [...registrosBaseMonitor];
        }

        const parsed = JSON.parse(almacenados);
        if (!Array.isArray(parsed) || parsed.length === 0) {
            localStorage.setItem(CLAVE_MONITOR, JSON.stringify(registrosBaseMonitor));
            return [...registrosBaseMonitor];
        }

        return parsed;
    }

    function guardarMonitorStorage() {
        localStorage.setItem(CLAVE_MONITOR, JSON.stringify(registrosMonitor));
    }

    function actualizarCamposCursoDivision() {
        const tipoSeleccionado = document.querySelector('input[name="tipo-registro"]:checked');
        const esProfesor = tipoSeleccionado && tipoSeleccionado.value === 'Profesor/a';

        if (esProfesor) {
            camposCursoDivision.style.display = 'none';
            inputCurso.required = false;
            inputDivision.required = false;
            inputCurso.value = '';
            inputDivision.value = '';
        } else {
            camposCursoDivision.style.display = '';
            inputCurso.required = true;
            inputDivision.required = true;
        }
    }

    radiosTipo.forEach((radio) => {
        radio.addEventListener('change', actualizarCamposCursoDivision);
    });

    function renderizarMonitor(lista = registrosMonitor) {
        cuerpoTablaMonitor.innerHTML = '';

        lista.forEach((registro) => {
            const indiceReal = registrosMonitor.findIndex((item) => item.id === registro.id);
            const esProfesor = registro.tipo === 'Profesor/a';
            const textoCurso = esProfesor || !registro.curso ? '-' : registro.curso;
            const textoDivision = esProfesor || !registro.division ? '-' : registro.division;
            const fila = document.createElement('tr');

            fila.innerHTML = `
                <td>${registro.tipo}</td>
                <td>${registro.dni}</td>
                <td>${registro.nombre}</td>
                <td>${registro.apellido}</td>
                <td>${registro.sexo}</td>
                <td>${registro.correo}</td>
                <td>${registro.telefono}</td>
                <td>${textoCurso}</td>
                <td>${textoDivision}</td>
                <td>
                    <button type="button" class="btn-accion btn-editar" data-indice="${indiceReal}">Editar</button>
                    <button type="button" class="btn-accion btn-eliminar" data-indice="${indiceReal}">Eliminar</button>
                </td>
            `;

            cuerpoTablaMonitor.appendChild(fila);
        });
    }

    function filtrarMonitor() {
        const texto = buscadorMonitor.value.toLowerCase().trim();

        const filtrados = registrosMonitor.filter((registro) => {
            const coincideTipo = filtroActualMonitor === 'todos' || registro.tipo === filtroActualMonitor;
            const coincideTexto =
                !texto ||
                registro.dni.toLowerCase().includes(texto) ||
                registro.apellido.toLowerCase().includes(texto);

            return coincideTipo && coincideTexto;
        });

        renderizarMonitor(filtrados);
    }

    botonesFiltroMonitor.forEach((boton) => {
        boton.addEventListener('click', () => {
            botonesFiltroMonitor.forEach((btn) => btn.classList.remove('activo'));
            boton.classList.add('activo');
            filtroActualMonitor = boton.dataset.filtro;
            filtrarMonitor();
        });
    });

    formularioMonitor.addEventListener('submit', (evento) => {
        evento.preventDefault();

        const tipoSeleccionado = document.querySelector('input[name="tipo-registro"]:checked');
        const sexoSeleccionado = document.querySelector('input[name="sexo"]:checked');
        const tipoValor = tipoSeleccionado ? tipoSeleccionado.value : '';
        const esProfesor = tipoValor === 'Profesor/a';

        const nuevoRegistro = {
            id: indiceEdicionMonitor !== null ? registrosMonitor[indiceEdicionMonitor].id : Date.now(),
            tipo: tipoValor,
            sexo: sexoSeleccionado ? sexoSeleccionado.value : '',
            dni: document.getElementById('dni').value.trim(),
            nombre: document.getElementById('nombre').value.trim(),
            apellido: document.getElementById('apellido').value.trim(),
            correo: document.getElementById('correo').value.trim(),
            telefono: document.getElementById('telefono').value.trim(),
            curso: esProfesor ? '' : inputCurso.value.trim(),
            division: esProfesor ? '' : inputDivision.value.trim()
        };

        if (indiceEdicionMonitor !== null) {
            registrosMonitor[indiceEdicionMonitor] = nuevoRegistro;
            indiceEdicionMonitor = null;
            btnGuardarTexto.textContent = 'Guardar';
        } else {
            registrosMonitor.push(nuevoRegistro);
        }

        guardarMonitorStorage();
        filtrarMonitor();
        formularioMonitor.reset();
        actualizarCamposCursoDivision();
    });

    formularioMonitor.addEventListener('reset', () => {
        indiceEdicionMonitor = null;
        btnGuardarTexto.textContent = 'Guardar';
        setTimeout(actualizarCamposCursoDivision, 0);
    });

    cuerpoTablaMonitor.addEventListener('click', (evento) => {
        const boton = evento.target.closest('button');
        if (!boton) return;

        const indice = Number(boton.dataset.indice);

        if (boton.classList.contains('btn-eliminar')) {
            registrosMonitor.splice(indice, 1);
            guardarMonitorStorage();
            filtrarMonitor();
        }

        if (boton.classList.contains('btn-editar')) {
            const registro = registrosMonitor[indice];
            indiceEdicionMonitor = indice;

            const radioTipo = document.querySelector(`input[name="tipo-registro"][value="${registro.tipo}"]`);
            if (radioTipo) radioTipo.checked = true;

            const radioSexo = document.querySelector(`input[name="sexo"][value="${registro.sexo}"]`);
            if (radioSexo) radioSexo.checked = true;

            actualizarCamposCursoDivision();

            document.getElementById('dni').value = registro.dni;
            document.getElementById('nombre').value = registro.nombre;
            document.getElementById('apellido').value = registro.apellido;
            document.getElementById('correo').value = registro.correo;
            document.getElementById('telefono').value = registro.telefono;
            inputCurso.value = registro.tipo === 'Profesor/a' ? '' : registro.curso;
            inputDivision.value = registro.tipo === 'Profesor/a' ? '' : registro.division;

            btnGuardarTexto.textContent = 'Actualizar';
            formularioMonitor.scrollIntoView({ behavior: 'smooth' });
        }
    });

    buscadorMonitor.addEventListener('input', filtrarMonitor);

    actualizarCamposCursoDivision();
    filtrarMonitor();
});
