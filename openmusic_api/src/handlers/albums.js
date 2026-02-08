const AlbumsService = require('../services/AlbumsService');
const { validateAlbumPayload } = require('../validators/albums');
const { successResponse } = require('../utils/response');

class AlbumsHandler {
  constructor() {
    this._service = new AlbumsService();
    this._initCacheService();
  }

  _initCacheService() {
    try {
      const CacheService = require('../services/CacheService');
      this._cacheService = new CacheService();
      console.log('CacheService initialized successfully');
    } catch (error) {
      console.warn('CacheService failed to initialize:', error.message);
      console.warn('Running without cache support');
      this._cacheService = null;
    }
  }

  async postAlbumHandler(req, res, next) {
    try {
      validateAlbumPayload(req.body);
      const { name, year } = req.body;
      const albumId = await this._service.addAlbum({ name, year });
      return successResponse(res, { albumId }, 'Album successfully added', 201);
    } catch (error) {
      next(error);
    }
  }

  async getAlbumsHandler(req, res, next) {
    try {
      const albums = await this._service.getAlbums();
      return successResponse(res, { albums });
    } catch (error) {
      next(error);
    }
  }

  // handlers/albums.js - getAlbumByIdHandler
  async getAlbumByIdHandler(req, res, next) {
    try {
      const { id } = req.params;
      const album = await this._service.getAlbumById(id);
      const songs = await this._service.getSongsByAlbumId(id);
      
      // Format response dengan coverUrl
      const responseData = {
        album: {
          id: album.id,
          name: album.name,
          year: album.year,
          coverUrl: album.cover_url || null, // ← INI PENTING
          songs: songs
        }
      };
      
      return successResponse(res, responseData);
    } catch (error) {
      next(error);
    }
  }

  async putAlbumByIdHandler(req, res, next) {
    try {
      validateAlbumPayload(req.body);
      const { id } = req.params;
      const { name, year } = req.body;
      await this._service.editAlbumById(id, { name, year });
      return successResponse(res, null, 'Album successfully updated');
    } catch (error) {
      next(error);
    }
  }

  async deleteAlbumByIdHandler(req, res, next) {
    try {
      const { id } = req.params;
      await this._service.deleteAlbumById(id);
      return successResponse(res, null, 'Album successfully deleted');
    } catch (error) {
      next(error);
    }
  }

  async postAlbumLikeHandler(req, res, next) {
    try {
      const { id: albumId } = req.params;
      const { id: userId } = req.user;
      await this._service.getAlbumById(albumId);
      const alreadyLiked = await this._service.checkLike(userId, albumId);
      if (alreadyLiked) {
        return res.status(400).json({
          status: 'fail',
          message: 'Album already liked',
        });
      }
      await this._service.addLike(userId, albumId);
      if (this._cacheService) {
        await this._cacheService.delete(`likes:${albumId}`);
      }
      return res.status(201).json({
        status: 'success',
        message: 'Album berhasil disukai',
      });
    } catch (error) {
      if (error.name === 'NotFoundError') {
        return res.status(404).json({
          status: 'fail',
          message: error.message,
        });
      }
      next(error);
    }
  }

  async deleteAlbumLikeHandler(req, res, next) {
    try {
      const { id: albumId } = req.params;
      const { id: userId } = req.user;
      await this._service.removeLike(userId, albumId);
      if (this._cacheService) {
        await this._cacheService.delete(`likes:${albumId}`);
      }
      return res.status(200).json({
        status: 'success',
        message: 'Album batal disukai',
      });
    } catch (error) {
      next(error);
    }
  }

  async getAlbumLikesHandler(req, res, next) {
    try {
      const { id: albumId } = req.params;
      if (this._cacheService) {
        try {
          const cachedLikes = await this._cacheService.get(`likes:${albumId}`);
          if (cachedLikes !== null) {
            res.setHeader('X-Data-Source', 'cache');
            return res.status(200).json({
              status: 'success',
              data: {
                likes: parseInt(cachedLikes, 10),
              },
            });
          }
        } catch (cacheError) {
          console.warn('Cache read error:', cacheError.message);
        }
      }
      const likes = await this._service.getLikesCount(albumId);
      if (this._cacheService) {
        await this._cacheService.set(`likes:${albumId}`, likes.toString(), 1800);
      }
      return res.status(200).json({
        status: 'success',
        data: {
          likes,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AlbumsHandler;