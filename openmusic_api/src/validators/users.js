const { InvariantError } = require('../utils/error');

const validateUserPayload = (payload) => {
  const { username, password, fullname } = payload;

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

  if (!fullname) {
    throw new InvariantError('Fullname is required');
  }

  if (typeof fullname !== 'string') {
    throw new InvariantError('Fullname must be a string');
  }
};

module.exports = { validateUserPayload };