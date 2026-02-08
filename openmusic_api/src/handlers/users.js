const UsersService = require('../services/UsersService');
const { validateUserPayload } = require('../validators/users');
const { successResponse } = require('../utils/response');

class UsersHandler {
  constructor() {
    this._service = new UsersService();
  }


  async postUserHandler(req, res, next) {
    try {
      validateUserPayload(req.body);

      const { username, password, fullname } = req.body;
      const userId = await this._service.addUser({ username, password, fullname });

    
      return res.status(201).json({
        status: 'success',
        data: {
          userId,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = UsersHandler;