class RateLimiter {
  constructor() {
    this.requests = new Map();
  }

  canMakeRequest(key, limitPerMinute = 20) {
    const now = Date.now();
    const windowStart = now - 60000; // 1 minute window
    
    if (!this.requests.has(key)) {
      this.requests.set(key, []);
    }
    
    const keyRequests = this.requests.get(key);
    
    // Remove old requests outside the window
    const validRequests = keyRequests.filter(timestamp => timestamp > windowStart);
    this.requests.set(key, validRequests);
    
    // Check if we can make a new request
    if (validRequests.length >= limitPerMinute) {
      const oldestRequest = Math.min(...validRequests);
      const timeUntilNextSlot = oldestRequest + 60000 - now;
      return {
        allowed: false,
        waitTime: Math.ceil(timeUntilNextSlot / 1000),
        currentCount: validRequests.length,
        limit: limitPerMinute
      };
    }
    
    // Add current request
    validRequests.push(now);
    this.requests.set(key, validRequests);
    
    return {
      allowed: true,
      currentCount: validRequests.length,
      limit: limitPerMinute
    };
  }

  reset(key) {
    this.requests.delete(key);
  }

  getStatus(key) {
    if (!this.requests.has(key)) {
      return { count: 0, limit: 20, nextReset: Date.now() + 60000 };
    }
    
    const now = Date.now();
    const windowStart = now - 60000;
    const keyRequests = this.requests.get(key);
    const validRequests = keyRequests.filter(timestamp => timestamp > windowStart);
    
    return {
      count: validRequests.length,
      limit: 20,
      nextReset: validRequests.length > 0 ? Math.min(...validRequests) + 60000 : now + 60000
    };
  }
}

module.exports = new RateLimiter();