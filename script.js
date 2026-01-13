const API_URL = "https://script.google.com/macros/s/AKfycbzBThdzonvOGijKEdfyvnxWI4TYfG-5BYdq2vTfJD9HucIBVMX_PK6a52Nu-C74afmG3g/exec";

let datosOriginales = [];

fetch(API_URL)
  .then(res => res.json())
  .then(data => {
    datosOriginales = ordenarPorFecha(data);
    renderAgenda(datosOriginales);
  });

/* =========================
   UTILIDADES
========================= */

function formatearFecha(fechaISO) {
  if (!fechaISO) return "";

  const fecha = new Date(fechaISO);
  return fecha.toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric"
  });
}

function obtenerMes(fechaISO) {
  const fecha = new Date(fechaISO);
  return fecha.toLocaleDateString("es-ES", { month: "long" });
}

function ordenarPorFecha(data) {
  return data.sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
}

function contieneTexto(item, texto) {
  const valores = Object.values(item).join(" ").toLowerCase();
  return valores.includes(texto);
}

function resaltarTexto(texto, busqueda) {
  if (!busqueda) return texto;

  const regex = new RegExp(`(${busqueda})`, "gi");
  return texto.replace(regex, `<span class="highlight">$1</span>`);
}

/* =========================
   RENDER
========================= */

function renderAgenda(data, filtro = "") {
  const agenda = document.getElementById("agenda");
  agenda.innerHTML = "";

  let mesActual = "";

  data.forEach(item => {
    if (filtro && !contieneTexto(item, filtro)) return;

    const mes = obtenerMes(item.fecha).toUpperCase();

    if (mes !== mesActual) {
      mesActual = mes;
      const title = document.createElement("h3");
      title.className = "month-title";
      title.textContent = mes;
      agenda.appendChild(title);
    }

    const card = document.createElement("details");
    card.className = "card";

    const summary = document.createElement("summary");
    summary.innerHTML = `
      <span class="date">${formatearFecha(item.fecha)}</span>
      <span class="title">${item.culto || ""}</span>
    `;

    const content = document.createElement("div");
    content.className = "content";

    content.innerHTML = `
      <p><strong>Voz 1:</strong> ${resaltarTexto(item["voz 1"] || "", filtro)}</p>
      <p><strong>Voz 2:</strong> ${resaltarTexto(item["voz 2"] || "", filtro)}</p>
      <p><strong>Voz 3:</strong> ${resaltarTexto(item["voz 3"] || "", filtro)}</p>
      <p><strong>Alabanza:</strong> ${resaltarTexto(item.alabanza || "", filtro)}</p>
      <p><strong>Piano:</strong> ${resaltarTexto(item.piano || "", filtro)}</p>
      <p><strong>Bajo:</strong> ${resaltarTexto(item.bajo || "", filtro)}</p>
      <p><strong>Batería:</strong> ${resaltarTexto(item["batería"] || "", filtro)}</p>
    `;

    card.appendChild(summary);
    card.appendChild(content);
    agenda.appendChild(card);
  });
}

/* =========================
   BUSCADOR
========================= */

document.getElementById("search").addEventListener("input", e => {
  const texto = e.target.value.trim().toLowerCase();
  renderAgenda(datosOriginales, texto);
});
