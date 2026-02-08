const pool = require('../config/database');
const { NotFoundError } = require('../utils/error');
const { nanoid } = require('nanoid');

class AlbumsService {
 
  constructor(storageService = null) {
    this._pool = pool;
    this._storageService = storageService; 
  }

  async addAlbum({ name, year }) {
    const id = `album-${nanoid(16)}`;
    const createdAt = new Date().toISOString();
    const updatedAt = createdAt;

    
    const query = {
      text: 'INSERT INTO albums (id, name, year, cover_url, created_at, updated_at) VALUES($1, $2, $3, $4, $5, $6) RETURNING id',
      values: [id, name, year, null, createdAt, updatedAt],
    };

    const result = await this._pool.query(query);

    if (!result.rows[0].id) {
      throw new Error('Failed to add album');
    }

    return result.rows[0].id;
  }

  async getAlbums() {
    const result = await this._pool.query('SELECT id, name, year FROM albums');
    return result.rows;
  }

  async getAlbumById(id) {
    const query = {
      text: 'SELECT id, name, year, cover_url FROM albums WHERE id = $1',
      values: [id],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new NotFoundError('Album not found');
    }

    return result.rows[0];
  }

  async editAlbumById(id, { name, year }) {
    const updatedAt = new Date().toISOString();
    
    const query = {
      text: 'UPDATE albums SET name = $1, year = $2, updated_at = $3 WHERE id = $4 RETURNING id',
      values: [name, year, updatedAt, id],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new NotFoundError('Failed to update album. Id not found');
    }
  }

  async deleteAlbumById(id) {
   
    const checkQuery = {
      text: 'SELECT cover_url FROM albums WHERE id = $1',
      values: [id],
    };
    
    const checkResult = await this._pool.query(checkQuery);
    
    if (!checkResult.rows.length) {
      throw new NotFoundError('Failed to delete album. Id not found');
    }

   
    const album = checkResult.rows[0];
    if (album.cover_url && this._storageService) {
      try {
        await this._storageService.deleteFile(album.cover_url);
      } catch (error) {
        console.error('Failed to delete cover file:', error.message);
      }
    }

    // Hapus album dari database
    const deleteQuery = {
      text: 'DELETE FROM albums WHERE id = $1 RETURNING id',
      values: [id],
    };

    const result = await this._pool.query(deleteQuery);
    return result.rows[0];
  }

  async getSongsByAlbumId(albumId) {
    const query = {
      text: 'SELECT id, title, performer FROM songs WHERE album_id = $1',
      values: [albumId],
    };

    const result = await this._pool.query(query);
    return result.rows;
  }

  
  async addAlbumCover(albumId, coverUrl) {
    // Update album dengan cover URL
    const query = {
      text: 'UPDATE albums SET cover_url = $1 WHERE id = $2 RETURNING id',
      values: [coverUrl, albumId],
    };
    
    const result = await this._pool.query(query);
    
    if (!result.rows.length) {
      throw new NotFoundError('Album not found');
    }
    
    return result.rows[0].id;
  }
  async getLikesCount(albumId) {
    const query = {
      text: 'SELECT COUNT(*) as likes FROM user_album_likes WHERE album_id = $1',
      values: [albumId],
    };

    const result = await this._pool.query(query);
    return parseInt(result.rows[0].likes, 10);
  }

  async addLike(userId, albumId) {
    const id = `like-${nanoid(16)}`;
    const createdAt = new Date().toISOString();

    const checkQuery = {
      text: 'SELECT id FROM user_album_likes WHERE user_id = $1 AND album_id = $2',
      values: [userId, albumId],
    };

    const checkResult = await this._pool.query(checkQuery);

    if (checkResult.rowCount > 0) {
      throw new Error('Album already liked');
    }

    const query = {
      text: 'INSERT INTO user_album_likes VALUES($1, $2, $3, $4) RETURNING id',
      values: [id, userId, albumId, createdAt],
    };

    const result = await this._pool.query(query);
    return result.rows[0].id;
  }

  async removeLike(userId, albumId) {
    const query = {
      text: 'DELETE FROM user_album_likes WHERE user_id = $1 AND album_id = $2 RETURNING id',
      values: [userId, albumId],
    };

    const result = await this._pool.query(query);

    if (!result.rowCount) {
      throw new NotFoundError('Like not found');
    }
  }

  async checkLike(userId, albumId) {
    const query = {
      text: 'SELECT id FROM user_album_likes WHERE user_id = $1 AND album_id = $2',
      values: [userId, albumId],
    };

    const result = await this._pool.query(query);
    return result.rowCount > 0;
  }
}

module.exports = AlbumsService;