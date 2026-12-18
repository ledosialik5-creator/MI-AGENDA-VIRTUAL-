
// ==================================
// MI AGENDA DIGITAL
// Sistema de organización personal
// ==================================

// Elementos de la página
const calendario = document.getElementById("diasCalendario");
const mesAnio = document.getElementById("mesAnio");
const formulario = document.getElementById("formulario");
const listaActividades = document.getElementById("listaActividades");

const inputNombre = document.getElementById("nombre");
const inputFecha = document.getElementById("fecha");
const inputHora = document.getElementById("hora");
const inputCategoria = document.getElementById("categoria");
const inputDescripcion = document.getElementById("descripcion");

// Obtener la fecha actual sin problemas de zona horaria
function fechaLocal(fecha) {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");

    return `${anio}-${mes}-${dia}`;
}

// Variables del calendario
let fechaActual = new Date();
let fechaSeleccionada = fechaLocal(fechaActual);

// Recuperar actividades guardadas
let actividades = [];

try {
    actividades = JSON.parse(
        localStorage.getItem("misActividades")
    ) || [];
} catch (error) {
    actividades = [];
}

// Guardar actividades en el navegador
function guardarActividades() {
    localStorage.setItem(
        "misActividades",
        JSON.stringify(actividades)
    );
}

// Mostrar calendario
function mostrarCalendario() {

    calendario.innerHTML = "";

    const anio = fechaActual.getFullYear();
    const mes = fechaActual.getMonth();

    const primerDia = new Date(anio, mes, 1);
    const ultimoDia = new Date(anio, mes + 1, 0);

    const nombresMeses = [
        "Enero", "Febrero", "Marzo",
        "Abril", "Mayo", "Junio",
        "Julio", "Agosto", "Septiembre",
        "Octubre", "Noviembre", "Diciembre"
    ];

    mesAnio.textContent =
        `${nombresMeses[mes]} ${anio}`;

    // Ajustar para que la semana comience el lunes
    let espacios = (primerDia.getDay() + 6) % 7;

    for (let i = 0; i < espacios; i++) {
        const vacio = document.createElement("div");
        vacio.className = "dia vacio";
        calendario.appendChild(vacio);
    }

    // Crear los días del mes
    for (let dia = 1; dia <= ultimoDia.getDate(); dia++) {

        const fecha = new Date(anio, mes, dia);
        const fechaTexto = fechaLocal(fecha);

        const cantidad = actividades.filter(
            actividad => actividad.fecha === fechaTexto
        ).length;

        const elemento = document.createElement("div");
        elemento.className = "dia";
        elemento.textContent = dia;

        if (fechaTexto === fechaSeleccionada) {
            elemento.classList.add("seleccionado");
        }

        if (fechaTexto === fechaLocal(new Date())) {
            elemento.classList.add("hoy");
        }

        if (cantidad > 0) {
            const indicador = document.createElement("small");
            indicador.textContent = `${cantidad} actividad(es)`;
            elemento.appendChild(indicador);
        }

        elemento.addEventListener("click", () => {
            fechaSeleccionada = fechaTexto;
            mostrarCalendario();
            mostrarActividades();
        });

        calendario.appendChild(elemento);
    }
}

// Mostrar las actividades del día seleccionado
function mostrarActividades() {

    inputFecha.value = fechaSeleccionada;

    const fechaBonita = new Date(
        fechaSeleccionada + "T12:00:00"
    );

    document.getElementById("fechaSeleccionada").textContent =
        fechaBonita.toLocaleDateString("es-BO", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    listaActividades.innerHTML = "";

    const actividadesDia = actividades
        .filter(a => a.fecha === fechaSeleccionada)
        .sort((a, b) => a.hora.localeCompare(b.hora));

    if (actividadesDia.length === 0) {
        listaActividades.innerHTML =
            '<p class="mensaje-vacio">No tienes actividades para este día.</p>';
    }

    actividadesDia.forEach(actividad => {

        const tarjeta = document.createElement("div");

        tarjeta.className = "actividad";
        const colores = {
    "Estudio": "estudio",
    "Trabajo": "trabajo",
    "Personal": "personal",
    "Ejercicio": "ejercicio",
    "Otros": "otros"
};

tarjeta.classList.add(
    colores[actividad.categoria] || "otros"
);

        if (actividad.completada) {
            tarjeta.classList.add("completada");
        }

        const titulo = document.createElement("h4");
        titulo.textContent = actividad.nombre;

        const hora = document.createElement("div");
        hora.className = "hora-actividad";
        hora.textContent = "🕒 " + actividad.hora;

        const categoria = document.createElement("p");
        categoria.textContent = `Categoría: ${actividad.categoria}`;

        const descripcion = document.createElement("p");
        descripcion.textContent =
            actividad.descripcion || "Sin descripción";

        const acciones = document.createElement("div");
        acciones.className = "acciones";

        const botonCompletar = document.createElement("button");
        botonCompletar.className = "btn-completar";
        botonCompletar.textContent = actividad.completada
            ? "Reabrir"
            : "Completar";

        botonCompletar.addEventListener("click", () => {
            cambiarEstado(actividad.id);
        });

        const botonEliminar = document.createElement("button");
        botonEliminar.className = "btn-eliminar";
        botonEliminar.textContent = "Eliminar";

        botonEliminar.addEventListener("click", () => {
            eliminarActividad(actividad.id);
        });

        acciones.appendChild(botonCompletar);
        acciones.appendChild(botonEliminar);

        tarjeta.appendChild(titulo);
        tarjeta.appendChild(hora);
        tarjeta.appendChild(categoria);
        tarjeta.appendChild(descripcion);
        tarjeta.appendChild(acciones);

        listaActividades.appendChild(tarjeta);
    });

    actualizarResumen();
}

// Agregar una nueva actividad
formulario.addEventListener("submit", function(evento) {

    evento.preventDefault();

    const nuevaActividad = {
        id: Date.now(),
        nombre: inputNombre.value.trim(),
        fecha: inputFecha.value,
        hora: inputHora.value,
        categoria: inputCategoria.value,
        descripcion: inputDescripcion.value.trim(),
        completada: false
    };

    if (!nuevaActividad.nombre || !nuevaActividad.fecha ||
        !nuevaActividad.hora) {
        alert("Completa los campos obligatorios.");
        return;
    }

    actividades.push(nuevaActividad);

    guardarActividades();

    fechaSeleccionada = nuevaActividad.fecha;

    const partes = fechaSeleccionada.split("-");

    fechaActual = new Date(
        Number(partes[0]),
        Number(partes[1]) - 1,
        1
    );

    formulario.reset();

    mostrarCalendario();
    mostrarActividades();

    alert("¡Actividad agregada correctamente!");
});

// Marcar actividad como completada o pendiente
function cambiarEstado(id) {

    actividades = actividades.map(actividad => {

        if (actividad.id === id) {
            actividad.completada = !actividad.completada;
        }

        return actividad;
    });

    guardarActividades();
    mostrarCalendario();
    mostrarActividades();
}

// Eliminar una actividad
function eliminarActividad(id) {

    if (confirm("¿Deseas eliminar esta actividad?")) {

        actividades = actividades.filter(
            actividad => actividad.id !== id
        );

        guardarActividades();
        mostrarCalendario();
        mostrarActividades();
    }
}

// Actualizar los números del resumen
function actualizarResumen() {

    const total = actividades.length;

    const completadas = actividades.filter(
        actividad => actividad.completada
    ).length;

    const pendientes = total - completadas;

    document.getElementById("totalTareas").textContent = total;
    document.getElementById("pendientes").textContent = pendientes;
    document.getElementById("completadas").textContent = completadas;
}

// Cambiar al mes anterior
document.getElementById("anterior").addEventListener("click", () => {

    fechaActual.setMonth(fechaActual.getMonth() - 1);

    mostrarCalendario();
});

// Cambiar al mes siguiente
document.getElementById("siguiente").addEventListener("click", () => {

    fechaActual.setMonth(fechaActual.getMonth() + 1);

    mostrarCalendario();
});

// Volver al día de hoy
document.getElementById("hoyBtn").addEventListener("click", () => {

    fechaActual = new Date();
    fechaSeleccionada = fechaLocal(fechaActual);

    mostrarCalendario();
    mostrarActividades();
});

// Al elegir otra fecha en el formulario
inputFecha.addEventListener("change", () => {

    if (!inputFecha.value) return;

    fechaSeleccionada = inputFecha.value;

    const partes = fechaSeleccionada.split("-");

    fechaActual = new Date(
        Number(partes[0]),
        Number(partes[1]) - 1,
        1
    );

    mostrarCalendario();
    mostrarActividades();
});

// Iniciar la agenda
mostrarCalendario();
mostrarActividades();

// ==================================
// PERSONALIZAR COLORES DE LA AGENDA
// ==================================

const selectorFondo = document.getElementById("colorFondo");
const selectorTarjetas = document.getElementById("colorTarjetas");
const selectorPrincipal = document.getElementById("colorPrincipal");

// Aplicar los colores
function aplicarColores() {
    document.body.style.backgroundColor = selectorFondo.value;

    document.querySelectorAll(
        ".calendario, .actividades, .tarjeta"
    ).forEach(elemento => {
        elemento.style.backgroundColor = selectorTarjetas.value;
    });

    document.querySelectorAll(
        ".boton-agregar"
    ).forEach(elemento => {
        elemento.style.backgroundColor = selectorPrincipal.value;
    });

    document.querySelectorAll(
        ".calendario-cabecera button"
    ).forEach(elemento => {
        elemento.style.color = selectorPrincipal.value;
    });

    document.documentElement.style.setProperty(
        "--color-principal",
        selectorPrincipal.value
    );

    // Guardar preferencias
    localStorage.setItem("colorFondo", selectorFondo.value);
    localStorage.setItem("colorTarjetas", selectorTarjetas.value);
    localStorage.setItem("colorPrincipal", selectorPrincipal.value);
}

// Recuperar colores guardados
selectorFondo.value =
    localStorage.getItem("colorFondo") || "#f3f6fa";

selectorTarjetas.value =
    localStorage.getItem("colorTarjetas") || "#ffffff";

selectorPrincipal.value =
    localStorage.getItem("colorPrincipal") || "#2878a8";

// Escuchar cambios de color
selectorFondo.addEventListener("input", aplicarColores);
selectorTarjetas.addEventListener("input", aplicarColores);
selectorPrincipal.addEventListener("input", aplicarColores);

// Aplicar configuración inicial
aplicarColores();

// =====================================
// PERSONALIZACIÓN DE LETRAS Y CALENDARIO
// =====================================

const colorLetras = document.getElementById("colorLetras");
const estiloCalendario = document.getElementById("estiloCalendario");
const tamanoCalendario = document.getElementById("tamanoCalendario");

const panelCalendario = document.querySelector(".calendario");

// Aplicar color de letras
function aplicarColorLetras() {

    document.documentElement.style.setProperty(
        "--color-letras",
        colorLetras.value
    );

    localStorage.setItem(
        "colorLetras",
        colorLetras.value
    );
}

// Aplicar estilo del calendario
function aplicarEstiloCalendario() {

    panelCalendario.classList.remove(
        "estilo-clasico",
        "estilo-redondeado",
        "estilo-minimalista",
        "estilo-moderno"
    );

    panelCalendario.classList.add(
        "estilo-" + estiloCalendario.value
    );

    localStorage.setItem(
        "estiloCalendario",
        estiloCalendario.value
    );
}

// Aplicar tamaño de los días
function aplicarTamanoCalendario() {

    panelCalendario.classList.remove(
        "tamano-normal",
        "tamano-grande",
        "tamano-compacto"
    );

    panelCalendario.classList.add(
        "tamano-" + tamanoCalendario.value
    );

    localStorage.setItem(
        "tamanoCalendario",
        tamanoCalendario.value
    );
}

// Recuperar preferencias guardadas
colorLetras.value =
    localStorage.getItem("colorLetras") || "#263449";

estiloCalendario.value =
    localStorage.getItem("estiloCalendario") || "clasico";

tamanoCalendario.value =
    localStorage.getItem("tamanoCalendario") || "normal";

// Escuchar los cambios
colorLetras.addEventListener(
    "input",
    aplicarColorLetras
);

estiloCalendario.addEventListener(
    "change",
    aplicarEstiloCalendario
);

tamanoCalendario.addEventListener(
    "change",
    aplicarTamanoCalendario
);

// Aplicar configuración inicial
aplicarColorLetras();
aplicarEstiloCalendario();
aplicarTamanoCalendario();

// =====================================
// COLOR DEL ENCABEZADO Y MODOS
// DE VISUALIZACIÓN DEL CALENDARIO
// =====================================

const selectorEncabezado =
    document.getElementById("colorEncabezado");

const selectorModo =
    document.getElementById("modoCalendario");

const encabezadoAgenda =
    document.querySelector(".encabezado");

const calendarioAgenda =
    document.querySelector(".calendario");

// Cambiar color del encabezado
function cambiarEncabezado() {
    encabezadoAgenda.style.backgroundColor =
        selectorEncabezado.value;

    localStorage.setItem(
        "colorEncabezado",
        selectorEncabezado.value
    );
}

// Cambiar modo de calendario
function cambiarModoCalendario() {

    calendarioAgenda.classList.remove(
        "modo-clasico",
        "modo-circular",
        "modo-lista"
    );

    calendarioAgenda.classList.add(
        "modo-" + selectorModo.value
    );

    localStorage.setItem(
        "modoCalendario",
        selectorModo.value
    );
}

// Recuperar configuración
selectorEncabezado.value =
    localStorage.getItem("colorEncabezado") || "#172b4d";

selectorModo.value =
    localStorage.getItem("modoCalendario") || "clasico";

// Escuchar cambios
selectorEncabezado.addEventListener(
    "input",
    cambiarEncabezado
);

selectorModo.addEventListener(
    "change",
    cambiarModoCalendario
);

// Aplicar configuración inicial
cambiarEncabezado();
cambiarModoCalendario();
