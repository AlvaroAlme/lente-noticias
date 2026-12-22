import { useEffect, useState } from "react";
import { Routes, Route, Link } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { Home } from "./pages/Home.jsx";
import { Article } from "./pages/Article.jsx";
import { Search } from "./pages/Search.jsx";
import { SearchBar } from "./components/SearchBar.jsx";

// "martes, 22 de diciembre de 2026" -> "Martes, 22 de diciembre de 2026".
// Solo la primera letra en mayúscula: text-transform: capitalize ponía
// "De Diciembre De", incorrecto en castellano.
function formatToday() {
  const text = new Date().toLocaleDateString("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Marca de Lente: un anillo (la lente) con un brillo en el color de acento.
function LenteMark() {
  return (
    <svg className="masthead-mark" viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" strokeWidth="3" />
      <path d="M9.5 13a7 7 0 0 1 5-5" fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export default function App() {
  // Si ya estás en "/" y pulsas el nombre de la web, React Router no
  // remonta Home (misma ruta) y por tanto no se resetea la categoría
  // que tuvieras abierta. Cambiando la "key" forzamos ese remontaje
  // cada vez, así el logo siempre vuelve a la vista inicial de portada.
  const [homeKey, setHomeKey] = useState(0);

  // Si alguien deja la pestaña abierta de un día para otro sin recargar,
  // la fecha del cabecero se quedaría clavada en el día en que se cargó
  // la página. Se revisa cada minuto y solo se actualiza el estado
  // cuando el texto formateado realmente cambia (una vez al día).
  const [today, setToday] = useState(formatToday);
  useEffect(() => {
    const id = setInterval(() => {
      setToday((prev) => {
        const next = formatToday();
        return next === prev ? prev : next;
      });
    }, 60_000);
    return () => clearInterval(id);
  }, []);

  return (
    // reducedMotion="user": si la persona tiene activado "reducir
    // movimiento" en su sistema operativo, framer-motion recorta
    // automáticamente todas las animaciones de la app a algo mínimo
    // (sin desactivar la lógica de transición en sí).
    <MotionConfig reducedMotion="user">
      <div className="app">
        <header className="masthead">
          <div className="masthead-inner">
            <Link to="/" className="masthead-brand" onClick={() => setHomeKey((k) => k + 1)}>
              <LenteMark />
              {/* span, no h1: cada página ya tiene su propio h1 (titular
                  del artículo, búsqueda...). */}
              <span>
                <span className="masthead-title">Lente</span>
                <span className="masthead-tagline">Para ver las noticias con más nitidez</span>
              </span>
            </Link>
            <SearchBar />
            <time className="masthead-date" dateTime={new Date().toISOString().slice(0, 10)}>{today}</time>
          </div>
        </header>
        <main>
          <Routes>
            <Route path="/" element={<Home key={homeKey} />} />
            <Route path="/article" element={<Article />} />
            <Route path="/buscar" element={<Search />} />
          </Routes>
        </main>
      </div>
    </MotionConfig>
  );
}
