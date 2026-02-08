
const jwt = require('jsonwebtoken');
const { InvariantError } = require('../utils/error');

const TokenManager = {
  generateAccessToken: (payload) => {
    return jwt.sign(payload, process.env.ACCESS_TOKEN_KEY, {
      expiresIn: parseInt(process.env.ACCESS_TOKEN_AGE) || 1800,
    });
  },

  generateRefreshToken: (payload) => {
    return jwt.sign(payload, process.env.REFRESH_TOKEN_KEY);
  },

  verifyRefreshToken: (refreshToken) => {
    try {
      
      if (!refreshToken || typeof refreshToken !== 'string') {
        throw new InvariantError('Invalid refresh token');
      }
      
      const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_KEY);
      return decoded;
    } catch (error) {
  
      if (error.name === 'JsonWebTokenError') {
        throw new InvariantError('Invalid refresh token');
      }
      if (error.name === 'TokenExpiredError') {
        throw new InvariantError('Refresh token expired');
      }
      throw new InvariantError('Invalid refresh token');
    }
  },

  verifyAccessToken: (accessToken) => {
    try {
      return jwt.verify(accessToken, process.env.ACCESS_TOKEN_KEY);
    } catch (error) {
      if (error.name === 'JsonWebTokenError') {
        throw new InvariantError('Invalid access token');
      }
      if (error.name === 'TokenExpiredError') {
        throw new InvariantError('Access token expired');
      }
      throw new InvariantError('Invalid access token');
    }
  },
};

module.exports = TokenManager;