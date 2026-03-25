const {
  formatPrice,
  slugify,
  getPagination,
  calculateShipping,
  calculateTax,
  sanitizeInput,
  generateRandomString,
} = require('../../utils/helpers');

describe('Helper Utilities', () => {
  describe('formatPrice', () => {
    it('should format price in INR', () => {
      const result = formatPrice(1999);
      expect(result).toContain('1,999');
    });

    it('should handle zero', () => {
      const result = formatPrice(0);
      expect(result).toBeDefined();
    });

    it('should handle large numbers', () => {
      const result = formatPrice(100000);
      expect(result).toContain('1,00,000');
    });
  });

  describe('slugify', () => {
    it('should convert string to slug', () => {
      expect(slugify('Hello World')).toBe('hello-world');
    });

    it('should remove special characters', () => {
      expect(slugify('Test & Product!')).toBe('test--product');
    });

    it('should handle empty string', () => {
      expect(slugify('')).toBe('');
    });

    it('should trim whitespace', () => {
      expect(slugify('  hello world  ')).toBe('hello-world');
    });
  });

  describe('getPagination', () => {
    it('should calculate pagination correctly', () => {
      const result = getPagination(2, 10, 45);
      expect(result.currentPage).toBe(2);
      expect(result.totalPages).toBe(5);
      expect(result.total).toBe(45);
      expect(result.hasNextPage).toBe(true);
      expect(result.hasPrevPage).toBe(true);
    });

    it('should handle first page', () => {
      const result = getPagination(1, 10, 25);
      expect(result.hasPrevPage).toBe(false);
      expect(result.hasNextPage).toBe(true);
    });

    it('should handle last page', () => {
      const result = getPagination(3, 10, 25);
      expect(result.hasNextPage).toBe(false);
      expect(result.hasPrevPage).toBe(true);
    });

    it('should handle default values', () => {
      const result = getPagination(undefined, undefined, 50);
      expect(result.currentPage).toBe(1);
      expect(result.perPage).toBe(10);
    });
  });

  describe('calculateShipping', () => {
    it('should return free shipping above ₹999', () => {
      expect(calculateShipping(1000, 2)).toBe(0);
      expect(calculateShipping(999, 1)).toBe(0);
    });

    it('should charge ₹49 for 1-2 items below ₹999', () => {
      expect(calculateShipping(500, 1)).toBe(49);
      expect(calculateShipping(500, 2)).toBe(49);
    });

    it('should charge extra for more items', () => {
      expect(calculateShipping(500, 4)).toBe(49 + 2 * 20);
    });
  });

  describe('calculateTax', () => {
    it('should calculate 18% GST by default', () => {
      expect(calculateTax(1000)).toBeCloseTo(180);
    });

    it('should accept custom tax rate', () => {
      expect(calculateTax(1000, 0.05)).toBeCloseTo(50);
    });
  });

  describe('sanitizeInput', () => {
    it('should remove HTML tags', () => {
      expect(sanitizeInput('<script>alert(1)</script>')).not.toContain('<');
    });

    it('should trim whitespace', () => {
      expect(sanitizeInput('  hello  ')).toBe('hello');
    });

    it('should return non-string values as-is', () => {
      expect(sanitizeInput(123)).toBe(123);
    });
  });

  describe('generateRandomString', () => {
    it('should generate string of specified length', () => {
      expect(generateRandomString(16).length).toBe(16);
    });

    it('should generate unique strings', () => {
      const a = generateRandomString(20);
      const b = generateRandomString(20);
      expect(a).not.toBe(b);
    });
  });
});
