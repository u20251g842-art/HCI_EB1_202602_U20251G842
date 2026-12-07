// Datos de las unidades de transporte público
const unidadesBuses = [
  {
    nombre: "Expreso Ciudad 104",
    placa: "ABC-412",
    colorNombre: "Azul",
    colorHex: "#1D4ED8",
    escalerasElectricas: true,
    espacioCochesSillas: true,
    tiempo: "4 min",
    km: "4.2 km"
  },
  {
    nombre: "Línea Verde 208",
    placa: "XYZ-890",
    colorNombre: "Verde",
    colorHex: "#15803D",
    escalerasElectricas: true,
    espacioCochesSillas: true,
    tiempo: "8 min",
    km: "4.2 km"
  },
  {
    nombre: "Ruta Norte 315",
    placa: "MNO-123",
    colorNombre: "Naranja",
    colorHex: "#C2410C",
    escalerasElectricas: false,
    espacioCochesSillas: false,
    tiempo: "12 min",
    km: "4.5 km"
  }
];

let segmentoActual = 1;
let vozActiva = false;

function renderizarBuses() {
  const contenedor = document.getElementById("contenedor-buses");
  contenedor.innerHTML = "";

  // En segmento 3 priorizamos primero las unidades 100% accesibles y sin tecnicismos
  const lista = segmentoActual === 3
    ? [...unidadesBuses].sort((a, b) => (b.escalerasElectricas && b.espacioCochesSillas) - (a.escalerasElectricas && a.espacioCochesSillas))
    : unidadesBuses;

  lista.forEach((bus) => {
    const textoEscalera = bus.escalerasElectricas
      ? "Escaleras eléctricas: Funcionando"
      : "Escaleras eléctricas: Fuera de servicio";

    const textoEspacio = bus.espacioCochesSillas
      ? "Espacio sillas / coche bebé: Disponible"
      : "Espacio sillas / coche bebé: Ocupado";

    const card = document.createElement("article");
    card.className = "tarjeta-bus";
    card.style.borderLeftColor = bus.colorHex;

    card.innerHTML = `
      <div class="bus-cabecera">
        <span class="bus-nombre">${bus.nombre} (${bus.colorNombre})</span>
        <span class="bus-placa">Placa: ${bus.placa}</span>
      </div>
      <div class="bus-metricas">
        <span>Llega en: ${bus.tiempo}</span>
        <span>Recorrido: ${bus.km}</span>
      </div>
      <div class="estado-accesibilidad">
        <div class="insignia ${bus.escalerasElectricas ? "insignia-ok" : "insignia-no"}">
          ${textoEscalera}
        </div>
        <div class="insignia ${bus.espacioCochesSillas ? "insignia-ok" : "insignia-no"}">
          ${textoEspacio}
        </div>
      </div>
    `;
    contenedor.appendChild(card);
  });
}

function cambiarSegmento(num) {
  segmentoActual = num;

  // Actualizar estado visual de pestañas
  [1, 2, 3].forEach((i) => {
    document.getElementById(`tab-${i}`).setAttribute("aria-selected", i === num ? "true" : "false");
  });

  const vistaBuses = document.getElementById("vista-buses");
  const vistaCiclista = document.getElementById("vista-ciclista");
  const titulo = document.getElementById("titulo-pantalla");
  const desc = document.getElementById("desc-pantalla");
  const btnAccion = document.getElementById("btn-principal-accion");
  const confirmacion = document.getElementById("mensaje-confirmacion");

  confirmacion.classList.add("oculto");
  document.body.classList.toggle("modo-accesible", num === 3);

  if (num === 1) {
    titulo.textContent = "Transporte Público Ciudadano";
    desc.textContent = "Consulta buses por color y placa, tiempos de llegada, escaleras eléctricas y espacio disponible.";
    vistaBuses.classList.remove("oculto");
    vistaCiclista.classList.add("oculto");
    btnAccion.textContent = "Confirmar pago y reservar viaje";
    renderizarBuses();
  } else if (num === 2) {
    titulo.textContent = "Ruta Segura en Bicicleta o Caminata";
    desc.textContent = "Visualiza iluminación y seguridad de la zona. Activa el audio automático para giros y cruces.";
    vistaBuses.classList.add("oculto");
    vistaCiclista.classList.remove("oculto");
    btnAccion.textContent = "Iniciar recorrido con guía de voz";
  } else if (num === 3) {
    titulo.textContent = "Viaje Fácil (Adulto Mayor y Coches de Bebé)";
    desc.textContent = "Mostramos primero los buses con escaleras eléctricas activas y lugar libre para sillas o coches.";
    vistaBuses.classList.remove("oculto");
    vistaCiclista.classList.add("oculto");
    btnAccion.textContent = "Reservar asiento preferente y espacio";
    renderizarBuses();
  }
}

function actualizarRuta(evento) {
  evento.preventDefault();
  const inicio = document.getElementById("select-inicio").value;
  const destino = document.getElementById("select-destino").value;

  document.getElementById("subtitulo-mapa").textContent = `Ruta: ${inicio} → ${destino}`;
  document.getElementById("etiqueta-etapa").textContent = "Etapa: Durante el recorrido";

  // Simulación simple de cambio de distancia y tiempo según selección
  const distancias = {
    "Plaza Central-Parque Metropolitano": { tiempo: "6 min", km: "4.2 km" },
    "Estación Norte-Mercado Municipal": { tiempo: "9 min", km: "5.8 km" },
    "Hospital General-Terminal Sur": { tiempo: "11 min", km: "6.4 km" }
  };

  const clave = `${inicio}-${destino}`;
  const datos = distancias[clave] || { tiempo: "7 min", km: "4.9 km" };

  document.getElementById("dato-tiempo").textContent = datos.tiempo;
  document.getElementById("dato-km").textContent = datos.km;

  if (segmentoActual === 2 && vozActiva) {
    hablar(`Ruta actualizada desde ${inicio} hasta ${destino}. Distancia total ${datos.km}.`);
  }
}

function hablar(mensaje) {
  document.getElementById("texto-voz").textContent = `Reproduciendo audio: "${mensaje}"`;
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    const locucion = new SpeechSynthesisUtterance(mensaje);
    locucion.lang = "es-ES";
    window.speechSynthesis.speak(locucion);
  }
}

function alternarVoz() {
  vozActiva = !vozActiva;
  const btn = document.getElementById("btn-voz");
  if (vozActiva) {
    btn.textContent = "Detener Guía de Voz";
    hablar("Modo voz activado. Te avisaré antes de cada giro o cruce de pista.");
  } else {
    btn.textContent = "Activar Guía de Voz";
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    document.getElementById("texto-voz").textContent = "Guía de voz pausada.";
  }
}

function confirmarAccion() {
  const box = document.getElementById("mensaje-confirmacion");
  const inicio = document.getElementById("select-inicio").value;
  const destino = document.getElementById("select-destino").value;

  document.getElementById("etiqueta-etapa").textContent = "Etapa: Llegada y confirmación";
  document.getElementById("dato-estado").textContent = "Confirmado";
  box.classList.remove("oculto");

  if (segmentoActual === 1) {
    box.textContent = `Pago confirmado (Saldo actualizado). Reserva lista para abordar en ${inicio} rumbo a ${destino}.`;
  } else if (segmentoActual === 2) {
    box.textContent = `Recorrido ciclista iniciado hacia ${destino}. Iluminación y seguridad verificadas.`;
    if (!vozActiva) alternarVoz();
  } else {
    box.textContent = `Espacio reservado con éxito en bus con escaleras eléctricas activas y lugar para coche/silla desde ${inicio}.`;
  }
}

// Inicialización
renderizarBuses();
