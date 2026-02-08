const { InvariantError } = require('../utils/error');

const validateUploadCoverPayload = (file) => {
  if (!file) {
    throw new InvariantError('File is required');
  }

  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  if (!allowedMimeTypes.includes(file.mimetype)) {
    throw new InvariantError('File must be an image (JPEG, PNG, GIF, WebP)');
  }

  
};
module.exports = { validateUploadCoverPayload };