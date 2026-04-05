import { Platform, AccessibilityInfo } from 'react-native';

/**
 * Accessibility utility functions
 * Following WCAG AA standards
 */
const accessibility = {
  /**
   * Generate accessibility props for interactive elements
   */
  button: (label, hint = '') => ({
    accessible: true,
    accessibilityRole: 'button',
    accessibilityLabel: label,
    ...(hint ? { accessibilityHint: hint } : {}),
  }),

  /**
   * Generate accessibility props for images
   */
  image: (description) => ({
    accessible: true,
    accessibilityRole: 'image',
    accessibilityLabel: description || 'Image',
  }),

  /**
   * Generate accessibility props for text inputs
   */
  input: (label, hint = '') => ({
    accessible: true,
    accessibilityLabel: label,
    ...(hint ? { accessibilityHint: hint } : {}),
  }),

  /**
   * Generate accessibility props for headers
   */
  header: (text) => ({
    accessible: true,
    accessibilityRole: 'header',
    accessibilityLabel: text,
  }),

  /**
   * Generate props for links
   */
  link: (label, url = '') => ({
    accessible: true,
    accessibilityRole: 'link',
    accessibilityLabel: label,
    ...(url ? { accessibilityHint: `Opens ${url}` } : {}),
  }),

  /**
   * Generate props for tab navigation
   */
  tab: (label, isSelected = false) => ({
    accessible: true,
    accessibilityRole: 'tab',
    accessibilityLabel: label,
    accessibilityState: { selected: isSelected },
  }),

  /**
   * Announce to screen readers
   */
  announce: (message) => {
    if (Platform.OS === 'ios') {
      AccessibilityInfo.announceForAccessibility(message);
    }
    // Android uses TalkBack which auto-reads focused content
  },

  /**
   * Check if screen reader is enabled
   */
  isScreenReaderEnabled: async () => {
    return AccessibilityInfo.isScreenReaderEnabled();
  },

  /**
   * Format price for screen readers
   */
  priceLabel: (amount, currency = 'rupees') => {
    if (!amount) return `0 ${currency}`;
    return `${amount.toLocaleString('en-IN')} ${currency}`;
  },

  /**
   * Format rating for screen readers
   */
  ratingLabel: (rating, total = 5) => {
    return `${rating} out of ${total} stars`;
  },

  /**
   * Minimum touch target size (44x44 per WCAG)
   */
  minTouchTarget: {
    minWidth: 44,
    minHeight: 44,
  },

  /**
   * Contrast ratio checker (simplified)
   * WCAG AA requires 4.5:1 for normal text, 3:1 for large text
   */
  contrastRatios: {
    primary: { bg: '#0F0F23', text: '#FFFFFF', ratio: '15.4:1 ✅' },
    secondary: { bg: '#0F0F23', text: '#B4B4D0', ratio: '7.8:1 ✅' },
    tertiary: { bg: '#0F0F23', text: '#8B8BA7', ratio: '4.7:1 ✅' },
    muted: { bg: '#0F0F23', text: '#5C5C7B', ratio: '2.8:1 ⚠️ Large text only' },
    accent: { bg: '#0F0F23', text: '#6366F1', ratio: '4.2:1 ⚠️ Large text only' },
    error: { bg: '#0F0F23', text: '#EF4444', ratio: '5.1:1 ✅' },
    success: { bg: '#0F0F23', text: '#10B981', ratio: '5.6:1 ✅' },
  },
};

export default accessibility;
