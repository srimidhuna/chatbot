/**
 * Upload Controller
 * Handles document uploads and file management with text extraction
 */

const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs').promises;
const { logger } = require('../utils/logger');
const { extractTextFromFile, prepareFileContext } = require('../services/fileService');

// In-memory file registry (stores file info AND extracted text)
const fileRegistry = new Map();

/**
 * Upload files and extract their text content
 */
exports.uploadFiles = async (req, res, next) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                error: 'No files uploaded'
            });
        }

        const uploadedFiles = [];

        for (const file of req.files) {
            const fileId = uuidv4();

            // Extract text content from the file
            let textContent = null;
            let extractedText = null;

            try {
                textContent = await extractTextFromFile(file.path, file.mimetype);
                if (textContent) {
                    extractedText = prepareFileContext(textContent);
                    logger.info(`Extracted ${extractedText?.length || 0} chars from ${file.originalname}`);
                }
            } catch (extractError) {
                logger.warn(`Could not extract text from ${file.originalname}: ${extractError.message}`);
            }

            const fileInfo = {
                id: fileId,
                originalName: file.originalname,
                filename: file.filename,
                mimetype: file.mimetype,
                size: file.size,
                path: file.path,
                uploadedAt: new Date().toISOString(),
                textContent: extractedText,  // Store extracted text
                hasText: !!extractedText
            };

            fileRegistry.set(fileId, fileInfo);

            uploadedFiles.push({
                id: fileId,
                name: file.originalname,
                size: file.size,
                type: file.mimetype,
                hasText: !!extractedText,
                textPreview: extractedText ? extractedText.substring(0, 200) + '...' : null
            });
        }

        logger.info(`${uploadedFiles.length} file(s) uploaded and processed`);

        res.json({
            success: true,
            files: uploadedFiles,
            message: `${uploadedFiles.length} file(s) uploaded successfully`
        });

    } catch (error) {
        logger.error('Error uploading files:', error);
        next(error);
    }
};

/**
 * List uploaded files
 */
exports.listFiles = (req, res) => {
    const files = Array.from(fileRegistry.values()).map(file => ({
        id: file.id,
        name: file.originalName,
        size: file.size,
        type: file.mimetype,
        uploadedAt: file.uploadedAt,
        hasText: file.hasText
    }));

    res.json({
        files,
        count: files.length
    });
};

/**
 * Get file content by ID (for including in chat)
 */
exports.getFileContent = (fileId) => {
    const fileInfo = fileRegistry.get(fileId);
    if (!fileInfo) {
        return null;
    }
    return {
        id: fileInfo.id,
        name: fileInfo.originalName,
        textContent: fileInfo.textContent,
        hasText: fileInfo.hasText
    };
};

/**
 * Get multiple files' content
 */
exports.getFilesContent = (fileIds) => {
    return fileIds.map(id => exports.getFileContent(id)).filter(Boolean);
};

/**
 * Delete a file
 */
exports.deleteFile = async (req, res, next) => {
    try {
        const { fileId } = req.params;

        const fileInfo = fileRegistry.get(fileId);
        if (!fileInfo) {
            return res.status(404).json({
                error: 'File not found'
            });
        }

        // Delete physical file
        try {
            await fs.unlink(fileInfo.path);
        } catch (err) {
            logger.warn(`File not found on disk: ${fileInfo.path}`);
        }

        // Remove from registry
        fileRegistry.delete(fileId);

        logger.info(`File ${fileId} deleted`);

        res.json({
            success: true,
            message: 'File deleted successfully'
        });

    } catch (error) {
        logger.error('Error deleting file:', error);
        next(error);
    }
};

/**
 * Get file registry for internal use
 */
exports.getFileRegistry = () => fileRegistry;
