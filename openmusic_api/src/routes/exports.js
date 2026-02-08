const express = require('express');
const ExportsHandler = require('../handlers/exports');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const exportsHandler = new ExportsHandler();

router.post('/playlists/:id', 
  authenticate,
  (req, res, next) => exportsHandler.postExportPlaylistHandler(req, res, next)
);

module.exports = router;