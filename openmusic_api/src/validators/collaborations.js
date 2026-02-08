const { InvariantError } = require('../utils/error');

const validateCollaborationPayload = (payload) => {
  const { playlistId, userId } = payload;

  if (!playlistId) {
    throw new InvariantError('Playlist ID is required');
  }

  if (typeof playlistId !== 'string') {
    throw new InvariantError('Playlist ID must be a string');
  }

  if (!userId) {
    throw new InvariantError('User ID is required');
  }

  if (typeof userId !== 'string') {
    throw new InvariantError('User ID must be a string');
  }
};

module.exports = { validateCollaborationPayload };