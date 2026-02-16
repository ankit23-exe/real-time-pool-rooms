/**
 * SSE Manager
 * Manages Server-Sent Events connections for real-time poll updates
 */

class SSEManager {
  constructor() {
    // Store clients by pollId: Map<pollId, Set<response objects>>
    this.clients = new Map();
  }

  /**
   * Register a new SSE client for a poll
   * @param {string} pollId - The poll ID
   * @param {Object} res - Express response object
   */
  addClient(pollId, res) {
    if (!this.clients.has(pollId)) {
      this.clients.set(pollId, new Set());
    }
    
    this.clients.get(pollId).add(res);
    
    console.log(`✅ SSE client connected to poll ${pollId}. Total clients: ${this.clients.get(pollId).size}`);
    
    // Clean up on disconnect
    res.on('close', () => {
      this.removeClient(pollId, res);
    });
  }

  /**
   * Remove a client from a poll
   * @param {string} pollId - The poll ID
   * @param {Object} res - Express response object
   */
  removeClient(pollId, res) {
    if (this.clients.has(pollId)) {
      this.clients.get(pollId).delete(res);
      
      console.log(`❌ SSE client disconnected from poll ${pollId}. Remaining: ${this.clients.get(pollId).size}`);
      
      // Clean up empty sets
      if (this.clients.get(pollId).size === 0) {
        this.clients.delete(pollId);
        console.log(`🗑️  No more clients for poll ${pollId}, cleaned up`);
      }
    }
  }

  /**
   * Broadcast data to all clients connected to a poll
   * @param {string} pollId - The poll ID
   * @param {Object} data - The data to send
   */
  broadcast(pollId, data) {
    if (!this.clients.has(pollId)) {
      console.log(`⚠️  No clients connected to poll ${pollId}`);
      return;
    }

    const clients = this.clients.get(pollId);
    const deadClients = [];

    clients.forEach(client => {
      try {
        // Format SSE message
        client.write(`data: ${JSON.stringify(data)}\n\n`);
      } catch (error) {
        console.error(`Error sending to client:`, error.message);
        deadClients.push(client);
      }
    });

    // Clean up dead connections
    deadClients.forEach(client => {
      this.removeClient(pollId, client);
    });

    console.log(`📡 Broadcasted update to ${clients.size} clients for poll ${pollId}`);
  }

  /**
   * Get number of clients for a poll
   * @param {string} pollId - The poll ID
   * @returns {number} - Number of connected clients
   */
  getClientCount(pollId) {
    return this.clients.has(pollId) ? this.clients.get(pollId).size : 0;
  }

  /**
   * Get total number of connected clients across all polls
   * @returns {number} - Total connected clients
   */
  getTotalClients() {
    let total = 0;
    this.clients.forEach(clients => {
      total += clients.size;
    });
    return total;
  }
}

// Export singleton instance
const sseManager = new SSEManager();
export default sseManager;
