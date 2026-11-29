/**
 * Comprehensive input data validation utilities for HireSmart AI
 */

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Validates mobile phone numbers strictly:
 * - Rejects dummy sequential numbers (1234567890, 1234567891, 9876543210, etc.)
 * - Rejects repeated digits (9999999999, 1111111111, 0000000000)
 * - For India (+91): Must be exactly 10 digits starting with 6, 7, 8, or 9
 */
export function validatePhoneNumber(countryCode: string, phone: string): ValidationResult {
  const cleanDigits = phone.replace(/\D/g, '');

  if (!cleanDigits) {
    return { isValid: false, error: 'Mobile number is required.' };
  }

  // Reject all identical digits (e.g., 0000000000, 1111111111, 9999999999)
  if (/^(\d)\1+$/.test(cleanDigits)) {
    return { isValid: false, error: 'Please enter a real mobile number (cannot be all identical digits).' };
  }

  // Reject common dummy test sequences
  const dummySequences = [
    '1234567890',
    '1234567891',
    '1234567892',
    '0123456789',
    '9876543210',
    '9876543211',
    '0987654321',
    '2345678901',
    '3456789012'
  ];
  if (dummySequences.includes(cleanDigits)) {
    return { isValid: false, error: 'Dummy sequential numbers like 1234567891 are not allowed. Please enter your real mobile number.' };
  }

  // Specific rules for India (+91)
  if (countryCode === '+91' || countryCode === '91') {
    if (cleanDigits.length !== 10) {
      return { isValid: false, error: `Indian mobile number must be exactly 10 digits (currently ${cleanDigits.length} digits).` };
    }
    if (!/^[6-9]/.test(cleanDigits)) {
      return { isValid: false, error: 'Indian mobile numbers must start with 6, 7, 8, or 9.' };
    }
  } else {
    // International numbers
    if (cleanDigits.length < 8 || cleanDigits.length > 15) {
      return { isValid: false, error: 'Mobile number must be between 8 and 15 digits.' };
    }
  }

  return { isValid: true };
}

/**
 * Validates First & Last Names:
 * - Must be at least 2 characters
 * - Only alphabetic characters, spaces, hyphens, and apostrophes (no numbers or symbols)
 */
export function validatePersonName(name: string, fieldLabel: string = 'Name'): ValidationResult {
  const trimmed = name.trim();
  if (!trimmed) {
    return { isValid: false, error: `${fieldLabel} is required.` };
  }
  if (trimmed.length < 2) {
    return { isValid: false, error: `${fieldLabel} must be at least 2 characters.` };
  }
  if (trimmed.length > 50) {
    return { isValid: false, error: `${fieldLabel} cannot exceed 50 characters.` };
  }
  if (!/^[a-zA-Z\s'-]+$/.test(trimmed)) {
    return { isValid: false, error: `${fieldLabel} can only contain letters (no numbers or symbols).` };
  }
  return { isValid: true };
}

/**
 * Validates Email Address:
 * - Strict RFC format
 * - Checks for real TLD
 */
export function validateEmail(email: string): ValidationResult {
  const trimmed = email.trim().toLowerCase();
  if (!trimmed) {
    return { isValid: false, error: 'Email address is required.' };
  }
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(trimmed)) {
    return { isValid: false, error: 'Please enter a valid email address (e.g. name@example.com).' };
  }
  if (trimmed.endsWith('@test.com') || trimmed.endsWith('@example.com') || trimmed === 'a@b.com') {
    return { isValid: false, error: 'Please enter a real working email address.' };
  }
  return { isValid: true };
}

/**
 * Validates Password:
 * - At least 8 characters
 * - Must contain at least one letter and at least one number
 */
export function validatePassword(password: string): ValidationResult {
  if (!password) {
    return { isValid: false, error: 'Password is required.' };
  }
  if (password.length < 8) {
    return { isValid: false, error: 'Password must be at least 8 characters long.' };
  }
  if (!/[a-zA-Z]/.test(password)) {
    return { isValid: false, error: 'Password must include at least one letter.' };
  }
  if (!/\d/.test(password)) {
    return { isValid: false, error: 'Password must include at least one number.' };
  }
  return { isValid: true };
}

/**
 * Clean phone number to E.164 format (+919876543210)
 */
export function formatE164(countryCode: string, phone: string): string {
  const cleanCode = countryCode.trim().startsWith('+') ? countryCode.trim() : `+${countryCode.trim()}`;
  const cleanPhone = phone.replace(/\D/g, '');
  return `${cleanCode}${cleanPhone}`;
}

