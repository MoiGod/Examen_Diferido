
interface Reservacion {
    id: number;
    cliente: string;
    personas: number;
    zona: "Terraza" | "Interior";
    prioritaria: boolean;
}

let reservaciones: Reservacion[] = [
    { id: 1, cliente: "Carlos Martínez", personas: 6, zona: "Terraza", prioritaria: false },
    { id: 2, cliente: "Ana López", personas: 4, zona: "Interior", prioritaria: false },
    { id: 3, cliente: "María González", personas: 8, zona: "Terraza", prioritaria: true },
    { id: 4, cliente: "José Hernández", personas: 5, zona: "Interior", prioritaria: false }
];

let siguienteId = 5;
let filtroActivo = false;

// BUSCAR ELEMENTOS HTML
function obtenerElemento<T extends HTMLElement>(id: string): T {
    const elemento = document.getElementById(id);

    if (!elemento) {
        throw new Error(`No se encontró el elemento HTML con id="${id}"`);
    }

    return elemento as T;
}

const formulario = obtenerElemento<HTMLFormElement>("formReservacion");
const tabla = obtenerElemento<HTMLTableSectionElement>("tablaReservaciones");

const total = obtenerElemento<HTMLElement>("total");
const totalTerraza = obtenerElemento<HTMLElement>("totalTerraza");
const totalInterior = obtenerElemento<HTMLElement>("totalInterior");

const mensajeAtencion = obtenerElemento<HTMLElement>("mensajeAtencion");
const resultadoBusqueda = obtenerElemento<HTMLElement>("resultadoBusqueda");
const infoFiltro = obtenerElemento<HTMLElement>("infoFiltro");
const sinDatos = obtenerElemento<HTMLElement>("sinDatos");
const comprobaciones = obtenerElemento<HTMLElement>("comprobaciones");
const tituloTabla = obtenerElemento<HTMLElement>("tituloTabla");

const btnAtender = obtenerElemento<HTMLButtonElement>("btnAtender");
const btnBuscar = obtenerElemento<HTMLButtonElement>("btnBuscar");
const btnFiltrar = obtenerElemento<HTMLButtonElement>("btnFiltrar");
const btnMostrarTodos = obtenerElemento<HTMLButtonElement>("btnMostrarTodos");

// MOSTRAR RESERVACIONES
function mostrarReservaciones(lista: Reservacion[]): void {
    tabla.innerHTML = "";

    if (lista.length === 0) {
        sinDatos.innerHTML = `
            <div class="alert alert-light text-center">
                <i class="bi bi-inbox"></i>
                No hay reservaciones para mostrar.
            </div>`;
        return;
    }

    sinDatos.innerHTML = "";

    lista.forEach(r => {
        const fila = document.createElement("tr");

        const id = document.createElement("td");
        id.textContent = `#${r.id}`;

        const cliente = document.createElement("td");
        cliente.textContent = r.cliente;

        const personas = document.createElement("td");
        personas.textContent = `${r.personas} personas`;

        const zona = document.createElement("td");
        zona.textContent = r.zona;

        const prioridad = document.createElement("td");
        prioridad.innerHTML = `
            <span class="${r.prioritaria ? "prioridad" : "normal"}">
                ${r.prioritaria ? "Prioritaria" : "Normal"}
            </span>`;

        fila.append(id, cliente, personas, zona, prioridad);
        tabla.appendChild(fila);
    });
}

// ACTUALIZAR CONTADORES
function actualizarResumen(lista: Reservacion[]): void {
    total.textContent = String(lista.length);

    totalTerraza.textContent = String(
        lista.filter(r => r.zona === "Terraza").length
    );

    totalInterior.textContent = String(
        lista.filter(r => r.zona === "Interior").length
    );
}

// FUNCIÓN TIPADA REUTILIZABLE
function contarGruposGrandes(
    lista: Reservacion[],
    minimo: number
): number {
    return lista.filter(r => r.personas >= minimo).length;
}

// COMPROBACIÓN FINAL
function actualizarComprobaciones(): void {
    const gruposCinco = contarGruposGrandes(reservaciones, 5);
    const gruposOcho = contarGruposGrandes(reservaciones, 8);

    const gruposTerraza = reservaciones.filter(
        r => r.zona === "Terraza" && r.personas >= 5
    );

    const filtroVacio = reservaciones.filter(
        r => r.zona === "Interior" && r.personas >= 10
    );

    comprobaciones.innerHTML = `
        <div class="comprobacion-item">
            <strong>Reservaciones pendientes:</strong> ${reservaciones.length}
        </div>
        <div class="comprobacion-item">
            <strong>Grupos de 5 o más:</strong> ${gruposCinco}
        </div>
        <div class="comprobacion-item">
            <strong>Grupos de 8 o más:</strong> ${gruposOcho}
        </div>
        <div class="comprobacion-item">
            <strong>Terraza con 5 o más:</strong> ${gruposTerraza.length}
        </div>
        <div class="comprobacion-item">
            <strong>Filtro sin coincidencias:</strong> ${filtroVacio.length}
        </div>
    `;
}

// ACTUALIZAR PÁGINA
function actualizarPantalla(): void {
    const lista = filtroActivo
        ? reservaciones.filter(r => r.zona === "Terraza" && r.personas >= 5)
        : reservaciones;

    mostrarReservaciones(lista);
    actualizarResumen(reservaciones);
    actualizarComprobaciones();
}

// REGISTRAR RESERVACIÓN
formulario.addEventListener("submit", (event: SubmitEvent) => {
    event.preventDefault();

    const cliente = obtenerElemento<HTMLInputElement>("cliente").value.trim();
    const personas = Number(obtenerElemento<HTMLInputElement>("personas").value);
    const zona = obtenerElemento<HTMLSelectElement>("zona").value;
    const prioritaria = obtenerElemento<HTMLSelectElement>("prioritaria").value === "true";

    if (!cliente || !Number.isInteger(personas) || personas < 1) {
        alert("Ingrese un nombre y una cantidad válida de personas.");
        return;
    }

    const nueva: Reservacion = {
        id: siguienteId++,
        cliente,
        personas,
        zona: zona as "Terraza" | "Interior",
        prioritaria
    };

    if (prioritaria) {
        reservaciones.unshift(nueva);
    } else {
        reservaciones.push(nueva);
    }

    filtroActivo = false;
    formulario.reset();

    mensajeAtencion.innerHTML = `
        <div class="alert alert-success">
            Reservación de ${nueva.cliente} registrada correctamente.
        </div>`;

    tituloTabla.textContent = "Reservaciones pendientes";
    infoFiltro.textContent = "";

    actualizarPantalla();
});

// ATENDER PRIMERA RESERVACIÓN
btnAtender.addEventListener("click", () => {
    const atendida = reservaciones.shift();

    if (atendida) {
        mensajeAtencion.innerHTML = `
            <div class="alert alert-success">
                <strong>Cliente atendido:</strong> ${atendida.cliente}
                <br>ID: ${atendida.id}
            </div>`;
    } else {
        mensajeAtencion.innerHTML = `
            <div class="alert alert-warning">
                No hay reservaciones pendientes.
            </div>`;
    }

    actualizarPantalla();
});

// BUSCAR POR ID
btnBuscar.addEventListener("click", () => {
    const valor = obtenerElemento<HTMLInputElement>("buscarId").value.trim();

    if (!valor || !Number.isInteger(Number(valor)) || Number(valor) < 1) {
        resultadoBusqueda.innerHTML = `
            <div class="alert alert-warning">Ingrese un ID válido.</div>`;
        return;
    }

    const encontrada = reservaciones.find(r => r.id === Number(valor));

    if (encontrada) {
        resultadoBusqueda.innerHTML = `
            <div class="resultado-card">
                <h5>Reservación encontrada</h5>
                <p><strong>ID:</strong> ${encontrada.id}</p>
                <p><strong>Cliente:</strong> ${encontrada.cliente}</p>
                <p><strong>Personas:</strong> ${encontrada.personas}</p>
                <p><strong>Zona:</strong> ${encontrada.zona}</p>
                <p><strong>Tipo:</strong> ${encontrada.prioritaria ? "Prioritaria" : "Normal"}</p>
            </div>`;
    } else {
        resultadoBusqueda.innerHTML = `
            <div class="alert alert-danger">
                No existe una reservación con ID ${valor}.
            </div>`;
    }
});

// FILTRAR TERRAZA Y GRUPOS GRANDES
btnFiltrar.addEventListener("click", () => {
    const cantidadOriginal = reservaciones.length;

    const filtradas = reservaciones.filter(
        r => r.zona === "Terraza" && r.personas >= 5
    );

    filtroActivo = true;
    tituloTabla.textContent = "Grupos grandes en Terraza";

    mostrarReservaciones(filtradas);

    infoFiltro.innerHTML = `
        <div class="resultado-card">
            <p><strong>Coincidencias:</strong> ${filtradas.length}</p>
            <p><strong>Cantidad original:</strong> ${cantidadOriginal}</p>
            <p><strong>Cantidad después de filtrar:</strong> ${reservaciones.length}</p>
            <p>El filtro conserva el arreglo original:
                ${cantidadOriginal === reservaciones.length ? "Sí" : "No"}
            </p>
        </div>`;
});

// MOSTRAR TODAS
btnMostrarTodos.addEventListener("click", () => {
    filtroActivo = false;
    tituloTabla.textContent = "Reservaciones pendientes";
    infoFiltro.textContent = "";
    actualizarPantalla();
});

// INICIAR SISTEMA
actualizarPantalla();

console.log("Sistema iniciado correctamente.");
console.table(reservaciones);
