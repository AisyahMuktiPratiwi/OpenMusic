const express = require('express');
const SongsHandler = require('../handlers/songs');

const router = express.Router();
const songsHandler = new SongsHandler();

router.post('/', (req, res, next) => songsHandler.postSongHandler(req, res, next));
router.get('/', (req, res, next) => songsHandler.getSongsHandler(req, res, next));
router.get('/:id', (req, res, next) => songsHandler.getSongByIdHandler(req, res, next));
router.put('/:id', (req, res, next) => songsHandler.putSongByIdHandler(req, res, next));
router.delete('/:id', (req, res, next) => songsHandler.deleteSongByIdHandler(req, res, next));

module.exports = router;