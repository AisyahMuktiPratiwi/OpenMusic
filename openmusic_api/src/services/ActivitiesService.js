
const pool = require('../config/database');
const { nanoid } = require('nanoid');
const { NotFoundError } = require('../utils/error');

class ActivitiesService {
  constructor() {
    this._pool = pool;
  }

  async addActivity(playlistId, songId, userId, action) {
    const id = `activity-${nanoid(16)}`;
    const createdAt = new Date().toISOString();

    const query = {
      text: 'INSERT INTO playlist_song_activities VALUES($1, $2, $3, $4, $5, $6) RETURNING id',
      values: [id, playlistId, songId, userId, action, createdAt],
    };

    await this._pool.query(query);
  }

  async getActivitiesByPlaylistId(playlistId) {
    console.log(`=== GET ACTIVITIES for playlist: ${playlistId} ===`);
  
  
    const playlistCheck = await this._pool.query(
      'SELECT id, owner FROM playlists WHERE id = $1',
      [playlistId]
    );
  
    if (playlistCheck.rowCount === 0) {
      console.log(` Playlist ${playlistId} NOT FOUND - throwing NotFoundError`);
      throw new NotFoundError('Playlist not found'); 
    }
  
    console.log(`✓ Playlist ${playlistId} exists, owner: ${playlistCheck.rows[0].owner}`);
  
    const query = {
      text: `
      SELECT 
        u.username,
        s.title,
        a.action,
        a.created_at as time
      FROM playlist_song_activities a
      INNER JOIN users u ON a.user_id = u.id
      INNER JOIN songs s ON a.song_id = s.id
      WHERE a.playlist_id = $1
      ORDER BY a.created_at ASC
    `,
      values: [playlistId],
    };

    const result = await this._pool.query(query);
    console.log(`Found ${result.rowCount} activities:`);
    result.rows.forEach((activity, i) => {
      console.log(`  ${i+1}. ${activity.username} ${activity.action} "${activity.title}" at ${activity.time}`);
    });
  
    return result.rows;
  }
}

module.exports = ActivitiesService;