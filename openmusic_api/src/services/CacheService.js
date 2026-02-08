const redis = require('redis');

class CacheService {
  constructor() {
    try {
      const host = process.env.REDIS_SERVER || 'localhost';
      this._client = redis.createClient({
        socket: {
          host: host,
          port: 6379,
        },
      });
      this._client.on('error', (error) => {
        console.warn('Redis connection error:', error.message);
      });
      this._client.connect().then(() => {
        console.log('CacheService: Connected to Redis/Memurai');
      }).catch(error => {
        console.warn('CacheService: Connection failed', error.message);
        this._client = null;
      });
    } catch (error) {
      console.warn('CacheService: Initialization failed', error.message);
      this._client = null;
    }
  }

  async set(key, value, expirationInSecond = 1800) {
    if (!this._client) return;
    try {
      await this._client.set(key, value, {
        EX: expirationInSecond,
      });
    } catch (error) {
      console.warn('Cache set error:', error.message);
    }
  }

  async get(key) {
    if (!this._client) return null;
    try {
      const result = await this._client.get(key);
      return result;
    } catch (error) {
      console.warn('Cache get error:', error.message);
      return null;
    }
  }

  async delete(key) {
    if (!this._client) return;
    try {
      await this._client.del(key);
    } catch (error) {
      console.warn('Cache delete error:', error.message);
    }
  }
}

module.exports = CacheService;