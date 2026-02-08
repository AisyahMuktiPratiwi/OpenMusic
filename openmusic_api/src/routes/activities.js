// routes/activities.js
const express = require('express');
const { authenticate } = require('../middleware/auth');
const PlaylistsService = require('../services/PlaylistsService');
const CollaborationsService = require('../services/CollaborationsService');
const ActivitiesService = require('../services/ActivitiesService');
const ActivitiesHandler = require('../handlers/activities');

const router = express.Router();

// Setup services
const collaborationsService = new CollaborationsService();
const playlistsService = new PlaylistsService(collaborationsService);
const activitiesService = new ActivitiesService();
const activitiesHandler = new ActivitiesHandler(playlistsService, activitiesService);

router.use(authenticate);

// Route untuk activities
router.get('/playlists/:id/activities', 
  (req, res, next) => activitiesHandler.getPlaylistActivitiesHandler(req, res, next)
);

module.exports = router;