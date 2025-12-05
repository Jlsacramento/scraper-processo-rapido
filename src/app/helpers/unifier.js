import fs from "fs-extra";
import { OUTPUT_DIR, OUTPUT_FILE, DOWNLOAD_DIR } from "../config/constants.js";
import path from "path";
import archiver from "archiver";
import logger from "../utils/logger.js";

const UnifierHelper = {
  async createUnifiedFile(files) {
    return new Promise((resolve, reject) => {
      logger.info("Criando arquivo unificado...");
      fs.ensureDirSync(OUTPUT_DIR);
      fs.ensureDirSync(DOWNLOAD_DIR);
      const outputPath = path.join(OUTPUT_DIR, OUTPUT_FILE);
      console.log("outputPath: ", outputPath);

      const output = fs.createWriteStream(outputPath);
      const archive = archiver("zip", {
        zlib: { level: 9 },
      });

      output.on("close", () => {
        logger.info(`Arquivo unificado criado em: ${outputPath}`);
        logger.info(`Disponível para download`);
        resolve(outputPath);
      });

      archive.on("error", (error) => {
        logger.error("Erro ao criar arquivo unificado: ", error);
        reject(new Error(`Erro ao criar arquivo unificado: ${error.message}`));
      });

      archive.on("warning", (warning) => {
        logger.warn("Aviso do arquivador:", warning);
      });

      archive.on("progress", (data) => {
        logger.info(
          `Progresso: ${data.entries.processed} arquivos processados`
        );
      });

      archive.pipe(output);

      try {
        // Adiciona cada arquivo baixado com sucesso ao ZIP
        const successfulFiles = files.filter(
          (file) => file.downloaded && file.downloadPath
        );

        logger.info(`Adicionando ${successfulFiles.length} arquivos ao ZIP...`);

        successfulFiles.forEach((file) => {
          if (fs.existsSync(file.downloadPath)) {
            archive.file(file.downloadPath, { name: file.name + ".pdf" });
            logger.info(` Adicionado ${file.name}`);
          }
        });

        archive.finalize();
      } catch (error) {
        reject(
          new Error(`Erro ao adicionar arquivos ao ZIP: ${error.message}`)
        );
      }
    });
  },

  async cleanup() {
    try {
      await fs.emptyDir(`${OUTPUT_DIR}`);
      logger.info("Diretório de arquivo unificado limpo");
    } catch (error) {
      console.error(
        "Erro ao limpar diretório de arquivo unificado: ",
        error.message
      );
    }
  },
};

export default UnifierHelper;
