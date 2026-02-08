
const pool = require('../config/database');
const { nanoid } = require('nanoid');
const { NotFoundError, InvariantError, AuthorizationError } = require('../utils/error');

class PlaylistsService {
  constructor(collaborationsService = null,  activitiesService = null) {
    this._pool = pool;
    this._collaborationsService = collaborationsService;
    this._activitiesService = activitiesService;

  }

  async addPlaylist({ name, owner }) {
    const id = `playlist-${nanoid(16)}`;
    const createdAt = new Date().toISOString();
    const updatedAt = createdAt;

    const query = {
      text: 'INSERT INTO playlists VALUES($1, $2, $3, $4, $5) RETURNING id',
      values: [id, name, owner, createdAt, updatedAt],
    };

    const result = await this._pool.query(query);
    return result.rows[0].id;
  }

  async getPlaylists(owner) {
    console.log(`=== GET PLAYLISTS for user: ${owner} ===`);
  
    let queryText = '';
    let values = [owner];
  
    if (this._collaborationsService) {
      console.log('Using collaborations query');
    
      // DEBUG: Cek collaborations apa yang ada
      const collabCheck = await this._pool.query(
        'SELECT playlist_id, user_id FROM collaborations WHERE user_id = $1',
        [owner]
      );
      console.log(`User ${owner} is collaborator in ${collabCheck.rowCount} playlists:`);
      collabCheck.rows.forEach(row => {
        console.log(`  - Playlist: ${row.playlist_id}`);
      });
    
      // DEBUG: Cek playlists yang dimiliki
      const ownedCheck = await this._pool.query(
        'SELECT id, name FROM playlists WHERE owner = $1',
        [owner]
      );
      console.log(`User ${owner} owns ${ownedCheck.rowCount} playlists:`);
      ownedCheck.rows.forEach(row => {
        console.log(`  - ${row.id}: ${row.name}`);
      });
    
      queryText = `
      SELECT DISTINCT p.id, p.name, u.username 
      FROM playlists p
      INNER JOIN users u ON p.owner = u.id
      WHERE p.id IN (
        -- Playlists yang dimiliki user
        SELECT id FROM playlists WHERE owner = $1
        UNION
        -- Playlists dimana user adalah collaborator
        SELECT playlist_id FROM collaborations WHERE user_id = $1
      )
      ORDER BY p.id
    `;
    } else {
      console.log('Using simple query (no collaborations)');
      queryText = `
      SELECT p.id, p.name, u.username 
      FROM playlists p
      LEFT JOIN users u ON p.owner = u.id
      WHERE p.owner = $1
      ORDER BY p.id
    `;
    }
  
    console.log('Final query:', queryText);
    console.log('Query values:', values);
  
    const query = {
      text: queryText,
      values,
    };

    const result = await this._pool.query(query);
    console.log(`Found ${result.rowCount} playlists total`);
    result.rows.forEach((row, i) => {
      console.log(`  ${i+1}. ${row.id}: "${row.name}" (owner: ${row.username})`);
    });
  
    return result.rows;
  }

  async getPlaylistById(id) {
    const query = {
      text: `SELECT p.id, p.name, p.owner, u.username 
             FROM playlists p
             LEFT JOIN users u ON p.owner = u.id
             WHERE p.id = $1`,
      values: [id],
    };

    const result = await this._pool.query(query);
    
    if (!result.rowCount) {
      throw new NotFoundError('Playlist not found');
    }
    
    return result.rows[0];
  }

  async deletePlaylistById(id) {
    const query = {
      text: 'DELETE FROM playlists WHERE id = $1 RETURNING id',
      values: [id],
    };

    const result = await this._pool.query(query);
    
    if (!result.rowCount) {
      throw new NotFoundError('Playlist not found');
    }
  }

  async verifyPlaylistOwner(playlistId, owner) {

    await this.getPlaylistById(playlistId);
    
    
    const query = {
      text: 'SELECT id FROM playlists WHERE id = $1 AND owner = $2',
      values: [playlistId, owner],
    };

    const result = await this._pool.query(query);
    
    if (!result.rowCount) {
      throw new AuthorizationError('You are not the owner of this playlist');
    }
  }

  async verifyPlaylistAccess(playlistId, userId) {
    console.log(`Verifying access for user ${userId} to playlist ${playlistId}`);
    
    
    const ownerQuery = {
      text: 'SELECT id FROM playlists WHERE id = $1 AND owner = $2',
      values: [playlistId, userId],
    };
    
    const ownerResult = await this._pool.query(ownerQuery);
    if (ownerResult.rowCount > 0) {
      console.log('User is owner');
      return true;
    }

    if (this._collaborationsService) {
      const isCollaborator = await this._collaborationsService.verifyCollaborator(playlistId, userId);
      console.log('User is collaborator?', isCollaborator);
      return isCollaborator;
    }
    
    console.log('User has no access');
    return false;
  }

  async addSongToPlaylist(playlistId, songId, userId = null) {
    console.log(`Adding song ${songId} to playlist ${playlistId} by user ${userId}`);
  
    // Cek jika song sudah ada di playlist
    const checkQuery = {
      text: 'SELECT id FROM playlist_songs WHERE playlist_id = $1 AND song_id = $2',
      values: [playlistId, songId],
    };
  
    const checkResult = await this._pool.query(checkQuery);
  
    if (checkResult.rowCount > 0) {
      throw new InvariantError('Song already in playlist');
    }
  
    const id = `playlist_song-${nanoid(16)}`;
    const createdAt = new Date().toISOString();

    const query = {
      text: 'INSERT INTO playlist_songs VALUES($1, $2, $3, $4) RETURNING id',
      values: [id, playlistId, songId, createdAt],
    };

    const result = await this._pool.query(query);
  
    // FIX: Record activity jika activitiesService ada dan userId provided
    if (this._activitiesService && userId) {
      console.log(` Recording ADD activity for user ${userId}`);
      try {
        await this._activitiesService.addActivity(playlistId, songId, userId, 'add');
        console.log('✓ Activity recorded');
      } catch (error) {
        console.error(' Failed to record activity:', error.message);
      // Jangan throw error, biarkan song tetap teradd
      }
    } else {
      console.log(`No activity recording: activitiesService=${!!this._activitiesService}, userId=${userId}`);
    }
    return result.rows[0].id;
  }

  async getSongsFromPlaylist(playlistId) {
    const query = {
      text: `SELECT s.id, s.title, s.performer 
             FROM songs s
             INNER JOIN playlist_songs ps ON s.id = ps.song_id
             WHERE ps.playlist_id = $1`,
      values: [playlistId],
    };

    const result = await this._pool.query(query);
    return result.rows;
  }

  async deleteSongFromPlaylist(playlistId, songId, userId) {
    const query = {
      text: 'DELETE FROM playlist_songs WHERE playlist_id = $1 AND song_id = $2 RETURNING id',
      values: [playlistId, songId],
    };

    const result = await this._pool.query(query);
    
    if (this._activitiesService) {
      await this._activitiesService.addActivity(playlistId, songId, userId, 'delete');
    }
    if (!result.rowCount) {
      throw new NotFoundError('Song not found in playlist');
    }
  }

  async verifySongExists(songId) {
    const query = {
      text: 'SELECT id FROM songs WHERE id = $1',
      values: [songId],
    };

    const result = await this._pool.query(query);
    
    if (!result.rowCount) {
      throw new NotFoundError('Song not found');
    }
  }

  async checkSongInPlaylist(playlistId, songId) {
    const query = {
      text: 'SELECT id FROM playlist_songs WHERE playlist_id = $1 AND song_id = $2',
      values: [playlistId, songId],
    };

    const result = await this._pool.query(query);
    return result.rowCount > 0;
  }
}

module.exports = PlaylistsService;