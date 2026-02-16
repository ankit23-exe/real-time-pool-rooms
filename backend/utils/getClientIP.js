/**
 * Extract client IP address from request
 * Handles proxies and load balancers
 * @param {Object} req - Express request object
 * @returns {string} - The client IP address
 */
export const getClientIP = (req) => {
  // Check various headers for IP (in order of reliability)
  const ip = 
    req.headers['x-forwarded-for']?.split(',')[0].trim() ||
    req.headers['x-real-ip'] ||
    req.connection?.remoteAddress ||
    req.socket?.remoteAddress ||
    req.connection?.socket?.remoteAddress ||
    'unknown';
  
  return ip;
};

export default getClientIP;
