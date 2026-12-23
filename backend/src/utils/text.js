// Compartido por contentFilters.js (detección de afiliados/lotería/IA-dev)
// y rss.service.js (comparación de titulares): minúsculas + quitar tildes,
// para que "café" y "cafe" (o "Política" y "politica") cuenten como la
// misma palabra al comparar texto. Una sola implementación evita que las
// dos fuentes de matching diverjan si algún día se ajusta este detalle.
export function normalizeAccents(text) {
  return (text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

// Parámetro de query como texto recortado a `max` caracteres. Las keys de
// caché y las llamadas a APIs externas se construyen con esto, así que un
// titular de 50.000 caracteres no debe llegar tan lejos.
export function queryParam(value, max) {
  return String(value ?? "").trim().slice(0, max);
}

// URLs que llegan de RSS/GNews/Fact Check se pintan como <a href> e <img
// src> en el navegador: solo se aceptan http(s), para que un feed nunca
// pueda colar un "javascript:..." ejecutable al hacer clic.
export function safeUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}
