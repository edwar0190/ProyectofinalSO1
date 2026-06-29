let procesos = [];
let contador = 1;
let seleccionado = -1;
let tiempoGlobal = 0;

const txtNombre = document.getElementById("nombrePrograma");
const txtTiempo = document.getElementById("tiempoProceso");
const txtQuantum = document.getElementById("quantum");

const cuerpoTabla = document.querySelector("#tabla tbody");

const txtEventos = document.getElementById("eventos");
const barra = document.getElementById("progreso");
const actual = document.getElementById("actual");
const lblTiempo = document.getElementById("tiempoGlobal");

document.getElementById("agregar").addEventListener("click", agregarProceso);
document.getElementById("eliminar").addEventListener("click", eliminarProceso);
document.getElementById("ejecutar").addEventListener("click", ejecutarRoundRobin);

function agregarProceso() {

    let nombre = txtNombre.value.trim();
    let tiempo = parseInt(txtTiempo.value);

    if (nombre === "") {
        alert("Ingrese el nombre del programa.");
        return;
    }

    if (isNaN(tiempo) || tiempo <= 0) {
        alert("Ingrese un tiempo válido.");
        return;
    }

    procesos.push({
        id: "P" + contador,
        nombre: nombre,
        total: tiempo,
        restante: tiempo,
        estado: "Listo"
    });

    contador++;

    txtNombre.value = "";
    txtTiempo.value = "";

    actualizarTabla();
}

function eliminarProceso() {

    if (seleccionado === -1) {
        alert("Seleccione un programa.");
        return;
    }

    procesos.splice(seleccionado, 1);

    seleccionado = -1;

    actualizarTabla();
}

function actualizarTabla() {

    cuerpoTabla.innerHTML = "";

    procesos.forEach((p, index) => {

        let fila = document.createElement("tr");

        fila.onclick = function () {
            seleccionado = index;
            actualizarTabla();
        };

        if (index === seleccionado) {
            fila.style.background = "#ffe082";
        }

        let clase = "";

        if (p.estado === "Listo")
            clase = "listo";

        if (p.estado === "Ejecutando")
            clase = "ejecutando";

        if (p.estado === "Terminado")
            clase = "terminado";

        fila.innerHTML = `
            <td>${p.nombre}</td>
            <td>${p.id}</td>
            <td>${p.total}</td>
            <td>${p.restante}</td>
            <td class="${clase}">${p.estado}</td>
        `;

        cuerpoTabla.appendChild(fila);

    });

}

async function ejecutarRoundRobin() {

    let quantum = parseInt(txtQuantum.value);

    if (isNaN(quantum) || quantum <= 0) {
        alert("Ingrese un quantum válido.");
        return;
    }

    if (procesos.length === 0) {
        alert("No existen programas.");
        return;
    }

    tiempoGlobal = 0;

    txtEventos.value = "";

    while (true) {

        let activos = procesos.filter(p => p.restante > 0);

        if (activos.length === 0)
            break;

        for (let proceso of procesos) {

            if (proceso.restante <= 0)
                continue;

            proceso.estado = "Ejecutando";

            actualizarTabla();

            actual.innerHTML = proceso.nombre;

            let porcentaje = ((proceso.total - proceso.restante) / proceso.total) * 100;

            barra.style.width = porcentaje + "%";

            txtEventos.value += "CPU ejecutando " + proceso.nombre + " (" + proceso.id + ")\n";

            await esperar(1000);

            if (proceso.restante > quantum) {

                proceso.restante -= quantum;

                tiempoGlobal += quantum;

                proceso.estado = "Listo";

                txtEventos.value += proceso.nombre + " utilizó " + quantum + " unidades de tiempo.\n";
                txtEventos.value += proceso.nombre + " vuelve al final de la cola.\n\n";

            } else {

                tiempoGlobal += proceso.restante;

                proceso.restante = 0;

                proceso.estado = "Terminado";

                txtEventos.value += proceso.nombre + " terminó su ejecución.\n\n";

            }

            lblTiempo.innerHTML = tiempoGlobal;

            porcentaje = ((proceso.total - proceso.restante) / proceso.total) * 100;

            barra.style.width = porcentaje + "%";

            actualizarTabla();

            txtEventos.scrollTop = txtEventos.scrollHeight;

            await esperar(800);

        }

    }

    actual.innerHTML = "Ninguno";

    barra.style.width = "100%";

    alert("Todos los programas finalizaron.");

}

function esperar(ms) {

    return new Promise(resolve => setTimeout(resolve, ms));

}

actualizarTabla();