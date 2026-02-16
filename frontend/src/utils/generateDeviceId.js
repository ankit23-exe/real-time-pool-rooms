/**
 * Generate a unique device ID and store in localStorage
 * Used for anti-abuse mechanism
 * @returns {string} - The device ID
 */
export const generateDeviceId = () => {
  const STORAGE_KEY = 'poll_device_id';
  
  // Check if device ID already exists
  let deviceId = localStorage.getItem(STORAGE_KEY);
  
  if (!deviceId) {
    // Generate new UUID v4
    deviceId = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
    
    localStorage.setItem(STORAGE_KEY, deviceId);
  }
  
  return deviceId;
};

/**
 * Get the existing device ID
 * @returns {string} - The device ID
 */
export const getDeviceId = () => {
  return generateDeviceId();
};

export default generateDeviceId;
