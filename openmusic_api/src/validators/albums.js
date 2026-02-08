const { ClientError } = require('../utils/error');

const validateAlbumPayload = (payload) => {
  const { name, year } = payload;

  if (!name) {
    throw new ClientError('Name is required');
  }

  if (typeof name !== 'string') {
    throw new ClientError('Name must be a string');
  }

  if (!year) {
    throw new ClientError('Year is required');
  }

  if (typeof year !== 'number') {
    throw new ClientError('Year must be a number');
  }
};

module.exports = { validateAlbumPayload };