import crypto from 'crypto';

/**
 * Generate a secure random token
 * @param {number} length - The length of the token (default: 32)
 * @returns {string} - The generated token
 */
export const generateToken = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

export default generateToken;
