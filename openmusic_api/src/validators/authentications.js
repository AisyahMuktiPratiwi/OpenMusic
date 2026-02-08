
const { InvariantError } = require('../utils/error');

const validateAuthPayload = (payload) => {
  const { username, password } = payload;

  if (!username) {
    throw new InvariantError('Username is required');
  }

  if (typeof username !== 'string') {
    throw new InvariantError('Username must be a string');
  }

  if (!password) {
    throw new InvariantError('Password is required');
  }

  if (typeof password !== 'string') {
    throw new InvariantError('Password must be a string');
  }
};

const validateRefreshTokenPayload = (payload) => {
  const { refreshToken } = payload;

  if (!refreshToken) {
    throw new InvariantError('Refresh token is required');
  }

  if (typeof refreshToken !== 'string') {
    throw new InvariantError('Refresh token must be a string');
  }
};

module.exports = {
  validateAuthPayload,
  validateRefreshTokenPayload,
};