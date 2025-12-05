import { OUTPUT_DIR, OUTPUT_FILE } from "../config/constants.js";
import ScrapingFacade from "../facades/ScrapingFacade.js";
import logger from "../utils/logger.js";
import fs from "fs-extra";
import path from "path";

const ScrapingController = {
  async index(req, res) {
    await ScrapingFacade.index();

    return res.status(200).json({
      success: true,
      message:
        "Processamento será feito em background, acesse o endpoint /downloads para baixar arquivo unificado.",
    });
  },

  async download(req, res) {
    try {
      const filePath = path.join(OUTPUT_DIR, OUTPUT_FILE);

      if (!fs.existsSync(filePath)) {
        return res.status(404).json({
          success: false,
          error: "Arquivo não encontrado",
          message: "Execute o processamento primeiro em /process",
          action: "/process",
        });
      }

      const stats = fs.statSync(filePath);

      res.setHeader("Content-Type", "application/zip");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${OUTPUT_FILE}"`
      );
      res.setHeader("Content-Length", stats.size);
      res.setHeader("X-File-Name", OUTPUT_FILE);
      res.setHeader("X-File-Size", stats.size);
      res.setHeader("X-File-Created", stats.birthtime.toISOString());

      const readStream = fs.createReadStream(filePath);

      readStream.on("end", () => {
        logger.info(
          `Download de ${OUTPUT_FILE} concluído (${stats.size} bytes)`
        );
      });

      readStream.pipe(res);

      readStream.on("error", (error) => {
        logger.error("Erro ao ler arquivo para download: ", error);
        if (!res.headersSent) {
          res
            .status(500)
            .json({ success: false, error: "Erro ao ler arquivo." });
        }
      });
    } catch (error) {
      logger.error("Erro ao tentar baixar arquivo.");
      return res.status(500).json({
        success: false,
        message: "Erro ao tentar baixar o arquivo: ",
        error,
      });
    }
  },
};

export default ScrapingController;
