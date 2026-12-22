import { useId, useState } from "react";
import { motion } from "framer-motion";
import { SlidersHorizontal } from "lucide-react";
import { CATEGORY_ICONS } from "../config/categoryIcons.js";

// Declarado FUERA de CategoryTabs a propósito: si viviera dentro (como
// función anidada), React vería un tipo de componente nuevo en cada
// render de CategoryTabs y desmontaría/remontaría todos los botones de
// pestaña en cada clic — perdiendo, entre otras cosas, la animación del
// indicador deslizante (layoutId) que depende de que el elemento
// persista entre renders.
function Tab({ catKey, label, active, onSelect, isFavorite }) {
  const Icon = CATEGORY_ICONS[catKey];
  const isActive = catKey === active;
  return (
    <button
      className={isActive ? "tab tab-active" : "tab"}
      aria-pressed={isActive}
      onClick={() => onSelect(catKey)}
    >
      {Icon && <Icon size={15} strokeWidth={2.25} aria-hidden="true" />}
      {label}
      {isFavorite && <span className="tab-fav-dot" aria-label="(favorita)" />}
      {/* Indicador compartido: framer-motion anima su posición/tamaño
          entre pestañas usando layoutId, en vez de aparecer/desaparecer
          de golpe cada vez que cambia la categoría activa. */}
      {isActive && (
        <motion.span
          layoutId="tab-indicator"
          className="tab-indicator"
          transition={{ type: "spring", stiffness: 300, damping: 34 }}
        />
      )}
    </button>
  );
}

// Todas las secciones en UNA fila con scroll horizontal (antes eran dos
// filas con una estrella junto a cada pestaña). Los favoritos se eligen
// en un panel aparte ("Personalizar"), con casillas accesibles.
// "general" es la portada por defecto: no tiene sentido marcarla como
// favorita (ya es el punto de partida), así que no aparece en el panel.
export function CategoryTabs({ categories, active, onSelect, favorites, onToggleFavorite }) {
  const [prefsOpen, setPrefsOpen] = useState(false);
  const panelId = useId();
  const general = categories.find((c) => c.key === "general");
  const rest = categories.filter((c) => c.key !== "general");

  // Las categorías favoritas se anteponen al resto, para que sean lo
  // primero que se ve al abrir la web.
  const ordered = [
    ...rest.filter((c) => favorites.has(c.key)),
    ...rest.filter((c) => !favorites.has(c.key)),
  ];

  return (
    <>
      <nav className="category-nav" aria-label="Secciones">
        <div className="category-tabs">
          {favorites.size > 0 && <Tab catKey="foryou" label="Tu enfoque" active={active} onSelect={onSelect} />}
          {general && <Tab catKey={general.key} label={general.label} active={active} onSelect={onSelect} />}
          <Tab catKey="periodicos" label="Periódicos" active={active} onSelect={onSelect} />
          {ordered.map((cat) => (
            <Tab
              key={cat.key}
              catKey={cat.key}
              label={cat.label}
              active={active}
              onSelect={onSelect}
              isFavorite={favorites.has(cat.key)}
            />
          ))}
        </div>
        <button
          className="personalize-btn"
          aria-expanded={prefsOpen}
          aria-controls={panelId}
          onClick={() => setPrefsOpen((open) => !open)}
        >
          <SlidersHorizontal size={16} strokeWidth={2.25} aria-hidden="true" />
          <span className="personalize-label">Personalizar</span>
          <span className="visually-hidden">secciones favoritas</span>
        </button>
      </nav>

      {prefsOpen && (
        <fieldset className="prefs-panel" id={panelId}>
          <legend className="visually-hidden">Secciones favoritas</legend>
          <p>Elige tus temas: aparecerán juntos en «Tu enfoque» y primero en el menú.</p>
          <div className="prefs-chips">
            {rest.map((cat) => (
              <label className="prefs-chip" key={cat.key}>
                <input
                  type="checkbox"
                  checked={favorites.has(cat.key)}
                  onChange={() => onToggleFavorite(cat.key)}
                />
                {cat.label}
              </label>
            ))}
          </div>
        </fieldset>
      )}
    </>
  );
}
