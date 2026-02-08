const pool = require('../config/database');
const { NotFoundError } = require('../utils/error');

const { nanoid } = require('nanoid');
const bcrypt = require('bcrypt');
const { InvariantError, AuthenticationError } = require('../utils/error');

class UsersService {
  constructor() {
    this._pool = pool;
  }

  async verifyNewUsername(username) {
    const query = {
      text: 'SELECT username FROM users WHERE username = $1',
      values: [username],
    };

    const result = await this._pool.query(query);

    if (result.rowCount > 0) {
      throw new InvariantError('Username already exists');
    }
  }

  async addUser({ username, password, fullname }) {
    await this.verifyNewUsername(username);

    const id = `user-${nanoid(16)}`;
    const hashedPassword = await bcrypt.hash(password, 10);
    const createdAt = new Date().toISOString();
    const updatedAt = createdAt;

    const query = {
      text: 'INSERT INTO users VALUES($1, $2, $3, $4, $5, $6) RETURNING id',
      values: [id, username, hashedPassword, fullname, createdAt, updatedAt],
    };

    const result = await this._pool.query(query);

    if (!result.rows[0].id) {
      throw new InvariantError('Failed to add user');
    }

    return result.rows[0].id;
  }

 
  async verifyUserCredential(username, password) {
    const query = {
      text: 'SELECT id, password FROM users WHERE username = $1',
      values: [username],
    };

    const result = await this._pool.query(query);

    if (!result.rowCount) {
      throw new AuthenticationError('Invalid credentials');
    }

    const { id, password: hashedPassword } = result.rows[0];
  
 
    const bcrypt = require('bcrypt');
    const match = await bcrypt.compare(password, hashedPassword);
  
    if (!match) {
      throw new AuthenticationError('Invalid credentials');
    }

    return id;
  }

  async getUserById(userId) {
    const query = {
      text: 'SELECT id, username, fullname FROM users WHERE id = $1',
      values: [userId],
    };

    const result = await this._pool.query(query);
    console.log('Query result rows:', result.rowCount);

    if (!result.rowCount) {
      throw new NotFoundError('User not found');
    }
    console.log('User found:', result.rows[0].username);

    return result.rows[0];
  }
}

module.exports = UsersService;