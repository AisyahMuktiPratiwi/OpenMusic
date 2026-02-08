
const pool = require('../config/database');
const { nanoid } = require('nanoid');
const { InvariantError } = require('../utils/error');

class CollaborationsService {
  constructor() {
    this._pool = pool;
  }

  async addCollaboration(playlistId, userId) {
    const id = `collab-${nanoid(16)}`;
    const createdAt = new Date().toISOString();

    const query = {
      text: 'INSERT INTO collaborations VALUES($1, $2, $3, $4) RETURNING id',
      values: [id, playlistId, userId, createdAt],
    };

    try {
      const result = await this._pool.query(query);
      return result.rows[0].id;
    } catch (error) {
      if (error.code === '23505') {
        throw new InvariantError('Collaboration already exists');
      }
      throw new InvariantError('Failed to add collaboration');
    }
  }

  async deleteCollaboration(playlistId, userId) {
    const query = {
      text: 'DELETE FROM collaborations WHERE playlist_id = $1 AND user_id = $2 RETURNING id',
      values: [playlistId, userId],
    };

    const result = await this._pool.query(query);

    if (!result.rowCount) {
      throw new InvariantError('Collaboration not found');
    }
  }

  async verifyCollaborator(playlistId, userId) {
    const query = {
      text: 'SELECT id FROM collaborations WHERE playlist_id = $1 AND user_id = $2',
      values: [playlistId, userId],
    };

    const result = await this._pool.query(query);
    return result.rowCount > 0;
  }
}

module.exports = CollaborationsService;