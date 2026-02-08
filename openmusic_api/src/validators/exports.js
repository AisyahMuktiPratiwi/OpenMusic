const { InvariantError } = require('../utils/error');

const validateExportPlaylistPayload = (payload) => {
  const { targetEmail } = payload;

  if (!targetEmail) {
    throw new InvariantError('Target email is required');
  }

  if (typeof targetEmail !== 'string') {
    throw new InvariantError('Target email must be a string');
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(targetEmail)) {
    throw new InvariantError('Invalid email format');
  }
};

module.exports = { validateExportPlaylistPayload };