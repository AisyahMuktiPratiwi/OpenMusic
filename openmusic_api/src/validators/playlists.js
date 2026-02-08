
const { InvariantError } = require('../utils/error');

const validatePlaylistPayload = (payload) => {
  const { name } = payload;

  if (!name) {
    throw new InvariantError('Name is required');
  }

  if (typeof name !== 'string') {
    throw new InvariantError('Name must be a string');
  }
};

const validatePlaylistSongPayload = (payload) => {
  const { songId } = payload;

  if (!songId) {
    throw new InvariantError('Song ID is required');
  }

  if (typeof songId !== 'string') {
    throw new InvariantError('Song ID must be a string');
  }
};

module.exports = {
  validatePlaylistPayload,
  validatePlaylistSongPayload,
};