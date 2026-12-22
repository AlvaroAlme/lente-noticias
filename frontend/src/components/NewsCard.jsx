import { useState } from "react";
import { motion } from "framer-motion";
import { timeAgo } from "../utils/format.js";

// Una sola tarjeta con variantes de tamaño ("hero" | "wide" | "normal")
// en vez de un componente aparte para la destacada: así el mosaico
// editorial (ver Home.jsx) solo tiene que decidir qué tamaño le toca a
// cada noticia, sin duplicar el marcado ni el hover.
//
// "variants" (opcional) se recibe de Home.jsx para la animación de
// entrada escalonada del mosaico. Es importante que se aplique
// directamente sobre este elemento (el que lleva las clases de tamaño
// news-card-hero/wide/normal) y NO envolviéndolo en un <motion.div>
// aparte: CSS Grid solo respeta grid-column/grid-row en hijos DIRECTOS
// del contenedor grid, así que un wrapper intermedio haría que el
// "span" de la tarjeta destacada se ignorase silenciosamente (ocurrió
// de verdad: todas las tarjetas del mosaico ocupaban 1 sola columna).
export function NewsCard({ article, onOpen, size = "normal", variants }) {
  const ago = timeAgo(article.publishedAt);
  const Heading = size === "hero" || size === "wide" ? "h2" : "h3";
  // Algunas cabeceras protegen sus imágenes contra hotlinking (403 al
  // cargarlas desde otro dominio) — en vez de dejar el icono roto del
  // navegador, ocultamos la imagen y la tarjeta cae a su diseño sin foto.
  const [imgBroken, setImgBroken] = useState(false);

  return (
    // El clic lo recibe un <button> real dentro del titular (estirado con
    // CSS a toda la tarjeta): así la tarjeta se abre también con teclado
    // (Tab + Enter) y el lector de pantalla la anuncia como botón con el
    // titular como nombre. Antes era un <article onClick>, inalcanzable
    // sin ratón.
    <motion.article className={`news-card news-card-${size}`} variants={variants}>
      {article.image && !imgBroken && (
        <img
          src={article.image}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setImgBroken(true)}
        />
      )}
      <div className="news-card-body">
        <span className="byline">
          <span className="byline-source">{article.source}</span>
          {ago ? ` · ${ago}` : ""}
        </span>
        <Heading>
          <button type="button" className="news-card-link" onClick={() => onOpen(article)}>
            {article.title}
          </button>
        </Heading>
        <p>{article.description}</p>
      </div>
    </motion.article>
  );
}
