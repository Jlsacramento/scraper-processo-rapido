import logger from "../utils/logger.js";

const ScrapingHelper = {
  async extractor(page) {
    logger.info("Extraindo informações dos arquivos...");

    const files = await page.evaluate(async () => {
      const anchors = Array.from(document.querySelectorAll("a"));

      return anchors.map((anchor) => ({
        url: anchor.href,
        code: anchor.getAttribute("codigo") || "N/A",
        name: anchor.href
          ? anchor.href.split("/").pop().replace(".pdf", "")
          : "",
      }));
    });

    logger.info(`Identificados ${files.length} arquivos para download.`);

    return files;
  },
};

export default ScrapingHelper;
