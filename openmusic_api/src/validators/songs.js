const { ClientError } = require('../utils/error');

const validateSongPayload = (payload) => {
  const { title, year, genre, performer, duration, albumId } = payload;

  if (!title) {
    throw new ClientError('Title is required');
  }

  if (typeof title !== 'string') {
    throw new ClientError('Title must be a string');
  }

  if (!year) {
    throw new ClientError('Year is required');
  }

  if (typeof year !== 'number') {
    throw new ClientError('Year must be a number');
  }

  if (!genre) {
    throw new ClientError('Genre is required');
  }

  if (typeof genre !== 'string') {
    throw new ClientError('Genre must be a string');
  }

  if (!performer) {
    throw new ClientError('Performer is required');
  }

  if (typeof performer !== 'string') {
    throw new ClientError('Performer must be a string');
  }

  if (duration && typeof duration !== 'number') {
    throw new ClientError('Duration must be a number');
  }

  if (albumId && typeof albumId !== 'string') {
    throw new ClientError('AlbumId must be a string');
  }
};

module.exports = { validateSongPayload };