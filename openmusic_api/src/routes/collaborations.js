const express = require('express');
const CollaborationsHandler = require('../handlers/collaborations');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
const collaborationsHandler = new CollaborationsHandler();

router.use(authenticate);

router.post('/', (req, res, next) => collaborationsHandler.postCollaborationHandler(req, res, next));
router.delete('/', (req, res, next) => collaborationsHandler.deleteCollaborationHandler(req, res, next));

module.exports = router;