import puppeteer from "puppeteer";
import logger from "../utils/logger.js";
import ScrapingHelper from "../helpers/scraping.js";
import DownloaderHelper from "../helpers/downloader.js";
import UnifierHelper from "../helpers/unifier.js";
import { TARGET_URL, REQUEST_TIMEOUT } from "../config/constants.js";

const ScrapingFacade = {
  async index() {
    try {
      logger.info("Iniciando processo de extração, download e unificação...");
      logger.info(`Iniciando scraping da página: ${TARGET_URL}`);
      const browser = await puppeteer.launch({
        headless: false,
        timeout: REQUEST_TIMEOUT,
      });

      const page = await browser.newPage();

      page.setDefaultTimeout(REQUEST_TIMEOUT);

      await page.goto(TARGET_URL);

      await page.waitForSelector("body", { timeout: 5000 }).catch(() => null);
      // Extração
      const files = await ScrapingHelper.extractor(page);

      // Limpeza de diretório
      await DownloaderHelper.cleanup();

      // Download
      const downloadedFiles = await DownloaderHelper.downloadAllFiles(files);

      // Limpeza de diretório
      await UnifierHelper.cleanup();

      // Unificação
      await UnifierHelper.createUnifiedFile(downloadedFiles);

      logger.info("Processo concluído com sucesso!");

      await browser.close();
      return files;
    } catch (error) {
      console.error("Erro durante execução do scraper: ", error);
    } finally {
    }
  },
};

export default ScrapingFacade;
