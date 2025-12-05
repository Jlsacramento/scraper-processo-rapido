import axios from "axios";
import { DOWNLOAD_DIR, REQUEST_TIMEOUT } from "../config/constants.js";
import logger from "../utils/logger.js";
import path from "path";
import fs from "fs-extra";

const DownloaderHelper = {
  async downloadAllFiles(files) {
    // Cria o diretório uma vez, fora do loop
    await fs.ensureDir(DOWNLOAD_DIR);

    // Cria array para armazenar as Promises
    const downloadPromises = files.map(async (file) => {
      try {
        const client = axios.create({
          timeout: REQUEST_TIMEOUT,
          responseType: "stream",
        });

        const filePath = path.join(DOWNLOAD_DIR, `${file.name}.pdf`);

        logger.info(`Iniciando download: ${file.name}`);

        const response = await client.get(file.url);
        const writer = fs.createWriteStream(filePath);

        response.data.pipe(writer);

        // Retorna uma Promise que resolve quando o download terminar
        return new Promise((resolve, reject) => {
          writer.on("finish", () => {
            try {
              const stats = fs.statSync(filePath);
              logger.info(
                `Download concluído: ${file.name} (${stats.size} bytes)`
              );
              resolve({
                ...file,
                downloadPath: filePath,
                size: stats.size,
                downloaded: true,
              });
            } catch (error) {
              reject(
                new Error(
                  `Erro ao verificar arquivo ${file.name}: ${error.message}`
                )
              );
            }
          });

          writer.on("error", (error) => {
            reject(
              new Error(
                `Erro ao escrever arquivo ${file.name}: ${error.message}`
              )
            );
          });
        });
      } catch (error) {
        logger.error(`Falha no download de ${file.name}:`, error.message);
        // Retorna objeto indicando falha
        return {
          ...file,
          downloaded: false,
          error: error.message,
          downloadPath: null,
          size: 0,
        };
      }
    });

    // Espera TODOS os downloads terminarem (sucesso ou falha)
    const results = await Promise.allSettled(downloadPromises);

    // Processa os resultados
    const downloadedFiles = results.map((result) => {
      if (result.status === "fulfilled") {
        return result.value;
      } else {
        // Se foi rejeitada, retorna objeto de erro
        return {
          name: "unknown",
          downloaded: false,
          error: result.reason.message,
          downloadPath: null,
          size: 0,
        };
      }
    });

    return downloadedFiles;
  },

  async cleanup() {
    logger.info("Processo de limpeza de diretório iniciado...");
    try {
      await fs.emptyDir(DOWNLOAD_DIR);
      logger.info("Diretório de downloads limpo.");
    } catch (error) {
      logger.error("Erro ao limpar diretório: ", error.message);
    }
  },
};

export default DownloaderHelper;
