import crypto from 'crypto';

/**
 * Hash a string using SHA-256
 * @param {string} value - The value to hash
 * @returns {string} - The hashed value
 */
export const hashValue = (value) => {
  if (!value) return null;
  return crypto.createHash('sha256').update(value).digest('hex');
};

export default hashValue;
