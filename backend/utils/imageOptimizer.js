const path = require('path');
const fs = require('fs').promises;
const config = require('../config/env');
const logger = require('../config/logger');

/**
 * Image optimization utilities
 * In production, integrate with Sharp or CloudFront
 */
const imageOptimizer = {
  /**
   * Generate responsive image URLs
   */
  getResponsiveUrls: (imageUrl) => {
    if (!imageUrl) return {};

    // In production, these would point to CDN-transformed images
    const baseUrl = imageUrl.replace(/\.[^.]+$/, '');
    const ext = path.extname(imageUrl);

    return {
      thumbnail: `${baseUrl}_thumb${ext}`,
      small: `${baseUrl}_sm${ext}`,
      medium: `${baseUrl}_md${ext}`,
      large: `${baseUrl}_lg${ext}`,
      original: imageUrl,
    };
  },

  /**
   * Get CDN URL for an image
   */
  getCdnUrl: (localPath) => {
    const cdnBase = process.env.CDN_URL;
    if (cdnBase && localPath) {
      return `${cdnBase}${localPath}`;
    }
    return localPath;
  },

  /**
   * Clean up orphaned uploads (images not referenced by any product)
   */
  cleanOrphanedUploads: async () => {
    try {
      const uploadsDir = path.join(__dirname, '..', config.upload.dir);
      const files = await fs.readdir(uploadsDir);
      logger.info(`Found ${files.length} files in uploads directory`);
      // In production, cross-reference with database and delete unused
      return { total: files.length, cleaned: 0 };
    } catch (error) {
      logger.error('Error cleaning uploads:', error);
      return { total: 0, cleaned: 0 };
    }
  },

  /**
   * Validate image dimensions (placeholder for Sharp integration)
   */
  validateImage: async (filePath) => {
    try {
      const stats = await fs.stat(filePath);
      return {
        valid: stats.size <= config.upload.maxFileSize,
        size: stats.size,
        sizeFormatted: `${(stats.size / 1024 / 1024).toFixed(2)} MB`,
      };
    } catch (error) {
      return { valid: false, error: error.message };
    }
  },
};

module.exports = imageOptimizer;
