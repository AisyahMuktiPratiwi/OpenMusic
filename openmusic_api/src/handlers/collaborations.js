const CollaborationsService = require('../services/CollaborationsService');
const PlaylistsService = require('../services/PlaylistsService');
const UsersService = require('../services/UsersService');
const { validateCollaborationPayload } = require('../validators/collaborations');

class CollaborationsHandler {
  constructor() {
    this._collaborationsService = new CollaborationsService();
    this._playlistsService = new PlaylistsService();
    this._usersService = new UsersService();
  }

 
  async postCollaborationHandler(req, res, next) {
    try {
      validateCollaborationPayload(req.body);

      const { playlistId, userId } = req.body;
      const { id: credentialId } = req.user;

      await this._playlistsService.verifyPlaylistOwner(playlistId, credentialId);
      await this._usersService.getUserById(userId);

      const collaborationId = await this._collaborationsService.addCollaboration(playlistId, userId);

  

      console.log('=== POST /collaborations SUCCESS ===');
      return res.status(201).json({
        status: 'success',
        data: { collaborationId }
      });
    } catch (error) {
      console.log('=== POST /collaborations ERROR ===');
      console.log('Error name:', error.name);
      console.log('Error message:', error.message);
      next(error); // Forward ke global error handler
    }
  }

  async deleteCollaborationHandler(req, res, next) {
    try {
      validateCollaborationPayload(req.body);

      const { playlistId, userId } = req.body;
      const { id: credentialId } = req.user;

      await this._playlistsService.verifyPlaylistOwner(playlistId, credentialId);
      await this._collaborationsService.deleteCollaboration(playlistId, userId);

      // TEST DICODING: DELETE success butuh message
      return res.status(200).json({
        status: 'success',
        message: 'Kolaborasi berhasil dihapus'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = CollaborationsHandler;