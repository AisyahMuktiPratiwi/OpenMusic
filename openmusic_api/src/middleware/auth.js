
const jwt = require('jsonwebtoken');
const { AuthenticationError, AuthorizationError } = require('../utils/error');

const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      throw new AuthenticationError('Missing authentication token');
    }
    
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      throw new AuthenticationError('Invalid authentication format');
    }
    
    const token = parts[1];
    
    // Verify token
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_KEY);
    req.user = { id: decoded.id };
    
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return next(new AuthenticationError('Invalid token'));
    }
    if (error.name === 'TokenExpiredError') {
      return next(new AuthenticationError('Token expired'));
    }
    next(error);
  }
};

const authorizePlaylistAccess = (playlistsService) => {
  return async (req, res, next) => {
    try {
      const { id: playlistId } = req.params;
      const { id: userId } = req.user;

      console.log(`Checking playlist access: user ${userId} for playlist ${playlistId}`);
      
   
      const playlist = await playlistsService.getPlaylistById(playlistId);
      
      // Jika user adalah owner, allow
      if (playlist.owner === userId) {
        console.log('Access granted: User is owner');
        return next();
      }
      
      // Jika ada collaborationsService, cek jika user adalah collaborator
      if (playlistsService._collaborationsService) {
        const isCollaborator = await playlistsService._collaborationsService.verifyCollaborator(playlistId, userId);
        if (isCollaborator) {
          console.log('Access granted: User is collaborator');
          return next();
        }
      }
      
      // Jika bukan owner atau collaborator, reject
      console.log('Access denied: Not owner or collaborator');
      throw new AuthorizationError('You are not the owner of this playlist');
    } catch (error) {
      next(error);
    }
  };
};

module.exports = { 
  authenticate, 
  authorizePlaylistAccess 
};