
/* global require, module */

const fs = require("fs");
const path = require("path");

const extractText = async (filePath) => {
  const extension = path.extname(filePath).toLowerCase();

  // =====================================
  // PDF TEXT EXTRACTION
  // =====================================

  if (extension === ".pdf") {
    const pdfParseModule = require("pdf-parse");
    const buffer = fs.readFileSync(filePath);

    // Compatibility with pdf-parse v1
    const pdfParse =
      typeof pdfParseModule === "function"
        ? pdfParseModule
        : pdfParseModule.default;

    if (typeof pdfParse === "function") {
      const result = await pdfParse(buffer);
      return result.text || "";
    }

    // Compatibility with pdf-parse v2
    if (typeof pdfParseModule.PDFParse === "function") {
      const parser = new pdfParseModule.PDFParse({
        data: buffer,
      });

      try {
        const result = await parser.getText();
        return result.text || "";
      } finally {
        await parser.destroy();
      }
    }

    throw new Error("Unsupported pdf-parse package API.");
  }

  // =====================================
  // DOCX TEXT EXTRACTION
  // =====================================

  if (extension === ".docx") {
    const mammoth = require("mammoth");

    const result = await mammoth.extractRawText({
      path: filePath,
    });

    return result.value || "";
  }

  // =====================================
  // PPTX / PPT TEXT EXTRACTION
  // officeparser 8.4.1 compatible
  // =====================================

  if (extension === ".pptx" || extension === ".ppt") {
    const officeParser = require("officeparser");

    // Version 8 uses parseOffice(), not parseOfficeAsync().
    const parseOffice =
      officeParser.parseOffice ||
      officeParser.OfficeParser?.parseOffice;

    if (typeof parseOffice !== "function") {
      throw new Error(
        "Installed officeparser does not provide parseOffice()."
      );
    }

    const ast = await parseOffice.call(
      officeParser,
      filePath
    );

    if (!ast || typeof ast.to !== "function") {
      throw new Error(
        "Office parser returned an invalid document."
      );
    }

    const result = await ast.to("text");

    if (
      !result ||
      typeof result.value !== "string"
    ) {
      throw new Error(
        "Unable to extract text from presentation."
      );
    }

    return result.value;
  }

  // =====================================
  // TXT TEXT EXTRACTION
  // =====================================

  if (extension === ".txt") {
    return fs.readFileSync(filePath, "utf8");
  }

  throw new Error(
    `This file format (${extension}) is not supported for text extraction yet.`
  );
};

module.exports = { extractText };
