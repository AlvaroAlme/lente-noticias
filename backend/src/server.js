import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { newsRouter } from "./routes/news.routes.js";
import { factcheckRouter } from "./routes/factcheck.routes.js";
import { aiRouter } from "./routes/ai.routes.js";
import { marketsRouter } from "./routes/markets.routes.js";

const isProduction = process.env.NODE_ENV === "production" || Boolean(process.env.RENDER);

// En producción, sin CORS_ORIGIN el backend aceptaría peticiones de
// cualquier web ("*") sin avisar. Mejor no arrancar que abrirse en silencio.
if (isProduction && !process.env.CORS_ORIGIN) {
  console.error("Falta CORS_ORIGIN en producción: el servidor no arranca.");
  process.exit(1);
}

const app = express();

// Render (y cualquier PaaS) pone un proxy delante: sin esto, req.ip sería
// siempre la IP del proxy y el rate limit trataría a todo el mundo como
// una sola persona.
app.set("trust proxy", 1);

// Cabeceras de seguridad estándar (nosniff, HSTS, CSP para JSON, quita
// x-powered-by...).
app.use(helmet());

// CORS: en desarrollo, el frontend (Vite, puerto 5173) y el backend
// (puerto 4000) viven en orígenes distintos. En producción, CORS_ORIGIN
// es la URL real del frontend desplegado (obligatoria, ver arriba).
app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));

// Un artículo cabe de sobra en 32 KB; el límite por defecto (100 KB)
// solo sirve para que alguien nos mande textos enormes a Gemini.
app.use(express.json({ limit: "32kb" }));

// ---------- Rate limiting ----------
// CORS no protege las cuotas: solo frena a otros navegadores, no a curl ni
// a un script. Estos límites sí. Dos capas:
// - por IP: que una sola persona no pueda abusar.
// - global diario: que muchas IPs juntas tampoco agoten la cuota de la
//   API de pago/gratuita que hay detrás (GNews = 100 peticiones/día).
const tooMany = { error: "Demasiadas peticiones. Prueba de nuevo en unos minutos." };

function limiter(windowMs, limit, opts = {}) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: tooMany,
    ...opts,
  });
}

const DAY = 24 * 60 * 60 * 1000;
const QUARTER_HOUR = 15 * 60 * 1000;
const globalKey = { keyGenerator: () => "global" };

// Las categorías ya consumen ~55 peticiones/día de GNews (ver
// gnews.service.js); 40 búsquedas reales al día dejan margen bajo 100.
app.use("/api/news/search", limiter(QUARTER_HOUR, 20), limiter(DAY, 40, globalKey));
app.use("/api/ai", limiter(QUARTER_HOUR, 20), limiter(DAY, 500, globalKey));
app.use("/api", limiter(QUARTER_HOUR, 300));

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/news", newsRouter);
app.use("/api/factcheck", factcheckRouter);
app.use("/api/ai", aiRouter);
app.use("/api/markets", marketsRouter);

// Middleware de error centralizado: cualquier next(err) de las rutas
// termina aquí en vez de tumbar el servidor o dejar la petición colgada.
// Errores de body-parser (JSON mal formado, body demasiado grande) traen
// su propio status 4xx: se respeta en vez de convertirlo en un 500.
app.use((err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({
    error: status >= 500 ? err.message || "Error interno del servidor" : "Petición no válida",
  });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Backend escuchando en http://localhost:${PORT}`);
});
