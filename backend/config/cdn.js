/**
 * CDN Configuration
 * Designed for AWS CloudFront but works with any CDN
 */
const cdnConfig = {
  // CloudFront distribution URL
  distributionUrl: process.env.CDN_URL || '',

  // Cache control headers
  cacheControl: {
    images: 'public, max-age=31536000, immutable', // 1 year
    static: 'public, max-age=604800', // 7 days
    api: 'no-cache, no-store, must-revalidate',
  },

  // Image transformation presets
  imagePresets: {
    thumbnail: { width: 150, height: 150, quality: 75 },
    small: { width: 300, height: 300, quality: 80 },
    medium: { width: 600, height: 600, quality: 85 },
    large: { width: 1200, height: 1200, quality: 90 },
    hero: { width: 1920, height: 800, quality: 85 },
  },

  // Allowed origins for CORS on CDN
  allowedOrigins: [
    'http://localhost:3000',
    'http://localhost:5000',
    'https://playnxt.com',
    'https://www.playnxt.com',
  ],
};

module.exports = cdnConfig;
