import { Router } from "express";
import ScrapingController from "../app/controllers/ScrapingController.js";

const routes = Router();

routes.get("/process", ScrapingController.index);

// Endpoint para download do arquivo unificado
routes.get("/downloads", ScrapingController.download);

routes.get("/healthcheck", (req, res) => {
  return res.json({ success: true });
});

export { routes };
