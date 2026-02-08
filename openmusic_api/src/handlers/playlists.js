
const PlaylistsService = require('../services/PlaylistsService');
const { validatePlaylistPayload, validatePlaylistSongPayload } = require('../validators/playlists');
const CollaborationsService = require('../services/CollaborationsService');
const ActivitiesService = require('../services/ActivitiesService');
const { AuthorizationError } = require('../utils/error'); 

class PlaylistsHandler {
  constructor() {
    const collaborationsService = new CollaborationsService();
    const activitiesService = new ActivitiesService();
    this._service = new PlaylistsService(collaborationsService, activitiesService);
  }

  async postPlaylistHandler(req, res, next) {
    try {
      validatePlaylistPayload(req.body);
      const { name } = req.body;
      const { id: owner } = req.user;
      
      const playlistId = await this._service.addPlaylist({ name, owner });
      
      return res.status(201).json({
        status: 'success',
        data: { playlistId }
      });
    } catch (error) {
      next(error);
    }
  }

  async getPlaylistsHandler(req, res, next) {
    try {
      const { id: owner } = req.user;
      const playlists = await this._service.getPlaylists(owner);
      
      return res.status(200).json({
        status: 'success',
        data: { playlists }
      });
    } catch (error) {
      next(error);
    }
  }

  async deletePlaylistByIdHandler(req, res, next) {
    try {
      const { id: playlistId } = req.params;
      const { id: credentialId } = req.user;
    
      await this._service.verifyPlaylistOwner(playlistId, credentialId);
      await this._service.deletePlaylistById(playlistId);
 
      return res.status(200).json({
        status: 'success',
        message: 'Playlist berhasil dihapus' 
      });
    } catch (error) {
      next(error);
    }
  }

  async postPlaylistSongHandler(req, res, next) {
    try {
      validatePlaylistSongPayload(req.body);
    
      const { id: playlistId } = req.params;
      const { songId } = req.body;
      const { id: userId } = req.user;
    
      const hasAccess = await this._service.verifyPlaylistAccess(playlistId, userId);
      if (!hasAccess) {
        throw new AuthorizationError('You are not allowed to access this playlist');
      }

      await this._service.verifySongExists(songId,userId);
      await this._service.addSongToPlaylist(playlistId, songId);
    

      return res.status(201).json({
        status: 'success',
        message: 'Lagu berhasil ditambahkan ke playlist'
      });
    } catch (error) {
      next(error);
    }
  }

  async getPlaylistSongsHandler(req, res, next) {
    try {
      const { id: playlistId } = req.params;
      const { id: credentialId } = req.user;
      
 
      const hasAccess = await this._service.verifyPlaylistAccess(playlistId, credentialId);
      if (!hasAccess) {
        throw new AuthorizationError('You are not allowed to access this playlist');
      }
      
      const playlist = await this._service.getPlaylistById(playlistId);
      const songs = await this._service.getSongsFromPlaylist(playlistId);
      
      playlist.songs = songs;
      
      return res.status(200).json({
        status: 'success',
        data: { playlist }
      });
    } catch (error) {
      next(error);
    }
  }

  async deletePlaylistSongHandler(req, res, next) {
    try {
      const { songId } = req.body;
    
      if (!songId || typeof songId !== 'string') {
        const error = new Error('Song ID is required');
        error.statusCode = 400;
        error.name = 'ClientError';
        throw error;
      }
    
      const { id: playlistId } = req.params;
      const { id: userId } = req.user;
    
      // Gunakan verifyPlaylistAccess, bukan verifyPlaylistOwner
      const hasAccess = await this._service.verifyPlaylistAccess(playlistId, userId);
      if (!hasAccess) {
        throw new AuthorizationError('You are not allowed to access this playlist');
      }
      
      const songExists = await this._service.checkSongInPlaylist(playlistId, songId);
      if (!songExists) {
        throw new NotFoundError('Song not found in playlist');
      }
    
      await this._service.deleteSongFromPlaylist(playlistId, songId, userId);
    
    
      return res.status(200).json({
        status: 'success',
        message: 'Lagu berhasil dihapus dari playlist'
      });
    } catch (error) {
      next(error);
    }
  }  
}

module.exports = PlaylistsHandler;