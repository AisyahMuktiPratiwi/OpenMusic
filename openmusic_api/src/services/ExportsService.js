const pool = require('../config/database');
const { NotFoundError, AuthorizationError } = require('../utils/error');
const ProducerService = require('./ProducerService');

class ExportsService {
  constructor() {
    this._pool = pool;
    this._producerService = new ProducerService();
  }

  async verifyPlaylistOwner(playlistId, userId) {
    const query = {
      text: 'SELECT owner FROM playlists WHERE id = $1',
      values: [playlistId],
    };

    const result = await this._pool.query(query);

    if (!result.rowCount) {
      throw new NotFoundError('Playlist not found');
    }

    if (result.rows[0].owner !== userId) {
      throw new AuthorizationError('You are not the owner of this playlist');
    }

    return true;
  }

  async exportPlaylist(playlistId, targetEmail, userId) {
    try {
      await this.verifyPlaylistOwner(playlistId, userId);
    } catch (error) {
      if (error.name === 'NotFoundError') {
        throw new NotFoundError('Playlist not found');
      }
      throw error;
    }
    
    // AMBIL DATA PLAYLIST DARI DATABASE
    const playlistQuery = {
      text: `
        SELECT p.id, p.name, s.id as song_id, s.title, s.performer
        FROM playlists p
        LEFT JOIN playlist_songs ps ON p.id = ps.playlist_id
        LEFT JOIN songs s ON ps.song_id = s.id
        WHERE p.id = $1
        ORDER BY ps.created_at ASC
      `,
      values: [playlistId],
    };
    
    const playlistResult = await this._pool.query(playlistQuery);
    
    if (!playlistResult.rowCount) {
      throw new NotFoundError('Playlist not found');
    }
    
    // Format data playlist
    const playlistData = {
      playlist: {
        id: playlistResult.rows[0].id,
        name: playlistResult.rows[0].name,
        songs: playlistResult.rows
          .filter(row => row.song_id) 
          .map(row => ({
            id: row.song_id,
            title: row.title,
            performer: row.performer,
          })),
      },
    };
    
    
    await this._producerService.sendExportPlaylistMessage(
      playlistId, 
      targetEmail, 
      playlistData  
    );
    
    return {
      playlistId,
      targetEmail,
      status: 'processing',
    };
  }
  }

module.exports = ExportsService;