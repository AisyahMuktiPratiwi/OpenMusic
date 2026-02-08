
const express = require('express');
const PlaylistsHandler = require('../handlers/playlists');
const { authenticate, authorizePlaylistAccess } = require('../middleware/auth');
const PlaylistsService = require('../services/PlaylistsService');
const CollaborationsService = require('../services/CollaborationsService');

const router = express.Router();
const playlistsHandler = new PlaylistsHandler();
const collaborationsService = new CollaborationsService();
const playlistsService = new PlaylistsService(collaborationsService);

router.use(authenticate);


router.get('/', (req, res, next) => playlistsHandler.getPlaylistsHandler(req, res, next));


router.post('/', (req, res, next) => playlistsHandler.postPlaylistHandler(req, res, next));


router.delete('/:id', 
  authorizePlaylistAccess(playlistsService),
  (req, res, next) => playlistsHandler.deletePlaylistByIdHandler(req, res, next)
);

router.post('/:id/songs',
  authorizePlaylistAccess(playlistsService),
  (req, res, next) => playlistsHandler.postPlaylistSongHandler(req, res, next)
);

router.get('/:id/songs',
  authorizePlaylistAccess(playlistsService),
  (req, res, next) => playlistsHandler.getPlaylistSongsHandler(req, res, next)
);

router.delete('/:id/songs',
  authorizePlaylistAccess(playlistsService),
  (req, res, next) => playlistsHandler.deletePlaylistSongHandler(req, res, next)
);

module.exports = router;