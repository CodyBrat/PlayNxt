/**
 * Validate email
 */
export const isValidEmail = (email) => {
  return /^\S+@\S+\.\S+$/.test(email);
};

/**
 * Validate phone (Indian)
 */
export const isValidPhone = (phone) => {
  return /^[6-9]\d{9}$/.test(phone);
};

/**
 * Validate password strength
 */
export const isValidPassword = (password) => {
  return password.length >= 8 && /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password);
};

/**
 * Validate pincode (Indian)
 */
export const isValidPincode = (pincode) => {
  return /^[1-9][0-9]{5}$/.test(pincode);
};

/**
 * Get password strength
 */
export const getPasswordStrength = (password) => {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z\d]/.test(password)) score++;

  if (score <= 2) return { level: 'weak', color: '#EF4444', label: 'Weak' };
  if (score <= 4) return { level: 'medium', color: '#F59E0B', label: 'Medium' };
  return { level: 'strong', color: '#10B981', label: 'Strong' };
};

/**
 * Validate form fields
 */
export const validateField = (field, value, rules = {}) => {
  if (rules.required && (!value || !value.toString().trim())) {
    return `${field} is required`;
  }
  if (rules.minLength && value.length < rules.minLength) {
    return `${field} must be at least ${rules.minLength} characters`;
  }
  if (rules.maxLength && value.length > rules.maxLength) {
    return `${field} cannot exceed ${rules.maxLength} characters`;
  }
  if (rules.email && !isValidEmail(value)) {
    return 'Please enter a valid email';
  }
  if (rules.phone && !isValidPhone(value)) {
    return 'Please enter a valid phone number';
  }
  if (rules.pincode && !isValidPincode(value)) {
    return 'Please enter a valid pincode';
  }
  return null;
};

export default {
  isValidEmail,
  isValidPhone,
  isValidPassword,
  isValidPincode,
  getPasswordStrength,
  validateField,
};
