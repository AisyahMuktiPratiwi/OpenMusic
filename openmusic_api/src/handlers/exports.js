const ExportsService = require('../services/ExportsService');

class ExportsHandler {
  constructor() {
    this._exportsService = new ExportsService();
  }

  async postExportPlaylistHandler(req, res, next) {
    try {
      const { targetEmail } = req.body;
      const { id: playlistId } = req.params;
      const { id: userId } = req.user;

      if (!targetEmail || typeof targetEmail !== 'string') {
        return res.status(400).json({
          status: 'fail',
          message: 'Target email is required and must be a string',
        });
      }

      await this._exportsService.exportPlaylist(playlistId, targetEmail, userId);

      return res.status(201).json({
        status: 'success',
        message: 'Permintaan Anda sedang kami proses',
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ExportsHandler;