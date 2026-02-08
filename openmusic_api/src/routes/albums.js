const express = require('express');
const AlbumsHandler = require('../handlers/albums');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const albumsHandler = new AlbumsHandler();

router.post('/', (req, res, next) => albumsHandler.postAlbumHandler(req, res, next));
router.get('/', (req, res, next) => albumsHandler.getAlbumsHandler(req, res, next));
router.get('/:id', (req, res, next) => albumsHandler.getAlbumByIdHandler(req, res, next));
router.put('/:id', (req, res, next) => albumsHandler.putAlbumByIdHandler(req, res, next));
router.delete('/:id', (req, res, next) => albumsHandler.deleteAlbumByIdHandler(req, res, next));

// Album likes routes
router.post('/:id/likes',
  authenticate,
  (req, res, next) => albumsHandler.postAlbumLikeHandler(req, res, next)
);

router.delete('/:id/likes',
  authenticate,
  (req, res, next) => albumsHandler.deleteAlbumLikeHandler(req, res, next)
);

router.get('/:id/likes',
  (req, res, next) => albumsHandler.getAlbumLikesHandler(req, res, next)
);


module.exports = router;

