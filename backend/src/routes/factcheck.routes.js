import { Router } from "express";
import { searchClaims } from "../services/factcheck.service.js";
import { queryParam } from "../utils/text.js";

export const factcheckRouter = Router();

// GET /api/factcheck?query=... -> verificaciones ya publicadas por
// fact-checkers relacionadas con el texto dado (normalmente el titular).
factcheckRouter.get("/", async (req, res, next) => {
  try {
    const query = queryParam(req.query.query, 300);
    if (!query) {
      return res.status(400).json({ error: "Falta el parámetro 'query'" });
    }
    const claims = await searchClaims(query);
    res.json(claims);
  } catch (err) {
    next(err);
  }
});
