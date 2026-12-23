import { createHash } from "node:crypto";
import { Router } from "express";
import {
  summarizeArticle,
  simplifyArticle,
  analyzeArticle,
} from "../services/gemini.service.js";
import { cached } from "../utils/cache.js";

export const aiRouter = Router();

// Body esperado en las tres rutas: { "text": "..." }
// Usamos POST (no GET) porque el texto de un artículo puede superar
// cómodamente el límite práctico de una query string.

// El "content" de GNews viene truncado (~1.000-4.000 caracteres): 8.000
// cubre cualquier noticia real y corta el uso de este endpoint como
// chatbot gratuito con textos arbitrarios.
const MAX_TEXT = 8000;

const MODES = {
  summarize: summarizeArticle,
  simplify: simplifyArticle,
  analyze: analyzeArticle,
};

for (const [mode, run] of Object.entries(MODES)) {
  aiRouter.post(`/${mode}`, async (req, res, next) => {
    try {
      const { text } = req.body ?? {};
      if (typeof text !== "string" || !text.trim()) {
        return res.status(400).json({ error: "Falta 'text' en el body" });
      }
      if (text.length > MAX_TEXT) {
        return res.status(413).json({ error: `El texto supera ${MAX_TEXT} caracteres` });
      }
      // Misma noticia + mismo modo = misma respuesta: cachear 6 h evita
      // pagar una llamada a Gemini cada vez que alguien abre el artículo.
      const hash = createHash("sha256").update(text).digest("hex");
      const result = await cached(`ai:${mode}:${hash}`, 6 * 3600, () => run(text));
      res.json({ result });
    } catch (err) {
      next(err);
    }
  });
}
