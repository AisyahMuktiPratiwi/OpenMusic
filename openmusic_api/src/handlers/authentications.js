
const UsersService = require('../services/UsersService');
const AuthenticationsService = require('../services/AuthenticationsService');
const TokenManager = require('../tokenize/TokenManager');
const { validateAuthPayload, validateRefreshTokenPayload } = require('../validators/authentications');

class AuthenticationsHandler {
  constructor() {
    this._usersService = new UsersService();
    this._authenticationsService = new AuthenticationsService();
  }

  async postAuthenticationHandler(req, res, next) {
    try {
      validateAuthPayload(req.body);

      const { username, password } = req.body;
      const id = await this._usersService.verifyUserCredential(username, password);

      const accessToken = TokenManager.generateAccessToken({ id });
      const refreshToken = TokenManager.generateRefreshToken({ id });

      
      await this._authenticationsService.addRefreshToken(refreshToken);

      
      return res.status(201).json({
        status: 'success',
        data: {
          accessToken,
          refreshToken,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  async putAuthenticationHandler(req, res, next) {
    try {
      validateRefreshTokenPayload(req.body);

      const { refreshToken } = req.body;
      
      // 1. Verifikasi token valid
      await this._authenticationsService.verifyRefreshToken(refreshToken);
      
      // 2. Verify JWT signature
      const { id } = TokenManager.verifyRefreshToken(refreshToken);
      
      // 3. Generate new access token
      const accessToken = TokenManager.generateAccessToken({ id });

      // RESPONSE: { status: "success", data: { accessToken } }
      return res.status(200).json({
        status: 'success',
        data: {
          accessToken,
        },
      });
    } catch (error) {
      next(error);
    }
  }


  async deleteAuthenticationHandler(req, res, next) {
    try {
      validateRefreshTokenPayload(req.body);

      const { refreshToken } = req.body;
    
      await this._authenticationsService.verifyRefreshToken(refreshToken);
      await this._authenticationsService.deleteRefreshToken(refreshToken);

      return res.status(200).json({
        status: 'success',
        message: 'Refresh token berhasil dihapus' 
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AuthenticationsHandler;