/**
 * File Processing Service
 * Extracts text content from uploaded files (PDF, TXT, DOCX, MD)
 */

const fs = require('fs').promises;
const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const Tesseract = require('tesseract.js');
const { logger } = require('../utils/logger');

/**
 * Extract text content from a file based on its type
 */
async function extractTextFromFile(filePath, mimeType) {
    try {
        const ext = path.extname(filePath).toLowerCase();

        // Handle different file types
        switch (ext) {
            case '.pdf':
                return await extractFromPdf(filePath);

            case '.txt':
            case '.md':
                return await extractFromText(filePath);

            case '.docx':
                return await extractFromDocx(filePath);

            case '.jpg':
            case '.jpeg':
            case '.png':
                return await extractFromImage(filePath);

            default:
                logger.warn(`Unsupported file type: ${ext}`);
                return null;
        }
    } catch (error) {
        logger.error(`Error extracting text from ${filePath}: ${error.message}`);
        return null;
    }
}

/**
 * Extract text from PDF files
 */
async function extractFromPdf(filePath) {
    try {
        const dataBuffer = await fs.readFile(filePath);
        const data = await pdfParse(dataBuffer);

        logger.info(`Extracted ${data.text.length} characters from PDF`);
        return {
            text: data.text,
            pages: data.numpages,
            info: data.info
        };
    } catch (error) {
        logger.error(`PDF extraction error: ${error.message}`);
        throw error;
    }
}

/**
 * Extract text from plain text and markdown files
 */
async function extractFromText(filePath) {
    try {
        const text = await fs.readFile(filePath, 'utf-8');
        logger.info(`Read ${text.length} characters from text file`);
        return { text };
    } catch (error) {
        logger.error(`Text file read error: ${error.message}`);
        throw error;
    }
}

/**
 * Extract text from DOCX files
 */
async function extractFromDocx(filePath) {
    try {
        const result = await mammoth.extractRawText({ path: filePath });
        logger.info(`Extracted ${result.value.length} characters from DOCX`);
        return {
            text: result.value,
            messages: result.messages
        };
    } catch (error) {
        logger.error(`DOCX extraction error: ${error.message}`);
        throw error;
    }
}

/**
 * Summarize file content for context (truncate if too long)
 */
function prepareFileContext(fileContent, maxLength = 100000) {
    if (!fileContent || !fileContent.text) {
        return null;
    }

    let text = fileContent.text.trim();

    // Clean up the text
    text = text
        .replace(/\s+/g, ' ')  // Normalize whitespace
        .replace(/\n{3,}/g, '\n\n');  // Remove excessive newlines

    // Truncate if too long
    if (text.length > maxLength) {
        text = text.substring(0, maxLength) + '\n\n... [Content truncated]';
    }

    return text;
}

/**
 * Extract text from Images using OCR
 */
async function extractFromImage(filePath) {
    try {
        logger.info(`Starting OCR on ${filePath} (this may take a while)...`);
        const { data: { text } } = await Tesseract.recognize(filePath, 'eng');
        logger.info(`OCR complete. Extracted ${text.length} chars.`);
        return { text };
    } catch (error) {
        logger.error(`OCR error: ${error.message}`);
        throw error;
    }
}

module.exports = {
    extractTextFromFile,
    prepareFileContext
};
