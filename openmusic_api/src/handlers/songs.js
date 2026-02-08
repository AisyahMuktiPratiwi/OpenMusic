const SongsService = require('../services/SongsService');
const { validateSongPayload } = require('../validators/songs');
const { successResponse } = require('../utils/response');

class SongsHandler {
  constructor() {
    this._service = new SongsService();
  }

  async postSongHandler(req, res, next) {
    try {
      validateSongPayload(req.body);
      
      const { title, year, genre, performer, duration, albumId } = req.body;
      const songId = await this._service.addSong({ 
        title, year, genre, performer, duration, albumId 
      });

      return successResponse(res, { songId }, 'Song successfully added', 201);
    } catch (error) {
      next(error);
    }
  }

  async getSongsHandler(req, res, next) {
    try {
      const { title, performer } = req.query;
      const songs = await this._service.getSongs(title, performer);

      return successResponse(res, { songs });
    } catch (error) {
      next(error);
    }
  }

  async getSongByIdHandler(req, res, next) {
    try {
      const { id } = req.params;
      const song = await this._service.getSongById(id);

      return successResponse(res, { song });
    } catch (error) {
      next(error);
    }
  }

  async putSongByIdHandler(req, res, next) {
    try {
      validateSongPayload(req.body);
      
      const { id } = req.params;
      const { title, year, genre, performer, duration, albumId } = req.body;
      
      await this._service.editSongById(id, { 
        title, year, genre, performer, duration, albumId 
      });

      return successResponse(res, null, 'Song successfully updated');
    } catch (error) {
      next(error);
    }
  }

  async deleteSongByIdHandler(req, res, next) {
    try {
      const { id } = req.params;
      await this._service.deleteSongById(id);

      return successResponse(res, null, 'Song successfully deleted');
    } catch (error) {
      next(error);
    }
  }
}

module.exports = SongsHandler;